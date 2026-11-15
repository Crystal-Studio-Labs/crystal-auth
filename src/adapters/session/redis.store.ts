import Redis from 'ioredis';
import { ISessionStoreAdapter } from '../../interfaces/session.store.interface';
import { IUserSession } from '../../interfaces/user.interface';

export class RedisSessionStore implements ISessionStoreAdapter {
  private client: Redis;
  private prefix = 'crystal-auth:';

  constructor(redisUrl: string) {
    this.client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
    });
  }

  async connect(): Promise<void> {
    if (this.client.status === 'wait' || this.client.status === 'close') {
      await this.client.connect();
      console.log('✅ Redis session store connected successfully');
    }
  }

  async disconnect(): Promise<void> {
    if (this.client.status !== 'end') {
      await this.client.quit();
      console.log('Redis disconnected');
    }
  }

  async createSession(session: IUserSession): Promise<void> {
    const key = `${this.prefix}session:${session.sessionId}`;
    const ttlSeconds = Math.max(1, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000));
    await this.client.set(key, JSON.stringify(session), 'EX', ttlSeconds);
    
    // Maintain index for user sessions to support deleteUserSessions
    const userIndexKey = `${this.prefix}user-sessions:${session.userId}`;
    await this.client.sadd(userIndexKey, session.sessionId);
    await this.client.expire(userIndexKey, ttlSeconds + 86400); // Expiry slightly longer than session
  }

  async getSession(sessionId: string): Promise<IUserSession | null> {
    const key = `${this.prefix}session:${sessionId}`;
    const data = await this.client.get(key);
    if (!data) return null;
    
    try {
      const parsed = JSON.parse(data);
      return {
        ...parsed,
        createdAt: new Date(parsed.createdAt),
        expiresAt: new Date(parsed.expiresAt),
      };
    } catch {
      return null;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (session) {
      const key = `${this.prefix}session:${sessionId}`;
      const userIndexKey = `${this.prefix}user-sessions:${session.userId}`;
      await Promise.all([
        this.client.del(key),
        this.client.srem(userIndexKey, sessionId),
      ]);
    }
  }

  async deleteUserSessions(userId: string): Promise<void> {
    const userIndexKey = `${this.prefix}user-sessions:${userId}`;
    const sessionIds = await this.client.smembers(userIndexKey);
    if (sessionIds.length > 0) {
      const keys = sessionIds.map(id => `${this.prefix}session:${id}`);
      await Promise.all([
        this.client.del(...keys),
        this.client.del(userIndexKey),
      ]);
    }
  }

  async blacklistToken(token: string, expiresAt: Date): Promise<void> {
    const key = `${this.prefix}blacklist:${token}`;
    const ttlSeconds = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    await this.client.set(key, '1', 'EX', ttlSeconds);
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const key = `${this.prefix}blacklist:${token}`;
    const exists = await this.client.exists(key);
    return exists === 1;
  }

  async incrementRateLimit(key: string, limitWindowMs: number): Promise<{ count: number; resetTime: number }> {
    const redisKey = `${this.prefix}ratelimit:${key}`;
    
    // We execute in transaction or pipeline to ensure atomic increment and expire set
    const pipeline = this.client.pipeline();
    pipeline.incr(redisKey);
    pipeline.ttl(redisKey);
    const results = await pipeline.exec();
    
    if (!results) {
      return { count: 1, resetTime: Date.now() + limitWindowMs };
    }
    
    const count = (results[0][1] as number) || 1;
    let ttlSeconds = (results[1][1] as number) || -1;
    
    // If ttl is not set (i.e. -1, which happens on fresh key creation)
    if (ttlSeconds < 0) {
      const ttlSec = Math.ceil(limitWindowMs / 1000);
      await this.client.expire(redisKey, ttlSec);
      ttlSeconds = ttlSec;
    }
    
    const resetTime = Date.now() + (ttlSeconds * 1000);
    return { count, resetTime };
  }
}

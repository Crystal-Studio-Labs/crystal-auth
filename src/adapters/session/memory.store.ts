import { ISessionStoreAdapter } from '../../interfaces/session.store.interface';
import { IUserSession } from '../../interfaces/user.interface';

export class MemorySessionStore implements ISessionStoreAdapter {
  private sessions = new Map<string, IUserSession>();
  private blacklist = new Map<string, number>();
  private rateLimitMap = new Map<string, { count: number; resetTime: number }>();

  async connect(): Promise<void> {
    // In-memory store doesn't need to establish any connections
  }

  async disconnect(): Promise<void> {
    // In-memory store cleanup
    this.sessions.clear();
    this.blacklist.clear();
    this.rateLimitMap.clear();
  }

  async createSession(session: IUserSession): Promise<void> {
    this.sessions.set(session.sessionId, session);
    // Periodically clean up expired sessions
    this.cleanExpiredSessions();
  }

  async getSession(sessionId: string): Promise<IUserSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    if (session.expiresAt.getTime() < Date.now()) {
      this.sessions.delete(sessionId);
      return null;
    }
    return session;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(sessionId);
      }
    }
  }

  async blacklistToken(token: string, expiresAt: Date): Promise<void> {
    this.blacklist.set(token, expiresAt.getTime());
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const expiresAt = this.blacklist.get(token);
    if (!expiresAt) return false;
    if (expiresAt < Date.now()) {
      this.blacklist.delete(token);
      return false;
    }
    return true;
  }

  async incrementRateLimit(key: string, limitWindowMs: number): Promise<{ count: number; resetTime: number }> {
    const now = Date.now();
    const entry = this.rateLimitMap.get(key);

    if (!entry || entry.resetTime <= now) {
      const resetTime = now + limitWindowMs;
      const val = { count: 1, resetTime };
      this.rateLimitMap.set(key, val);
      return val;
    }

    entry.count += 1;
    return entry;
  }

  private cleanExpiredSessions() {
    const now = Date.now();
    for (const [key, val] of this.sessions.entries()) {
      if (val.expiresAt.getTime() < now) {
        this.sessions.delete(key);
      }
    }
    for (const [key, expiresAt] of this.blacklist.entries()) {
      if (expiresAt < now) {
        this.blacklist.delete(key);
      }
    }
  }
}

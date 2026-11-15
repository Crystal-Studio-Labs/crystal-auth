import { IUserSession } from './user.interface';

export interface ISessionStoreAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  
  // Session operations
  createSession(session: IUserSession): Promise<void>;
  getSession(sessionId: string): Promise<IUserSession | null>;
  deleteSession(sessionId: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
  
  // Token Blacklist operations
  blacklistToken(token: string, expiresAt: Date): Promise<void>;
  isTokenBlacklisted(token: string): Promise<boolean>;
  
  // Rate limiting helper
  incrementRateLimit(key: string, limitWindowMs: number): Promise<{ count: number; resetTime: number }>;
}

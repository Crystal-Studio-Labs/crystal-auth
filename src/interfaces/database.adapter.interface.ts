import { IUser, ISecurityLog } from './user.interface';

export interface IDatabaseAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  
  // User Operations
  findUserById(id: string): Promise<IUser | null>;
  findUserByEmail(email: string): Promise<IUser | null>;
  findUserByUsername(username: string): Promise<IUser | null>;
  findUserByVerificationToken(token: string): Promise<IUser | null>;
  findUserByResetToken(token: string): Promise<IUser | null>;
  
  createUser(user: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<IUser>;
  updateUser(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IUser>;
  deleteUser(id: string): Promise<void>;
  
  // Security Log Operations
  createSecurityLog(log: Omit<ISecurityLog, 'id' | 'createdAt'>): Promise<void>;
  getSecurityLogs(userId?: string, limit?: number): Promise<ISecurityLog[]>;
  
  // Admin Operations
  getAllUsers(limit?: number, offset?: number): Promise<{ users: IUser[]; total: number }>;
}

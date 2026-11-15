import { IDatabaseAdapter } from '../../interfaces/database.adapter.interface';
import { IUser, ISecurityLog } from '../../interfaces/user.interface';
import { AppError } from '../../middleware/error.middleware';

export class MemoryDatabaseAdapter implements IDatabaseAdapter {
  private users = new Map<string, IUser>();
  private logs: ISecurityLog[] = [];

  async connect(): Promise<void> {
    console.log('✅ Memory Database adapter loaded');
  }

  async disconnect(): Promise<void> {
    this.users.clear();
    this.logs = [];
  }

  async findUserById(id: string): Promise<IUser | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const emailLower = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === emailLower) {
        return { ...user };
      }
    }
    return null;
  }

  async findUserByUsername(username: string): Promise<IUser | null> {
    const usernameLower = username.toLowerCase();
    for (const user of this.users.values()) {
      if (user.username.toLowerCase() === usernameLower) {
        return { ...user };
      }
    }
    return null;
  }

  async findUserByVerificationToken(token: string): Promise<IUser | null> {
    for (const user of this.users.values()) {
      if (user.verificationToken === token) {
        return { ...user };
      }
    }
    return null;
  }

  async findUserByResetToken(token: string): Promise<IUser | null> {
    for (const user of this.users.values()) {
      if (user.resetToken === token) {
        return { ...user };
      }
    }
    return null;
  }

  async createUser(user: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const id = Math.random().toString(36).substring(2, 15);
    const newUser: IUser = {
      ...user,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, newUser);
    return { ...newUser };
  }

  async updateUser(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IUser> {
    const user = this.users.get(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    
    const updatedUser: IUser = {
      ...user,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return { ...updatedUser };
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async createSecurityLog(log: Omit<ISecurityLog, 'id' | 'createdAt'>): Promise<void> {
    const newLog: ISecurityLog = {
      ...log,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
    };
    this.logs.unshift(newLog); // Put latest logs first
  }

  async getSecurityLogs(userId?: string, limit = 50): Promise<ISecurityLog[]> {
    let filtered = this.logs;
    if (userId) {
      filtered = filtered.filter(l => l.userId === userId);
    }
    return filtered.slice(0, limit).map(l => ({ ...l }));
  }

  async getAllUsers(limit = 100, offset = 0): Promise<{ users: IUser[]; total: number }> {
    const allUsers = Array.from(this.users.values());
    const paginated = allUsers.slice(offset, offset + limit).map(u => ({ ...u }));
    return {
      users: paginated,
      total: allUsers.length,
    };
  }
}

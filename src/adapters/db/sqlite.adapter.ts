import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import { IDatabaseAdapter } from '../../interfaces/database.adapter.interface';
import { IUser, ISecurityLog, UserRole } from '../../interfaces/user.interface';
import { AppError } from '../../middleware/error.middleware';

export class SQLiteDatabaseAdapter implements IDatabaseAdapter {
  private dbPath: string;
  private db: Database | null = null;

  constructor(dbPath = './auth.db') {
    this.dbPath = dbPath;
  }

  async connect(): Promise<void> {
    if (this.db) return;

    try {
      this.db = await open({
        filename: this.dbPath,
        driver: sqlite3.Database,
      });

      // Enable foreign keys
      await this.db.run('PRAGMA foreign_keys = ON');

      // Create Users table
      await this.db.run(`
        CREATE TABLE IF NOT EXISTS crystal_users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT,
          role TEXT DEFAULT 'user',
          verified INTEGER DEFAULT 0,
          verification_token TEXT,
          verification_token_expiry TEXT,
          reset_token TEXT,
          reset_token_expiry TEXT,
          mfa_enabled INTEGER DEFAULT 0,
          mfa_secret TEXT,
          mfa_backup_codes TEXT,
          login_attempts INTEGER DEFAULT 0,
          lock_until TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Security Logs table
      await this.db.run(`
        CREATE TABLE IF NOT EXISTS crystal_security_logs (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          email TEXT NOT NULL,
          action TEXT NOT NULL,
          ip_address TEXT NOT NULL,
          user_agent TEXT NOT NULL,
          details TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      console.log(`✅ SQLite Database connected successfully at ${this.dbPath}`);
    } catch (error: any) {
      console.error('❌ SQLite connection failure:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      console.log('SQLite database connection closed');
    }
  }

  private getDB(): Database {
    if (!this.db) {
      throw new AppError('SQLite database not initialized. Call connect() first.', 500);
    }
    return this.db;
  }

  private mapDBUser(row: any): IUser | null {
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      password: row.password,
      role: row.role as UserRole,
      verified: row.verified === 1,
      verificationToken: row.verification_token || undefined,
      verificationTokenExpiry: row.verification_token_expiry ? new Date(row.verification_token_expiry) : undefined,
      resetToken: row.reset_token || undefined,
      resetTokenExpiry: row.reset_token_expiry ? new Date(row.reset_token_expiry) : undefined,
      mfaEnabled: row.mfa_enabled === 1,
      mfaSecret: row.mfa_secret || undefined,
      mfaBackupCodes: row.mfa_backup_codes ? JSON.parse(row.mfa_backup_codes) : undefined,
      loginAttempts: row.login_attempts || 0,
      lockUntil: row.lock_until ? new Date(row.lock_until) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findUserById(id: string): Promise<IUser | null> {
    const db = this.getDB();
    const row = await db.get('SELECT * FROM crystal_users WHERE id = ?', id);
    return this.mapDBUser(row);
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const db = this.getDB();
    const row = await db.get('SELECT * FROM crystal_users WHERE email = ?', email.toLowerCase());
    return this.mapDBUser(row);
  }

  async findUserByUsername(username: string): Promise<IUser | null> {
    const db = this.getDB();
    const row = await db.get('SELECT * FROM crystal_users WHERE username = ?', username);
    return this.mapDBUser(row);
  }

  async findUserByVerificationToken(token: string): Promise<IUser | null> {
    const db = this.getDB();
    const row = await db.get('SELECT * FROM crystal_users WHERE verification_token = ?', token);
    return this.mapDBUser(row);
  }

  async findUserByResetToken(token: string): Promise<IUser | null> {
    const db = this.getDB();
    const row = await db.get('SELECT * FROM crystal_users WHERE reset_token = ?', token);
    return this.mapDBUser(row);
  }

  async createUser(user: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const db = this.getDB();
    const id = Math.random().toString(36).substring(2, 15);
    const nowIso = new Date().toISOString();

    await db.run(
      `INSERT INTO crystal_users (
        id, username, email, password, role, verified, 
        verification_token, verification_token_expiry, 
        mfa_enabled, mfa_secret, mfa_backup_codes, login_attempts,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.username,
        user.email.toLowerCase(),
        user.password || null,
        user.role,
        user.verified ? 1 : 0,
        user.verificationToken || null,
        user.verificationTokenExpiry ? user.verificationTokenExpiry.toISOString() : null,
        user.mfaEnabled ? 1 : 0,
        user.mfaSecret || null,
        user.mfaBackupCodes ? JSON.stringify(user.mfaBackupCodes) : null,
        user.loginAttempts,
        nowIso,
        nowIso,
      ]
    );

    const created = await this.findUserById(id);
    if (!created) {
      throw new AppError('Failed to create SQLite user account', 500);
    }
    return created;
  }

  async updateUser(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IUser> {
    const db = this.getDB();
    const fields: string[] = [];
    const values: any[] = [];

    // Map JS properties to SQL columns
    const mappings: Record<string, string> = {
      username: 'username',
      email: 'email',
      password: 'password',
      role: 'role',
      verified: 'verified',
      verificationToken: 'verification_token',
      verificationTokenExpiry: 'verification_token_expiry',
      resetToken: 'reset_token',
      resetTokenExpiry: 'reset_token_expiry',
      mfaEnabled: 'mfa_enabled',
      mfaSecret: 'mfa_secret',
      mfaBackupCodes: 'mfa_backup_codes',
      loginAttempts: 'login_attempts',
      lockUntil: 'lock_until',
    };

    for (const [key, val] of Object.entries(updates)) {
      const col = mappings[key];
      if (col) {
        fields.push(`${col} = ?`);
        if (key === 'verified' || key === 'mfaEnabled') {
          values.push(val ? 1 : 0);
        } else if (key === 'mfaBackupCodes') {
          values.push(val ? JSON.stringify(val) : null);
        } else if (val instanceof Date) {
          values.push(val.toISOString());
        } else {
          values.push(val ?? null);
        }
      }
    }

    if (fields.length > 0) {
      fields.push('updated_at = ?');
      values.push(new Date().toISOString());
      
      values.push(id); // for WHERE clause
      const query = `UPDATE crystal_users SET ${fields.join(', ')} WHERE id = ?`;
      await db.run(query, values);
    }

    const updated = await this.findUserById(id);
    if (!updated) {
      throw new AppError('User account not found', 404);
    }
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    const db = this.getDB();
    await db.run('DELETE FROM crystal_users WHERE id = ?', id);
  }

  async createSecurityLog(log: Omit<ISecurityLog, 'id' | 'createdAt'>): Promise<void> {
    const db = this.getDB();
    const id = Math.random().toString(36).substring(2, 15);
    const nowIso = new Date().toISOString();

    await db.run(
      `INSERT INTO crystal_security_logs (
        id, user_id, email, action, ip_address, user_agent, details, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, log.userId, log.email, log.action, log.ipAddress, log.userAgent, log.details || null, nowIso]
    );
  }

  async getSecurityLogs(userId?: string, limit = 50): Promise<ISecurityLog[]> {
    const db = this.getDB();
    let rows: any[];
    
    if (userId) {
      rows = await db.all(
        'SELECT * FROM crystal_security_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
        [userId, limit]
      );
    } else {
      rows = await db.all(
        'SELECT * FROM crystal_security_logs ORDER BY created_at DESC LIMIT ?',
        [limit]
      );
    }

    return rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      email: row.email,
      action: row.action,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      details: row.details || undefined,
      createdAt: new Date(row.created_at),
    }));
  }

  async getAllUsers(limit = 100, offset = 0): Promise<{ users: IUser[]; total: number }> {
    const db = this.getDB();
    const [rows, countRow] = await Promise.all([
      db.all('SELECT * FROM crystal_users ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]),
      db.get('SELECT COUNT(*) as count FROM crystal_users'),
    ]);

    return {
      users: rows.map((row) => this.mapDBUser(row) as IUser),
      total: countRow?.count || 0,
    };
  }
}

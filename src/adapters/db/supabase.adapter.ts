import { IDatabaseAdapter } from '../../interfaces/database.adapter.interface';
import { IUser, ISecurityLog, UserRole } from '../../interfaces/user.interface';
import { AppError } from '../../middleware/error.middleware';

export class SupabaseDatabaseAdapter implements IDatabaseAdapter {
  private url: string;
  private key: string;
  private headers: Record<string, string>;

  constructor(supabaseUrl: string, serviceRoleKey: string) {
    this.url = supabaseUrl.replace(/\/$/, '');
    this.key = serviceRoleKey;
    this.headers = {
      'apikey': serviceRoleKey,
      'Authorization': `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
    };
  }

  async connect(): Promise<void> {
    // Supabase works via HTTP API, check connectivity with a health check request
    try {
      const res = await fetch(`${this.url}/rest/v1/`, {
        method: 'GET',
        headers: { apikey: this.key },
      });
      if (res.status >= 400 && res.status !== 401 && res.status !== 404) {
        throw new Error(`Supabase returned status ${res.status}`);
      }
      console.log('✅ Supabase adapter initialized and verified');
    } catch (error: any) {
      console.warn('⚠️ Supabase connection verification failed. Make sure your URL and credentials are correct.', error.message);
    }
  }

  async disconnect(): Promise<void> {
    // HTTP adapter, no active connections to close
  }

  private mapDBUser(row: any): IUser | null {
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      password: row.password,
      role: row.role as UserRole,
      verified: row.verified,
      verificationToken: row.verification_token,
      verificationTokenExpiry: row.verification_token_expiry ? new Date(row.verification_token_expiry) : undefined,
      resetToken: row.reset_token,
      resetTokenExpiry: row.reset_token_expiry ? new Date(row.reset_token_expiry) : undefined,
      mfaEnabled: row.mfa_enabled ?? false,
      mfaSecret: row.mfa_secret,
      mfaBackupCodes: row.mfa_backup_codes,
      loginAttempts: row.login_attempts ?? 0,
      lockUntil: row.lock_until ? new Date(row.lock_until) : undefined,
      createdAt: new Date(row.created_at || row.createdAt),
      updatedAt: new Date(row.updated_at || row.updatedAt),
    };
  }

  private mapUserToDB(user: Partial<IUser>): any {
    const row: any = {};
    if (user.username !== undefined) row.username = user.username;
    if (user.email !== undefined) row.email = user.email;
    if (user.password !== undefined) row.password = user.password;
    if (user.role !== undefined) row.role = user.role;
    if (user.verified !== undefined) row.verified = user.verified;
    if (user.verificationToken !== undefined) row.verification_token = user.verificationToken;
    if (user.verificationTokenExpiry !== undefined) row.verification_token_expiry = user.verificationTokenExpiry?.toISOString();
    if (user.resetToken !== undefined) row.reset_token = user.resetToken;
    if (user.resetTokenExpiry !== undefined) row.reset_token_expiry = user.resetTokenExpiry?.toISOString();
    if (user.mfaEnabled !== undefined) row.mfa_enabled = user.mfaEnabled;
    if (user.mfaSecret !== undefined) row.mfa_secret = user.mfaSecret;
    if (user.mfaBackupCodes !== undefined) row.mfa_backup_codes = user.mfaBackupCodes;
    if (user.loginAttempts !== undefined) row.login_attempts = user.loginAttempts;
    if (user.lockUntil !== undefined) row.lock_until = user.lockUntil?.toISOString();
    return row;
  }

  private async request(path: string, options: RequestInit = {}): Promise<any> {
    const res = await fetch(`${this.url}/rest/v1/${path}`, {
      ...options,
      headers: {
        ...this.headers,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      let msg = text;
      try {
        const json = JSON.parse(text);
        msg = json.message || json.hint || text;
      } catch {}
      throw new AppError(`Supabase API Error: ${msg}`, res.status === 404 ? 404 : 500);
    }

    if (res.status === 204) {
      return null;
    }

    return await res.json();
  }

  async findUserById(id: string): Promise<IUser | null> {
    const rows = await this.request(`crystal_users?id=eq.${id}&select=*`);
    return rows.length > 0 ? this.mapDBUser(rows[0]) : null;
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const rows = await this.request(`crystal_users?email=eq.${encodeURIComponent(email)}&select=*`);
    return rows.length > 0 ? this.mapDBUser(rows[0]) : null;
  }

  async findUserByUsername(username: string): Promise<IUser | null> {
    const rows = await this.request(`crystal_users?username=eq.${encodeURIComponent(username)}&select=*`);
    return rows.length > 0 ? this.mapDBUser(rows[0]) : null;
  }

  async findUserByVerificationToken(token: string): Promise<IUser | null> {
    const rows = await this.request(`crystal_users?verification_token=eq.${token}&select=*`);
    return rows.length > 0 ? this.mapDBUser(rows[0]) : null;
  }

  async findUserByResetToken(token: string): Promise<IUser | null> {
    const rows = await this.request(`crystal_users?reset_token=eq.${token}&select=*`);
    return rows.length > 0 ? this.mapDBUser(rows[0]) : null;
  }

  async createUser(user: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const row = this.mapUserToDB(user);
    const rows = await this.request('crystal_users', {
      method: 'POST',
      body: JSON.stringify(row),
    });
    if (!rows || rows.length === 0) {
      throw new AppError('Failed to create user in Supabase database', 500);
    }
    return this.mapDBUser(rows[0])!;
  }

  async updateUser(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IUser> {
    const row = this.mapUserToDB(updates);
    const rows = await this.request(`crystal_users?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(row),
    });
    if (!rows || rows.length === 0) {
      throw new AppError('User not found or update failed', 404);
    }
    return this.mapDBUser(rows[0])!;
  }

  async deleteUser(id: string): Promise<void> {
    await this.request(`crystal_users?id=eq.${id}`, {
      method: 'DELETE',
    });
  }

  async createSecurityLog(log: Omit<ISecurityLog, 'id' | 'createdAt'>): Promise<void> {
    const row = {
      user_id: log.userId,
      email: log.email,
      action: log.action,
      ip_address: log.ipAddress,
      user_agent: log.userAgent,
      details: log.details,
    };
    await this.request('crystal_security_logs', {
      method: 'POST',
      body: JSON.stringify(row),
    });
  }

  async getSecurityLogs(userId?: string, limit = 50): Promise<ISecurityLog[]> {
    let query = `crystal_security_logs?select=*&order=created_at.desc&limit=${limit}`;
    if (userId) {
      query += `&user_id=eq.${userId}`;
    }
    const rows = await this.request(query);
    return rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      email: row.email,
      action: row.action,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      details: row.details,
      createdAt: new Date(row.created_at),
    }));
  }

  async getAllUsers(limit = 100, offset = 0): Promise<{ users: IUser[]; total: number }> {
    // Get users and count total via HTTP range header
    const res = await fetch(`${this.url}/rest/v1/crystal_users?select=*&order=created_at.desc`, {
      method: 'GET',
      headers: {
        ...this.headers,
        'Range': `${offset}-${offset + limit - 1}`,
        'Prefer': 'count=exact',
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new AppError(`Supabase API Error fetching all users: ${text}`, 500);
    }

    const rows = (await res.json()) as any;
    const contentRange = res.headers.get('content-range'); // e.g. "0-9/100"
    let total = rows.length;
    if (contentRange) {
      const parts = contentRange.split('/');
      if (parts.length > 1) {
        total = parseInt(parts[1], 10);
      }
    }

    return {
      users: rows.map((row: any) => this.mapDBUser(row) as IUser),
      total,
    };
  }
}

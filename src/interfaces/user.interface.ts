export type UserRole = 'user' | 'admin' | 'moderator';

export interface IUser {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: UserRole;
  verified: boolean;
  verificationToken?: string;
  verificationTokenExpiry?: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
  
  // Advanced Security Features
  mfaEnabled: boolean;
  mfaSecret?: string;
  mfaBackupCodes?: string[];
  
  // Account Lockout
  loginAttempts: number;
  lockUntil?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface ISecurityLog {
  id: string;
  userId: string;
  email: string;
  action: string; // 'login_success', 'login_failed', 'register', 'mfa_enabled', 'mfa_disabled', 'password_reset_request', 'password_reset_success', 'account_lockout'
  ipAddress: string;
  userAgent: string;
  details?: string;
  createdAt: Date;
}

export interface IUserSession {
  sessionId: string;
  userId: string;
  email: string;
  role: UserRole;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
}

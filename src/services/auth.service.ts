import { getConfig } from '../config/crystal.config';
import { IUser, UserRole } from '../interfaces/user.interface';
import { AppError } from '../middleware/error.middleware';
import { tokenService, TokenPayload } from './token.service';
import { emailService } from './email.service';
import { mfaService } from './mfa.service';
import { hashPassword, hashToken, comparePassword, generateRandomToken } from '../utils/hash';
import crypto from 'crypto';

export class AuthService {
  async register(input: any, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    // Check if user already exists
    const [existingEmail, existingUser] = await Promise.all([
      db.findUserByEmail(input.email),
      db.findUserByUsername(input.username),
    ]);

    if (existingEmail) {
      throw new AppError('Email already registered', 409);
    }
    if (existingUser) {
      throw new AppError('Username already taken', 409);
    }

    // Generate verification token
    const verificationToken = tokenService.generateVerificationToken();
    const verificationTokenExpiry = new Date(Date.now() + (config.verificationTokenExpiry || 86400000));

    // Hash password
    const hashedPassword = await hashPassword(input.password);

    // Create user in DB
    const user = await db.createUser({
      username: input.username,
      email: input.email.toLowerCase(),
      password: hashedPassword,
      role: 'user',
      verified: false,
      verificationToken,
      verificationTokenExpiry,
      mfaEnabled: false,
      loginAttempts: 0,
    });

    // Send email verification link
    try {
      await emailService.sendVerificationEmail(user.email, verificationToken);
      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: 'register',
        ipAddress: ip,
        userAgent: ua,
        details: 'User registered, verification email sent',
      });
    } catch (error) {
      // Rollback user creation if something goes wrong
      await db.deleteUser(user.id);
      throw new AppError('Failed to send verification email. Registration rolled back.', 500);
    }

    return { message: 'Registration successful. Please check your email to verify your account.' };
  }

  async verifyEmail(token: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const user = await db.findUserByVerificationToken(token);
    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    // Check expiry
    if (user.verificationTokenExpiry && user.verificationTokenExpiry.getTime() < Date.now()) {
      throw new AppError('Verification token has expired. Please register again or request resend.', 400);
    }

    await db.updateUser(user.id, {
      verified: true,
      verificationToken: undefined,
      verificationTokenExpiry: undefined,
    });

    await db.createSecurityLog({
      userId: user.id,
      email: user.email,
      action: 'verify_email_success',
      ipAddress: ip,
      userAgent: ua,
      details: 'Email successfully verified',
    });

    return { message: 'Email verified successfully. You can now login.' };
  }

  async login(input: any, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;
    const sessionStore = config.sessionStore;

    const user = await db.findUserByEmail(input.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Check Account Lockout
    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      const minutesRemaining = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      
      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: 'login_locked_attempt',
        ipAddress: ip,
        userAgent: ua,
        details: `Failed login attempt on locked account. Lock expires in ${minutesRemaining} mins.`,
      });

      throw new AppError(`Account is temporarily locked. Try again in ${minutesRemaining} minutes.`, 401);
    }

    // Compare passwords
    const isPasswordValid = user.password ? await comparePassword(input.password, user.password) : false;
    
    if (!isPasswordValid) {
      // Lockout policies
      const nextAttempts = user.loginAttempts + 1;
      const maxAttempts = config.lockoutMaxAttempts || 5;
      const updates: Partial<IUser> = { loginAttempts: nextAttempts };
      let locked = false;

      if (nextAttempts >= maxAttempts) {
        updates.lockUntil = new Date(Date.now() + (config.lockoutDurationMs || 900000)); // 15 mins
        updates.loginAttempts = 0; // Reset attempts after locking
        locked = true;
      }

      await db.updateUser(user.id, updates);

      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: locked ? 'account_lockout' : 'login_failed',
        ipAddress: ip,
        userAgent: ua,
        details: locked 
          ? `Account locked due to ${maxAttempts} failed login attempts.` 
          : `Failed login attempt. Attempt ${nextAttempts} of ${maxAttempts}.`,
      });

      if (locked) {
        throw new AppError(`Too many failed attempts. Your account has been locked for 15 minutes.`, 401);
      } else {
        throw new AppError('Invalid email or password', 401);
      }
    }

    // Check email verification status
    if (!user.verified) {
      throw new AppError('Please verify your email before logging in', 401);
    }

    // Reset login attempts on success
    if (user.loginAttempts > 0 || user.lockUntil) {
      await db.updateUser(user.id, { loginAttempts: 0, lockUntil: undefined });
    }

    // Check Multi-factor Authentication status
    if (user.mfaEnabled) {
      // Issue a short-lived token to complete MFA validation
      const mfaToken = crypto.randomBytes(32).toString('hex');
      const mfaSessionPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        purpose: '2fa_login',
      };
      
      // Store MFA session cache (expires in 5 minutes)
      const expiresAt = new Date(Date.now() + 300000); // 5 mins
      await sessionStore.createSession({
        sessionId: mfaToken,
        userId: user.id,
        email: user.email,
        role: user.role,
        ipAddress: ip,
        userAgent: ua,
        createdAt: new Date(),
        expiresAt,
      });

      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: 'login_mfa_required',
        ipAddress: ip,
        userAgent: ua,
        details: 'Password accepted. Two-factor authentication required.',
      });

      return {
        requiresMfa: true,
        mfaToken,
      };
    }

    // Standard Login flow without MFA
    const sessionId = generateRandomToken();
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId,
    };

    const tokens = tokenService.generateTokenPair(tokenPayload);

    // Save session in Session Cache Store
    const jwtRefreshExpiresIn = config.jwtRefreshExpiresIn || '7d';
    const parsedDays = parseInt(jwtRefreshExpiresIn) || 7;
    const sessionExpiresAt = new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);

    await sessionStore.createSession({
      sessionId,
      userId: user.id,
      email: user.email,
      role: user.role,
      ipAddress: ip,
      userAgent: ua,
      createdAt: new Date(),
      expiresAt: sessionExpiresAt,
    });

    await db.createSecurityLog({
      userId: user.id,
      email: user.email,
      action: 'login_success',
      ipAddress: ip,
      userAgent: ua,
      details: 'User logged in successfully',
    });

    return {
      requiresMfa: false,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      tokens,
    };
  }

  async verifyMfaLogin(mfaToken: string, code: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;
    const sessionStore = config.sessionStore;

    // Retrieve temporary MFA session
    const mfaSession = await sessionStore.getSession(mfaToken);
    if (!mfaSession) {
      throw new AppError('MFA verification session has expired or is invalid.', 401);
    }

    // Fetch user details (including mfaSecret & backupCodes)
    const user = await db.findUserById(mfaSession.userId);
    if (!user || !user.mfaEnabled || !user.mfaSecret) {
      throw new AppError('MFA is not enabled for this user.', 400);
    }

    // Verify code
    let codeValid = mfaService.verifyCode(code, user.mfaSecret);
    let usedBackup = false;

    // Check backup codes if TOTP fails
    if (!codeValid && user.mfaBackupCodes && user.mfaBackupCodes.includes(code)) {
      codeValid = true;
      usedBackup = true;
      // Remove used backup code
      const remainingCodes = user.mfaBackupCodes.filter(c => c !== code);
      await db.updateUser(user.id, { mfaBackupCodes: remainingCodes });
    }

    if (!codeValid) {
      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: 'login_mfa_failed',
        ipAddress: ip,
        userAgent: ua,
        details: 'Incorrect MFA token/code supplied.',
      });
      throw new AppError('Invalid MFA authentication code', 401);
    }

    // Clean up temporary MFA token session
    await sessionStore.deleteSession(mfaToken);

    // Issue real tokens
    const sessionId = generateRandomToken();
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId,
    };

    const tokens = tokenService.generateTokenPair(tokenPayload);

    // Save final login session
    const jwtRefreshExpiresIn = config.jwtRefreshExpiresIn || '7d';
    const parsedDays = parseInt(jwtRefreshExpiresIn) || 7;
    const sessionExpiresAt = new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);

    await sessionStore.createSession({
      sessionId,
      userId: user.id,
      email: user.email,
      role: user.role,
      ipAddress: ip,
      userAgent: ua,
      createdAt: new Date(),
      expiresAt: sessionExpiresAt,
    });

    await db.createSecurityLog({
      userId: user.id,
      email: user.email,
      action: 'login_mfa_success',
      ipAddress: ip,
      userAgent: ua,
      details: usedBackup ? 'User logged in successfully using 2FA backup code' : 'User logged in successfully using 2FA token',
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      tokens,
    };
  }

  async oauthLogin(oauthProfile: any, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;
    const sessionStore = config.sessionStore;

    let user = await db.findUserByEmail(oauthProfile.email);
    let isNewUser = false;

    if (!user) {
      // Automatically register oauth user with high entropy random password
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await hashPassword(randomPassword);

      user = await db.createUser({
        username: oauthProfile.username,
        email: oauthProfile.email,
        password: hashedPassword,
        role: 'user',
        verified: true, // OAuth providers verify emails
        mfaEnabled: false,
        loginAttempts: 0,
      });
      isNewUser = true;
    }

    // Generate session
    const sessionId = generateRandomToken();
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId,
    };

    const tokens = tokenService.generateTokenPair(tokenPayload);

    // Cache active session
    const jwtRefreshExpiresIn = config.jwtRefreshExpiresIn || '7d';
    const parsedDays = parseInt(jwtRefreshExpiresIn) || 7;
    const sessionExpiresAt = new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);

    await sessionStore.createSession({
      sessionId,
      userId: user.id,
      email: user.email,
      role: user.role,
      ipAddress: ip,
      userAgent: ua,
      createdAt: new Date(),
      expiresAt: sessionExpiresAt,
    });

    await db.createSecurityLog({
      userId: user.id,
      email: user.email,
      action: isNewUser ? 'oauth_register_success' : 'oauth_login_success',
      ipAddress: ip,
      userAgent: ua,
      details: `Logged in via OAuth: ${oauthProfile.provider} (ID: ${oauthProfile.providerId})`,
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      tokens,
    };
  }

  async forgotPassword(email: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const user = await db.findUserByEmail(email);
    // Generic response to prevent user email enumeration
    const successMsg = { message: 'If an account with that email exists, a password reset link has been sent.' };
    
    if (!user) {
      return successMsg;
    }

    const resetToken = tokenService.generateResetToken();
    const hashedResetToken = hashToken(resetToken);
    const resetTokenExpiry = new Date(Date.now() + (config.resetTokenExpiry || 3600000)); // 1h

    await db.updateUser(user.id, {
      resetToken: hashedResetToken,
      resetTokenExpiry,
    });

    try {
      await emailService.sendPasswordResetEmail(user.email, resetToken);
      await db.createSecurityLog({
        userId: user.id,
        email: user.email,
        action: 'password_reset_request',
        ipAddress: ip,
        userAgent: ua,
        details: 'Password reset link sent',
      });
    } catch (error) {
      await db.updateUser(user.id, {
        resetToken: undefined,
        resetTokenExpiry: undefined,
      });
      throw new AppError('Failed to send password reset email.', 500);
    }

    return successMsg;
  }

  async resetPassword(token: string, newPw: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const hashedToken = hashToken(token);
    const user = await db.findUserByResetToken(hashedToken);

    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry.getTime() < Date.now()) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const hashedPassword = await hashPassword(newPw);

    await db.updateUser(user.id, {
      password: hashedPassword,
      resetToken: undefined,
      resetTokenExpiry: undefined,
      loginAttempts: 0, // Reset lock attempts on password reset
      lockUntil: undefined,
    });

    await db.createSecurityLog({
      userId: user.id,
      email: user.email,
      action: 'password_reset_success',
      ipAddress: ip,
      userAgent: ua,
      details: 'Password reset successfully completed',
    });

    return { message: 'Password reset successful. You can now login with your new password.' };
  }

  async refreshToken(refreshToken: string) {
    const config = getConfig();
    const db = config.database;

    const payload = await tokenService.verifyRefreshToken(refreshToken);
    if (!payload) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await db.findUserById(payload.userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const newAccessToken = tokenService.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { accessToken: newAccessToken };
  }

  async enable2FA(userId: string, passwordConfirm: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const user = await db.findUserById(userId);
    if (!user || !user.password) {
      throw new AppError('User not found', 404);
    }

    // Confirm password
    const isPasswordValid = await comparePassword(passwordConfirm, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid password credentials', 401);
    }

    // Generate TOTP secret
    const { secret, otpauthUrl } = mfaService.generateSecret(user.email);
    const backupCodes = mfaService.generateBackupCodes();

    // Temporarily save secret (unverified)
    await db.updateUser(userId, {
      mfaSecret: secret,
      mfaBackupCodes: backupCodes,
      mfaEnabled: false, // Wait until verified to enable
    });

    const qrCode = await mfaService.generateQRCode(otpauthUrl);

    return {
      secret,
      qrCode,
      backupCodes,
    };
  }

  async verifyAndEnable2FA(userId: string, code: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const user = await db.findUserById(userId);
    if (!user || !user.mfaSecret) {
      throw new AppError('MFA setup has not been initialized. Request secret first.', 400);
    }

    const isCodeValid = mfaService.verifyCode(code, user.mfaSecret);
    if (!isCodeValid) {
      throw new AppError('Invalid authentication code', 400);
    }

    await db.updateUser(userId, { mfaEnabled: true });

    await db.createSecurityLog({
      userId,
      email: user.email,
      action: 'mfa_enabled',
      ipAddress: ip,
      userAgent: ua,
      details: 'Two-factor authentication successfully enabled',
    });

    return { message: 'Two-factor authentication enabled successfully.' };
  }

  async disable2FA(userId: string, code: string, passwordConfirm: string, ip: string, ua: string) {
    const config = getConfig();
    const db = config.database;

    const user = await db.findUserById(userId);
    if (!user || !user.mfaEnabled || !user.mfaSecret || !user.password) {
      throw new AppError('MFA is not enabled on this account.', 400);
    }

    // Validate password
    const isPasswordValid = await comparePassword(passwordConfirm, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid password credentials', 401);
    }

    // Validate code
    const isCodeValid = mfaService.verifyCode(code, user.mfaSecret);
    if (!isCodeValid) {
      throw new AppError('Invalid authentication code', 400);
    }

    await db.updateUser(userId, {
      mfaEnabled: false,
      mfaSecret: undefined,
      mfaBackupCodes: undefined,
    });

    await db.createSecurityLog({
      userId,
      email: user.email,
      action: 'mfa_disabled',
      ipAddress: ip,
      userAgent: ua,
      details: 'Two-factor authentication disabled',
    });

    return { message: 'Two-factor authentication disabled successfully.' };
  }
}

export const authService = new AuthService();

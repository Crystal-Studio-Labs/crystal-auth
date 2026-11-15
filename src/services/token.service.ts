import jwt from 'jsonwebtoken';
import { getConfig } from '../config/crystal.config';
import { generateRandomToken } from '../utils/hash';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  sessionId?: string; // Cacheable session identification
  [key: string]: any;
}

export class TokenService {
  generateAccessToken(payload: TokenPayload): string {
    const config = getConfig();
    return jwt.sign({ ...payload }, config.jwtSecret, {
      expiresIn: (config.jwtExpiresIn || '15m') as any,
    });
  }

  generateRefreshToken(payload: TokenPayload): string {
    const config = getConfig();
    return jwt.sign({ ...payload }, config.jwtSecret, {
      expiresIn: (config.jwtRefreshExpiresIn || '7d') as any,
    });
  }

  generateTokenPair(payload: TokenPayload) {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const config = getConfig();
      
      // Check if session store marks this token as blacklisted
      const isBlacklisted = await config.sessionStore.isTokenBlacklisted(token);
      if (isBlacklisted) return null;

      const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;
      
      // If session caching is enabled, check if the session is still active
      if (decoded.sessionId) {
        const session = await config.sessionStore.getSession(decoded.sessionId);
        if (!session) return null; // Session revoked
      }

      return decoded;
    } catch (error) {
      return null;
    }
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
      const config = getConfig();
      
      // Check if session store marks this token as blacklisted
      const isBlacklisted = await config.sessionStore.isTokenBlacklisted(token);
      if (isBlacklisted) return null;

      const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  generateVerificationToken(): string {
    return generateRandomToken();
  }

  generateResetToken(): string {
    return generateRandomToken();
  }
}

export const tokenService = new TokenService();

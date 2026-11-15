import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';
import { tokenService, TokenPayload } from '../services/token.service';

// Extend Express Request namespace to include parsed user payload
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export async function protect(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided. Please authenticate.', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Verify accessToken (handles blacklisting & revoked session checks inside tokenService)
    const payload = await tokenService.verifyAccessToken(token);
    if (!payload) {
      throw new AppError('Invalid or expired token', 401);
    }

    // Attach user information to request
    req.user = payload;
    next();
  } catch (error) {
    next(error);
  }
}

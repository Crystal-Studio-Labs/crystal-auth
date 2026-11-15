import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      const result = await authService.register(req.body, ip, ua);
      
      res.status(201).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      const result = await authService.verifyEmail(token, ip, ua);
      
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      const result = await authService.login(req.body, ip, ua);
      
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      const result = await authService.forgotPassword(email, ip, ua);
      
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      const result = await authService.resetPassword(token, password, ip, ua);
      
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Two-Factor Authentication Endpoints

  async enable2FA(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { password } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      
      const result = await authService.enable2FA(userId, password, ip, ua);
      
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async verify2FA(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { code } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      
      const result = await authService.verifyAndEnable2FA(userId, code, ip, ua);
      
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async disable2FA(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { code, password } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      
      const result = await authService.disable2FA(userId, code, password, ip, ua);
      
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async verify2FALogin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { mfaToken, code } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';
      
      const result = await authService.verifyMfaLogin(mfaToken, code, ip, ua);
      
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();

import { Request, Response, NextFunction } from 'express';
import { oauthService } from '../services/oauth.service';
import { authService } from '../services/auth.service';
import { getConfig } from '../config/crystal.config';

export class OAuthController {
  // Google OAuth Flow Callback
  async googleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';

      // 1. Verify code and fetch profile from Google API
      const profile = await oauthService.verifyGoogleToken(code);

      // 2. Perform authentication/registration logic via authService
      const result = await authService.oauthLogin(profile, ip, ua);

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // GitHub OAuth Flow Callback
  async githubCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const ua = req.headers['user-agent'] || 'unknown';

      // 1. Verify code and fetch profile from GitHub API
      const profile = await oauthService.verifyGitHubToken(code);

      // 2. Perform authentication/registration logic via authService
      const result = await authService.oauthLogin(profile, ip, ua);

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Redirect Helpers (Optional utility for users)
  async redirectToGoogle(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const config = getConfig();
      const google = config.oauth?.google;
      if (!google) {
        res.status(500).json({ status: 'error', message: 'Google OAuth not configured' });
        return;
      }
      const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${google.clientId}&redirect_uri=${encodeURIComponent(google.redirectUri)}&response_type=code&scope=email%20profile`;
      res.redirect(url);
    } catch (error) {
      next(error);
    }
  }

  async redirectToGitHub(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const config = getConfig();
      const github = config.oauth?.github;
      if (!github) {
        res.status(500).json({ status: 'error', message: 'GitHub OAuth not configured' });
        return;
      }
      const url = `https://github.com/login/oauth/authorize?client_id=${github.clientId}&redirect_uri=${encodeURIComponent(github.redirectUri)}&scope=user:email`;
      res.redirect(url);
    } catch (error) {
      next(error);
    }
  }
}

export const oauthController = new OAuthController();

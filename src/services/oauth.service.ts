import { getConfig } from '../config/crystal.config';
import { AppError } from '../middleware/error.middleware';

export interface OAuthUserProfile {
  email: string;
  username: string;
  provider: 'google' | 'github';
  providerId: string;
}

export class OAuthService {
  async verifyGoogleToken(code: string): Promise<OAuthUserProfile> {
    const config = getConfig();
    const googleConfig = config.oauth?.google;

    if (!googleConfig) {
      throw new AppError('Google OAuth is not configured on this server.', 500);
    }

    try {
      // Exchange authorization code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          client_id: googleConfig.clientId,
          client_secret: googleConfig.clientSecret,
          redirect_uri: googleConfig.redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = (await tokenResponse.json()) as any;
      if (!tokenResponse.ok) {
        throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange Google OAuth code');
      }

      const accessToken = tokenData.access_token;

      // Fetch user profile info
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const userData = (await userResponse.json()) as any;
      if (!userResponse.ok) {
        throw new Error(userData.error?.message || 'Failed to fetch Google user profile');
      }

      if (!userData.email) {
        throw new Error('Google OAuth profile did not provide an email address');
      }

      return {
        email: userData.email,
        username: userData.name || userData.email.split('@')[0],
        provider: 'google',
        providerId: userData.id,
      };
    } catch (error: any) {
      throw new AppError(`Google OAuth failed: ${error.message}`, 400);
    }
  }

  async verifyGitHubToken(code: string): Promise<OAuthUserProfile> {
    const config = getConfig();
    const githubConfig = config.oauth?.github;

    if (!githubConfig) {
      throw new AppError('GitHub OAuth is not configured on this server.', 500);
    }

    try {
      // Exchange authorization code for token
      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          code,
          client_id: githubConfig.clientId,
          client_secret: githubConfig.clientSecret,
          redirect_uri: githubConfig.redirectUri,
        }),
      });

      const tokenData = (await tokenResponse.json()) as any;
      if (!tokenResponse.ok || tokenData.error) {
        throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange GitHub OAuth code');
      }

      const accessToken = tokenData.access_token;

      // Fetch user profile
      const userResponse = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${accessToken}`,
          'User-Agent': 'crystal-auth-service',
        },
      });

      const userData = (await userResponse.json()) as any;
      if (!userResponse.ok) {
        throw new Error('Failed to fetch GitHub user profile');
      }

      // If email is null (due to privacy settings), fetch emails list
      let email = userData.email;
      if (!email) {
        const emailsResponse = await fetch('https://api.github.com/user/emails', {
          headers: {
            'Authorization': `token ${accessToken}`,
            'User-Agent': 'crystal-auth-service',
          },
        });
        if (emailsResponse.ok) {
          const emails = (await emailsResponse.json()) as any;
          // Find primary email
          const primaryEmailObj = emails.find((e: any) => e.primary);
          email = primaryEmailObj ? primaryEmailObj.email : emails[0]?.email;
        }
      }

      if (!email) {
        throw new Error('GitHub OAuth profile did not provide an email address');
      }

      return {
        email,
        username: userData.login || email.split('@')[0],
        provider: 'github',
        providerId: String(userData.id),
      };
    } catch (error: any) {
      throw new AppError(`GitHub OAuth failed: ${error.message}`, 400);
    }
  }
}

export const oauthService = new OAuthService();

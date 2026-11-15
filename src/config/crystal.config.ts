import { IDatabaseAdapter } from '../interfaces/database.adapter.interface';
import { ISessionStoreAdapter } from '../interfaces/session.store.interface';
import { AppError } from '../middleware/error.middleware';

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface CrystalAuthOptions {
  // Database Configuration (either pass adapter or mongoUri/supabaseUrl for built-in adapters)
  database?: IDatabaseAdapter;
  mongoUri?: string;
  supabaseUrl?: string;
  supabaseKey?: string;
  sqlitePath?: string;

  // Session / Token Cache (either pass adapter or redisUrl for built-in Redis adapter)
  sessionStore?: ISessionStoreAdapter;
  redisUrl?: string;

  // JWT configuration
  jwtSecret: string;
  jwtExpiresIn?: string; // e.g. '15m'
  jwtRefreshExpiresIn?: string; // e.g. '7d'

  // Service Configurations
  emailService?: EmailConfig;
  baseUrl?: string; // e.g. 'http://localhost:3000'
  
  // Security Policies
  verificationTokenExpiry?: number; // ms, default 24h
  resetTokenExpiry?: number; // ms, default 1h
  bcryptSaltRounds?: number; // default 12
  
  // Account Lockout
  lockoutMaxAttempts?: number; // default 5
  lockoutDurationMs?: number; // ms, default 15 minutes

  // Rate Limiting
  rateLimitingEnabled?: boolean; // default false
  rateLimitingWindowMs?: number; // default 15 mins
  rateLimitingMaxRequests?: number; // default 100

  // Multi-Factor Authentication
  mfaAppName?: string; // default 'Crystal Auth'

  // OAuth 2.0
  oauth?: {
    google?: OAuthConfig;
    github?: OAuthConfig;
  };

  // Admin Panel Setup
  adminPanel?: {
    enabled: boolean;
    path?: string; // default '/admin'
    adminSecret: string; // Secret token or password to access dashboard APIs
  };
}

let activeConfig: Required<CrystalAuthOptions> & { database: IDatabaseAdapter; sessionStore: ISessionStoreAdapter } | null = null;

export function validateConfig(config: CrystalAuthOptions): CrystalAuthOptions {
  if (!config.jwtSecret) {
    throw new AppError('Missing required configuration: jwtSecret is required.', 500);
  }

  // Ensure email service configurations are present if email actions are run
  if (config.emailService) {
    const requiredEmail = ['host', 'port', 'auth.user', 'auth.pass'];
    for (const key of requiredEmail) {
      let val: any = config.emailService;
      if (key.includes('.')) {
        const parts = key.split('.');
        val = val[parts[0]]?.[parts[1]];
      } else {
        val = val[key];
      }
      if (val === undefined || val === null) {
        throw new AppError(`Missing required email configuration: emailService.${key}`, 500);
      }
    }
  }

  return config;
}

export function setConfig(newConfig: any) {
  activeConfig = newConfig;
}

export function getConfig() {
  if (!activeConfig) {
    throw new AppError('Crystal Auth has not been initialized. Call initCrystalAuth first.', 500);
  }
  return activeConfig;
}

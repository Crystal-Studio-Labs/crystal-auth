import express from 'express';
import dotenv from 'dotenv';
import { initCrystalAuth, authRouter, adminRouter, errorHandler } from './index';

// Load environment variables
dotenv.config();

const app = express();

// Standard Express Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function startServer() {
  try {
    const adminPath = process.env.ADMIN_PATH || '/admin';
    const adminSecret = process.env.ADMIN_SECRET || 'admin-dashboard-secret-key-2026';

    // Initialize Crystal Auth service and databases
    await initCrystalAuth({
      // Databases - defaults to MongoDB if MONGO_URI is set, else Supabase, else falls back to in-memory adapter
      mongoUri: process.env.MONGO_URI,
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,

      // Sessions - defaults to Redis if REDIS_URL is set, else in-memory adapter
      redisUrl: process.env.REDIS_URL,

      // Cryptography & Secrets
      jwtSecret: process.env.JWT_SECRET || 'crystal-auth-secret-session-key-signing-jwt-tokens',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
      jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12'),

      // Outbound Emails SMTP Setup (if undefined, emails print to system console log)
      emailService: process.env.EMAIL_HOST ? {
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER || '',
          pass: process.env.EMAIL_PASS || '',
        },
        from: process.env.EMAIL_FROM || 'noreply@crystal-auth.com',
      } : undefined,

      verificationTokenExpiry: parseInt(process.env.VERIFICATION_TOKEN_EXPIRY || '86400000'), // 24h
      resetTokenExpiry: parseInt(process.env.RESET_TOKEN_EXPIRY || '3600000'), // 1h
      baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`,

      // Protection policies
      rateLimitingEnabled: process.env.RATE_LIMITING_ENABLED === 'true',
      rateLimitingWindowMs: parseInt(process.env.RATE_LIMITING_WINDOW_MS || '900000'), // 15 mins
      rateLimitingMaxRequests: parseInt(process.env.RATE_LIMITING_MAX_REQUESTS || '100'),

      mfaAppName: process.env.MFA_APP_NAME || 'Crystal Auth',

      // OAuth Configurations
      oauth: process.env.GOOGLE_CLIENT_ID || process.env.GITHUB_CLIENT_ID ? {
        google: process.env.GOOGLE_CLIENT_ID ? {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
          redirectUri: process.env.GOOGLE_REDIRECT_URI || '',
        } : undefined,
        github: process.env.GITHUB_CLIENT_ID ? {
          clientId: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
          redirectUri: process.env.GITHUB_REDIRECT_URI || '',
        } : undefined,
      } : undefined,

      // Host Your Own Auth - Built-in Admin Console
      adminPanel: {
        enabled: true,
        path: adminPath,
        adminSecret: adminSecret,
      },
    });

    // 1. Mount standard authentication API router
    app.use('/auth', authRouter);

    // 2. Mount administrative panel router
    app.use(adminPath, adminRouter);

    // 3. Root redirect convenience route
    app.get('/', (_req, res) => {
      res.redirect(adminPath);
    });

    // 4. Health Check
    app.get('/health', (_req, res) => {
      res.json({
        status: 'ok',
        service: 'Crystal Auth Service',
        timestamp: new Date().toISOString(),
      });
    });

    // 5. Global Error Handling Middleware
    app.use(errorHandler);

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log('\n================================================================');
      console.log(`🚀 Crystal Auth Server running on port ${PORT}`);
      console.log(`📊 Health Endpoint: http://localhost:${PORT}/health`);
      console.log(`🔐 Auth APIs Mounted: http://localhost:${PORT}/auth`);
      console.log(`🛡️  Admin Control Panel: http://localhost:${PORT}${adminPath}`);
      console.log(`🔑 Admin Login Secret: ${adminSecret}`);
      console.log('================================================================\n');
    });
  } catch (error) {
    console.error('❌ Server startup failure:', error);
    process.exit(1);
  }
}

startServer();

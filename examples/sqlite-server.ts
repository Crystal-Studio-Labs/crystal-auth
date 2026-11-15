import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { 
  initCrystalAuth, 
  authRouter, 
  adminRouter, 
  protect, 
  authorize,
  errorHandler 
} from '../src/index';

// Load environment variables if they exist
dotenv.config();

const app = express();

// Standard body-parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function runLocalSqlAuthServer() {
  const PORT = 4000;
  const adminSecret = 'sqlite-dashboard-passcode-2026';
  const dbFile = path.resolve(__dirname, '../local-auth.db');

  console.log('🔄 Initializing Crystal Auth with Local SQLite DB...');

  try {
    // 1. Initialize authentication framework with the SQLite adapter configuration
    await initCrystalAuth({
      // We pass sqlitePath to trigger the SQLiteDatabaseAdapter.
      // It will automatically create 'local-auth.db' and construct the tables if they don't exist.
      sqlitePath: dbFile,

      // Sessions default to memory caching when redisUrl is omitted
      
      jwtSecret: 'local-sqlite-cryptographic-signing-key-string-secret',
      jwtExpiresIn: '30m',
      jwtRefreshExpiresIn: '7d',
      bcryptSaltRounds: 10, // slightly lower salt rounds for faster local dev execution
      
      baseUrl: `http://localhost:${PORT}`,
      rateLimitingEnabled: true,
      rateLimitingWindowMs: 60000, // 1 minute window
      rateLimitingMaxRequests: 10, // 10 requests per minute limit per route

      mfaAppName: 'SQLite Local Auth',

      // Host Your Own Admin Console Panel configuration
      adminPanel: {
        enabled: true,
        path: '/admin',
        adminSecret: adminSecret,
      },
    });

    // 2. Mount auth Router to handle /register, /login, /2fa, etc.
    app.use('/auth', authRouter);

    // 3. Mount admin Console Panel Router to manage users, logs, and stats
    app.use('/admin', adminRouter);

    // 4. Mount root route redirecting users directly to the Admin console
    app.get('/', (_req, res) => {
      res.redirect('/admin');
    });

    // 5. DEMO Protected route (requires valid JWT access token)
    app.get('/api/profile', protect, (req, res) => {
      res.status(200).json({
        status: 'success',
        message: 'You have accessed a protected resource!',
        user: req.user, // User information parsed from JWT
      });
    });

    // 6. DEMO Admin-Only protected route (requires valid JWT and role === 'admin')
    app.get('/api/admin-settings', protect, authorize(['admin']), (req, res) => {
      res.status(200).json({
        status: 'success',
        message: 'Welcome, administrator! You have accessed secure backend settings.',
        adminUser: req.user,
      });
    });

    // 7. Mount Global Error Handler Middleware
    app.use(errorHandler);

    // 8. Start the Local Server
    app.listen(PORT, () => {
      console.log('\n================================================================');
      console.log(`🚀 LOCAL SQL AUTH SERVER STARTED SUCCESSFULLY`);
      console.log(`📍 Server URL: http://localhost:${PORT}`);
      console.log(`📂 SQLite File Location: ${dbFile}`);
      console.log(`🛡️  Admin Console Panel: http://localhost:${PORT}/admin`);
      console.log(`🔑 Admin Login Secret: ${adminSecret}`);
      console.log('----------------------------------------------------------------');
      console.log(`⚙️  API endpoints available:`);
      console.log(`   - POST http://localhost:${PORT}/auth/register`);
      console.log(`   - POST http://localhost:${PORT}/auth/login`);
      console.log(`   - POST http://localhost:${PORT}/auth/2fa/enable (Requires authorization)`);
      console.log(`   - GET  http://localhost:${PORT}/api/profile     (Requires authorization)`);
      console.log('================================================================\n');
    });
  } catch (error) {
    console.error('❌ Failed to start the local SQL auth server:', error);
  }
}

runLocalSqlAuthServer();

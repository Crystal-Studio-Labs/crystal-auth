import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { 
  initCrystalAuth, 
  authRouter, 
  adminRouter, 
  protect, 
  errorHandler 
} from '../src/index';

import { 
  getHomeHTML, 
  getLoginHTML, 
  getRegisterHTML, 
  getDashboardHTML, 
  getVerifyHTML 
} from './website-pages';

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function startWebsite() {
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4000;
  const adminSecret = 'local-sql-web-admin-secret-2026';
  const dbPath = path.resolve(__dirname, '../local-auth-web.db');

  console.log('🔄 Initializing authentication website using Local SQL database...');

  try {
    // 1. Initialize Crystal Auth using the local SQLite SQL database file
    await initCrystalAuth({
      sqlitePath: dbPath,
      jwtSecret: 'local-sql-website-encryption-secret-key-101',
      jwtExpiresIn: '30m',
      jwtRefreshExpiresIn: '7d',
      bcryptSaltRounds: 10,
      
      baseUrl: `http://localhost:${PORT}`,
      rateLimitingEnabled: true,
      
      adminPanel: {
        enabled: true,
        path: '/admin',
        adminSecret: adminSecret,
      },

      // Configure Google/GitHub OAuth if keys exist in environment variables
      oauth: process.env.GOOGLE_CLIENT_ID || process.env.GITHUB_CLIENT_ID ? {
        google: process.env.GOOGLE_CLIENT_ID ? {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
          redirectUri: `http://localhost:${PORT}/auth/oauth/google/callback`,
        } : undefined,
        github: process.env.GITHUB_CLIENT_ID ? {
          clientId: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
          redirectUri: `http://localhost:${PORT}/auth/oauth/github/callback`,
        } : undefined,
      } : undefined,
    });

    // 2. Serve Client Frontend pages
    app.get('/', (_req, res) => res.send(getHomeHTML()));
    app.get('/login', (_req, res) => res.send(getLoginHTML()));
    app.get('/register', (_req, res) => res.send(getRegisterHTML()));
    app.get('/dashboard', (_req, res) => res.send(getDashboardHTML()));

    // 3. GET Landing page handlers for URL Tokens (Verify Email & OAuth Callback browser redirection transitions)
    app.get('/auth/verify-email', (_req, res) => res.send(getVerifyHTML()));

    // Google Callback Landing Page
    app.get('/auth/oauth/google/callback', (_req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>Google Login Redirect</title>
          <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            body { font-family: "Outfit", sans-serif; background: #0f172a; color: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
            .card { background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 30px; text-align: center; max-width: 400px; backdrop-filter: blur(16px); }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>Logging in with Google...</h2>
            <p style="color: #94a3b8; margin-top: 8px;">Exchanging authorization code for secure database tokens.</p>
          </div>
          <script>
            const code = new URLSearchParams(window.location.search).get('code');
            fetch('/auth/oauth/google/callback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code })
            })
            .then(r => r.json())
            .then(json => {
              if (json.status === 'success') {
                localStorage.setItem('accessToken', json.data.tokens.accessToken);
                localStorage.setItem('user', JSON.stringify(json.data.user));
                window.location.href = '/dashboard';
              } else {
                alert('OAuth Login Failed: ' + json.message);
                window.location.href = '/login';
              }
            })
            .catch(err => {
              window.location.href = '/login';
            });
          </script>
        </body>
        </html>
      `);
    });

    // GitHub Callback Landing Page
    app.get('/auth/oauth/github/callback', (_req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>GitHub Login Redirect</title>
          <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            body { font-family: "Outfit", sans-serif; background: #0f172a; color: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
            .card { background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 30px; text-align: center; max-width: 400px; backdrop-filter: blur(16px); }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>Logging in with GitHub...</h2>
            <p style="color: #94a3b8; margin-top: 8px;">Exchanging authorization code for secure database tokens.</p>
          </div>
          <script>
            const code = new URLSearchParams(window.location.search).get('code');
            fetch('/auth/oauth/github/callback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code })
            })
            .then(r => r.json())
            .then(json => {
              if (json.status === 'success') {
                localStorage.setItem('accessToken', json.data.tokens.accessToken);
                localStorage.setItem('user', JSON.stringify(json.data.user));
                window.location.href = '/dashboard';
              } else {
                alert('OAuth Login Failed: ' + json.message);
                window.location.href = '/login';
              }
            })
            .catch(err => {
              window.location.href = '/login';
            });
          </script>
        </body>
        </html>
      `);
    });

    // 4. Mount API Endpoints (Login, Register, 2FA verify)
    app.use('/auth', authRouter);

    // 5. Mount Administration Dashboard Panel
    app.use('/admin', adminRouter);

    // 6. Secure Profile details endpoint used by user dashboard page
    app.get('/api/profile', protect, (req, res) => {
      res.status(200).json({ status: 'success', user: req.user });
    });

    // 7. Mount error boundary handler
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log('\n================================================================');
      console.log(`🌐 EXPRESSJS AUTHENTICATION WEBSITE RUNNING`);
      console.log(`📍 Home / Website Address: http://localhost:${PORT}`);
      console.log(`📂 SQL Database Location: ${dbPath}`);
      console.log(`🛡️  Admin Dashboard Panel: http://localhost:${PORT}/admin`);
      console.log(`🔑 Admin Login Secret  : ${adminSecret}`);
      console.log('================================================================\n');
    });

  } catch (error) {
    console.error('❌ Failed to launch express auth website:', error);
  }
}

startWebsite();

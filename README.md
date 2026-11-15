# Crystal Auth 🔐

Crystal Auth is a secure, modern, enterprise-ready authentication and authorization library and standalone server for Node.js and Express applications. Built entirely in TypeScript, it offers pluggable database adapters, Redis-backed session management, TOTP Multi-Factor Authentication (MFA), OAuth 2.0 social logins, rate limiting, and a self-hosted admin console.

[![npm version](https://img.shields.io/npm/v/crystal-auth.svg)](https://www.npmjs.com/package/crystal-auth)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

---

## ⚡ Core Features

- 🔌 **Pluggable Database Adapters**: Built-in support for MongoDB (Mongoose), Supabase, and a zero-config In-Memory fallback database.
- 🚀 **Redis Token & Session Cache**: Session tracking, instant token revocation/blacklisting, and Redis-backed rate limiting.
- 🔑 **Multi-Factor Authentication (MFA)**: TOTP 2FA (Google Authenticator, Authy, etc.) with base64 QR Code generation and recovery backup codes.
- 🌐 **Social Sign-In (OAuth 2.0)**: Google and GitHub logins using native authentication flow.
- 🛡️ **Enterprise Security Policies**: 
  - **Account Lockout**: Blocks accounts after 5 failed login attempts for 15 minutes.
  - **Rate Limiting**: Protects endpoints (login, register, 2FA, etc.) from brute-force attacks.
  - **Audit Logs**: Logs events (login_success, lockout, mfa_enabled) with IP and User-Agent tracking.
- 📊 **Self-Hosted Admin Console**: A beautiful glassmorphism dark-mode SPA served directly from your app to monitor metrics, audit logs, and manage user accounts.

---

## 📦 Install

```bash
npm install crystal-auth ioredis qrcode
```

---

## 🚀 Quick Start

Here is how you can initialize Crystal Auth, connect database/cache backends, and mount the API and Admin Console routes.

```typescript
import express from 'express';
import { 
  initCrystalAuth, 
  authRouter, 
  adminRouter, 
  protect, 
  authorize 
} from 'crystal-auth';

const app = express();
app.use(express.json());

// Initialize Crystal Auth
await initCrystalAuth({
  // 1. Pluggable Backends (Omitting will default to Memory DB & Store)
  mongoUri: process.env.MONGO_URI, // MongoDB connection string
  // Or:
  // supabaseUrl: process.env.SUPABASE_URL,
  // supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  
  redisUrl: process.env.REDIS_URL, // Redis session and blacklist cache
  
  // 2. Encryption and Token Config
  jwtSecret: process.env.JWT_SECRET || 'secret-key-signature',
  jwtExpiresIn: '15m',
  jwtRefreshExpiresIn: '7d',
  
  // 3. Outbound SMTP Emails (Omitting prints tokens to system logs for local dev)
  emailService: {
    host: 'smtp.mailtrap.io',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER!,
      pass: process.env.EMAIL_PASS!,
    },
    from: 'noreply@yourdomain.com',
  },
  
  baseUrl: 'http://localhost:3000',
  rateLimitingEnabled: true,
  
  // 4. Social Logins
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      redirectUri: 'http://localhost:3000/auth/oauth/google/callback'
    }
  },

  // 5. Host Your Own Admin Console
  adminPanel: {
    enabled: true,
    path: '/admin', // Dashboard URL path
    adminSecret: 'my-super-secret-admin-passphrase', // Header secret
  }
});

// Mount Standard Auth APIs
app.use('/auth', authRouter);

// Mount Administrative Panel Dashboard
app.use('/admin', adminRouter);

// Guarded User Profile route
app.get('/profile', protect, (req, res) => {
  res.json({ status: 'success', user: req.user });
});

// Guarded Admin Action route
app.delete('/users/:id', protect, authorize(['admin']), (req, res) => {
  res.json({ status: 'success', message: 'User deleted' });
});

app.listen(3000, () => {
  console.log('🚀 Server started on port 3000');
});
```

---

## 🛠️ API Routing Endpoints

The `authRouter` exposes the following endpoints:

| Method | Endpoint | Description | Rate-Limited |
|---|---|---|---|
| `POST` | `/auth/register` | Register new account & trigger email confirmation | Yes |
| `POST` | `/auth/verify-email` | Validate account using URL email tokens | No |
| `POST` | `/auth/login` | Login and return token pair (handles 2FA redirects) | Yes |
| `POST` | `/auth/forgot-password` | Request password reset token | Yes |
| `POST` | `/auth/reset-password` | Change password using verification token | Yes |
| `POST` | `/auth/refresh-token` | Renew expired accessToken | No |
| `POST` | `/auth/2fa/enable` | Initialize TOTP setup (returns QR code) | No (Protected) |
| `POST` | `/auth/2fa/verify` | Finalize TOTP setup | No (Protected) |
| `POST` | `/auth/2fa/disable` | Disable TOTP settings | No (Protected) |
| `POST` | `/auth/2fa/login` | Login with 2FA TOTP code | Yes |
| `POST` | `/auth/oauth/google/callback` | Google Social Sign-In callback | Yes |
| `POST` | `/auth/oauth/github/callback` | GitHub Social Sign-In callback | Yes |

---

## 📊 Self-Hosted Admin Console

When `adminPanel.enabled` is set to `true`, a responsive, single-page application is served at the configured path (e.g. `/admin`).

1. **Dashboard Metrics**: Real-time database adapter indicator, active session adapters, total user registry count, and TOTP 2FA enrollment statistics.
2. **User Accounts Management**: Interactive account lookup, dynamic user role promotion, manual locking/unlocking of suspicious accounts, and account deletion.
3. **Security Audit Trails**: Real-time log tracking IP addresses, User-Agent strings, time timestamps, and event types (such as `login_success`, `login_failed`, `account_lockout`, `mfa_enabled`).
4. **Zero-Trust Login**: Access is granted only when supplying the correct configuration secret key `adminSecret` in the password dialog.

---

## 📄 License

This project is licensed under the ISC License. See the [LICENSE](file:///D:/Projects/crystal-auth/LICENSE) file for details.
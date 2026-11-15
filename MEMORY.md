# Crystal Auth Memory

Use this file as the first-stop reference for any LLM or agent working on this repository.

## Project Snapshot

- **Crystal Auth** is an enterprise-ready, modular authentication service and standalone server for Node.js and Express.
- It supports both **TypeScript** and **JavaScript** integrations.
- The codebase is structured in TypeScript under `src/` and compiles to `dist/`.
- Entry points:
  - Library API entry point: `dist/index.js` (compiled from `src/index.ts`)
  - Standalone server entry point: `dist/server.js` (compiled from `src/server.ts`)

## Directory Structure

- `src/index.ts` - Main exports (init, middlewares, adapters).
- `src/server.ts` - Standalone Express server setup.
- `src/config/` - Options validation, defaults, and schemas.
- `src/interfaces/` - Models, Database & Session Adapter specifications.
- `src/adapters/` - Database (MongoDB, Supabase, Memory) & Session (Redis, Memory) implementations.
- `src/controllers/` - Express handler actions for standard, MFA, OAuth, and admin.
- `src/services/` - Core logic for login, registration, JWTs, TOTP, and OAuth.
- `src/middleware/` - Express guards: auth protect, role authorize, custom rate limiter, schema validator, error handler.
- `src/admin/` - Dynamic built-in Admin Panel SPA and router.
- `src/utils/` - Zero-dependency TOTP cryptography engine, password hashing, and Zod schemas.

## Public API & Initialization

- Preferred initializer: `initCrystalAuth`.
  - Arguments: `CrystalAuthOptions` configuration object.
  - Automatically initializes specified adapters (e.g. MongoDB, Supabase, Redis) or defaults to in-memory fallbacks if not configured.
- Legacy alias: `initGatekeeper` (retained for backward compatibility, emits a warning).
- Exported routers and middlewares:
  - `authRouter` - Exposures for auth endpoints (register, login, verify, etc.).
  - `adminRouter` - Out-of-the-box self-hosted dashboard.
  - `protect` - Middleware verifying access token validity and session state.
  - `authorize([...roles])` - Role-Based Access Control route guard.
  - `rateLimit(options)` - Rate limiting protection guard.
  - `AppError` & `errorHandler` - Strict operational error handling structures.

## Core Features & Auth Flow

### 1. Database & Cache Adapters
- Pluggable `IDatabaseAdapter` and `ISessionStoreAdapter` design.
- Out-of-the-box support for:
  - **MongoDB** via Mongoose (`MongoDatabaseAdapter`).
  - **Supabase** via HTTP fetch (`SupabaseDatabaseAdapter`).
  - **In-Memory** fallback (`MemoryDatabaseAdapter`, `MemorySessionStore`).
  - **Redis** for token blacklist, rate limit counters, session caches (`RedisSessionStore`).

### 2. Multi-Factor Authentication (MFA / 2FA)
- Time-based One-time Password (TOTP) compliant with standard authenticator apps (Google Authenticator, Authy, Microsoft Authenticator).
- Zero-dependency cryptography engine in `utils/hash.ts`.
- Endpoints:
  - `POST /auth/2fa/enable` (Verify password, return base64 QR Code & backup codes)
  - `POST /auth/2fa/verify` (Confirm code and enable MFA state on user)
  - `POST /auth/2fa/disable` (Deactivate MFA using password and current code)
  - `POST /auth/2fa/login` (Verify short-lived MFA session token and 6-digit TOTP code)

### 3. OAuth 2.0 / Social Logins
- Google and GitHub social logins using secure authorization code flow.
- Auto-registers OAuth users with random, high-entropy password strings.
- Endpoints:
  - `POST /auth/oauth/google/callback`
  - `POST /auth/oauth/github/callback`
  - `GET /auth/oauth/google` / `GET /auth/oauth/github` (Redirect handlers)

### 4. Enterprise-Grade Security
- **Account Lockout Policy**: Automatically locks accounts for 15 minutes after 5 consecutive failed password attempts to mitigate brute-force attacks.
- **Audit Logs Trail**: Tracks account creations, log-in states, lockouts, TOTP changes, and IP/User-Agent details.
- **Session Revocation**: Real-time session revocation from all devices.
- **Rate Limiting**: Custom store-backed rate limit middleware to protect auth entry points.

### 5. Self-Hosted Admin Console
- Built-in glassmorphism dashboard served directly at configured path (e.g. `/admin`).
- Secured via a server-configured secret key (`x-admin-secret` header).
- Displays live statistics, interactive account registries (lock/unlock users, update roles, delete accounts), and real-time security logs.

## Working Rules

- Prefer `initCrystalAuth` in new examples and code.
- Always implement type assertions (`as any`) for dynamic API fetches or library overrides.
- Keep `README.md` and `MEMORY.md` in sync when rebranding or changing public behavior.

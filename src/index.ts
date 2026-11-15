import { CrystalAuthOptions, validateConfig, setConfig } from './config/crystal.config';
import { setSaltRounds } from './utils/hash';
import { emailService } from './services/email.service';

// Adapters
import { IDatabaseAdapter } from './interfaces/database.adapter.interface';
import { ISessionStoreAdapter } from './interfaces/session.store.interface';
import { MemoryDatabaseAdapter } from './adapters/db/memory.adapter';
import { MongoDatabaseAdapter } from './adapters/db/mongo.adapter';
import { SupabaseDatabaseAdapter } from './adapters/db/supabase.adapter';
import { SQLiteDatabaseAdapter } from './adapters/db/sqlite.adapter';
import { MemorySessionStore } from './adapters/session/memory.store';
import { RedisSessionStore } from './adapters/session/redis.store';

// Re-exports
export { default as authRouter } from './routes/auth.routes';
export { adminRouter } from './admin/admin.router';
export { protect } from './middleware/auth.middleware';
export { authorize } from './middleware/role.middleware';
export { rateLimit } from './middleware/rate-limit.middleware';
export { AppError, errorHandler } from './middleware/error.middleware';

// Export Adapters for manual composition if desired
export { MemoryDatabaseAdapter, MongoDatabaseAdapter, SupabaseDatabaseAdapter, SQLiteDatabaseAdapter };
export { MemorySessionStore, RedisSessionStore };
export { IDatabaseAdapter, ISessionStoreAdapter };

/**
 * Initializes the Crystal Auth authentication library.
 * This sets up database connections, session adapters, configurations, and internal utilities.
 */
export async function initCrystalAuth(options: CrystalAuthOptions): Promise<void> {
  // 1. Validate options
  const validatedOptions = validateConfig(options);

  // 2. Select and initialize database adapter
  let db: IDatabaseAdapter;
  if (validatedOptions.database) {
    db = validatedOptions.database;
  } else if (validatedOptions.mongoUri) {
    db = new MongoDatabaseAdapter(validatedOptions.mongoUri);
  } else if (validatedOptions.supabaseUrl && validatedOptions.supabaseKey) {
    db = new SupabaseDatabaseAdapter(validatedOptions.supabaseUrl, validatedOptions.supabaseKey);
  } else if (validatedOptions.sqlitePath) {
    db = new SQLiteDatabaseAdapter(validatedOptions.sqlitePath);
  } else {
    console.warn('⚠️ No database configured. Falling back to in-memory database storage (reset on restart).');
    db = new MemoryDatabaseAdapter();
  }

  // 3. Select and initialize session store adapter
  let sessionStore: ISessionStoreAdapter;
  if (validatedOptions.sessionStore) {
    sessionStore = validatedOptions.sessionStore;
  } else if (validatedOptions.redisUrl) {
    sessionStore = new RedisSessionStore(validatedOptions.redisUrl);
  } else {
    sessionStore = new MemorySessionStore();
  }

  // 4. Establish connections
  await db.connect();
  await sessionStore.connect();

  // 5. Build global config object
  const globalConfig = {
    ...validatedOptions,
    database: db,
    sessionStore: sessionStore,
    jwtExpiresIn: validatedOptions.jwtExpiresIn || '15m',
    jwtRefreshExpiresIn: validatedOptions.jwtRefreshExpiresIn || '7d',
    bcryptSaltRounds: validatedOptions.bcryptSaltRounds || 12,
    verificationTokenExpiry: validatedOptions.verificationTokenExpiry || 86400000,
    resetTokenExpiry: validatedOptions.resetTokenExpiry || 3600000,
    baseUrl: validatedOptions.baseUrl || 'http://localhost:3000',
    rateLimitingEnabled: validatedOptions.rateLimitingEnabled ?? false,
    rateLimitingWindowMs: validatedOptions.rateLimitingWindowMs || 900000,
    rateLimitingMaxRequests: validatedOptions.rateLimitingMaxRequests || 100,
    mfaAppName: validatedOptions.mfaAppName || 'Crystal Auth',
  };

  setConfig(globalConfig);

  // 6. Set salt rounds
  setSaltRounds(globalConfig.bcryptSaltRounds);

  // 7. Initialize email service
  emailService.initialize();
}

/**
 * Compatibility alias for legacy integrations.
 * Deprecated: Use initCrystalAuth in new projects.
 */
export async function initGatekeeper(options: CrystalAuthOptions): Promise<void> {
  console.log('⚠️ initGatekeeper is deprecated. Please migrate to initCrystalAuth.');
  return initCrystalAuth(options);
}

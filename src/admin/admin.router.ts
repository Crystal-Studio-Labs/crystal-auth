import { Router, Request, Response, NextFunction } from 'express';
import { getConfig } from '../config/crystal.config';
import { AppError } from '../middleware/error.middleware';
import { getAdminHTML } from './admin.html';

const router = Router();

// Middleware to verify the admin secret
function verifyAdminSecret(req: Request, _res: Response, next: NextFunction) {
  const config = getConfig();
  const secret = req.headers['x-admin-secret'] || req.query.secret;
  
  if (!config.adminPanel?.enabled) {
    return next(new AppError('Admin panel is disabled.', 404));
  }

  if (secret !== config.adminPanel.adminSecret) {
    return next(new AppError('Unauthorized. Invalid admin secret.', 401));
  }

  next();
}

// Serve the Admin Dashboard HTML
router.get('/', (req: Request, res: Response) => {
  const config = getConfig();
  if (!config.adminPanel?.enabled) {
    res.status(404).send('Admin panel is disabled.');
    return;
  }
  res.send(getAdminHTML(config.adminPanel.path || '/admin'));
});

// GET /api/stats - Statistics and state details
router.get('/api/stats', verifyAdminSecret, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const config = getConfig();
    const db = config.database;
    
    const { total, users } = await db.getAllUsers(100, 0);
    const mfaEnabledCount = users.filter(u => u.mfaEnabled).length;
    const verifiedCount = users.filter(u => u.verified).length;
    
    const logs = await db.getSecurityLogs(undefined, 100);
    const failureCount = logs.filter(l => l.action === 'login_failed' || l.action === 'login_mfa_failed').length;

    res.status(200).json({
      status: 'success',
      data: {
        databaseAdapter: db.constructor.name,
        sessionStoreAdapter: config.sessionStore.constructor.name,
        totalUsers: total,
        verifiedUsers: verifiedCount,
        mfaAdoptionRate: total > 0 ? Math.round((mfaEnabledCount / total) * 100) : 0,
        loginFailuresTracked: failureCount,
        systemStatus: 'healthy',
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/users - Paginated User listing
router.get('/api/users', verifyAdminSecret, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const config = getConfig();
    const result = await config.database.getAllUsers(limit, offset);

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/logs - Security Audit Trail Logs
router.get('/api/logs', verifyAdminSecret, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const config = getConfig();
    const logs = await config.database.getSecurityLogs(undefined, limit);

    res.status(200).json({
      status: 'success',
      data: logs,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:id/role - Update user role
router.post('/api/users/:id/role', verifyAdminSecret, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { role } = req.body;
    
    if (role !== 'user' && role !== 'admin' && role !== 'moderator') {
      throw new AppError('Invalid user role.', 400);
    }

    const config = getConfig();
    const user = await config.database.updateUser(id, { role });

    res.status(200).json({
      status: 'success',
      message: 'Role updated successfully',
      data: { id: user.id, role: user.role }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:id/lock - Unlock user or apply lockout
router.post('/api/users/:id/lock', verifyAdminSecret, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { action } = req.body; // 'lock' | 'unlock'
    
    const config = getConfig();
    const updates: any = { loginAttempts: 0 };
    
    if (action === 'lock') {
      updates.lockUntil = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    } else {
      updates.lockUntil = null; // Unlock
    }

    const user = await config.database.updateUser(id, updates);

    res.status(200).json({
      status: 'success',
      message: action === 'lock' ? 'User account locked successfully' : 'User account unlocked successfully',
      data: { id: user.id, lockUntil: user.lockUntil }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/users/:id/delete - Delete a user
router.post('/api/users/:id/delete', verifyAdminSecret, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const config = getConfig();
    await config.database.deleteUser(id);

    res.status(200).json({
      status: 'success',
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export const adminRouter = router;
export { verifyAdminSecret };

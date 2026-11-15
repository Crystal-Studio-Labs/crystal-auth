import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { oauthController } from '../controllers/oauth.controller';
import { validateRequest } from '../middleware/validate.middleware';
import { protect } from '../middleware/auth.middleware';
import { rateLimit } from '../middleware/rate-limit.middleware';
import * as schemas from '../utils/validation.schemas';

const router = Router();

// Brute Force protection for critical endpoints
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit to 15 attempts
  message: 'Too many authentication attempts. Please try again after 15 minutes.'
});

// Standard Authentication Routes
router.post('/register', authRateLimiter, validateRequest(schemas.registerSchema), authController.register);
router.post('/verify-email', validateRequest(schemas.verifyEmailSchema), authController.verifyEmail);
router.post('/login', authRateLimiter, validateRequest(schemas.loginSchema), authController.login);
router.post('/forgot-password', authRateLimiter, validateRequest(schemas.forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validateRequest(schemas.resetPasswordSchema), authController.resetPassword);
router.post('/refresh-token', validateRequest(schemas.refreshTokenSchema), authController.refreshToken);

// Multi-Factor Authentication Routes
router.post('/2fa/enable', protect, validateRequest(schemas.enable2FASchema), authController.enable2FA);
router.post('/2fa/verify', protect, validateRequest(schemas.verify2FASchema), authController.verify2FA);
router.post('/2fa/disable', protect, validateRequest(schemas.disable2FASchema), authController.disable2FA);
router.post('/2fa/login', authRateLimiter, validateRequest(schemas.login2FASchema), authController.verify2FALogin);

// OAuth Social Authentications
router.post('/oauth/google/callback', authRateLimiter, oauthController.googleCallback);
router.post('/oauth/github/callback', authRateLimiter, oauthController.githubCallback);

// Redirect convenience routes
router.get('/oauth/google', oauthController.redirectToGoogle);
router.get('/oauth/github', oauthController.redirectToGitHub);

export default router;

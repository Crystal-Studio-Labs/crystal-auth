import { Request, Response, NextFunction } from 'express';
import { getConfig } from '../config/crystal.config';
import { AppError } from './error.middleware';

export interface RateLimitOptions {
  windowMs?: number; // Time frame in milliseconds
  max?: number; // Limit each IP or user to X requests per windowMs
  message?: string; // Error message
}

export function rateLimit(options: RateLimitOptions = {}) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const config = getConfig();
    if (!config.rateLimitingEnabled && !options.windowMs) {
      return next(); // Global rate limiting is disabled and no specific windowMs override is passed
    }

    try {
      const store = config.sessionStore;
      const windowMs = options.windowMs || config.rateLimitingWindowMs || 900000; // Default 15 mins
      const max = options.max || config.rateLimitingMaxRequests || 100; // Default 100 requests
      const message = options.message || 'Too many requests, please try again later.';

      // Generate a rate limiting key based on IP and URL path
      const ip = req.ip || req.socket.remoteAddress || 'unknown-ip';
      const key = `rate-limit:${ip}:${req.originalUrl}`;

      const { count, resetTime } = await store.incrementRateLimit(key, windowMs);

      // Set rate limit headers
      const remaining = Math.max(0, max - count);
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', remaining);
      res.setHeader('X-RateLimit-Reset', Math.ceil(resetTime / 1000));

      if (count > max) {
        const retryAfterSeconds = Math.ceil((resetTime - Date.now()) / 1000);
        res.setHeader('Retry-After', retryAfterSeconds);
        throw new AppError(message, 429);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

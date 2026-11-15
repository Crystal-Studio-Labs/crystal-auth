import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

export function authorize(roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (!roles.includes(req.user.role)) {
        throw new AppError('Insufficient permissions. Access denied.', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

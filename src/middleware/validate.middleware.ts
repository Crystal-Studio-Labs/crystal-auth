import { Request, Response, NextFunction } from 'express';
import { Schema } from 'zod';

export function validateRequest(schema: Schema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

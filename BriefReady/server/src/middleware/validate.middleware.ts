import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';

interface ValidationSchemas {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        const result = schemas.params.safeParse(req.params);
        if (!result.success) {
          const msg = result.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ');
          throw new AppError(`Invalid route parameters: ${msg}`, 400, 'INVALID_PARAMS');
        }
        req.params = result.data as Record<string, string>;
      }

      if (schemas.query) {
        const result = schemas.query.safeParse(req.query);
        if (!result.success) {
          const msg = result.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ');
          throw new AppError(`Invalid query parameters: ${msg}`, 400, 'INVALID_QUERY');
        }
        req.query = result.data as Record<string, string>;
      }

      if (schemas.body) {
        const result = schemas.body.safeParse(req.body);
        if (!result.success) {
          const msg = result.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ');
          throw new AppError(`Invalid request body: ${msg}`, 400, 'VALIDATION_ERROR');
        }
        req.body = result.data;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}


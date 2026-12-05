import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { AnalysisError } from '../services/analysis.service';
import { GeminiServiceError } from '../services/gemini.service';
import { AppError } from '../utils/AppError';

interface ErrorResponseBody {
  success: false;
  message: string;
  error: {
    code: string;
  };
}

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const body: ErrorResponseBody = {
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    error: { code: 'ROUTE_NOT_FOUND' },
  };
  res.status(404).json(body);
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: { code: err.code },
    });
    return;
  }

  if (err instanceof GeminiServiceError) {
    const status = err.statusCode === 429 ? 429 : err.statusCode === 408 ? 504 : 502;
    const code =
      err.statusCode === 429
        ? 'GEMINI_RATE_LIMIT'
        : err.statusCode === 408
          ? 'GEMINI_TIMEOUT'
          : 'GEMINI_API_ERROR';
    res.status(status).json({
      success: false,
      message: err.message,
      error: { code },
    });
    return;
  }

  if (err instanceof AnalysisError) {
    res.status(422).json({
      success: false,
      message: err.message,
      error: { code: 'ANALYSIS_ERROR' },
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
      error: { code: 'INVALID_OBJECT_ID' },
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      message: err.message,
      error: { code: 'VALIDATION_ERROR' },
    });
    return;
  }

  const mongoErr = err as { code?: number; type?: string; message?: string };
  if (mongoErr.code === 11000) {
    res.status(409).json({
      success: false,
      message: 'Duplicate record already exists.',
      error: { code: 'DUPLICATE_RECORD' },
    });
    return;
  }

  if (mongoErr.type === 'entity.parse.failed') {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body.',
      error: { code: 'INVALID_JSON' },
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    error: { code: 'INTERNAL_SERVER_ERROR' },
  });
};

import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.js';

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

export const errorMiddleware = (
  err: Error & { statusCode?: number; status?: number; code?: string | number },
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const isMulterLimitError = typeof err.code === 'string' && err.code.startsWith('LIMIT_');
  const statusCode =
    err.code === 'LIMIT_FILE_SIZE' || err.code === 'LIMIT_FIELD_VALUE'
      ? 413
      : isMulterLimitError
        ? 400
        : err.statusCode ?? err.status ?? 500;
  const isDevelopment = process.env['NODE_ENV'] !== 'production';

  logger.error(`Unhandled error for ${req.method} ${req.originalUrl}`, {
    statusCode,
    message: err.message,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    message: statusCode < 500 || isDevelopment ? err.message : 'Internal server error',
    ...(isDevelopment && { stack: err.stack }),
  });
};

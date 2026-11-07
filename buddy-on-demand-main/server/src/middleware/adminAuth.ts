import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

const readAdminPasscode = (req: Request): string => {
  const headerValue = req.headers['x-admin-passcode'];
  if (typeof headerValue === 'string' && headerValue.trim().length > 0) {
    return headerValue.trim();
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return '';
};

export const requireAdminAccess = (req: Request, res: Response, next: NextFunction): void => {
  const expectedPasscode = process.env.ADMIN_ACCESS_CODE ?? env.ADMIN_ACCESS_CODE;

  if (!expectedPasscode) {
    res.status(500).json({
      success: false,
      message: 'Admin access is not configured',
      errors: [{ path: 'admin', message: 'ADMIN_ACCESS_CODE is not configured on the backend.' }],
    });
    return;
  }

  const providedPasscode = readAdminPasscode(req);
  const providedBuffer = Buffer.from(providedPasscode, 'utf8');
  const expectedBuffer = Buffer.from(expectedPasscode, 'utf8');

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized',
      errors: [{ path: 'admin', message: 'Valid admin passcode required.' }],
    });
    return;
  }

  next();
};

import type { NextFunction, Request, Response } from 'express';

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
const requestBuckets = new Map<string, number[]>();

export const registrationRateLimiter = (req: Request, res: Response, next: NextFunction): void => {
  const forwardedFor = req.headers['x-forwarded-for'];
  const ipAddress = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : forwardedFor?.split(',')[0] ?? req.socket.remoteAddress ?? 'unknown-client';

  const now = Date.now();
  const timestamps = requestBuckets.get(ipAddress) ?? [];
  const validWindow = timestamps.filter((timestamp) => now - timestamp < WINDOW_MS);

  if (validWindow.length >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      success: false,
      message: 'Too many registration attempts. Please try again later.',
      errors: [{ path: 'request', message: 'Rate limit exceeded.' }],
    });
    return;
  }

  validWindow.push(now);
  requestBuckets.set(ipAddress, validWindow);
  next();
};

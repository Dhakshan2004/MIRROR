import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { createRegistration } from '../services/registrationService.js';

const isDuplicateKeyError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const mongoError = error as { code?: number };
  return mongoError.code === 11000;
};

export const submitRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const registration = await createRegistration(req.body);

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully',
      data: registration,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues.map((issue) => ({
          path: issue.path.join('.') || 'root',
          message: issue.message,
        })),
      });
      return;
    }

    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: 'A registration already exists for this UTR number.',
        errors: [
          {
            path: 'payment.utrNumber',
            message: 'Duplicate UTR number.',
          },
        ],
      });
      return;
    }

    next(error);
  }
};

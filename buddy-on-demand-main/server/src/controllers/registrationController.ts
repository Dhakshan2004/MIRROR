import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { createRegistration } from '../services/registrationService.js';
import { detectPaymentProofContentType } from '../services/paymentProof.js';

const getDuplicateKeyFields = (error: unknown): string[] => {
  if (typeof error !== 'object' || error === null) {
    return [];
  }

  const mongoError = error as {
    code?: number;
    keyPattern?: Record<string, unknown>;
    keyValue?: Record<string, unknown>;
  };
  if (mongoError.code !== 11000) {
    return [];
  }

  return [...new Set([
    ...Object.keys(mongoError.keyPattern ?? {}),
    ...Object.keys(mongoError.keyValue ?? {}),
  ])];
};

export const submitRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const file = req.file;

    if (!file) {
      res.status(400).json({
        success: false,
        message: 'Payment screenshot is required',
        errors: [{ path: 'paymentScreenshot', message: 'Upload a JPEG, PNG, or WebP payment screenshot.' }],
      });
      return;
    }

    let registrationInput: unknown = req.body;
    if (typeof req.body.registration === 'string') {
      try {
        registrationInput = JSON.parse(req.body.registration) as unknown;
      } catch {
        res.status(400).json({
          success: false,
          message: 'Invalid registration data',
          errors: [{ path: 'registration', message: 'Registration data must be valid JSON.' }],
        });
        return;
      }
    }

    const contentType = detectPaymentProofContentType(file.buffer);
    if (!contentType) {
      res.status(400).json({
        success: false,
        message: 'Unsupported payment screenshot',
        errors: [{ path: 'paymentScreenshot', message: 'The uploaded file must be a valid JPEG, PNG, or WebP image.' }],
      });
      return;
    }

    const registration = await createRegistration(registrationInput, file.buffer, contentType);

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

    const duplicateKeyFields = getDuplicateKeyFields(error);
    if (duplicateKeyFields.includes('payment.utrNumber')) {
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

    if (duplicateKeyFields.includes('registrationId') || duplicateKeyFields.includes('registration_id')) {
      res.status(503).json({
        success: false,
        message: 'A registration ID conflict occurred. Please retry your submission.',
      });
      return;
    }

    next(error);
  }
};

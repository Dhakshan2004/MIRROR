import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { z } from 'zod';
import {
  getAdminPaymentProof,
  listAdminRegistrations,
  updateAdminPaymentStatus,
  updateAdminRegistrationStatus,
} from '../services/adminRegistrationService.js';

const adminStatusUpdateSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});
const adminPaymentStatusUpdateSchema = z.object({
  status: z.enum(['verified', 'rejected']),
});

export const getAdminRegistrations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = typeof req.query['event'] === 'string' ? req.query['event'].trim() : undefined;
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : undefined;
    const status = typeof req.query['status'] === 'string' ? req.query['status'].trim() : undefined;

    const registrations = await listAdminRegistrations({
      ...(event !== undefined && { event }),
      ...(category !== undefined && { category }),
      ...(status !== undefined && { status }),
    });

    res.status(200).json({
      success: true,
      message: 'Registrations retrieved successfully',
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminRegistrationPaymentProof = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const registrationId = typeof req.params['id'] === 'string' ? req.params['id'] : '';
    const proof = await getAdminPaymentProof(registrationId);

    res.setHeader('Cache-Control', 'private, no-store');
    res.type(proof.contentType).status(200).send(proof.image);
  } catch (error) {
    if (error instanceof Error && error.name === 'CastError') {
      res.status(400).json({
        success: false,
        message: 'Invalid registration ID',
        errors: [{ path: 'id', message: 'Registration ID is not valid.' }],
      });
      return;
    }

    next(error);
  }
};

export const patchAdminRegistrationPaymentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsedBody = adminPaymentStatusUpdateSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsedBody.error.issues.map((issue) => ({
          path: issue.path.join('.') || 'status',
          message: issue.message,
        })),
      });
      return;
    }

    const registrationId = typeof req.params['id'] === 'string' ? req.params['id'] : '';
    const registration = await updateAdminPaymentStatus(registrationId, parsedBody.data.status);

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      data: registration,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'CastError') {
      res.status(400).json({
        success: false,
        message: 'Invalid registration ID',
        errors: [{ path: 'id', message: 'Registration ID is not valid.' }],
      });
      return;
    }

    next(error);
  }
};

export const patchAdminRegistrationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsedBody = adminStatusUpdateSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsedBody.error.issues.map((issue) => ({
          path: issue.path.join('.') || 'status',
          message: issue.message,
        })),
      });
      return;
    }

    const registrationId = typeof req.params['id'] === 'string' ? req.params['id'] : '';
    const registration = await updateAdminRegistrationStatus(registrationId, parsedBody.data.status);

    res.status(200).json({
      success: true,
      message: 'Registration status updated successfully',
      data: registration,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.issues.map((issue) => ({
          path: issue.path.join('.') || 'status',
          message: issue.message,
        })),
      });
      return;
    }

    if (error instanceof Error && error.name === 'CastError') {
      res.status(400).json({
        success: false,
        message: 'Invalid registration ID',
        errors: [{ path: 'id', message: 'Registration ID is not valid.' }],
      });
      return;
    }

    next(error);
  }
};

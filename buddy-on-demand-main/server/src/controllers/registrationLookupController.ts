import type { NextFunction, Request, Response } from 'express';
import { findRegistrationByQuery } from '../services/registrationLookupService.js';

export const lookupRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = typeof req.query.query === 'string' ? req.query.query : '';

    if (!query.trim()) {
      res.status(400).json({
        success: false,
        message: 'Lookup query is required',
        errors: [{ path: 'query', message: 'Provide a mobile number or registration ID.' }],
      });
      return;
    }

    const registration = await findRegistrationByQuery(query);

    if (!registration) {
      res.status(404).json({
        success: false,
        message: 'Registration not found',
        errors: [{ path: 'query', message: 'No registration matches the provided mobile number or registration ID.' }],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Registration found',
      data: registration,
    });
  } catch (error) {
    next(error);
  }
};

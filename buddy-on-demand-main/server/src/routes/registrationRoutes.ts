import { Router } from 'express';
import { exportRegistrationsExcel, exportRegistrationsPdf } from '../controllers/adminExportController.js';
import { getAdminRegistrations, patchAdminRegistrationStatus } from '../controllers/adminRegistrationController.js';
import { lookupRegistration } from '../controllers/registrationLookupController.js';
import { submitRegistration } from '../controllers/registrationController.js';
import { requireAdminAccess } from '../middleware/adminAuth.js';
import { registrationRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/registrations', registrationRateLimiter, submitRegistration);
router.get('/registrations/lookup', lookupRegistration);
router.get('/admin/registrations', requireAdminAccess, getAdminRegistrations);
router.patch('/admin/registrations/:id/status', requireAdminAccess, patchAdminRegistrationStatus);
router.get('/admin/export/excel', requireAdminAccess, exportRegistrationsExcel);
router.get('/admin/export/pdf', requireAdminAccess, exportRegistrationsPdf);

export default router;

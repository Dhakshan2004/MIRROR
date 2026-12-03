import { Router } from 'express';
import { exportRegistrationsExcel, exportRegistrationsPdf } from '../controllers/adminExportController.js';
import {
  getAdminRegistrationPaymentProof,
  getAdminRegistrations,
  patchAdminRegistrationPaymentStatus,
  patchAdminRegistrationStatus,
} from '../controllers/adminRegistrationController.js';
import { lookupRegistration } from '../controllers/registrationLookupController.js';
import { submitRegistration } from '../controllers/registrationController.js';
import { requireAdminAccess } from '../middleware/adminAuth.js';
import { registrationRateLimiter } from '../middleware/rateLimiter.js';
import multer from 'multer';
import { MAX_PAYMENT_PROOF_BYTES } from '../services/paymentProof.js';

const router = Router();
const paymentProofUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PAYMENT_PROOF_BYTES, files: 1, fields: 1, fieldSize: 100 * 1024, parts: 2 },
  fileFilter: (_req, file, callback) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(Object.assign(new Error('Upload a JPEG, PNG, or WebP payment screenshot.'), { statusCode: 400 }));
  },
});

router.post('/registrations', registrationRateLimiter, paymentProofUpload.single('paymentScreenshot'), submitRegistration);
router.get('/registrations/lookup', lookupRegistration);
router.get('/admin/registrations', requireAdminAccess, getAdminRegistrations);
router.get('/admin/registrations/:id/payment-proof', requireAdminAccess, getAdminRegistrationPaymentProof);
router.patch('/admin/registrations/:id/payment-status', requireAdminAccess, patchAdminRegistrationPaymentStatus);
router.patch('/admin/registrations/:id/status', requireAdminAccess, patchAdminRegistrationStatus);
router.get('/admin/export/excel', requireAdminAccess, exportRegistrationsExcel);
router.get('/admin/export/pdf', requireAdminAccess, exportRegistrationsPdf);

export default router;

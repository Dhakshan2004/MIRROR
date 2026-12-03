import { Router } from 'express';
import { getDatabaseStatus } from '../config/database.js';
import registrationRoutes from './registrationRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'MIRROR 2K27 backend is running',
    data: {
      status: 'healthy',
      database: getDatabaseStatus(),
    },
  });
});

router.use(registrationRoutes);

export { router as apiRouter };

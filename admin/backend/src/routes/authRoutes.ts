import { Router } from 'express';
import { authController } from '../controllers/authController.ts';
import { requireAdmin, requireAuth, requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', requireAuth, authController.me);
router.post('/apply-controller', requireAuth, authController.applyAsController);
router.get('/controller-applications', requireControllerOrAdmin, authController.getControllerApplications);
router.post('/controller-applications/:id/review', requireAdmin, authController.reviewControllerApplication);

export default router;

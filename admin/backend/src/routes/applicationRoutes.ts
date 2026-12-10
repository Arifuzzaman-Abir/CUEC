import { Router } from 'express';
import { applicationController } from '../controllers/applicationController.ts';
import { requireAdmin, requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', applicationController.getApplications);
router.post('/', applicationController.submitApplication);
router.post('/direct-admit', requireControllerOrAdmin, applicationController.directAdmit);
router.patch('/:id/approve', requireControllerOrAdmin, applicationController.approveApplication);
router.patch('/:id/reject', requireControllerOrAdmin, applicationController.rejectApplication);
router.delete('/:id', requireAdmin, applicationController.deleteApplication);

export default router;

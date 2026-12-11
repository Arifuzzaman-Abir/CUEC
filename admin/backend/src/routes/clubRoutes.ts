import { Router } from 'express';
import { clubController } from '../controllers/clubController.ts';
import { applicationController } from '../controllers/applicationController.ts';
import { requireAdmin, requireAuth, requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

// Club membership applications (used by Student Dashboard & CUEC Controller Dashboard)
router.get('/applications', applicationController.getApplications);
router.post('/applications', requireAuth, applicationController.submitApplication);
router.patch('/applications/:id/approve', requireControllerOrAdmin, applicationController.approveApplication);
router.patch('/applications/:id/reject', requireControllerOrAdmin, applicationController.rejectApplication);
router.delete('/applications/:id', requireControllerOrAdmin, applicationController.deleteApplication);

router.get('/', clubController.getAllClubs);
router.get('/:id', clubController.getClubById);
router.put('/:id', requireAdmin, clubController.updateClub);

// Wing management
router.post('/:id/wings', requireAdmin, clubController.addWing);
router.put('/:id/wings/:wingId', requireAdmin, clubController.updateWing);
router.delete('/:id/wings/:wingId', requireAdmin, clubController.deleteWing);

export default router;

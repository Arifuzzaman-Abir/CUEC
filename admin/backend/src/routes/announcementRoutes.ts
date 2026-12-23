import { Router } from 'express';
import { announcementController } from '../controllers/announcementController.ts';
import { requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', announcementController.getAnnouncements);
router.post('/', requireControllerOrAdmin, announcementController.createAnnouncement);
router.put('/:id', requireControllerOrAdmin, announcementController.updateAnnouncement);
router.patch('/:id', requireControllerOrAdmin, announcementController.updateAnnouncement);
router.delete('/:id', requireControllerOrAdmin, announcementController.deleteAnnouncement);

export default router;

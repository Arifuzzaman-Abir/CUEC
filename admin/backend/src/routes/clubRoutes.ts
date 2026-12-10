import { Router } from 'express';
import { clubController } from '../controllers/clubController.ts';
import { requireAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', clubController.getAllClubs);
router.get('/:id', clubController.getClubById);
router.put('/:id', requireAdmin, clubController.updateClub);

// Wing management
router.post('/:id/wings', requireAdmin, clubController.addWing);
router.put('/:id/wings/:wingId', requireAdmin, clubController.updateWing);
router.delete('/:id/wings/:wingId', requireAdmin, clubController.deleteWing);

export default router;

import { Router } from 'express';
import { memberController } from '../controllers/memberController.ts';
import { requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', requireControllerOrAdmin, memberController.getMembers);
router.delete('/:userId', requireControllerOrAdmin, memberController.removeMember);

export default router;

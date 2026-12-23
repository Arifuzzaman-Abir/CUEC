import { Router } from 'express';
import { memberRequestController } from '../controllers/memberRequestController.ts';
import { requireAuth, requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', requireAuth, memberRequestController.getMemberRequests);
router.post('/', requireAuth, memberRequestController.createMemberRequest);
router.patch('/:id/approve', requireControllerOrAdmin, memberRequestController.approveMemberRequest);
router.patch('/:id/reject', requireControllerOrAdmin, memberRequestController.rejectMemberRequest);

export default router;

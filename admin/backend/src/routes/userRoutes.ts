import { Router } from 'express';
import { userController } from '../controllers/userController.ts';
import { requireAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', requireAdmin, userController.getUsers);
router.post('/', requireAdmin, userController.createUser);
router.put('/:id', requireAdmin, userController.updateUser);
router.delete('/:id', requireAdmin, userController.deleteUser);

export default router;

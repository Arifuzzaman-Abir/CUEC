import { Router } from 'express';
import { statsController } from '../controllers/statsController.ts';

const router = Router();

router.get('/health', statsController.getHealth);
router.get('/stats', statsController.getStats);

export default router;

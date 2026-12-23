import { Router } from 'express';
import { galleryController } from '../controllers/galleryController.ts';
import { requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', galleryController.getGallery);
router.post('/', requireControllerOrAdmin, galleryController.addPhoto);
router.post('/:id/like', galleryController.likePhoto);
router.put('/:id', requireControllerOrAdmin, galleryController.updatePhoto);
router.delete('/:id', requireControllerOrAdmin, galleryController.deletePhoto);

export default router;

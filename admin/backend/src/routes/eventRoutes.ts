import { Router } from 'express';
import { eventController } from '../controllers/eventController.ts';
import { requireControllerOrAdmin } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEventById);
router.post('/', requireControllerOrAdmin, eventController.createEvent);
router.put('/:id', requireControllerOrAdmin, eventController.updateEvent);
router.delete('/:id', requireControllerOrAdmin, eventController.deleteEvent);

// Registrations & Application actions
router.post('/:id/register', eventController.register);
router.post('/:id/approve-application', eventController.approveApplication);
router.patch('/:id/registrations/:regId/reject', eventController.rejectRegistration);
router.delete('/:id/registrations/:regId', eventController.deleteRegistration);

export default router;

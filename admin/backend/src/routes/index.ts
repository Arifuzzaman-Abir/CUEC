import { Router } from 'express';
import statsRoutes from './statsRoutes.ts';
import authRoutes from './authRoutes.ts';
import clubRoutes from './clubRoutes.ts';
import eventRoutes from './eventRoutes.ts';
import announcementRoutes from './announcementRoutes.ts';
import galleryRoutes from './galleryRoutes.ts';
import applicationRoutes from './applicationRoutes.ts';
import userRoutes from './userRoutes.ts';
import memberRoutes from './memberRoutes.ts';
import memberRequestRoutes from './memberRequestRoutes.ts';

const apiRouter = Router();

apiRouter.use('/', statsRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/clubs', clubRoutes);
apiRouter.use('/events', eventRoutes);
apiRouter.use('/announcements', announcementRoutes);
apiRouter.use('/gallery', galleryRoutes);
apiRouter.use('/applications', applicationRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/members', memberRoutes);
apiRouter.use('/member-requests', memberRequestRoutes);

export default apiRouter;

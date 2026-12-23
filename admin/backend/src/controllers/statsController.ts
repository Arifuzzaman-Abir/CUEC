import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';

export const statsController = {
  getHealth: (_req: Request, res: Response) => {
    res.json({
      success: true,
      app: 'City University Events & Clubs (CUEC)',
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  },

  getStats: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const controllerClub =
      authUser?.role === 'controller' && authUser.clubAffiliation ? authUser.clubAffiliation : null;

    const scopedClubs = controllerClub ? db.clubs.filter(c => c.id === controllerClub) : db.clubs;
    const scopedEvents = controllerClub ? db.events.filter(e => e.clubId === controllerClub) : db.events;
    const scopedAnnouncements = controllerClub
      ? db.announcements.filter(a => a.clubId === controllerClub)
      : db.announcements;
    const scopedApplications = controllerClub
      ? db.applications.filter(a => a.targetClub === controllerClub)
      : db.applications;
    const scopedUsers = controllerClub
      ? db.users.filter(u => u.clubAffiliation === controllerClub)
      : db.users;

    const totalMembers = scopedClubs.reduce((acc, c) => acc + c.totalMembers, 0);
    const activeEvents = scopedEvents.filter(e => e.status === 'upcoming').length;
    const totalAnnouncements = scopedAnnouncements.length;
    const pendingApplications = scopedApplications.filter(a => a.status === 'pending').length;

    res.json({
      success: true,
      stats: {
        totalClubs: scopedClubs.length,
        totalWings: scopedClubs.reduce((acc, c) => acc + c.wings.length, 0),
        totalMembers,
        activeEvents,
        totalAnnouncements,
        pendingApplications,
        registeredUsers: scopedUsers.length
      }
    });
  }
};

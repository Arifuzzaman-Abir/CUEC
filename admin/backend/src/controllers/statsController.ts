import type { Request, Response } from 'express';
import { db } from '../models/db.ts';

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

  getStats: (_req: Request, res: Response) => {
    const totalMembers = db.clubs.reduce((acc, c) => acc + c.totalMembers, 0);
    const activeEvents = db.events.filter(e => e.status === 'upcoming').length;
    const totalAnnouncements = db.announcements.length;
    const pendingApplications = db.applications.filter(a => a.status === 'pending').length;

    res.json({
      success: true,
      stats: {
        totalClubs: db.clubs.length,
        totalWings: db.clubs.reduce((acc, c) => acc + c.wings.length, 0),
        totalMembers,
        activeEvents,
        totalAnnouncements,
        pendingApplications,
        registeredUsers: db.users.length
      }
    });
  }
};

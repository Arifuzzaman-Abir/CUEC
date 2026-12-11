import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { canManageClub, extractAuthUser } from '../middleware/authMiddleware.ts';

export const memberController = {
  getMembers: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    let members = db.users.filter(u => u.role === 'user');

    if (authUser?.role === 'controller') {
      members = members.filter(u => u.clubAffiliation === authUser.clubAffiliation);
    } else {
      const clubId = typeof req.query.clubId === 'string' ? req.query.clubId : '';
      if (clubId && clubId !== 'all') {
        members = members.filter(u => u.clubAffiliation === clubId);
      }
    }

    res.json({ success: true, members });
  },

  removeMember: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const targetUser = db.users.find(u => u.id === req.params.userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    if (targetUser.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Only regular student members can be removed via member management.'
      });
    }

    if (targetUser.clubAffiliation && !canManageClub(authUser, targetUser.clubAffiliation)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only remove members from your own club.'
      });
    }

    const oldClubId = targetUser.clubAffiliation;
    targetUser.clubAffiliation = undefined;
    targetUser.assignedWing = undefined;

    if (oldClubId) {
      const club = db.clubs.find(c => c.id === oldClubId);
      if (club && club.totalMembers > 0) {
        club.totalMembers -= 1;
      }
    }

    db.syncLeadershipAndMembership();
    db.save();

    res.json({
      success: true,
      user: targetUser,
      message: 'Student removed from club membership successfully.'
    });
  }
};

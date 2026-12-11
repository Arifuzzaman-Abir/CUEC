import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { clubService } from '../services/clubService.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ClubSubsector, ClubWing } from '../models/types.ts';

export const clubController = {
  getAllClubs: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    let clubs = clubService.getAllClubs();
    if (authUser?.role === 'controller' && authUser.clubAffiliation) {
      clubs = clubs.filter(c => c.id === authUser.clubAffiliation);
    }
    res.json({ success: true, clubs });
  },

  getClubById: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    if (authUser?.role === 'controller' && authUser.clubAffiliation && req.params.id !== authUser.clubAffiliation) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Controllers can only access their assigned club.'
      });
    }
    const club = clubService.getClubById(req.params.id);
    if (!club) {
      return res.status(404).json({ success: false, message: 'Club not found' });
    }
    res.json({ success: true, club });
  },

  updateClub: (req: Request, res: Response) => {
    const updated = clubService.updateClub(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Club not found' });
    }
    res.json({ success: true, club: updated });
  },

  addWing: (req: Request, res: Response) => {
    const club = clubService.getClubById(req.params.id);
    if (!club) {
      return res.status(404).json({ success: false, message: 'Club not found' });
    }

    const { name, slug, shortDesc, fullDesc, kicker, badge, weeklySchedule, roomLocation } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ success: false, message: 'Wing name and slug identifier are required.' });
    }

    const newWing: ClubWing = {
      id: req.body.id || `wing-${slug}-${Date.now()}`,
      clubId: club.id,
      slug: slug as ClubSubsector,
      name,
      kicker: kicker || `${name.toUpperCase()} WING`,
      shortDesc: shortDesc || `Official subsector wing of ${club.name}.`,
      fullDesc: fullDesc || shortDesc || `Official activities, seminars, and projects under ${name}.`,
      badge: badge || 'Active Wing',
      iconName: req.body.iconName || 'Sparkles',
      bannerUrl: req.body.bannerUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      vision: req.body.vision || 'Empowering City University students through continuous skill growth.',
      weeklySchedule: weeklySchedule || 'Fridays 4:00 PM',
      roomLocation: roomLocation || 'Campus Hub',
      conveners: req.body.conveners || [],
      keyActivities: req.body.keyActivities || ['Seminars', 'Competitions', 'Practical Workshops'],
      pastAchievements: req.body.pastAchievements || [],
      membershipPerks: req.body.membershipPerks || ['Official Certification', 'Leadership Experience']
    };

    clubService.addWing(req.params.id, newWing);
    res.status(201).json({ success: true, wing: newWing, club });
  },

  updateWing: (req: Request, res: Response) => {
    const updated = clubService.updateWing(req.params.id, req.params.wingId, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Wing not found' });
    }
    const club = clubService.getClubById(req.params.id);
    res.json({ success: true, wing: updated, club });
  },

  deleteWing: (req: Request, res: Response) => {
    const deleted = clubService.deleteWing(req.params.id, req.params.wingId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Wing not found' });
    }
    const club = clubService.getClubById(req.params.id);
    res.json({ success: true, message: 'Wing removed successfully.', club });
  }
};

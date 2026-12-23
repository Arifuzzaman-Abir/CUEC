import { db } from '../models/db.ts';
import type { Club, ClubWing } from '../models/types.ts';

export const clubService = {
  getAllClubs: (): Club[] => {
    return db.clubs;
  },

  getClubById: (id: string): Club | undefined => {
    return db.clubs.find(c => c.id === id);
  },

  updateClub: (id: string, updates: Partial<Club>): Club | null => {
    const idx = db.clubs.findIndex(c => c.id === id);
    if (idx === -1) return null;
    db.clubs[idx] = { ...db.clubs[idx], ...updates, id: db.clubs[idx].id };
    db.syncLeadershipAndMembership();
    db.save();
    return db.clubs[idx];
  },

  addWing: (clubId: string, wing: ClubWing): ClubWing | null => {
    const club = db.clubs.find(c => c.id === clubId);
    if (!club) return null;
    club.wings.push(wing);
    db.syncLeadershipAndMembership();
    db.save();
    return wing;
  },

  updateWing: (clubId: string, wingId: string, updates: Partial<ClubWing>): ClubWing | null => {
    const club = db.clubs.find(c => c.id === clubId);
    if (!club) return null;
    const wIdx = club.wings.findIndex(w => w.id === wingId || w.slug === wingId);
    if (wIdx === -1) return null;
    club.wings[wIdx] = { ...club.wings[wIdx], ...updates };
    db.syncLeadershipAndMembership();
    db.save();
    return club.wings[wIdx];
  },

  deleteWing: (clubId: string, wingId: string): boolean => {
    const club = db.clubs.find(c => c.id === clubId);
    if (!club) return false;
    const initialLen = club.wings.length;
    club.wings = club.wings.filter(w => w.id !== wingId && w.slug !== wingId);
    if (club.wings.length < initialLen) {
      db.syncLeadershipAndMembership();
      db.save();
      return true;
    }
    return false;
  }
};

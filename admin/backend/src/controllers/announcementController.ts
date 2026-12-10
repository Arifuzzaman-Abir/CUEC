import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';
import type { Announcement } from '../models/types.ts';

export const announcementController = {
  getAnnouncements: (req: Request, res: Response) => {
    let result = [...db.announcements];
    const { clubId, priority } = req.query;

    if (clubId && clubId !== 'all') {
      result = result.filter(a => a.clubId === clubId || a.clubId === 'all');
    }
    if (priority && priority !== 'all') {
      result = result.filter(a => a.priority === priority);
    }

    result.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

    res.json({ success: true, announcements: result });
  },

  createAnnouncement: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const { title, content, clubId, wingSlug, priority, category, attachmentName, imageUrl, pinned } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const newAnnouncement: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      content,
      clubId: clubId || 'all',
      wingSlug: wingSlug || 'all',
      priority: priority || 'general',
      publishedAt: new Date().toISOString(),
      authorName: authUser?.name || 'City University Student Affairs',
      authorRole: authUser?.role === 'administrator' ? 'Administrator' : 'Club Controller',
      attachmentName,
      imageUrl: imageUrl || undefined,
      category: category || 'Notice',
      pinned: !!pinned
    };

    db.announcements.unshift(newAnnouncement);
    db.save();
    res.status(201).json({ success: true, announcement: newAnnouncement });
  },

  updateAnnouncement: (req: Request, res: Response) => {
    const idx = db.announcements.findIndex(a => a.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    db.announcements[idx] = { ...db.announcements[idx], ...req.body, id: db.announcements[idx].id };
    db.save();
    res.json({ success: true, announcement: db.announcements[idx] });
  },

  deleteAnnouncement: (req: Request, res: Response) => {
    const initialLen = db.announcements.length;
    db.announcements = db.announcements.filter(a => a.id !== req.params.id);
    if (db.announcements.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }
    db.save();
    res.json({ success: true, message: 'Announcement removed successfully.' });
  }
};

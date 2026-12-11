import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { canManageClub, extractAuthUser } from '../middleware/authMiddleware.ts';
import type { Announcement, ClubCategory, ClubSubsector } from '../models/types.ts';

const COMPUTER_CLUB_WINGS: ClubSubsector[] = ['programming', 'cyber_security', 'research'];
const EVENTS_AND_CLUBS_WINGS: ClubSubsector[] = ['sports', 'cultural', 'tour'];
const ALLOWED_PRIORITIES = new Set(['urgent', 'important', 'general', 'competition']);

function resolveClubFromWing(wingSlug?: unknown): ClubCategory | null | 'invalid' {
  if (wingSlug === undefined || wingSlug === null || wingSlug === '' || wingSlug === 'all') {
    return null;
  }
  if (typeof wingSlug !== 'string') return 'invalid';
  if (COMPUTER_CLUB_WINGS.includes(wingSlug as ClubSubsector)) return 'computer_club';
  if (EVENTS_AND_CLUBS_WINGS.includes(wingSlug as ClubSubsector)) return 'events_and_clubs';
  return 'invalid';
}

function normalizePriority(priority?: unknown): Announcement['priority'] {
  if (priority === 'normal') return 'general';
  if (typeof priority === 'string' && ALLOWED_PRIORITIES.has(priority)) {
    return priority as Announcement['priority'];
  }
  return 'general';
}

function isSafeImageUrl(url: unknown): boolean {
  if (url === undefined || url === null || url === '') return true;
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(trimmed)
  );
}

export const announcementController = {
  getAnnouncements: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    let result = [...db.announcements];
    const { clubId, priority, wingSlug } = req.query;

    if (authUser?.role === 'controller' && authUser.clubAffiliation) {
      if (typeof clubId === 'string' && clubId !== 'all' && clubId !== authUser.clubAffiliation) {
        return res.json({ success: true, announcements: [] });
      }
      result = result.filter(a => a.clubId === authUser.clubAffiliation);
    } else if (typeof clubId === 'string' && clubId !== 'all') {
      result = result.filter(a => a.clubId === clubId || a.clubId === 'all');
    }

    if (typeof wingSlug === 'string' && wingSlug !== 'all') {
      result = result.filter(a => a.wingSlug === wingSlug);
    }
    if (typeof priority === 'string' && priority !== 'all') {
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
    if (!authUser) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const { title, content, clubId, wingSlug, priority, category, attachmentName, imageUrl, pinned, authorName, authorRole } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid image URL format.' });
    }

    const wingClub = resolveClubFromWing(wingSlug);
    if (wingClub === 'invalid') {
      return res.status(400).json({ success: false, message: 'Invalid club wing selected.' });
    }

    let resolvedClubId: ClubCategory | 'all' = 'all';

    if (authUser.role === 'controller') {
      if (!authUser.clubAffiliation) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. Controller account has no assigned club affiliation.'
        });
      }
      if (clubId && clubId !== 'all' && !canManageClub(authUser, clubId)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. Controllers can only publish notices for their own club.'
        });
      }
      if (wingClub && !canManageClub(authUser, wingClub)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. Controllers cannot publish notices under another club wing.'
        });
      }
      resolvedClubId = authUser.clubAffiliation;
    } else if (authUser.role === 'administrator') {
      if (clubId === 'computer_club' || clubId === 'events_and_clubs' || clubId === 'all') {
        resolvedClubId = clubId;
      }
    } else {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }

    const safeWingSlug: ClubSubsector | 'all' =
      typeof wingSlug === 'string' && wingSlug && wingSlug !== 'all'
        ? (wingSlug as ClubSubsector)
        : 'all';

    const defaultRole =
      authUser.role === 'administrator'
        ? 'Administrator'
        : authUser.clubAffiliation === 'computer_club'
        ? 'CUCC Controller'
        : 'CUEC Controller';

    const newAnnouncement: Announcement = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      clubId: resolvedClubId,
      wingSlug: safeWingSlug,
      priority: normalizePriority(priority),
      publishedAt: new Date().toISOString(),
      authorName: typeof authorName === 'string' && authorName.trim() ? authorName.trim() : authUser.name,
      authorRole:
        authUser.role === 'administrator' && typeof authorRole === 'string' && authorRole.trim()
          ? authorRole.trim()
          : defaultRole,
      attachmentName: typeof attachmentName === 'string' && attachmentName.trim() ? attachmentName.trim() : undefined,
      imageUrl: typeof imageUrl === 'string' && imageUrl.trim() ? imageUrl.trim() : undefined,
      category: typeof category === 'string' && category.trim() ? category.trim() : 'Notice',
      pinned: Boolean(pinned)
    };

    db.announcements.unshift(newAnnouncement);
    db.save();
    res.status(201).json({ success: true, announcement: newAnnouncement });
  },

  updateAnnouncement: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const idx = db.announcements.findIndex(a => a.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    const existing = db.announcements[idx];
    if (!canManageClub(authUser, existing.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only modify notices belonging to your own club.'
      });
    }

    const body = req.body ?? {};
    if (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim())) {
      return res.status(400).json({ success: false, message: 'Notice title cannot be empty.' });
    }
    if (body.content !== undefined && (typeof body.content !== 'string' || !body.content.trim())) {
      return res.status(400).json({ success: false, message: 'Notice content cannot be empty.' });
    }
    if (!isSafeImageUrl(body.imageUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid image URL format.' });
    }

    const wingClub = resolveClubFromWing(body.wingSlug);
    if (wingClub === 'invalid') {
      return res.status(400).json({ success: false, message: 'Invalid club wing selected.' });
    }

    let nextClubId: ClubCategory | 'all' = existing.clubId;

    if (authUser.role === 'controller') {
      if (!authUser.clubAffiliation) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. Controller account has no assigned club affiliation.'
        });
      }
      if (body.clubId && body.clubId !== 'all' && !canManageClub(authUser, body.clubId)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. You cannot reassign a notice to another club.'
        });
      }
      if (wingClub && !canManageClub(authUser, wingClub)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. You cannot reassign a notice to another club wing.'
        });
      }
      nextClubId = authUser.clubAffiliation;
    } else if (authUser.role === 'administrator' && body.clubId) {
      if (body.clubId === 'all' || body.clubId === 'computer_club' || body.clubId === 'events_and_clubs') {
        nextClubId = body.clubId;
      }
    }

    const updated: Announcement = {
      ...existing,
      id: existing.id,
      publishedAt: existing.publishedAt,
      clubId: nextClubId,
      title: typeof body.title === 'string' ? body.title.trim() : existing.title,
      content: typeof body.content === 'string' ? body.content.trim() : existing.content,
      wingSlug:
        body.wingSlug !== undefined
          ? (typeof body.wingSlug === 'string' && body.wingSlug ? (body.wingSlug as ClubSubsector | 'all') : 'all')
          : existing.wingSlug,
      priority: body.priority !== undefined ? normalizePriority(body.priority) : existing.priority,
      category:
        typeof body.category === 'string' && body.category.trim() ? body.category.trim() : existing.category,
      attachmentName:
        body.attachmentName !== undefined
          ? (typeof body.attachmentName === 'string' && body.attachmentName.trim() ? body.attachmentName.trim() : undefined)
          : existing.attachmentName,
      imageUrl:
        body.imageUrl !== undefined
          ? (typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : undefined)
          : existing.imageUrl,
      pinned: body.pinned !== undefined ? Boolean(body.pinned) : existing.pinned,
      authorName:
        typeof body.authorName === 'string' && body.authorName.trim()
          ? body.authorName.trim()
          : existing.authorName,
      authorRole:
        authUser.role === 'administrator' && typeof body.authorRole === 'string' && body.authorRole.trim()
          ? body.authorRole.trim()
          : existing.authorRole
    };

    db.announcements[idx] = updated;
    db.save();
    res.json({ success: true, announcement: updated });
  },

  deleteAnnouncement: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const existing = db.announcements.find(a => a.id === req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }
    if (!canManageClub(authUser, existing.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only delete notices belonging to your own club.'
      });
    }

    db.announcements = db.announcements.filter(a => a.id !== req.params.id);
    db.save();
    res.json({ success: true, message: 'Announcement removed successfully.' });
  }
};

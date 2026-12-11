import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { eventService } from '../services/eventService.ts';
import { canManageClub, extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ClubCategory, ClubEvent, EventRegistration } from '../models/types.ts';

function resolveClubFromWing(wingSlug?: string): ClubCategory {
  return ['programming', 'cyber_security', 'research'].includes(String(wingSlug))
    ? 'computer_club'
    : 'events_and_clubs';
}

export const eventController = {
  getEvents: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const { clubId, wingSlug, status, search } = req.query;

    let effectiveClubId = clubId as string | undefined;
    if (authUser?.role === 'controller' && authUser.clubAffiliation) {
      if (effectiveClubId && effectiveClubId !== 'all' && effectiveClubId !== authUser.clubAffiliation) {
        return res.json({ success: true, events: [] });
      }
      if (wingSlug && wingSlug !== 'all' && resolveClubFromWing(wingSlug as string) !== authUser.clubAffiliation) {
        return res.json({ success: true, events: [] });
      }
      effectiveClubId = authUser.clubAffiliation;
    }

    const events = eventService.getEvents({
      clubId: effectiveClubId,
      wingSlug: wingSlug as string,
      status: status as string,
      search: search as string
    });
    res.json({ success: true, events });
  },

  getEventById: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const evt = eventService.getEventById(req.params.id);
    if (!evt) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (authUser?.role === 'controller' && !canManageClub(authUser, evt.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only access events belonging to your own club.'
      });
    }
    res.json({ success: true, event: evt });
  },

  createEvent: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const {
      title,
      clubId,
      wingSlug,
      category,
      description,
      fullDetails,
      bannerUrl,
      date,
      time,
      venue,
      registrationDeadline,
      capacity,
      chiefGuests,
      tags,
      kicker
    } = req.body;

    if (!title || !wingSlug || !date || !venue) {
      return res.status(400).json({ success: false, message: 'Missing required event fields.' });
    }

    const resolvedClubId: ClubCategory = clubId || resolveClubFromWing(wingSlug);
    if (!canManageClub(authUser, resolvedClubId) || !canManageClub(authUser, resolveClubFromWing(wingSlug))) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only create events for your assigned club.'
      });
    }

    const newEvent: ClubEvent = {
      id: `evt-${Date.now()}`,
      title,
      clubId: resolvedClubId,
      wingSlug,
      category: category || 'General Event',
      kicker: kicker || `${(category || 'Event').toUpperCase()} · ${wingSlug.replace('_', ' ').toUpperCase()}`,
      description,
      fullDetails: fullDetails || description,
      bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
      date,
      time: time || '10:00 AM',
      venue,
      registrationDeadline: registrationDeadline || date,
      capacity: Number(capacity) || 100,
      registeredCount: 0,
      chiefGuests: Array.isArray(chiefGuests) ? chiefGuests : (chiefGuests ? [chiefGuests] : []),
      tags: Array.isArray(tags) ? tags : ['CUEC', 'Campus'],
      isFeatured: req.body.isFeatured || false,
      status: 'upcoming',
      registrations: []
    };

    const saved = eventService.createEvent(newEvent);
    res.status(201).json({ success: true, event: saved });
  },

  updateEvent: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const existing = eventService.getEventById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (!canManageClub(authUser, existing.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only edit events belonging to your own club.'
      });
    }
    if (req.body?.clubId && !canManageClub(authUser, req.body.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You cannot transfer events to another club.'
      });
    }
    if (req.body?.wingSlug && !canManageClub(authUser, resolveClubFromWing(req.body.wingSlug))) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You cannot assign an event to another club wing.'
      });
    }

    const updated = eventService.updateEvent(req.params.id, req.body);
    res.json({ success: true, event: updated });
  },

  deleteEvent: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const existing = eventService.getEventById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    if (!canManageClub(authUser, existing.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only remove events belonging to your own club.'
      });
    }

    eventService.deleteEvent(req.params.id);
    res.json({ success: true, message: 'Event removed successfully.' });
  },

  register: (req: Request, res: Response) => {
    const { userId, userName, studentId, email, department } = req.body;
    if (!userName || !studentId || !email) {
      return res.status(400).json({ success: false, message: 'Student information is required for registration.' });
    }

    const result = eventService.registerForEvent(req.params.id, {
      userId,
      userName,
      studentId,
      email,
      department
    });

    if (!result.success) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  },

  approveApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const evt = db.events.find(e => e.id === req.params.id);
    if (!evt) return res.status(404).json({ success: false, message: 'Event not found' });

    if (!canManageClub(authUser, evt.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only approve registrations for events in your own club.'
      });
    }

    const { regId: bodyRegId, userName, studentId, email, department, wingSlug, adminName } = req.body || {};
    const regId = bodyRegId || req.params.regId;

    if (regId) {
      const existing = evt.registrations.find(r => r.id === regId);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Application record not found.' });
      }
      existing.status = 'approved';
      existing.approvedBy = adminName || authUser?.name || 'Administrator';
      existing.approvedAt = new Date().toISOString();
      evt.registeredCount = evt.registrations.filter(r => r.status === 'approved').length;
      db.save();
      return res.json({ success: true, message: `Application for ${existing.userName} approved successfully.`, event: evt, registration: existing });
    }

    if (!userName || !studentId || !email) {
      return res.status(400).json({ success: false, message: 'Student name, ID, and email are required to approve.' });
    }

    const newRegistration: EventRegistration = {
      id: `reg-${Date.now()}`,
      userId: `user-${studentId.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`,
      userName,
      studentId,
      email,
      department: department || 'General Studies',
      registeredAt: new Date().toISOString(),
      ticketCode: `CUEC-${(wingSlug || evt.wingSlug || 'EVT').substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'approved',
      wingSlug: (wingSlug || evt.wingSlug) as any,
      approvedBy: adminName || authUser?.name || 'Administrator',
      approvedAt: new Date().toISOString()
    };

    evt.registrations.unshift(newRegistration);
    evt.registeredCount = evt.registrations.filter(r => r.status === 'approved').length;
    db.save();

    res.json({
      success: true,
      message: `New student ${userName} has been approved and joined into ${evt.title}.`,
      event: evt,
      registration: newRegistration
    });
  },

  rejectRegistration: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const evt = db.events.find(e => e.id === req.params.id);
    if (!evt) return res.status(404).json({ success: false, message: 'Event not found' });
    if (!canManageClub(authUser, evt.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only reject registrations for events in your own club.'
      });
    }
    const reg = evt.registrations.find(r => r.id === req.params.regId);
    if (!reg) return res.status(404).json({ success: false, message: 'Application record not found.' });

    reg.status = 'rejected';
    evt.registeredCount = evt.registrations.filter(r => r.status === 'approved').length;
    db.save();
    res.json({ success: true, message: 'Application marked as rejected.', event: evt });
  },

  deleteRegistration: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const evt = db.events.find(e => e.id === req.params.id);
    if (!evt) return res.status(404).json({ success: false, message: 'Event not found' });
    if (!canManageClub(authUser, evt.clubId)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only remove registrations for events in your own club.'
      });
    }
    evt.registrations = evt.registrations.filter(r => r.id !== req.params.regId);
    evt.registeredCount = evt.registrations.filter(r => r.status === 'approved').length;
    db.save();
    res.json({ success: true, message: 'Application removed.', event: evt });
  }
};

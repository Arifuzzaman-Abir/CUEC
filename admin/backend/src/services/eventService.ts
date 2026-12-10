import { db } from '../models/db.ts';
import type { ClubEvent, EventRegistration } from '../models/types.ts';
import { generateTicketCode } from '../utils/idGenerator.ts';

export const eventService = {
  getEvents: (filters: { clubId?: string; wingSlug?: string; status?: string; search?: string }): ClubEvent[] => {
    let result = [...db.events];
    if (filters.clubId && filters.clubId !== 'all') {
      result = result.filter(e => e.clubId === filters.clubId);
    }
    if (filters.wingSlug && filters.wingSlug !== 'all') {
      result = result.filter(e => e.wingSlug === filters.wingSlug);
    }
    if (filters.status && filters.status !== 'all') {
      result = result.filter(e => e.status === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q)
      );
    }
    return result;
  },

  getEventById: (id: string): ClubEvent | undefined => {
    return db.events.find(e => e.id === id);
  },

  createEvent: (eventData: ClubEvent): ClubEvent => {
    db.events.unshift(eventData);
    db.save();
    return eventData;
  },

  updateEvent: (id: string, updates: Partial<ClubEvent>): ClubEvent | null => {
    const idx = db.events.findIndex(e => e.id === id);
    if (idx === -1) return null;
    db.events[idx] = { ...db.events[idx], ...updates, id: db.events[idx].id };
    db.save();
    return db.events[idx];
  },

  deleteEvent: (id: string): boolean => {
    const initialLen = db.events.length;
    db.events = db.events.filter(e => e.id !== id);
    if (db.events.length < initialLen) {
      db.save();
      return true;
    }
    return false;
  },

  registerForEvent: (eventId: string, regData: { userId?: string; userName: string; studentId: string; email: string; department?: string }): { success: boolean; message?: string; registration?: EventRegistration; event?: ClubEvent } => {
    const evt = db.events.find(e => e.id === eventId);
    if (!evt) return { success: false, message: 'Event not found' };

    const alreadyRegistered = evt.registrations.some(
      r => r.studentId === regData.studentId || r.email === regData.email || (regData.userId && r.userId === regData.userId)
    );
    if (alreadyRegistered) {
      return { success: false, message: 'Student is already registered for this event.' };
    }

    const registration: EventRegistration = {
      id: `reg-${Date.now()}`,
      userId: regData.userId || `guest-${Date.now()}`,
      userName: regData.userName,
      studentId: regData.studentId,
      email: regData.email,
      department: regData.department || 'General Studies',
      registeredAt: new Date().toISOString(),
      ticketCode: generateTicketCode(evt.clubId)
    };

    evt.registrations.push(registration);
    evt.registeredCount = evt.registrations.filter(r => r.status !== 'rejected').length;
    db.save();
    return { success: true, registration, event: evt };
  }
};

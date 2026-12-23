import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';
import { UserModel } from '../models/schemas/index.ts';
import { mongoConnectionState } from '../config/mongo.ts';
import type { ClubCategory, ClubSubsector, ControllerApplicationRecord, User, UserRole } from '../models/types.ts';

async function syncUserToMongo(user: User) {
  if (!mongoConnectionState.isConnected) return;
  try {
    await UserModel.findOneAndUpdate(
      { id: user.id },
      { $set: user },
      { upsert: true, new: true }
    );
  } catch {
    // Fallback local store already saved
  }
}

function getClubForWing(wing: string): ClubCategory {
  if (['programming', 'cyber_security', 'research'].includes(wing)) {
    return 'computer_club';
  }
  return 'events_and_clubs';
}

export const authController = {
  login: async (req: Request, res: Response) => {
    const { email, username, name, role, clubAffiliation } = req.body || {};
    const searchEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';
    const searchName = typeof (username ?? name) === 'string' ? String(username ?? name).toLowerCase().trim() : '';

    if (!searchEmail || !searchName) {
      return res.status(400).json({
        success: false,
        message: 'Both username/full name and email address are required to sign in.'
      });
    }

    // Match existing user strictly by email
    const user = db.users.find(u => u.email.toLowerCase() === searchEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or username. No account matches that email address.'
      });
    }

    // Verify exact username/full name matches the registered account
    if (user.name.toLowerCase().trim() !== searchName) {
      return res.status(401).json({
        success: false,
        message: 'Username does not match the registered account for this email.'
      });
    }

    // Verify selected role matches account role
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Role mismatch. This account is registered as "${user.role}", not "${role}".`
      });
    }

    // Verify controller affiliation matches (CUCC vs CUEC)
    if (user.role === 'controller' && clubAffiliation && user.clubAffiliation !== clubAffiliation) {
      return res.status(403).json({
        success: false,
        message: 'Controller club mismatch. Please select the correct controller unit (CUCC or CUEC).'
      });
    }

    res.json({ success: true, user });
  },

  register: async (req: Request, res: Response) => {
    const { name, username, email, role, studentId, department, semester, clubAffiliation, assignedWing } = req.body || {};
    const finalName = String(username || name || '').trim();
    const finalEmail = String(email || '').trim();
    if (!finalName || !finalEmail) {
      return res.status(400).json({ success: false, message: 'Username and email are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (role === 'administrator' || role === 'controller') {
      return res.status(403).json({
        success: false,
        message: 'Administrator and Controller accounts cannot be self-created. Please create a Student account or sign in with assigned credentials.'
      });
    }

    const existing = db.users.find(u => u.email.toLowerCase() === finalEmail.toLowerCase());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in using Login.'
      });
    }

    const derivedClub: ClubCategory = clubAffiliation || (assignedWing ? getClubForWing(assignedWing) : 'computer_club');
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: finalName,
      email: finalEmail,
      role: 'user',
      studentId: studentId || `CU-${Math.floor(1000 + Math.random() * 9000)}`,
      department: department || 'Computer Science & Engineering',
      semester: semester || '1st Semester',
      clubAffiliation: derivedClub,
      assignedWing: assignedWing || (derivedClub === 'events_and_clubs' ? 'sports' : 'programming'),
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalName)}&backgroundColor=D40000`,
      joinedAt: new Date().toISOString().split('T')[0]
    };

    db.users.push(newUser);
    db.save();
    await syncUserToMongo(newUser);
    res.status(201).json({ success: true, user: newUser });
  },

  me: (req: Request, res: Response) => {
    const user = extractAuthUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    res.json({ success: true, user });
  },

  applyAsController: async (req: Request, res: Response) => {
    const { name, email, studentId, department, assignedWing, reason } = req.body || {};
    if (!name || !email || !studentId) {
      return res.status(400).json({ success: false, message: 'Full name, Student/Faculty ID, and email are required.' });
    }

    const wing = (['programming', 'cyber_security', 'research', 'sports', 'cultural', 'tour'].includes(assignedWing)
      ? assignedWing
      : 'programming') as ClubSubsector;
    const clubAffiliation = getClubForWing(wing);

    const record: ControllerApplicationRecord = {
      id: `ctrl-app-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      studentId: String(studentId).trim(),
      department: String(department || 'Computer Science & Engineering').trim(),
      assignedWing: wing,
      clubAffiliation,
      reason: String(reason || '').trim(),
      status: 'pending',
      appliedAt: new Date().toISOString()
    };

    db.controllerApplications.unshift(record);
    db.save();
    res.status(201).json({ success: true, application: record, message: 'Controller application submitted for review.' });
  },

  getControllerApplications: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    if (!authUser || authUser.role !== 'administrator') {
      return res.json({ success: true, applications: [] });
    }
    res.json({ success: true, applications: db.controllerApplications });
  },

  reviewControllerApplication: async (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appRecord = db.controllerApplications.find(a => a.id === req.params.id);
    if (!appRecord) {
      return res.status(404).json({ success: false, message: 'Controller application not found.' });
    }

    const decision = req.body?.decision === 'approved' ? 'approved' : 'rejected';
    appRecord.status = decision;
    appRecord.reviewedBy = authUser?.name || 'Administrator';
    appRecord.reviewedAt = new Date().toISOString();

    if (decision === 'approved') {
      const targetUser = db.users.find(u => u.email.toLowerCase() === appRecord.email.toLowerCase());
      if (targetUser) {
        targetUser.role = 'controller';
        targetUser.clubAffiliation = appRecord.clubAffiliation;
        targetUser.assignedWing = appRecord.assignedWing;
        await syncUserToMongo(targetUser);
      }
    }

    db.save();
    res.json({
      success: true,
      application: appRecord,
      message: decision === 'approved'
        ? `${appRecord.name} has been approved as a Club Controller.`
        : `Controller application from ${appRecord.name} has been rejected.`
    });
  }
};

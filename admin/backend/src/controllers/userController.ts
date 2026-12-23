import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import type { User } from '../models/types.ts';

export const userController = {
  getUsers: (_req: Request, res: Response) => {
    res.json({ success: true, users: db.users });
  },

  createUser: (req: Request, res: Response) => {
    const { name, email, studentId, department, batch, semester, role, clubAffiliation, assignedWing, phone, joinedAt } = req.body;
    if (!name || !email || !studentId) {
      return res.status(400).json({ success: false, message: 'Name, email, and Student ID are required.' });
    }

    const exists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase() || u.studentId === studentId);
    if (exists) {
      return res.status(400).json({ success: false, message: 'A user with this email or ID already exists.' });
    }

    const newUser: User = {
      id: `usr-${role || 'std'}-${Date.now()}`,
      name,
      email,
      role: role || 'user',
      studentId,
      department: department || 'Undergraduate',
      batch: batch || '58th Batch',
      semester: semester || '1st Semester',
      clubAffiliation: clubAffiliation || 'computer_club',
      assignedWing: assignedWing || undefined,
      phone: phone || undefined,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=D40000`,
      joinedAt: joinedAt || new Date().toISOString()
    };

    db.users.push(newUser);
    db.syncLeadershipAndMembership();
    db.save();
    res.status(201).json({ success: true, user: newUser });
  },

  updateUser: (req: Request, res: Response) => {
    const idx = db.users.findIndex(u => u.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    db.users[idx] = { ...db.users[idx], ...req.body, id: db.users[idx].id };
    db.syncLeadershipAndMembership();
    db.save();
    res.json({ success: true, user: db.users[idx] });
  },

  deleteUser: (req: Request, res: Response) => {
    if (req.params.id === 'usr-admin-1') {
      return res.status(400).json({ success: false, message: 'Primary administrator account cannot be removed.' });
    }

    const targetUser = db.users.find(u => u.id === req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    db.users = db.users.filter(u => u.id !== req.params.id);
    db.syncLeadershipAndMembership();
    db.save();
    res.json({
      success: true,
      message: `User "${targetUser.name}" successfully removed.`
    });
  }
};

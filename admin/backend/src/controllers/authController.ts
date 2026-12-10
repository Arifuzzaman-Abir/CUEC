import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import type { User, UserRole } from '../models/types.ts';

export const authController = {
  login: (req: Request, res: Response) => {
    const { email, username, name, role } = req.body;
    if (!email && !username && !name) {
      return res.status(400).json({ success: false, message: 'Username and email are required.' });
    }

    const searchEmail = (email || '').toLowerCase().trim();
    const searchName = (username || name || '').toLowerCase().trim();

    let user = db.users.find(u =>
      (searchEmail && u.email.toLowerCase() === searchEmail) ||
      (searchName && u.name.toLowerCase() === searchName) ||
      ((searchEmail === 'admin@cityuniversity.edu' || searchEmail === 'arifuzzamanabir2025@gmail.com') && u.role === 'administrator')
    );

    if (!user && role) {
      user = db.users.find(u => u.role === role);
    }

    if (!user) {
      const finalRole: UserRole = role || 'user';
      user = {
        id: `usr-${Date.now()}`,
        name: username || name || 'User',
        email: email || `${(username || 'user').toLowerCase().replace(/\s+/g, '')}@cityuniversity.edu`,
        role: finalRole,
        studentId: `CU-${Math.floor(1000 + Math.random() * 9000)}`,
        department: 'Computer Science & Engineering',
        joinedAt: new Date().toISOString().split('T')[0]
      };
      db.users.push(user);
      db.save();
    } else {
      let modified = false;
      if (role && user.role !== role) {
        user.role = role;
        modified = true;
      }
      if (username && (!user.name || user.name === 'User')) {
        user.name = username;
        modified = true;
      }
      if (modified) db.save();
    }

    res.json({ success: true, user });
  },

  register: (req: Request, res: Response) => {
    const { name, username, email, role, studentId, department, semester, clubAffiliation, assignedWing } = req.body;
    const finalName = (username || name || '').trim();
    const finalEmail = (email || '').trim();
    if (!finalName || !finalEmail) {
      return res.status(400).json({ success: false, message: 'Username and email are required.' });
    }

    const existing = db.users.find(u => u.email.toLowerCase() === finalEmail.toLowerCase());
    if (existing) {
      existing.name = finalName;
      if (role) existing.role = role;
      db.save();
      return res.json({ success: true, user: existing });
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: finalName,
      email: finalEmail,
      role: role || 'user',
      studentId: studentId || `CU-${Math.floor(1000 + Math.random() * 9000)}`,
      department: department || 'Computer Science & Engineering',
      semester: semester || '1st Semester',
      clubAffiliation: clubAffiliation || 'computer_club',
      assignedWing: assignedWing || 'programming',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalName)}&backgroundColor=D40000`,
      joinedAt: new Date().toISOString().split('T')[0]
    };

    db.users.push(newUser);
    db.save();
    res.status(201).json({ success: true, user: newUser });
  }
};

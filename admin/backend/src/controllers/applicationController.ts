import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ControllerApplication } from '../models/types.ts';

export const applicationController = {
  getApplications: (req: Request, res: Response) => {
    let result = [...db.applications];
    const { clubId, wingSlug, status } = req.query;

    if (clubId && clubId !== 'all') {
      result = result.filter(a => a.targetClub === clubId);
    }
    if (wingSlug && wingSlug !== 'all') {
      result = result.filter(a => a.targetWing === wingSlug);
    }
    if (status && status !== 'all') {
      result = result.filter(a => a.status === status);
    }

    res.json({ success: true, applications: result });
  },

  submitApplication: (req: Request, res: Response) => {
    const {
      applicantName,
      applicantEmail,
      studentId,
      department,
      currentSemester,
      cgpa,
      targetClub,
      targetWing,
      statementOfIntent,
      experience,
      portfolioLink
    } = req.body;

    if (!applicantName || !applicantEmail || !studentId || !targetClub || !targetWing) {
      return res.status(400).json({ success: false, message: 'Please complete student name, email, ID, club, and wing fields.' });
    }

    const existing = db.applications.find(
      a => a.studentId === studentId && a.targetClub === targetClub && a.targetWing === targetWing && a.status === 'pending'
    );
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active pending application under review for this wing.'
      });
    }

    const newApp: ControllerApplication = {
      id: `app-${Date.now()}`,
      applicantName,
      applicantEmail,
      studentId,
      department: department || 'Undergraduate',
      currentSemester: currentSemester || '3rd Semester',
      cgpa: cgpa || '3.50',
      targetClub,
      targetWing,
      statementOfIntent: statementOfIntent || 'Enthusiastic to join and contribute to club activities.',
      experience: experience || 'Active university volunteer',
      portfolioLink,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    db.applications.unshift(newApp);
    db.save();
    res.status(201).json({ success: true, application: newApp, message: 'Joining application submitted successfully.' });
  },

  directAdmit: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const {
      applicantName,
      applicantEmail,
      studentId,
      department,
      currentSemester,
      cgpa,
      targetClub,
      targetWing,
      adminNotes
    } = req.body;

    if (!applicantName || !applicantEmail || !studentId || !targetClub || !targetWing) {
      return res.status(400).json({ success: false, message: 'Student name, email, ID, club, and wing are required.' });
    }

    const newApp: ControllerApplication = {
      id: `app-admit-${Date.now()}`,
      applicantName,
      applicantEmail,
      studentId,
      department: department || 'Undergraduate',
      currentSemester: currentSemester || '3rd Semester',
      cgpa: cgpa || '3.50',
      targetClub,
      targetWing,
      statementOfIntent: 'Direct admission approved by Club Administration.',
      experience: 'Admitted student member',
      status: 'approved',
      submittedAt: new Date().toISOString(),
      reviewedAt: new Date().toISOString(),
      reviewedBy: authUser?.name || 'Administrator',
      adminNotes: adminNotes || 'Directly admitted and approved into club.'
    };

    db.applications.unshift(newApp);

    const club = db.clubs.find(c => c.id === targetClub);
    if (club) {
      club.totalMembers += 1;
    }

    const existingUser = db.users.find(u => u.email === applicantEmail || u.studentId === studentId);
    if (existingUser) {
      existingUser.clubAffiliation = targetClub;
      existingUser.assignedWing = targetWing;
    } else {
      db.users.push({
        id: `usr-mem-${Date.now()}`,
        name: applicantName,
        email: applicantEmail,
        role: 'user',
        studentId,
        department: department || 'Undergraduate',
        semester: currentSemester || '3rd Semester',
        clubAffiliation: targetClub,
        assignedWing: targetWing,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(applicantName)}&backgroundColor=D40000`,
        joinedAt: new Date().toISOString().split('T')[0]
      });
    }

    db.syncLeadershipAndMembership();
    db.save();

    res.status(201).json({
      success: true,
      application: newApp,
      message: `${applicantName} has been directly admitted and approved into ${club?.name || targetClub}.`
    });
  },

  approveApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    appItem.status = 'approved';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser?.name || 'Administrator';
    appItem.adminNotes = req.body.adminNotes || 'Joining request reviewed and approved for official membership.';

    const targetClub = db.clubs.find(c => c.id === appItem.targetClub);
    if (targetClub) {
      targetClub.totalMembers += 1;
    }

    const existingUser = db.users.find(u => u.email === appItem.applicantEmail || u.studentId === appItem.studentId);
    if (existingUser) {
      existingUser.clubAffiliation = appItem.targetClub;
      existingUser.assignedWing = appItem.targetWing;
    } else {
      db.users.push({
        id: `usr-mem-${Date.now()}`,
        name: appItem.applicantName,
        email: appItem.applicantEmail,
        role: 'user',
        studentId: appItem.studentId,
        department: appItem.department,
        semester: appItem.currentSemester,
        clubAffiliation: appItem.targetClub,
        assignedWing: appItem.targetWing,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(appItem.applicantName)}&backgroundColor=D40000`,
        joinedAt: new Date().toISOString().split('T')[0]
      });
    }

    db.syncLeadershipAndMembership();
    db.save();

    res.json({
      success: true,
      application: appItem,
      message: `Joining request for ${appItem.applicantName} approved successfully.`
    });
  },

  rejectApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    appItem.status = 'rejected';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser?.name || 'Administrator';
    appItem.adminNotes = req.body.adminNotes || 'Does not meet current membership criteria or wing prerequisites.';

    db.save();

    res.json({
      success: true,
      application: appItem,
      message: `Application for ${appItem.applicantName} marked as rejected.`
    });
  },

  deleteApplication: (req: Request, res: Response) => {
    const initialLen = db.applications.length;
    db.applications = db.applications.filter(a => a.id !== req.params.id);
    if (db.applications.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    db.save();
    res.json({ success: true, message: 'Application record removed.' });
  }
};

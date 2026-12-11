import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { canManageClub, extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ClubCategory, ControllerApplication } from '../models/types.ts';

function resolveClubFromWing(wingSlug?: string): ClubCategory {
  return ['programming', 'cyber_security', 'research'].includes(String(wingSlug))
    ? 'computer_club'
    : 'events_and_clubs';
}

export const applicationController = {
  getApplications: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    if (!authUser) {
      return res.json({ success: true, applications: [] });
    }

    let result = [...db.applications];
    const { clubId, targetClub, wingSlug, targetWing, status } = req.query;

    const effectiveClub = (targetClub || clubId) as string | undefined;
    const effectiveWing = (targetWing || wingSlug) as string | undefined;

    if (effectiveClub && effectiveClub !== 'all') {
      result = result.filter(a => a.targetClub === effectiveClub);
    }
    if (effectiveWing && effectiveWing !== 'all') {
      result = result.filter(a => a.targetWing === effectiveWing);
    }
    if (status && status !== 'all') {
      result = result.filter(a => a.status === status);
    }

    if (authUser.role === 'controller') {
      result = result.filter(a => a.targetClub === authUser.clubAffiliation);
    } else if (authUser.role === 'user') {
      const emailLower = authUser.email.toLowerCase();
      result = result.filter(
        a =>
          a.userId === authUser.id ||
          a.applicantEmail.toLowerCase() === emailLower ||
          (authUser.studentId && a.studentId === authUser.studentId)
      );
    }

    res.json({ success: true, applications: result });
  },

  submitApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ success: false, message: 'Authentication required to submit an application.' });
    }

    const body = req.body || {};
    const targetWing = body.targetWing;
    const targetClub = body.targetClub || resolveClubFromWing(targetWing);

    const applicantName = authUser.role === 'user' ? authUser.name : (body.applicantName || authUser.name);
    const applicantEmail = authUser.role === 'user' ? authUser.email : (body.applicantEmail || authUser.email);
    const studentId = body.studentId || authUser.studentId;
    const department = body.department || authUser.department || 'Undergraduate';
    const currentSemester = body.currentSemester || authUser.semester || '3rd Semester';

    if (!applicantName || !applicantEmail || !studentId || !targetClub || !targetWing) {
      return res.status(400).json({ success: false, message: 'Please complete student name, email, ID, club, and wing fields.' });
    }

    const existing = db.applications.find(
      a =>
        (a.studentId === studentId || a.applicantEmail.toLowerCase() === String(applicantEmail).toLowerCase()) &&
        a.targetClub === targetClub &&
        a.targetWing === targetWing &&
        (a.status === 'pending' || a.status === 'approved')
    );
    if (existing) {
      return res.status(400).json({
        success: false,
        message:
          existing.status === 'approved'
            ? 'You are already an approved member of this club wing.'
            : 'You already have an active pending application under review for this wing.'
      });
    }

    const newApp: ControllerApplication = {
      id: `app-${Date.now()}`,
      userId: authUser.id,
      applicantName,
      applicantEmail,
      studentId,
      department,
      currentSemester,
      cgpa: body.cgpa || '3.50',
      targetClub,
      targetWing,
      statementOfIntent: body.statementOfIntent || 'Enthusiastic to join and contribute to club activities.',
      experience: body.experience || 'Active university volunteer',
      portfolioLink: body.portfolioLink,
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

    if (!canManageClub(authUser, targetClub) || !canManageClub(authUser, resolveClubFromWing(targetWing))) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only admit members into your own club.'
      });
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
      club,
      message: `${applicantName} has been directly admitted and approved into ${club?.name || targetClub}.`
    });
  },

  approveApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (!canManageClub(authUser, appItem.targetClub)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only approve applications for your own club.'
      });
    }

    const wasAlreadyApproved = appItem.status === 'approved';
    appItem.status = 'approved';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser?.name || 'Administrator';
    appItem.adminNotes = req.body?.adminNotes || 'Joining request reviewed and approved for official membership.';

    const targetClub = db.clubs.find(c => c.id === appItem.targetClub);
    if (targetClub && !wasAlreadyApproved) {
      targetClub.totalMembers += 1;
    }

    const existingUser = db.users.find(
      u => u.id === appItem.userId || u.email.toLowerCase() === appItem.applicantEmail.toLowerCase() || u.studentId === appItem.studentId
    );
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
      club: targetClub,
      message: `Joining request for ${appItem.applicantName} approved successfully.`
    });
  },

  rejectApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (!canManageClub(authUser, appItem.targetClub)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only reject applications for your own club.'
      });
    }

    appItem.status = 'rejected';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser?.name || 'Administrator';
    appItem.adminNotes = req.body?.adminNotes || 'Does not meet current membership criteria or wing prerequisites.';

    db.save();

    res.json({
      success: true,
      application: appItem,
      message: `Application for ${appItem.applicantName} marked as rejected.`
    });
  },

  deleteApplication: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (!canManageClub(authUser, appItem.targetClub)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only remove applications belonging to your own club.'
      });
    }

    db.applications = db.applications.filter(a => a.id !== req.params.id);
    db.save();
    res.json({ success: true, message: 'Application record removed.' });
  }
};

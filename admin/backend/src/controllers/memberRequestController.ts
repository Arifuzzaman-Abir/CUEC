import type { Request, Response } from 'express';
import { db } from '../models/db.ts';
import { canManageClub, extractAuthUser } from '../middleware/authMiddleware.ts';
import type { ClubCategory, ClubSubsector, ControllerApplication } from '../models/types.ts';

function toMemberRequestShape(app: ControllerApplication) {
  const matchedUser = db.users.find(
    u => u.id === app.userId || u.email.toLowerCase() === app.applicantEmail.toLowerCase() || u.studentId === app.studentId
  );
  return {
    id: app.id,
    userId: app.userId || matchedUser?.id || `usr-${app.studentId}`,
    name: app.applicantName,
    studentId: app.studentId,
    email: app.applicantEmail,
    department: app.department,
    clubId: app.targetClub,
    wingSlug: app.targetWing,
    reason: app.statementOfIntent,
    status: app.status,
    submittedAt: app.submittedAt,
    reviewedAt: app.reviewedAt,
    reviewedBy: app.reviewedBy
  };
}

export const memberRequestController = {
  getMemberRequests: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    let items = [...db.applications];

    if (authUser?.role === 'controller') {
      items = items.filter(a => a.targetClub === authUser.clubAffiliation);
    } else if (authUser?.role === 'user') {
      items = items.filter(
        a =>
          a.userId === authUser.id ||
          a.applicantEmail.toLowerCase() === authUser.email.toLowerCase() ||
          a.studentId === authUser.studentId
      );
    }

    res.json({ success: true, requests: items.map(toMemberRequestShape) });
  },

  createMemberRequest: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const { clubId, wingSlug, reason } = req.body || {};

    if (!clubId || !wingSlug || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Club, wing choice, and statement of interest are required.'
      });
    }

    const newApp: ControllerApplication = {
      id: `mreq-${Date.now()}`,
      userId: authUser?.id,
      applicantName: authUser?.name || req.body.name || 'Student Applicant',
      applicantEmail: authUser?.email || req.body.email || 'student@cityuniversity.edu',
      studentId: authUser?.studentId || req.body.studentId || `CU-${Math.floor(1000 + Math.random() * 9000)}`,
      department: authUser?.department || req.body.department || 'Undergraduate',
      currentSemester: authUser?.semester || '3rd Semester',
      cgpa: '3.50',
      targetClub: clubId as ClubCategory,
      targetWing: wingSlug as ClubSubsector,
      statementOfIntent: String(reason),
      experience: 'Student member applicant',
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    db.applications.unshift(newApp);
    db.save();

    res.status(201).json({ success: true, request: toMemberRequestShape(newApp) });
  },

  approveMemberRequest: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Member request not found.' });
    }

    if (!canManageClub(authUser, appItem.targetClub)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only approve member requests for your own club.'
      });
    }

    const wasAlreadyApproved = appItem.status === 'approved';
    appItem.status = 'approved';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser ? `${authUser.name} (${authUser.role === 'administrator' ? 'Administrator' : 'Controller'})` : 'Controller';

    if (!wasAlreadyApproved) {
      const targetClub = db.clubs.find(c => c.id === appItem.targetClub);
      if (targetClub) targetClub.totalMembers += 1;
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
      request: toMemberRequestShape(appItem),
      message: 'Member request approved and student joined the wing.'
    });
  },

  rejectMemberRequest: (req: Request, res: Response) => {
    const authUser = extractAuthUser(req);
    const appItem = db.applications.find(a => a.id === req.params.id);
    if (!appItem) {
      return res.status(404).json({ success: false, message: 'Member request not found.' });
    }

    if (!canManageClub(authUser, appItem.targetClub)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only reject member requests for your own club.'
      });
    }

    appItem.status = 'rejected';
    appItem.reviewedAt = new Date().toISOString();
    appItem.reviewedBy = authUser ? `${authUser.name} (${authUser.role === 'administrator' ? 'Administrator' : 'Controller'})` : 'Controller';

    db.save();

    res.json({
      success: true,
      request: toMemberRequestShape(appItem),
      message: 'Member request marked as rejected.'
    });
  }
};

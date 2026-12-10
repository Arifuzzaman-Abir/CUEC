import type { Request, Response, NextFunction } from 'express';
import { db } from '../models/db.ts';
import type { User } from '../models/types.ts';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export function extractAuthUser(req: Request): User | undefined {
  const userId = req.headers['x-user-id'] as string;
  if (userId) {
    return db.users.find(u => u.id === userId);
  }
  return undefined;
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = extractAuthUser(req);
  if (!user || user.role !== 'administrator') {
    return res.status(403).json({ success: false, message: 'Action restricted to Administrators.' });
  }
  req.user = user;
  next();
}

export function requireControllerOrAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = extractAuthUser(req);
  if (!user || (user.role !== 'administrator' && user.role !== 'controller')) {
    return res.status(403).json({ success: false, message: 'Action restricted to Administrators and Club Controllers.' });
  }
  req.user = user;
  next();
}

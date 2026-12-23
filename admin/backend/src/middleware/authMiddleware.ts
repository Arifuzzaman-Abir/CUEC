import type { Request, Response, NextFunction } from 'express';
import { db } from '../models/db.ts';
import type { ClubCategory, User } from '../models/types.ts';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export function extractAuthUser(req: Request): User | undefined {
  const userIdHeader = req.headers['x-user-id'];
  const userId = Array.isArray(userIdHeader) ? userIdHeader[0] : userIdHeader;
  if (userId && typeof userId === 'string') {
    return db.users.find(u => u.id === userId.trim());
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      return db.users.find(u => u.id === token || u.email.toLowerCase() === token.toLowerCase());
    }
  }

  return undefined;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = extractAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }
  req.user = user;
  next();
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

export function canManageClub(user: User | undefined, clubId?: ClubCategory | string | null): boolean {
  if (!user) return false;
  if (user.role === 'administrator') return true;
  if (user.role !== 'controller') return false;
  if (!clubId || clubId === 'all') return false;
  return user.clubAffiliation === clubId;
}

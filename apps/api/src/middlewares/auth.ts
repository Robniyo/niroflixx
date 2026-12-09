import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { prisma } from '../models/prisma';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Authentication required', code: 401 });
  }

  let userId: string;
  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
    userId = decoded.userId;
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Invalid or expired token', code: 401 });
  }

  try {
    // check the account on every request, so a suspension takes effect immediately
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Account not found', code: 401 });
    }
    if (user.status === 'SUSPENDED' || user.status === 'DELETED') {
      res.clearCookie('token', { path: '/', secure: true, sameSite: 'none' });
      return res.status(403).json({ status: 'error', message: 'Your account has been suspended. Please contact support.', code: 403 });
    }
    (req as any).userId = user.id;
    (req as any).currentUser = user;
    next();
  } catch (error) {
    console.error('AUTHENTICATE ERROR:', error);
    return res.status(500).json({ status: 'error', message: 'Authentication failed', code: 500 });
  }
}

export function authorize(...roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).userId;
      const user = (req as any).currentUser ?? (await prisma.user.findUnique({ where: { id: userId } }));
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ status: 'error', message: 'Insufficient permissions', code: 403 });
      }
      (req as any).userRole = user.role;
      next();
    } catch (error) {
      return res.status(500).json({ status: 'error', message: 'Authorization failed', code: 500 });
    }
  };
}
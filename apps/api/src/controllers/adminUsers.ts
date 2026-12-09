import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../models/prisma';
import { config } from '../config';

/*
  User management rules (all checked here on the server, so nobody can skip them):

  - Only ONE Super Admin exists. That account cannot be changed, suspended, removed or
    deleted by anyone, including the Super Admin.
  - Only the Super Admin can add users, make someone an Admin, or touch an Admin.
  - An Admin can manage Users and Content Managers only (role, suspend, remove).
  - Nobody can change their own account from this screen.
  - "Remove" closes an account and can be undone. "Delete permanently" is Super Admin only
    and only works on accounts that were removed first.
*/

const ASSIGNABLE_BY_ADMIN = ['USER', 'CANDIDATE', 'INSTRUCTOR', 'CONTENT_MANAGER'];
const ASSIGNABLE_BY_SUPER = [...ASSIGNABLE_BY_ADMIN, 'ADMIN'];

const userFields = {
  id: true, firstName: true, lastName: true, email: true, phone: true,
  role: true, status: true, avatar: true, lastLogin: true, createdAt: true,
};

const fail = (res: Response, code: number, message: string) =>
  res.status(code).json({ status: 'error', message, code });

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// returns a reason when the actor may NOT manage the target, or null when allowed
function whyNotAllowed(actorId: string, actorRole: string, target: { id: string; role: string }): string | null {
  if (target.role === 'SUPER_ADMIN') return 'The Super Admin account is protected and cannot be changed.';
  if (target.id === actorId) return 'You cannot change your own account here.';
  if (actorRole === 'SUPER_ADMIN') return null;
  if (actorRole === 'ADMIN') {
    return target.role === 'ADMIN' ? 'Admins cannot manage other Admins. Only the Super Admin can.' : null;
  }
  return 'You do not have permission to manage users.';
}

async function findTarget(id: string) {
  return prisma.user.findUnique({ where: { id }, select: { id: true, role: true, status: true, email: true } });
}

async function endSessions(userId: string) {
  try {
    await prisma.session.deleteMany({ where: { userId } });
  } catch (e) {
    console.error('Could not end sessions for', userId, e);
  }
}

export const adminUsersController = {
  list: async (req: Request, res: Response) => {
    try {
      const actorRole = (req as any).userRole as string;
      const where: any = {};
      // only the Super Admin can see the Super Admin account
      if (actorRole !== 'SUPER_ADMIN') where.role = { not: 'SUPER_ADMIN' };

      const users = await prisma.user.findMany({
        where,
        select: userFields,
        orderBy: { createdAt: 'desc' },
      });
      res.json({ status: 'success', data: users });
    } catch (error) {
      console.error('LIST USERS ERROR:', error);
      fail(res, 500, 'Failed to fetch users');
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const firstName = String(req.body.firstName || '').trim();
      const lastName = String(req.body.lastName || '').trim();
      const email = String(req.body.email || '').trim().toLowerCase();
      const phone = String(req.body.phone || '').trim();
      const password = String(req.body.password || '');
      const role = String(req.body.role || 'USER');

      if (!firstName || !lastName) return fail(res, 400, 'First and last name are required.');
      if (!isEmail(email)) return fail(res, 400, 'Please enter a valid email address.');
      if (password.length < 8) return fail(res, 400, 'The password must be at least 8 characters long.');
      if (role === 'SUPER_ADMIN') return fail(res, 403, 'There can only be one Super Admin.');
      if (!ASSIGNABLE_BY_SUPER.includes(role)) return fail(res, 400, 'Invalid role.');

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return fail(res, 409, 'A user with this email already exists.');

      const base = email.split('@')[0].replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'user';
      let username = `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
      for (let i = 0; i < 5; i++) {
        const taken = await prisma.user.findFirst({ where: { username }, select: { id: true } });
        if (!taken) break;
        username = `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
      }

      const hashed = await bcrypt.hash(password, config.bcryptRounds);
      const user = await prisma.user.create({
        data: {
          firstName, lastName, email, username,
          phone: phone || null,
          password: hashed,
          role,
          status: 'ACTIVE',
          emailVerified: true,
          profile: { create: {} },
        },
        select: userFields,
      });
      res.status(201).json({ status: 'success', message: 'User created', data: user });
    } catch (error) {
      console.error('CREATE USER ERROR:', error);
      fail(res, 500, 'Failed to create user');
    }
  },

  updateRole: async (req: Request, res: Response) => {
    try {
      const actorId = (req as any).userId as string;
      const actorRole = (req as any).userRole as string;
      const role = String(req.body.role || '');

      const target = await findTarget(req.params.id);
      if (!target) return fail(res, 404, 'User not found.');

      const why = whyNotAllowed(actorId, actorRole, target);
      if (why) return fail(res, 403, why);
      if (target.status === 'DELETED') return fail(res, 400, 'Restore this account before changing its role.');

      if (role === 'SUPER_ADMIN') return fail(res, 403, 'There can only be one Super Admin.');
      if (role === 'ADMIN' && actorRole !== 'SUPER_ADMIN') return fail(res, 403, 'Only the Super Admin can make someone an Admin.');
      const allowed = actorRole === 'SUPER_ADMIN' ? ASSIGNABLE_BY_SUPER : ASSIGNABLE_BY_ADMIN;
      if (!allowed.includes(role)) return fail(res, 400, 'Invalid role.');

      const user = await prisma.user.update({ where: { id: target.id }, data: { role }, select: userFields });
      res.json({ status: 'success', message: 'Role updated', data: user });
    } catch (error) {
      console.error('UPDATE ROLE ERROR:', error);
      fail(res, 500, 'Failed to update role');
    }
  },

  updateStatus: async (req: Request, res: Response) => {
    try {
      const actorId = (req as any).userId as string;
      const actorRole = (req as any).userRole as string;
      const status = String(req.body.status || '');
      if (!['ACTIVE', 'SUSPENDED'].includes(status)) return fail(res, 400, 'Invalid status.');

      const target = await findTarget(req.params.id);
      if (!target) return fail(res, 404, 'User not found.');
      const why = whyNotAllowed(actorId, actorRole, target);
      if (why) return fail(res, 403, why);

      const user = await prisma.user.update({ where: { id: target.id }, data: { status }, select: userFields });
      if (status === 'SUSPENDED') await endSessions(target.id);
      res.json({ status: 'success', message: status === 'ACTIVE' ? 'User reactivated' : 'User suspended', data: user });
    } catch (error) {
      console.error('UPDATE STATUS ERROR:', error);
      fail(res, 500, 'Failed to update status');
    }
  },

  // "Remove": closes the account but keeps the data, so it can be restored
  remove: async (req: Request, res: Response) => {
    try {
      const actorId = (req as any).userId as string;
      const actorRole = (req as any).userRole as string;

      const target = await findTarget(req.params.id);
      if (!target) return fail(res, 404, 'User not found.');
      const why = whyNotAllowed(actorId, actorRole, target);
      if (why) return fail(res, 403, why);
      if (target.status === 'DELETED') return fail(res, 400, 'This account is already removed.');

      const user = await prisma.user.update({ where: { id: target.id }, data: { status: 'DELETED' }, select: userFields });
      await endSessions(target.id);
      res.json({ status: 'success', message: 'User removed', data: user });
    } catch (error) {
      console.error('REMOVE USER ERROR:', error);
      fail(res, 500, 'Failed to remove user');
    }
  },

  // Super Admin only, and only for accounts that were removed first
  deletePermanently: async (req: Request, res: Response) => {
    try {
      const actorId = (req as any).userId as string;
      const actorRole = (req as any).userRole as string;
      if (actorRole !== 'SUPER_ADMIN') return fail(res, 403, 'Only the Super Admin can delete accounts permanently.');

      const target = await findTarget(req.params.id);
      if (!target) return fail(res, 404, 'User not found.');
      const why = whyNotAllowed(actorId, actorRole, target);
      if (why) return fail(res, 403, why);
      if (target.status !== 'DELETED') return fail(res, 400, 'Remove the account first, then you can delete it permanently.');

      const id = target.id;
      const statements = [
        `DELETE FROM "attendance" WHERE "userId" = $1`,
        `DELETE FROM "applications" WHERE "userId" = $1`,
        `DELETE FROM "bookmarks" WHERE "userId" = $1`,
        `DELETE FROM "downloads" WHERE "userId" = $1`,
        `DELETE FROM "enrollments" WHERE "userId" = $1`,
        `DELETE FROM "notifications" WHERE "userId" = $1`,
        `DELETE FROM "reviews" WHERE "userId" = $1`,
        `DELETE FROM "sessions" WHERE "userId" = $1`,
        `DELETE FROM "messages" WHERE "senderId" = $1 OR "receiverId" = $1`,
        `DELETE FROM "service_requests" WHERE "userId" = $1`,
        `DELETE FROM "support_tickets" WHERE "userId" = $1`,
        `DELETE FROM "audit_logs" WHERE "userId" = $1`,
        `DELETE FROM "candidate_documents" WHERE "candidateId" IN (SELECT id FROM "candidates" WHERE "userId" = $1)`,
        `DELETE FROM "candidate_skills" WHERE "candidateId" IN (SELECT id FROM "candidates" WHERE "userId" = $1)`,
        `DELETE FROM "candidate_certificates" WHERE "candidateId" IN (SELECT id FROM "candidates" WHERE "userId" = $1)`,
        `DELETE FROM "education" WHERE "candidateId" IN (SELECT id FROM "candidates" WHERE "userId" = $1)`,
        `DELETE FROM "experiences" WHERE "candidateId" IN (SELECT id FROM "candidates" WHERE "userId" = $1)`,
        `DELETE FROM "candidates" WHERE "userId" = $1`,
        `DELETE FROM "profiles" WHERE "userId" = $1`,
        `DELETE FROM "trainers" WHERE "userId" = $1`,
        `DELETE FROM "users" WHERE "id" = $1`,
      ];
      // one transaction: either everything is deleted or nothing is
      await prisma.$transaction(statements.map((sql) => prisma.$executeRawUnsafe(sql, id)));

      res.json({ status: 'success', message: 'User and all their data were deleted permanently.' });
    } catch (error) {
      console.error('DELETE USER ERROR:', error);
      fail(res, 500, 'Failed to delete the user. Nothing was deleted.');
    }
  },
};
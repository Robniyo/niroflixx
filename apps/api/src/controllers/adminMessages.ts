import { Request, Response } from 'express';
import { prisma } from '../models/prisma';

const fail = (res: Response, code: number, message: string) =>
  res.status(code).json({ status: 'error', message, code });

export const adminMessagesController = {
  list: async (_req: Request, res: Response) => {
    try {
      const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
      res.json({ status: 'success', data: messages });
    } catch (error) {
      console.error('LIST MESSAGES ERROR:', error);
      fail(res, 500, 'Failed to load messages');
    }
  },

  unreadCount: async (_req: Request, res: Response) => {
    try {
      const count = await prisma.contactMessage.count({ where: { isRead: false } });
      res.json({ status: 'success', data: { count } });
    } catch (error) {
      console.error('UNREAD COUNT ERROR:', error);
      fail(res, 500, 'Failed to count messages');
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data: { isRead?: boolean; replied?: boolean } = {};
      if (typeof req.body?.isRead === 'boolean') data.isRead = req.body.isRead;
      if (typeof req.body?.replied === 'boolean') data.replied = req.body.replied;
      if (Object.keys(data).length === 0) return fail(res, 400, 'Nothing to update.');

      const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id }, select: { id: true } });
      if (!existing) return fail(res, 404, 'Message not found.');

      const message = await prisma.contactMessage.update({ where: { id: req.params.id }, data });
      res.json({ status: 'success', data: message });
    } catch (error) {
      console.error('UPDATE MESSAGE ERROR:', error);
      fail(res, 500, 'Failed to update the message');
    }
  },

  markAllRead: async (_req: Request, res: Response) => {
    try {
      const result = await prisma.contactMessage.updateMany({ where: { isRead: false }, data: { isRead: true } });
      res.json({ status: 'success', data: { updated: result.count } });
    } catch (error) {
      console.error('MARK ALL READ ERROR:', error);
      fail(res, 500, 'Failed to update messages');
    }
  },

  remove: async (req: Request, res: Response) => {
    try {
      const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id }, select: { id: true } });
      if (!existing) return fail(res, 404, 'Message not found.');
      await prisma.contactMessage.delete({ where: { id: req.params.id } });
      res.json({ status: 'success', message: 'Message deleted' });
    } catch (error) {
      console.error('DELETE MESSAGE ERROR:', error);
      fail(res, 500, 'Failed to delete the message');
    }
  },
};
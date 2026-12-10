import { Request, Response } from 'express';
import { prisma } from '../models/prisma';

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export const contactController = {
  send: async (req: Request, res: Response) => {
    try {
      const name = clean(req.body?.name, 100);
      const email = clean(req.body?.email, 150).toLowerCase();
      const phone = clean(req.body?.phone, 30);
      const subject = clean(req.body?.subject, 120) || 'General question';
      const message = clean(req.body?.message, 5000);

      if (name.length < 2) return res.status(400).json({ status: 'error', message: 'Please enter your name.', code: 400 });
      if (!isEmail(email)) return res.status(400).json({ status: 'error', message: 'Please enter a valid email address.', code: 400 });
      if (message.length < 10) return res.status(400).json({ status: 'error', message: 'Please write a little more in your message.', code: 400 });

      // an accidental double click must not create two messages
      const recent = await prisma.contactMessage.findFirst({
        where: { email, message, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
        select: { id: true },
      });
      if (!recent) {
        await prisma.contactMessage.create({
          data: { name, email, phone: phone || null, subject, message },
        });
      }

      res.status(201).json({ status: 'success', message: 'Message sent' });
    } catch (error) {
      console.error('CONTACT SEND ERROR:', error);
      res.status(500).json({ status: 'error', message: 'We could not send your message. Please try again.', code: 500 });
    }
  },
};
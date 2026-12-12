import { Request, Response, NextFunction } from 'express';

/*
  Checks the "verify you are human" answer (Cloudflare Turnstile) before sign-in,
  sign-up and password reset requests.

  - The check only runs when TURNSTILE_SECRET_KEY is set on the server.
    Until you add it, everything works exactly as before.
*/

let warned = false;

export async function verifyHuman(req: Request, res: Response, next: NextFunction) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (!warned) {
      console.warn('TURNSTILE_SECRET_KEY is not set: the human check is switched off.');
      warned = true;
    }
    return next();
  }

  const token = req.body?.turnstileToken;
  if (!token || typeof token !== 'string') {
    return res.status(400).json({ status: 'error', message: 'Please confirm that you are human.', code: 400 });
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    const forwarded = req.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '';
    if (ip) body.set('remoteip', ip);

    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data: any = await r.json();
    if (data?.success) return next();

    console.warn('Human check rejected:', data?.['error-codes']);
    return res.status(400).json({ status: 'error', message: 'The human check failed. Please try again.', code: 400 });
  } catch (error) {
    console.error('HUMAN CHECK ERROR:', error);
    return res.status(503).json({ status: 'error', message: 'We could not run the human check. Please try again in a moment.', code: 503 });
  }
}
import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { env } from './env.js';

export const requireAdmin: RequestHandler = (request, response, next) => {
  const supplied = request.header('x-admin-secret') ?? '';
  const expected = env.ADMIN_SECRET;
  const a=Buffer.from(supplied), b=Buffer.from(expected);
  const valid = a.length === b.length && timingSafeEqual(a,b);
  if (!valid) {
    response.status(401).json({ error: 'Unauthorized', message: 'A valid x-admin-secret header is required.' });
    return;
  }
  next();
};

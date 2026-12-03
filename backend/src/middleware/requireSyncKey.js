import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

// Protects the synchronisation endpoint with a shared secret header.
export function requireSyncKey(req, res, next) {
  if (!env.syncApiKey) {
    if (env.nodeEnv === 'production') {
      return next(new HttpError(503, 'SYNC_API_KEY is not configured on the server'));
    }
    return next(); // convenient for local development only
  }
  const given = Buffer.from(String(req.get('x-sync-key') || ''));
  const expected = Buffer.from(env.syncApiKey);
  const ok = given.length === expected.length && crypto.timingSafeEqual(given, expected);
  if (!ok) return next(new HttpError(401, 'Invalid or missing x-sync-key header'));
  next();
}

import { HttpError } from './httpError.js';

export function optionalString(value, name, max = 100) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') throw new HttpError(400, `${name} must be text`);
  const v = value.trim();
  if (v.length > max) throw new HttpError(400, `${name} is too long`);
  return v || undefined;
}

export function intInRange(value, name, min, max, fallback) {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(400, `${name} must be an integer between ${min} and ${max}`);
  }
  return n;
}

export function optionalDate(value, name) {
  if (value === undefined || value === '') return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new HttpError(400, `${name} must be a date in YYYY-MM-DD format`);
  }
  return value;
}

export function coordinate(value, name, min, max) {
  const n = Number(value);
  if (value === undefined || value === '' || !Number.isFinite(n) || n < min || n > max) {
    throw new HttpError(400, `${name} must be a number between ${min} and ${max}`);
  }
  return n;
}

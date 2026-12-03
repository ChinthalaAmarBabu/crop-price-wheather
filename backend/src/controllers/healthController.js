import { query } from '../config/db.js';

export async function health(req, res) {
  let database = 'ok';
  try {
    await query('SELECT 1');
  } catch {
    database = 'unavailable';
  }
  res.status(database === 'ok' ? 200 : 503).json({
    status: database === 'ok' ? 'ok' : 'degraded',
    database,
    time: new Date().toISOString(),
  });
}

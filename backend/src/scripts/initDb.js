// Runs database/schema.sql (and optionally seed.sql) against DATABASE_URL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../database');

try {
  for (const file of ['schema.sql', 'seed.sql']) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    await pool.query(sql);
    console.log(`Applied ${file}`);
  }
  console.log('Database is ready.');
} catch (e) {
  console.error('Database initialisation failed:', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

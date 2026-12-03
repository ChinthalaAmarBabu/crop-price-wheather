import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const BASE_URL = 'https://api.data.gov.in/resource';

// Official records use lower/upper case keys depending on dataset version.
const lowerKeys = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));

// Accepts DD/MM/YYYY (official format) or YYYY-MM-DD. Returns 'YYYY-MM-DD' or null.
export function parseOfficialDate(value) {
  if (!value) return null;
  const s = String(value).trim();
  let y, m, d;
  let match = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (match) [, d, m, y] = match;
  else if ((match = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) [, y, m, d] = match;
  else return null;
  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== iso) return null;
  if (dt.getTime() > Date.now() + 86400000) return null; // future dates are invalid
  return iso;
}

const toPrice = (v) => {
  if (v === null || v === undefined || v === '' || String(v).toUpperCase() === 'NA') return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const clean = (v) => (typeof v === 'string' ? v.trim() : '');

// Turns one official record into a database row, or returns null if invalid.
export function normalizeRecord(raw) {
  const r = lowerKeys(raw);
  const crop = clean(r.commodity);
  const market = clean(r.market);
  const date = parseOfficialDate(r.arrival_date);
  const modal = toPrice(r.modal_price);
  const min = toPrice(r.min_price);
  const max = toPrice(r.max_price);
  if (!crop || !market || !date || modal === null) return null;
  if ((min !== null && min > modal) || (max !== null && max < modal)) return null;
  return {
    crop_name: crop,
    variety: clean(r.variety),
    grade: clean(r.grade),
    market_name: market,
    district: clean(r.district),
    state: clean(r.state),
    min_price: min,
    max_price: max,
    modal_price: modal,
    price_date: date,
  };
}

async function fetchPage({ limit, offset, state, commodity }) {
  const url = new URL(`${BASE_URL}/${env.dataGovResourceId}`);
  url.searchParams.set('api-key', env.dataGovApiKey);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('offset', String(offset));
  if (state) url.searchParams.set('filters[state.keyword]', state);
  if (commodity) url.searchParams.set('filters[commodity]', commodity);

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  } catch (e) {
    throw new HttpError(502, `Could not reach data.gov.in: ${e.message}`);
  }
  if (!res.ok) throw new HttpError(502, `data.gov.in responded with HTTP ${res.status}`);
  const json = await res.json();
  return { records: Array.isArray(json.records) ? json.records : [], total: Number(json.total) || 0 };
}

async function insertRows(rows) {
  if (!rows.length) return 0;
  const cols = ['crop_name', 'variety', 'grade', 'market_name', 'district', 'state',
    'min_price', 'max_price', 'modal_price', 'price_date'];
  const values = [];
  const placeholders = rows.map((row, i) => {
    cols.forEach((c) => values.push(row[c]));
    return `(${cols.map((_, j) => `$${i * cols.length + j + 1}`).join(',')},'data.gov.in')`;
  });
  const sql = `INSERT INTO crop_prices (${cols.join(',')}, source)
               VALUES ${placeholders.join(',')}
               ON CONFLICT ON CONSTRAINT crop_prices_unique DO NOTHING`;
  const client = await pool.connect();
  try {
    const result = await client.query(sql, values);
    return result.rowCount;
  } catch (e) {
    throw new HttpError(500, `Database error while saving records: ${e.message}`);
  } finally {
    client.release();
  }
}

export async function syncMandi({ state, commodity, limit = 500, maxPages = 40 }) {
  if (!env.dataGovApiKey) {
    throw new HttpError(503, 'DATA_GOV_API_KEY is not configured on the server');
  }
  const summary = { received: 0, valid: 0, inserted: 0, duplicates: 0, invalid: 0, pages: 0, totalAvailable: 0 };

  for (let page = 0; page < maxPages; page += 1) {
    const { records, total } = await fetchPage({ limit, offset: page * limit, state, commodity });
    summary.totalAvailable = total;
    if (!records.length) break;
    summary.pages += 1;
    summary.received += records.length;

    // The API filter is a hint; we always re-check locally.
    const rows = records
      .map(normalizeRecord)
      .filter(Boolean)
      .filter((r) => !state || r.state.toLowerCase() === state.toLowerCase())
      .filter((r) => !commodity || r.crop_name.toLowerCase().includes(commodity.toLowerCase()));

    summary.invalid += records.length - rows.length;
    summary.valid += rows.length;
    // Insert in chunks to stay under PostgreSQL's parameter limit.
    for (let i = 0; i < rows.length; i += 500) {
      summary.inserted += await insertRows(rows.slice(i, i + 500));
    }
    if (records.length < limit) break;
  }
  summary.duplicates = summary.valid - summary.inserted;
  return summary;
}

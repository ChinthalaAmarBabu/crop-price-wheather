import { query } from '../config/db.js';
import { cropPatterns } from './cropAliases.js';

function buildWhere({ crop, cropExact, state, district, market }, params, startAt = 1) {
  const where = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replace('$$', `$${startAt + params.length - 1}`));
  };
  if (crop && cropExact) add('lower(crop_name) = $$', crop.toLowerCase());
  else if (crop) add('crop_name ILIKE ANY($$)', cropPatterns(crop));
  if (state) add('state ILIKE $$', state);
  if (district) add('district ILIKE $$', district);
  if (market) add('market_name ILIKE $$', market);
  return where.length ? `WHERE ${where.join(' AND ')}` : '';
}

// Latest known price for every crop / variety / market combination.
export async function listLatestPrices(filters, page, limit) {
  const params = [];
  const where = buildWhere(filters, params);
  const offset = (page - 1) * limit;
  params.push(limit, offset);
  const sql = `
    WITH latest AS (
      SELECT DISTINCT ON (crop_name, variety, state, district, market_name) *
      FROM crop_prices
      ${where}
      ORDER BY crop_name, variety, state, district, market_name, price_date DESC
    )
    SELECT id, crop_name, variety, grade, market_name, district, state,
           min_price, max_price, modal_price, price_date, source,
           COUNT(*) OVER() AS total
    FROM latest
    ORDER BY price_date DESC, crop_name, market_name
    LIMIT $${params.length - 1} OFFSET $${params.length}`;
  const { rows } = await query(sql, params);
  const total = rows.length ? Number(rows[0].total) : 0;
  return {
    total,
    items: rows.map(({ total: _t, ...r }) => r),
  };
}

export async function getFilterOptions({ state, district }) {
  const [states, districts, markets, crops, stats] = await Promise.all([
    query('SELECT DISTINCT state FROM crop_prices WHERE state <> \'\' ORDER BY state'),
    query(
      `SELECT DISTINCT district FROM crop_prices
       WHERE district <> '' AND ($1::text IS NULL OR state ILIKE $1) ORDER BY district`,
      [state || null],
    ),
    query(
      `SELECT DISTINCT market_name FROM crop_prices
       WHERE ($1::text IS NULL OR state ILIKE $1) AND ($2::text IS NULL OR district ILIKE $2)
       ORDER BY market_name`,
      [state || null, district || null],
    ),
    query(
      `SELECT crop_name, COUNT(*) AS n FROM crop_prices
       WHERE ($1::text IS NULL OR state ILIKE $1)
       GROUP BY crop_name ORDER BY n DESC LIMIT 60`,
      [state || null],
    ),
    query('SELECT COUNT(*) AS records, MIN(price_date) AS first_date, MAX(price_date) AS last_date FROM crop_prices'),
  ]);
  return {
    states: states.rows.map((r) => r.state),
    districts: districts.rows.map((r) => r.district),
    markets: markets.rows.map((r) => r.market_name),
    crops: crops.rows.map((r) => r.crop_name),
    coverage: {
      records: Number(stats.rows[0].records),
      firstDate: stats.rows[0].first_date,
      lastDate: stats.rows[0].last_date,
    },
  };
}

// Daily modal price series built only from stored, dated mandi records.
export async function getPriceHistory({ crop, cropExact, state, district, market, from, to }) {
  const params = [];
  const where = buildWhere({ crop, cropExact, state, district, market }, params);
  const dateConds = [];
  params.push(from);
  dateConds.push(`price_date >= $${params.length}`);
  if (to) {
    params.push(to);
    dateConds.push(`price_date <= $${params.length}`);
  }
  const full = where ? `${where} AND ${dateConds.join(' AND ')}` : `WHERE ${dateConds.join(' AND ')}`;
  const sql = `
    SELECT to_char(price_date, 'YYYY-MM-DD') AS date,
           ROUND(AVG(modal_price))::int AS modal,
           ROUND(AVG(min_price))::int   AS min,
           ROUND(AVG(max_price))::int   AS max,
           COUNT(DISTINCT market_name)  AS markets,
           COUNT(*)                     AS records
    FROM crop_prices
    ${full}
    GROUP BY price_date
    ORDER BY price_date`;
  const { rows } = await query(sql, params);
  return rows.map((r) => ({ ...r, markets: Number(r.markets), records: Number(r.records) }));
}

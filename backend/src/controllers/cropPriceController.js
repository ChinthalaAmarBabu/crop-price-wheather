import * as service from '../services/cropPriceService.js';
import { HttpError } from '../utils/httpError.js';
import { intInRange, optionalDate, optionalString } from '../utils/validate.js';

export async function getCropPrices(req, res) {
  const q = req.query;
  const filters = {
    crop: optionalString(q.crop, 'crop'),
    state: optionalString(q.state, 'state'),
    district: optionalString(q.district, 'district'),
    market: optionalString(q.market, 'market'),
  };
  const page = intInRange(q.page, 'page', 1, 100000, 1);
  const limit = intInRange(q.limit, 'limit', 1, 100, 12);
  const { items, total } = await service.listLatestPrices(filters, page, limit);
  res.json({ page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)), items });
}

export async function getFilters(req, res) {
  const state = optionalString(req.query.state, 'state');
  const district = optionalString(req.query.district, 'district');
  res.json(await service.getFilterOptions({ state, district }));
}

export async function getHistory(req, res) {
  const q = req.query;
  const crop = optionalString(q.crop, 'crop');
  if (!crop) throw new HttpError(400, 'crop is required');
  const days = intInRange(q.days, 'days', 1, 3650, 90);
  const to = optionalDate(q.to, 'to');
  const from =
    optionalDate(q.from, 'from') ||
    new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  if (to && from > to) throw new HttpError(400, 'from must be before to');

  const points = await service.getPriceHistory({
    crop,
    cropExact: q.exact === '1' || q.exact === 'true',
    state: optionalString(q.state, 'state'),
    district: optionalString(q.district, 'district'),
    market: optionalString(q.market, 'market'),
    from,
    to,
  });
  res.json({
    crop,
    market: optionalString(q.market, 'market') || null,
    from,
    to: to || null,
    count: points.length,
    // Honest note: history only contains days that were actually synced.
    note: 'Only dates that were synchronised from data.gov.in are shown. Missing dates are not estimated.',
    points,
  });
}

import { syncMandi } from '../services/mandiSyncService.js';
import { intInRange, optionalString } from '../utils/validate.js';

export async function sync(req, res) {
  const b = req.body || {};
  const summary = await syncMandi({
    state: optionalString(b.state, 'state'),
    commodity: optionalString(b.commodity, 'commodity'),
    limit: intInRange(b.limit, 'limit', 10, 1000, 500),
    maxPages: intInRange(b.maxPages, 'maxPages', 1, 50, 40),
  });
  res.json({ message: 'Synchronisation finished', ...summary });
}

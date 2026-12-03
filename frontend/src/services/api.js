// Single place that talks to the CropWise backend.
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, params = {}, { signal } = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    const err = new Error('NETWORK');
    err.code = 'NETWORK';
    throw err;
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try { message = (await res.json()).error || message; } catch { /* ignore */ }
    const err = new Error(message);
    err.code = 'HTTP';
    throw err;
  }
  return res.json();
}

export const api = {
  getCropPrices: (params, opts) => request('/api/crop-prices', params, opts),
  getFilters: (params, opts) => request('/api/crop-prices/filters', params, opts),
  getHistory: (params, opts) => request('/api/crop-prices/history', params, opts),
  getWeather: (lat, lon, opts) => request('/api/weather', { lat, lon }, opts),
  geocode: (q, lang, opts) => request('/api/weather/geocode', { q, lang }, opts),
};

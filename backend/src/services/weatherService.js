import { HttpError } from '../utils/httpError.js';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

// Alert thresholds from the project requirements.
export const THRESHOLDS = { rainProbability: 70, temperature: 35, windSpeed: 30 };

async function getJson(url) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  } catch (e) {
    throw new HttpError(502, `Could not reach Open-Meteo: ${e.message}`);
  }
  if (!res.ok) throw new HttpError(502, `Open-Meteo responded with HTTP ${res.status}`);
  return res.json();
}

// Builds alerts ONLY from days whose real forecast values meet a threshold.
export function buildAlerts(days) {
  const rules = [
    { type: 'rain', pick: (d) => d.rainProbability, limit: THRESHOLDS.rainProbability, unit: '%' },
    { type: 'heat', pick: (d) => d.tempMax, limit: THRESHOLDS.temperature, unit: '°C' },
    { type: 'wind', pick: (d) => d.windMax, limit: THRESHOLDS.windSpeed, unit: 'km/h' },
  ];
  const alerts = [];
  for (const rule of rules) {
    const hits = days
      .filter((d) => rule.pick(d) !== null && rule.pick(d) >= rule.limit)
      .map((d) => ({ date: d.date, value: rule.pick(d) }));
    if (hits.length) {
      alerts.push({
        type: rule.type,
        threshold: rule.limit,
        unit: rule.unit,
        peakValue: Math.max(...hits.map((h) => h.value)),
        days: hits,
      });
    }
  }
  return alerts;
}

export async function getWeather(latitude, longitude) {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', latitude);
  url.searchParams.set('longitude', longitude);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max');
  url.searchParams.set('wind_speed_unit', 'kmh');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');
  const j = await getJson(url);
  if (!j.current || !j.daily) throw new HttpError(502, 'Unexpected response from Open-Meteo');

  const d = j.daily;
  const num = (v) => (typeof v === 'number' ? v : null);
  const days = d.time.map((date, i) => ({
    date,
    weatherCode: d.weather_code[i],
    tempMax: num(d.temperature_2m_max[i]),
    tempMin: num(d.temperature_2m_min[i]),
    rainProbability: num(d.precipitation_probability_max[i]),
    windMax: num(d.wind_speed_10m_max[i]),
  }));

  return {
    location: { latitude: j.latitude, longitude: j.longitude, timezone: j.timezone },
    current: {
      temperature: j.current.temperature_2m,
      feelsLike: j.current.apparent_temperature,
      humidity: j.current.relative_humidity_2m,
      windSpeed: j.current.wind_speed_10m,
      weatherCode: j.current.weather_code,
      isDay: j.current.is_day === 1,
      time: j.current.time,
    },
    daily: days,
    alerts: buildAlerts(days),
    thresholds: THRESHOLDS,
    source: 'Open-Meteo',
  };
}

export async function searchLocations(name, language = 'en') {
  const url = new URL(GEOCODE_URL);
  url.searchParams.set('name', name);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', language);
  url.searchParams.set('format', 'json');
  const j = await getJson(url);
  return (j.results || []).map((r) => ({
    name: r.name,
    region: r.admin1 || '',
    country: r.country || '',
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

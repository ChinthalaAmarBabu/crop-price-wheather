import * as weather from '../services/weatherService.js';
import { HttpError } from '../utils/httpError.js';
import { coordinate, optionalString } from '../utils/validate.js';

export async function getWeather(req, res) {
  const lat = coordinate(req.query.lat, 'lat', -90, 90);
  const lon = coordinate(req.query.lon, 'lon', -180, 180);
  res.json(await weather.getWeather(lat, lon));
}

export async function geocode(req, res) {
  const name = optionalString(req.query.q, 'q', 80);
  if (!name || name.length < 2) throw new HttpError(400, 'q must have at least 2 characters');
  const language = req.query.lang === 'te' ? 'te' : 'en';
  res.json({ results: await weather.searchLocations(name, language) });
}

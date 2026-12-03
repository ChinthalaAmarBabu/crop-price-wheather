import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getWeather, geocode } from '../controllers/weatherController.js';

const router = Router();
router.get('/', asyncHandler(getWeather));
router.get('/geocode', asyncHandler(geocode));
export default router;

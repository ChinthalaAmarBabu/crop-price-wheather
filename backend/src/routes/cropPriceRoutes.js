import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getCropPrices, getFilters, getHistory } from '../controllers/cropPriceController.js';

const router = Router();
router.get('/', asyncHandler(getCropPrices));
router.get('/filters', asyncHandler(getFilters));
router.get('/history', asyncHandler(getHistory));
export default router;

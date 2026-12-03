import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireSyncKey } from '../middleware/requireSyncKey.js';
import { sync } from '../controllers/mandiSyncController.js';

const router = Router();
router.post('/sync', requireSyncKey, asyncHandler(sync));
export default router;

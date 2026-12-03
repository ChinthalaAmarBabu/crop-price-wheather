import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { asyncHandler, errorHandler, notFound } from './middleware/errorHandler.js';
import { health } from './controllers/healthController.js';
import cropPriceRoutes from './routes/cropPriceRoutes.js';
import mandiSyncRoutes from './routes/mandiSyncRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';

const app = express();
app.disable('x-powered-by');
app.use(
  cors({
    origin(origin, cb) {
      // Allow tools like curl (no Origin header) and the configured frontends.
      if (!origin || env.corsOrigins.includes(origin) || env.corsOrigins.includes('*')) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} is not allowed by CORS`));
    },
  }),
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', asyncHandler(health));
app.use('/api/crop-prices', cropPriceRoutes);
app.use('/api/mandi', mandiSyncRoutes);
app.use('/api/weather', weatherRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`CropWise API listening on port ${env.port}`);
  if (!env.databaseUrl) console.warn('Warning: DATABASE_URL is not set');
  if (!env.dataGovApiKey) console.warn('Warning: DATA_GOV_API_KEY is not set (sync disabled)');
});

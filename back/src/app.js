// Define la aplicación Express: middlewares y rutas. No arranca el servidor.
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import offersRoutes from './routes/offers.routes.js';
import statsRoutes from './routes/stats.routes.js';
import syncRoutes from './routes/sync.routes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

// Los datos cambian tras cada sincronización: que el navegador nunca reutilice respuestas viejas
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api/health', healthRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/sync', syncRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

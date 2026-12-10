import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { PORT, HOST, NODE_ENV } from './config/environment.ts';
import { corsMiddleware } from './middleware/corsMiddleware.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import apiRouter from './routes/index.ts';
import { logger } from './utils/logger.ts';

import { initializeMongoDB } from './config/mongo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '../../');
const FRONTEND_DIR = path.resolve(ROOT_DIR, 'frontend');
const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

async function startServer() {
  const app = express();

  // Initialize MongoDB / Mongoose connection
  await initializeMongoDB();

  // Create uploads directory if not exists
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  app.use(corsMiddleware);

  // Static uploads directory
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Mount API router
  app.use('/api', apiRouter);

  // Global Error Handler for API
  app.use(errorHandler);

  /* ==========================================================================
     FRONTEND SPA / VITE INTEGRATION
     ========================================================================== */
  if (NODE_ENV === 'production' || process.env.SERVE_PROD === 'true') {
    const distPath = fs.existsSync(path.resolve(FRONTEND_DIR, 'dist'))
      ? path.resolve(FRONTEND_DIR, 'dist')
      : path.resolve(ROOT_DIR, 'dist');

    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const viteConfigPath = path.resolve(FRONTEND_DIR, 'vite.config.ts');
    const vite = await createViteServer({
      root: FRONTEND_DIR,
      configFile: fs.existsSync(viteConfigPath) ? viteConfigPath : false,
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, HOST, () => {
    logger.info(`CUEC server listening on http://${HOST}:${PORT}`);
  });

  server.on('error', (err: any) => {
    logger.error('Server error encountered:', err);
  });
}

startServer().catch(err => {
  logger.error('Failed to initialize server:', err);
  process.exit(1);
});

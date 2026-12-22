import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { fetchIdeasFromUpstream, fetchSafeImageFromUpstream } from './lib/ideasProxy.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/ideas', async (req: Request, res: Response) => {
    try {
      const requestUrl = new URL(req.originalUrl || '/api/ideas', 'http://localhost');
      const result = await fetchIdeasFromUpstream(requestUrl.searchParams);

      if (result.status === 200) {
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      }
      res.status(result.status).json(result.body);
    } catch (error) {
      console.error('Failed to proxy /api/ideas:', error instanceof Error ? error.message : 'Unknown error');
      res.status(502).json({
        error: 'Unable to fetch ideas from the upstream service right now.',
      });
    }
  });

  app.get('/api/image', async (req: Request, res: Response) => {
    try {
      const requestUrl = new URL(req.originalUrl || '/api/image', 'http://localhost');
      const rawUrl = requestUrl.searchParams.get('url') || '';
      const result = await fetchSafeImageFromUpstream(rawUrl);

      if (result.status !== 200 || !result.buffer || !result.contentType) {
        if (result.error) {
          res.status(result.status).json({ error: result.error });
          return;
        }
        res.status(result.status).end();
        return;
      }

      res.setHeader('Content-Type', result.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(result.buffer);
    } catch {
      res.status(502).end();
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number.parseInt(process.env.PORT || '3000', 10);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

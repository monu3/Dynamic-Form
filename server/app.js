import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authKit } from './auth.js';
import { publicRouter } from './public.js';
import { bootstrap, applySync } from './data.js';
import { ah } from './util.js';

export function createApp(prisma, cfg, { distDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (cfg.trustProxy) app.set('trust proxy', cfg.trustProxy);

  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  const { router: authRouter, optionalAuth, requireAuth, requireActive } = authKit(prisma, cfg);

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRouter);
  app.use('/api/public', publicRouter(prisma, optionalAuth));

  app.get('/api/bootstrap', requireAuth, requireActive, ah(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await bootstrap(prisma, req.user));
  }));
  app.post('/api/sync', requireAuth, requireActive, ah(async (req, res) => {
    await applySync(prisma, req.user, req.body, cfg);
    res.json({ ok: true });
  }));

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // production: serve the built React app (and /f/:id) from the same process
  if (distDir && fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir, { index: false, maxAge: '1h' }));
    app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Server error' : err.message });
  });

  return app;
}

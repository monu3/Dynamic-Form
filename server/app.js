import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authKit } from './auth.js';
import { publicRouter } from './public.js';
import { bootstrap, applySync } from './data.js';
import { ah, rateLimit, HttpError, isId, str, EMAIL_RE, bad } from './util.js';
import { uploadToCloudinary, buildUploadFolder } from './uploads.js';
import { createCheckout, decodeCallback, checkStatus, fulfillOrder, esewaHelpers } from './esewa.js';
import { termsDocument } from './terms.js';
import { serializeUser } from './serialize.js';
import { slugify } from './slug.js';
import { sendContactEmail } from './mailer.js';

export function createApp(prisma, cfg, { distDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (cfg.trustProxy) app.set('trust proxy', cfg.trustProxy);

  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Optional cross-origin API: Cloudflare Pages frontend + separately hosted API.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowed = origin && (cfg.corsOrigins.includes('*') || cfg.corsOrigins.includes(origin));
    if (allowed) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Vary', 'Origin');
      res.set('Access-Control-Allow-Headers', 'Content-Type');
      res.set('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use(cookieParser());

  // Respondent uploads go straight to Cloudinary; credentials never reach the browser.
  // The folder is derived from the form owner + form, never from client input.
  app.post(
    '/api/uploads',
    express.json({ limit: '14mb' }),
    rateLimit(20, 60_000),
    ah(async (req, res) => {
      const body = req.body || {};
      if (!isId(body.formId)) throw new HttpError(404, 'Form not found');
      const form = await prisma.form.findUnique({
        where: { id: body.formId },
        select: { id: true, name: true, ownerId: true }
      });
      if (!form) throw new HttpError(404, 'Form not found');
      const owner = await prisma.user.findUnique({
        where: { id: form.ownerId },
        select: { id: true, name: true }
      });
      if (!owner) throw new HttpError(404, 'Form not found');
      const folder = buildUploadFolder(owner, form);
      const upload = await uploadToCloudinary(cfg.cloudinary, {
        dataUrl: body.dataUrl,
        name: body.name,
        folder
      });
      res.json({ upload });
    })
  );

  const { router: authRouter, optionalAuth, requireAuth, requireActive } = authKit(prisma, cfg);

  // Organization-wide banner used at the top of every form header.
  app.post(
    '/api/org/banner',
    express.json({ limit: '14mb' }),
    rateLimit(20, 60_000),
    requireAuth,
    requireActive,
    ah(async (req, res) => {
      const body = req.body || {};
      const folder = 'fomo/' + slugify(req.user.orgSlug || req.user.orgName || req.user.id) + '/banners';
      const upload = await uploadToCloudinary(cfg.cloudinary, {
        dataUrl: body.dataUrl,
        name: body.name,
        folder
      });
      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: { bannerImage: upload.url }
      });
      await prisma.log.create({ data: { text: 'updated the organization banner', actorId: user.id } });
      res.json({ user: serializeUser(user) });
    })
  );

  app.delete('/api/org/banner', requireAuth, requireActive, ah(async (req, res) => {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { bannerImage: null }
    });
    res.json({ user: serializeUser(user) });
  }));

  app.use(express.json({ limit: '1mb' }));

  // eSewa ePay v2: a signed checkout form is returned for the browser to post.
  app.get('/api/esewa/start', requireAuth, requireActive, ah(async (req, res) => {
    const checkout = await createCheckout(prisma, cfg, req.user.id, String(req.query.plan || ''));
    res.json(checkout);
  }));

  app.get('/api/esewa/success', ah(async (req, res) => {
    const payload = decodeCallback(cfg, req.query.data);
    if (!payload) return res.redirect('/?payment=failed');
    const order = await prisma.order.findUnique({ where: { transactionUuid: payload.transaction_uuid } });
    const paidPaisa = Math.round(Number(String(payload.total_amount).replace(/,/g, '')) * 100);
    if (!order || paidPaisa !== order.amountPaisa) return res.redirect('/?payment=failed');
    // The server-to-server status check is the source of truth, not the redirect.
    const status = await checkStatus(cfg, order.transactionUuid, esewaHelpers.rupees(order.amountPaisa));
    if (status && status.status === 'COMPLETE') {
      await fulfillOrder(prisma, order, status.ref_id || payload.transaction_code);
      return res.redirect('/?payment=success&plan=' + encodeURIComponent(order.plan));
    }
    res.redirect('/?payment=pending');
  }));

  app.get('/api/esewa/failure', (_req, res) => res.redirect('/?payment=failed'));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/terms', (_req, res) => res.json(termsDocument));
  app.post('/api/contact', rateLimit(5, 10 * 60_000), ah(async (req, res) => {
    const b = req.body || {};
    // Hidden honeypot: bots that fill it get a successful-looking response.
    if (b.website) return res.json({ ok: true });
    const name = str(b.name, 120).trim();
    const email = str(b.email, 200).trim().toLowerCase();
    const subject = str(b.subject, 160).trim();
    const message = str(b.message, 5000).trim();
    if (!name) throw bad('Your name is required');
    if (!EMAIL_RE.test(email)) throw bad('Enter a valid email address');
    if (message.length < 10) throw bad('Please write a slightly longer message');
    const result = await sendContactEmail(cfg, { name, email, subject, message });
    if (!result.sent) throw new HttpError(503, 'The contact email service is unavailable. Please email us directly.');
    res.json({ ok: true });
  }));
  app.use('/api/auth', authRouter);
  app.use('/api/public', publicRouter(prisma, optionalAuth, cfg));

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

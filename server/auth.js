import { Router } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError, bad, str, EMAIL_RE, ah, rateLimit } from './util.js';
import { serializeUser } from './serialize.js';
import { slugify, validSlug } from './slug.js';
import { TERMS_VERSION } from './terms.js';
import { isMailConfigured, sendVerificationEmail, sendPasswordResetEmail } from './mailer.js';

const DUMMY_HASH = bcrypt.hashSync('fomo-dummy', 10); // keeps login timing similar for unknown emails

export function authKit(prisma, cfg) {
  const cookieOpts = {
    httpOnly: true,
    sameSite: cfg.cookieSameSite,
    secure: cfg.cookieSecure || cfg.cookieSameSite === 'none',
    maxAge: 7 * 24 * 3600 * 1000,
    path: '/'
  };

  async function loadUser(req) {
    const token = req.cookies && req.cookies.token;
    if (!token) return null;
    try {
      const p = jwt.verify(token, cfg.jwtSecret);
      return await prisma.user.findUnique({ where: { id: p.sub } });
    } catch {
      return null;
    }
  }

  const optionalAuth = ah(async (req, _res, next) => {
    req.user = await loadUser(req);
    next();
  });
  const requireAuth = ah(async (req, _res, next) => {
    const u = await loadUser(req);
    if (!u) throw new HttpError(401, 'Not signed in');
    req.user = u;
    next();
  });
  const requireActive = (req, _res, next) => {
    if (req.user.status === 'suspended') return next(new HttpError(403, 'Account is suspended'));
    next();
  };

  const router = Router();
  const hashToken = (token) => createHash('sha256').update(token).digest('hex');

  async function issueVerification(user) {
    const token = randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: false,
        verifyTokenHash: hashToken(token),
        verifyExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });
    const url = cfg.apiPublicUrl + '/api/auth/verify-email?token=' + encodeURIComponent(token);
    const mail = await sendVerificationEmail(cfg, { to: user.email, name: user.name, url });
    return { url, sent: mail.sent, reason: mail.reason };
  }

  router.post('/register', rateLimit(10, 60_000), ah(async (req, res) => {
    const b = req.body || {};
    const orgName = str(b.orgName, 120).trim();
    const name = str(b.name, 80).trim();
    const email = str(b.email, 200).trim().toLowerCase();
    const phone = str(b.phone, 30).trim();
    const password = str(b.password, 200);
    const orgSlug = slugify(b.orgSlug || orgName);

    if (!orgName) throw bad('Organization name is required');
    if (!name) throw bad('Your name is required');
    if (!EMAIL_RE.test(email)) throw bad('Enter a valid email address');
    if (password.length < 8) throw bad('Password must be at least 8 characters');
    if (!validSlug(orgSlug)) throw bad('That organization URL is not available — try another');
    if (b.termsAccepted !== true || (b.termsVersion && b.termsVersion !== TERMS_VERSION)) {
      throw bad('Please accept the current terms and conditions');
    }
    if (cfg.prod && !isMailConfigured(cfg)) {
      throw new HttpError(503, 'Email verification is not configured yet. Please contact support.');
    }

    if (await prisma.user.findUnique({ where: { email } })) throw new HttpError(409, 'That email is already registered');
    if (await prisma.user.findUnique({ where: { orgSlug } })) throw new HttpError(409, 'That organization URL is already taken');

    let user;
    try {
      user = await prisma.user.create({
        data: {
          id: 'u_' + randomBytes(5).toString('hex'),
          role: 'admin',
          name,
          email,
          orgName,
          orgSlug,
          phone: phone || null,
          passwordHash: await bcrypt.hash(password, 10),
          plan: 'starter',
          termsVersion: TERMS_VERSION,
          termsAcceptedAt: new Date(),
          emailVerified: false,
          hue: Math.floor(Math.random() * 360)
        }
      });
    } catch (e) {
      if (e && e.code === 'P2002') throw new HttpError(409, 'That email or organization URL is already registered');
      throw e;
    }

    await prisma.log.create({ data: { text: 'created an account for ' + orgName, actorId: user.id } });
    const verification = await issueVerification(user);
    res.status(201).json({
      user: serializeUser(user),
      verificationRequired: true,
      emailSent: verification.sent,
      // Local development only: lets you verify without SMTP credentials.
      ...(cfg.prod ? {} : { devVerificationUrl: verification.url })
    });
  }));

  router.get('/verify-email', rateLimit(30, 60_000), ah(async (req, res) => {
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    const user = token
      ? await prisma.user.findFirst({ where: { verifyTokenHash: hashToken(token) } })
      : null;
    if (!user || !user.verifyExpiresAt || user.verifyExpiresAt.getTime() < Date.now()) {
      return res.redirect(cfg.appUrl + '/login?verified=0');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, verifyTokenHash: null, verifyExpiresAt: null }
    });
    await prisma.log.create({ data: { text: 'verified the account email', actorId: user.id } });
    res.redirect(cfg.appUrl + '/login?verified=1');
  }));

  router.post('/resend-verification', rateLimit(5, 10 * 60_000), ah(async (req, res) => {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const user = email && EMAIL_RE.test(email)
      ? await prisma.user.findUnique({ where: { email } })
      : null;
    let devVerificationUrl;
    if (user && !user.emailVerified) {
      const verification = await issueVerification(user);
      if (!cfg.prod) devVerificationUrl = verification.url;
    }
    // Always report success so this endpoint cannot be used to discover accounts.
    res.json({ ok: true, ...(devVerificationUrl ? { devVerificationUrl } : {}) });
  }));

  router.post('/forgot-password', rateLimit(5, 10 * 60_000), ah(async (req, res) => {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const user = email && EMAIL_RE.test(email)
      ? await prisma.user.findUnique({ where: { email } })
      : null;
    let devResetUrl;
    if (user) {
      const token = randomBytes(32).toString('hex');
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetTokenHash: hashToken(token),
          resetExpiresAt: new Date(Date.now() + 60 * 60 * 1000)
        }
      });
      const url = cfg.appUrl + '/reset-password?token=' + encodeURIComponent(token);
      await sendPasswordResetEmail(cfg, { to: user.email, name: user.name, url });
      if (!cfg.prod) devResetUrl = url;
    }
    // Always report success to avoid revealing which emails have accounts.
    res.json({ ok: true, ...(devResetUrl ? { devResetUrl } : {}) });
  }));

  router.post('/reset-password', rateLimit(10, 60_000), ah(async (req, res) => {
    const b = req.body || {};
    const token = String(b.token || '');
    const password = String(b.password || '');
    if (password.length < 8) throw bad('Password must be at least 8 characters');
    const user = token
      ? await prisma.user.findFirst({ where: { resetTokenHash: hashToken(token) } })
      : null;
    if (!user || !user.resetExpiresAt || user.resetExpiresAt.getTime() < Date.now()) {
      throw new HttpError(400, 'This reset link is invalid or expired');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await bcrypt.hash(password, 10),
        resetTokenHash: null,
        resetExpiresAt: null,
        mustChangePassword: false,
        emailVerified: true
      }
    });
    await prisma.log.create({ data: { text: 'reset the account password by email link', actorId: user.id } });
    res.json({ ok: true });
  }));

  router.post('/login', rateLimit(15, 60_000), ah(async (req, res) => {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, 'Wrong email or password');
    if (!user.emailVerified) {
      throw new HttpError(403, 'Please verify your email address before signing in');
    }
    if (user.status !== 'suspended') await prisma.log.create({ data: { text: 'signed in', actorId: user.id } });
    const token = jwt.sign({ sub: user.id }, cfg.jwtSecret, { expiresIn: '7d' });
    res.cookie('token', token, cookieOpts);
    res.json({ user: serializeUser(user) });
  }));

  router.post('/change-password', requireAuth, rateLimit(10, 60_000), ah(async (req, res) => {
    const b = req.body || {};
    const current = String(b.currentPassword || '');
    const next = String(b.newPassword || '');
    if (next.length < 8) throw bad('New password must be at least 8 characters');
    const ok = await bcrypt.compare(current, req.user.passwordHash);
    if (!ok) throw new HttpError(401, 'Current password is incorrect');
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: await bcrypt.hash(next, 10), mustChangePassword: false }
    });
    await prisma.log.create({ data: { text: 'changed the account password', actorId: user.id } });
    res.json({ user: serializeUser(user) });
  }));

  router.post('/logout', (_req, res) => {
    res.clearCookie('token', { path: '/' });
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req, res) => res.json({ user: serializeUser(req.user) }));

  return { router, optionalAuth, requireAuth, requireActive };
}

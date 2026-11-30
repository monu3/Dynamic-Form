import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError, bad, str, EMAIL_RE, ah, rateLimit } from './util.js';
import { serializeUser } from './serialize.js';
import { slugify, validSlug } from './slug.js';
import { TERMS_VERSION } from './terms.js';

const DUMMY_HASH = bcrypt.hashSync('formwright-dummy', 10); // keeps login timing similar for unknown emails

export function authKit(prisma, cfg) {
  const cookieOpts = {
    httpOnly: true,
    sameSite: 'lax',
    secure: cfg.cookieSecure,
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
          hue: Math.floor(Math.random() * 360)
        }
      });
    } catch (e) {
      if (e && e.code === 'P2002') throw new HttpError(409, 'That email or organization URL is already registered');
      throw e;
    }

    await prisma.log.create({ data: { text: 'created an account for ' + orgName, actorId: user.id } });
    const token = jwt.sign({ sub: user.id }, cfg.jwtSecret, { expiresIn: '7d' });
    res.cookie('token', token, cookieOpts);
    res.status(201).json({ user: serializeUser(user) });
  }));

  router.post('/login', rateLimit(15, 60_000), ah(async (req, res) => {
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, 'Wrong email or password');
    if (user.status !== 'suspended') await prisma.log.create({ data: { text: 'signed in', actorId: user.id } });
    const token = jwt.sign({ sub: user.id }, cfg.jwtSecret, { expiresIn: '7d' });
    res.cookie('token', token, cookieOpts);
    res.json({ user: serializeUser(user) });
  }));

  router.post('/logout', (_req, res) => {
    res.clearCookie('token', { path: '/' });
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, (req, res) => res.json({ user: serializeUser(req.user) }));

  return { router, optionalAuth, requireAuth, requireActive };
}

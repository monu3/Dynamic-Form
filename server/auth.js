import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError, ah, rateLimit } from './util.js';
import { serializeUser } from './serialize.js';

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

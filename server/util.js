export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const bad = (m) => new HttpError(400, m);

// forward async errors to Express' error handler
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const str = (v, max, def = '') => (typeof v === 'string' ? v.slice(0, max) : def);
export const isId = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(v);
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// tiny in-memory fixed-window rate limiter (per IP + route)
export function rateLimit(max, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs).unref();
  return (req, res, next) => {
    const key = req.ip + '|' + req.baseUrl + req.path;
    const now = Date.now();
    let h = hits.get(key);
    if (!h || h.reset <= now) h = { n: 0, reset: now + windowMs };
    h.n++;
    hits.set(key, h);
    if (h.n > max) {
      res.set('Retry-After', String(Math.ceil((h.reset - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests — slow down and try again shortly' });
    }
    next();
  };
}

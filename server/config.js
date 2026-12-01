// Plan limits. Keep in sync with PLANS in src/legacy/app.js (the UI copy is display-only;
// the server is what actually enforces these).
export const PLANS = {
  starter: { forms: 3, resp: 50, price: 0 },
  pro: { forms: 25, resp: 2000, price: 499 },
  scale: { forms: 999999, resp: 25000, price: 999 },
  business: { forms: 999999, resp: 100000, price: 2499 }
};

// A paid plan lapses 30 days after payment unless it has been renewed.
export function activePlan(user) {
  if (!user || user.role === 'super' || !user.plan) return 'starter';
  if (user.planExpiresAt && new Date(user.planExpiresAt).getTime() <= Date.now()) return 'starter';
  return PLANS[user.plan] ? user.plan : 'starter';
}

export const FIELD_TYPES = [
  'text', 'longtext', 'email', 'phone', 'number', 'currency', 'password', 'url', 'search',
  'date', 'time', 'select', 'multiselect', 'radio', 'checkbox', 'toggle',
  'rating', 'slider', 'signature', 'file', 'address', 'color', 'section', 'divider'
];
export const OPTION_TYPES = ['select', 'multiselect', 'radio', 'checkbox'];
export const LAYOUT_TYPES = ['section', 'divider'];

export function loadConfig(env = process.env) {
  const prod = env.NODE_ENV === 'production';
  const jwtSecret = env.JWT_SECRET || 'change-this-to-a-long-random-string';
  if (prod && (!env.JWT_SECRET || env.JWT_SECRET.startsWith('change-this'))) {
    throw new Error('JWT_SECRET must be set to a long random value in production (openssl rand -hex 32)');
  }
  return {
    prod,
    port: Number(env.PORT) || 4000,
    jwtSecret,
    cookieSecure: env.COOKIE_SECURE === 'true',
    cookieSameSite: env.COOKIE_SAMESITE || 'lax',
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || 1 : false,
    defaultPassword: env.DEFAULT_PASSWORD || 'demo123',
    appUrl: (env.APP_URL || 'http://localhost:3000').replace(/\/+$/, ''),
    contactEmail: env.CONTACT_EMAIL || 'monu9800564411@gmail.com',
    apiPublicUrl: (env.API_PUBLIC_URL || env.APP_URL || 'http://localhost:3000').replace(/\/+$/, ''),
    corsOrigins: (env.CORS_ORIGINS || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
    smtp: {
      host: env.SMTP_HOST || '',
      port: Number(env.SMTP_PORT) || 587,
      secure: env.SMTP_SECURE === 'true',
      user: env.SMTP_USER || '',
      pass: env.SMTP_PASS || '',
      from: env.SMTP_FROM || env.SMTP_USER || 'FOMO <no-reply@fomo.app>'
    },
    cloudinary: {
      cloudName: env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: env.CLOUDINARY_API_KEY || '',
      apiSecret: env.CLOUDINARY_API_SECRET || ''
    },
    // Defaults point at eSewa's sandbox; override all of these in .env for production.
    esewa: {
      productCode: env.ESEWA_PRODUCT_CODE || 'EPAYTEST',
      secretKey: env.ESEWA_SECRET_KEY || '',
      formUrl: env.ESEWA_FORM_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
      statusUrl: env.ESEWA_STATUS_URL || 'https://rc.esewa.com.np/api/epay/transaction/status/',
      successUrl: env.ESEWA_SUCCESS_URL || 'http://localhost:4000/api/esewa/success',
      failureUrl: env.ESEWA_FAILURE_URL || 'http://localhost:4000/api/esewa/failure'
    }
  };
}

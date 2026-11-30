// Plan limits. Keep in sync with PLANS in src/legacy/app.js (the UI copy is display-only;
// the server is what actually enforces these).
export const PLANS = {
  starter: { forms: 3, resp: 50 },
  pro: { forms: 25, resp: 2000 },
  scale: { forms: 999999, resp: 25000 }
};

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
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || 1 : false,
    defaultPassword: env.DEFAULT_PASSWORD || 'demo123',
    cloudinary: {
      cloudName: env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: env.CLOUDINARY_API_KEY || '',
      apiSecret: env.CLOUDINARY_API_SECRET || ''
    }
  };
}

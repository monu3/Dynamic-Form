import { id } from './helpers.js';

/* ================= PLANS / FIELD TYPES ================= */
export const PLANS = {
  starter: { name: 'Starter', price: 0, forms: 3, resp: 50, qr: true, themes: false, api: false, blurb: 'Free to start' },
  pro: { name: 'Pro', price: 499, forms: 25, resp: 2000, qr: true, themes: true, api: false, blurb: 'For growing teams' },
  scale: { name: 'Scale', price: 999, forms: 999999, resp: 25000, qr: true, themes: true, api: true, blurb: 'For busy practices' },
  business: { name: 'Business', price: 2499, forms: 999999, resp: 100000, qr: true, themes: true, api: true, blurb: 'Unleashed' }
};

export const money = (n) => (n ? 'Rs ' + n.toLocaleString('en-NP') : 'Free');

export const THEMES = ['#FF4E1F', '#2B50FF', '#0E8A5F', '#C77800'];
export const DEFAULT_ACCENT = '#FF4E1F';

export const FT = {
  text: { n: 'Short text', ic: 'lines', cat: 'basics', ph: 'e.g. Full name' },
  longtext: { n: 'Long text', ic: 'lines', cat: 'basics' },
  email: { n: 'Email', ic: 'mail', cat: 'basics', ph: 'name@example.com' },
  phone: { n: 'Phone', ic: 'phone', cat: 'basics', ph: '+1 555 010 2304' },
  number: { n: 'Number', ic: 'num', cat: 'basics', min: true },
  currency: { n: 'Currency', ic: 'cur', cat: 'basics', min: true, prefix: 'Rs ' },
  password: { n: 'Password', ic: 'lock', cat: 'basics' },
  url: { n: 'Website / URL', ic: 'link', cat: 'basics', ph: 'https://…' },
  search: { n: 'Search', ic: 'search', cat: 'basics', ph: 'Search…' },
  date: { n: 'Date', ic: 'cal', cat: 'time', min: true },
  time: { n: 'Time', ic: 'clock', cat: 'time' },
  select: { n: 'Dropdown', ic: 'down', cat: 'choice', opts: ['Option 1', 'Option 2'] },
  multiselect: { n: 'Multi-select', ic: 'copy', cat: 'choice', opts: ['Option 1', 'Option 2'] },
  radio: { n: 'Radio buttons', ic: 'radio', cat: 'choice', opts: ['Option 1', 'Option 2'] },
  checkbox: { n: 'Checkboxes', ic: 'check', cat: 'choice', opts: ['Option 1', 'Option 2'] },
  toggle: { n: 'Switch', ic: 'swi', cat: 'choice' },
  rating: { n: 'Star rating', ic: 'star', cat: 'advanced', max: 5 },
  slider: { n: 'Scale 0–10', ic: 'slid', cat: 'advanced' },
  signature: { n: 'Signature', ic: 'pen', cat: 'advanced' },
  file: { n: 'File upload', ic: 'upl', cat: 'advanced' },
  address: { n: 'Address', ic: 'pin', cat: 'advanced' },
  color: { n: 'Color picker', ic: 'drop', cat: 'advanced' },
  section: { n: 'Section heading', ic: 'head', cat: 'layout' },
  divider: { n: 'Divider', ic: 'rule', cat: 'layout' }
};

export const CATS = ['basics', 'choice', 'time', 'advanced', 'layout'];
export const CATN = {
  basics: 'Basics',
  choice: 'Choice fields',
  time: 'Date & time',
  advanced: 'Advanced',
  layout: 'Layout'
};

export function newField(type) {
  const b = FT[type];
  const f = {
    id: id(),
    type,
    label: type === 'section' ? 'Section title' : type === 'divider' ? 'Divider' : b.n
  };
  if (b.ph) f.ph = b.ph;
  if (b.opts) f.options = [...b.opts];
  if (b.max) f.max = b.max;
  if (b.prefix) f.prefix = b.prefix;
  f.required = false;
  return f;
}

export const monthKey = (ts) => {
  const d = new Date(ts);
  return d.getFullYear() + '-' + d.getMonth();
};

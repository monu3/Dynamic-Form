import { FIELD_TYPES, OPTION_TYPES, LAYOUT_TYPES } from './config.js';
import { bad, str, EMAIL_RE } from './util.js';
import { isCloudinaryUrl } from './uploads.js';

const PNG_DATA_URL = new RegExp('^data:image/png;base64,[A-Za-z0-9+/=]+$');

/* ---------- form definitions (builder side) ---------- */

export function sanitizeFields(arr) {
  if (!Array.isArray(arr)) throw bad('fields must be an array');
  if (arr.length > 200) throw bad('A form can have at most 200 fields');
  const seen = new Set();
  return arr.map((f) => {
    if (!f || typeof f !== 'object') throw bad('Invalid field');
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(f.id || '')) throw bad('Invalid field id');
    if (seen.has(f.id)) throw bad('Duplicate field id');
    seen.add(f.id);
    if (!FIELD_TYPES.includes(f.type)) throw bad('Unknown field type: ' + f.type);
    const o = { id: f.id, type: f.type, label: str(f.label, 300), required: !!f.required };
    if (typeof f.ph === 'string') o.ph = str(f.ph, 120);
    if (typeof f.hint === 'string' && f.hint) o.hint = str(f.hint, 300);
    if (OPTION_TYPES.includes(f.type)) {
      const opts = Array.isArray(f.options) ? f.options : [];
      if (opts.length > 100) throw bad('Too many options');
      o.options = opts.map((x) => str(String(x ?? ''), 200));
    }
    if (f.min === null || (typeof f.min === 'number' && Number.isFinite(f.min))) o.min = f.min;
    if (typeof f.max === 'number' && Number.isFinite(f.max)) o.max = f.max;
    if (typeof f.prefix === 'string') o.prefix = str(f.prefix, 3);
    if (f.width === 'half' || f.width === 'full') o.width = f.width;
    if (f.type === 'section' && ['plain', 'tinted', 'line'].includes(f.sectionStyle)) {
      o.sectionStyle = f.sectionStyle;
    }
    return o;
  });
}

function sanitizeTheme(t) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return {};
  const out = {};
  if (typeof t.headerText === 'string') out.headerText = str(t.headerText, 120);
  if (typeof t.headerImage === 'string' && t.headerImage) {
    if (!isCloudinaryUrl(t.headerImage)) throw bad('Header image must be an uploaded image');
    out.headerImage = str(t.headerImage, 600);
  }
  if (['card', 'wide', 'boxed', 'split'].includes(t.layout)) out.layout = t.layout;
  if (typeof t.preset === 'string') out.preset = str(t.preset, 40);
  if (['solid', 'gradient', 'grid', 'dots', 'geometric'].includes(t.headerStyle)) out.headerStyle = t.headerStyle;
  if (['white', 'paper', 'tint'].includes(t.surface)) out.surface = t.surface;
  if (['sharp', 'soft', 'round'].includes(t.radius)) out.radius = t.radius;
  if (['flat', 'soft', 'hard'].includes(t.shadow)) out.shadow = t.shadow;
  if (['compact', 'comfortable', 'spacious'].includes(t.density)) out.density = t.density;
  if (['modern', 'editorial', 'mono'].includes(t.font)) out.font = t.font;

  if (['classic', 'celebration', 'minimal', 'redirect'].includes(t.thanksStyle)) out.thanksStyle = t.thanksStyle;
  if (typeof t.thanksTitle === 'string') out.thanksTitle = str(t.thanksTitle, 120);
  if (typeof t.thanksBody === 'string') out.thanksBody = str(t.thanksBody, 500);
  if (t.thanksShare === true || t.thanksShare === false) out.thanksShare = t.thanksShare;
  if (typeof t.redirectUrl === 'string' && t.redirectUrl) {
    try {
      const u = new URL(t.redirectUrl);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad protocol');
      out.redirectUrl = str(t.redirectUrl, 600);
    } catch (e) {
      throw bad('Redirect URL must start with http:// or https://');
    }
  }
  return out;
}

// Whitelists and clamps the properties an owner may set on a form.
export function sanitizeFormPatch(p) {
  const out = {};
  if ('name' in p) out.name = str(p.name, 120);
  if ('desc' in p) out.desc = str(p.desc, 1000);
  if ('submitNote' in p) out.submitNote = str(p.submitNote, 500);
  if ('accent' in p) {
    if (typeof p.accent !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(p.accent)) throw bad('Invalid accent color');
    out.accent = p.accent;
  }
  if ('published' in p) out.published = !!p.published;
  if ('collecting' in p) out.collecting = !!p.collecting;
  if ('fields' in p) out.fields = sanitizeFields(p.fields);
  if ('theme' in p) out.theme = sanitizeTheme(p.theme);
  return out;
}

/* ---------- respondent answers (mirrors the checks in the UI) ---------- */

function typeCheck(fd, v) {
  if (fd.type === 'email') return EMAIL_RE.test(v) ? '' : 'Enter a valid email address.';
  if (fd.type === 'phone') return (v.match(/\d/g) || []).length >= 7 ? '' : 'Enter a valid phone number.';
  if (fd.type === 'number' || fd.type === 'currency') {
    const n = Number(v);
    if (isNaN(n)) return 'Numbers only.';
    if (fd.min != null && n < Number(fd.min)) return 'Minimum is ' + fd.min + '.';
    return '';
  }
  if (fd.type === 'url') return /^(https?:\/\/)?\S+\.\S+/.test(v) ? '' : 'Enter a valid URL.';
  return '';
}

function check(fd, v) {
  switch (fd.type) {
    case 'checkbox':
    case 'multiselect':
      return Array.isArray(v) && v.length <= 100 && v.every((x) => typeof x === 'string' && (fd.options || []).includes(x))
        ? '' : 'Invalid selection.';
    case 'select':
    case 'radio':
      return typeof v === 'string' && (fd.options || []).includes(v) ? '' : 'Invalid selection.';
    case 'toggle':
      return v === 'true' || v === 'false' ? '' : 'Invalid value.';
    case 'rating': {
      const n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= (fd.max || 5) ? '' : 'Invalid rating.';
    }
    case 'slider': {
      const n = Number(v);
      return Number.isInteger(n) && n >= 0 && n <= 10 ? '' : 'Invalid value.';
    }
    case 'signature':
      return typeof v === 'string' && v.length <= 600000 &&
        (isCloudinaryUrl(v) || /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v))
        ? '' : 'Invalid signature.';
    case 'file':
      return v && typeof v === 'object' && !Array.isArray(v) && typeof v.name === 'string' &&
        Number.isFinite(v.size) &&
        (v.url === undefined || (typeof v.url === 'string' && isCloudinaryUrl(v.url)))
        ? '' : 'Invalid file.';
    case 'address':
      return v && typeof v === 'object' && !Array.isArray(v) ? '' : 'Invalid address.';
    case 'color':
      return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? '' : 'Invalid color.';
    case 'date':
      return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? '' : 'Enter a valid date.';
    case 'time':
      return typeof v === 'string' && /^\d{2}:\d{2}$/.test(v) ? '' : 'Enter a valid time.';
    case 'longtext':
      return typeof v === 'string' && v.length <= 5000 ? '' : 'Too long.';
    default:
      if (typeof v !== 'string') return 'Invalid value.';
      if (v.length > 1000) return 'Too long.';
      return typeCheck(fd, v);
  }
}

export function validateAnswers(fields, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw bad('Invalid answers');
  const out = {};
  for (const fd of fields) {
    if (LAYOUT_TYPES.includes(fd.type)) continue;
    const v = raw[fd.id];
    const empty = fd.type === 'file' ? !(v && typeof v === 'object' && (v.url || v.name))
      : fd.type === 'toggle' ? v !== 'true'
      : Array.isArray(v) ? !v.length
      : v === '' || v == null;
    let err = '';
    if (fd.required && empty) err = 'This field is required.';
    else if (!empty) err = check(fd, v);
    else if (fd.type === 'toggle' && v != null && v !== '') err = check(fd, v);
    if (err) throw bad((fd.label || 'Field') + ': ' + err);
    if (v === '' || v == null) continue;
    if (fd.type === 'address') {
      out[fd.id] = {
        street: str(v.street, 200), city: str(v.city, 200), zip: str(v.zip, 200), country: str(v.country, 200)
      };
    } else if (fd.type === 'file') {
      out[fd.id] = {
        name: str(v.name, 200),
        size: Number.isFinite(v.size) ? v.size : 0,
        ...(typeof v.url === 'string' && isCloudinaryUrl(v.url) ? { url: v.url.slice(0, 1000) } : {}),
        ...(typeof v.publicId === 'string' ? { publicId: str(v.publicId, 300) } : {}),
        ...(typeof v.resourceType === 'string' ? { resourceType: str(v.resourceType, 20) } : {}),
        ...(typeof v.format === 'string' ? { format: str(v.format, 20) } : {}),
        ...(Number.isFinite(v.width) ? { width: v.width } : {}),
        ...(Number.isFinite(v.height) ? { height: v.height } : {}),
        ...(Number.isFinite(v.pages) ? { pages: v.pages } : {})
      };
    } else {
      out[fd.id] = v;
    }
  }
  return out;
}

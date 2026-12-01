import { createHash } from 'node:crypto';
import { HttpError, bad } from './util.js';

const MAX_BYTES = 10 * 1024 * 1024;

// Common uploads only. Anything else is rejected before it reaches Cloudinary.
const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/svg+xml',
  'application/pdf', 'text/plain', 'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]);

const slug = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
const shortId = (value) => String(value || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);

// Every admin gets their own tree: fomo/<admin>/<form>.
export function buildUploadFolder(owner, form) {
  const admin = slug(owner.name) + '-' + shortId(owner.id);
  const formName = slug(form.name) + '-' + shortId(form.id);
  return 'fomo/' + admin + '/' + formName;
}

export function isCloudinaryUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && (u.hostname === 'cloudinary.com' || u.hostname.endsWith('.cloudinary.com'));
  } catch (e) {
    return false;
  }
}

export function isCloudinaryConfigured(cfg) {
  return Boolean(cfg && cfg.cloudName && cfg.apiKey && cfg.apiSecret);
}

function readDataUrl(input) {
  if (typeof input !== 'string') throw bad('Invalid file data.');
  const m = /^data:([^;,]+)?(;base64)?,([^]*)$/.exec(input);
  if (!m) throw bad('Invalid file data.');
  const mime = (m[1] || 'application/octet-stream').toLowerCase();
  let buffer;
  try {
    buffer = m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]), 'utf8');
  } catch (e) {
    throw bad('Invalid file data.');
  }
  if (!buffer.length) throw bad('The file is empty.');
  if (buffer.length > MAX_BYTES) throw new HttpError(413, 'Files must be 10 MB or smaller.');
  if (!ALLOWED_TYPES.has(mime)) throw bad('That file type is not allowed.');
  return { mime, buffer };
}

function sign(params, secret) {
  const payload = Object.keys(params).sort().map((k) => k + '=' + params[k]).join('&') + secret;
  return createHash('sha1').update(payload).digest('hex');
}

// Uploads a base64 data URL with a signed request. The API secret stays on the server.
export async function uploadToCloudinary(cfg, { dataUrl, name, folder }) {
  if (!isCloudinaryConfigured(cfg)) throw new HttpError(503, 'File uploads are not configured on this server.');
  const { mime, buffer } = readDataUrl(dataUrl);
  const filename = typeof name === 'string' && name.trim() ? name.trim().slice(0, 200) : 'upload';
  const targetFolder = typeof folder === 'string' && folder ? folder : 'fomo';
  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = { folder: targetFolder, timestamp };
  const form = new FormData();
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', targetFolder);
  form.append('signature', sign(signedParams, cfg.apiSecret));
  if (mime === 'application/pdf') form.append('pages', 'true');
  form.append('file', new Blob([buffer], { type: mime }), filename);

  let res, json;
  try {
    res = await fetch(
      'https://api.cloudinary.com/v1_1/' + encodeURIComponent(cfg.cloudName) + '/auto/upload',
      { method: 'POST', body: form, signal: AbortSignal.timeout(60000) }
    );
    json = await res.json();
  } catch (e) {
    throw new HttpError(502, 'Upload service is unavailable. Please try again.');
  }
  if (!res.ok || (json && json.error)) {
    throw new HttpError(502, (json && json.error && json.error.message) || 'Upload failed. Please try again.');
  }
  const url = json.secure_url;
  if (!isCloudinaryUrl(url)) throw new HttpError(502, 'Upload returned an invalid URL.');
  return {
    name: filename,
    size: buffer.length,
    url,
    publicId: json.public_id || '',
    resourceType: json.resource_type || 'image',
    format: json.format || '',
    width: json.width || 0,
    height: json.height || 0,
    pages: json.pages || 0,
    folder: targetFolder
  };
}

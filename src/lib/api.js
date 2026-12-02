/* ================= DATA LAYER (REST API) ================= */
const API_BASE = String(
  (typeof window !== 'undefined' && window.__FOMO_API_URL__) || import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '');
const apiUrl = (url) => (/^https?:\/\//i.test(url) ? url : API_BASE + url);

export const API = {
  async raw(method, url, body) {
    const r = await fetch(apiUrl(url), {
      method,
      credentials: 'include',
      headers: body != null ? { 'Content-Type': 'application/json' } : {},
      body: body != null ? body : undefined
    });
    let j = null;
    try {
      j = await r.json();
    } catch (e) {}
    if (!r.ok) {
      const e = new Error((j && j.error) || 'Request failed (' + r.status + ')');
      e.status = r.status;
      throw e;
    }
    return j;
  },
  esewaStart(plan) {
    return API.req('GET', '/api/esewa/start?plan=' + encodeURIComponent(plan));
  },
  register(payload) {
    return API.req('POST', '/api/auth/register', payload);
  },
  resendVerification(email) {
    return API.req('POST', '/api/auth/resend-verification', { email });
  },
  forgotPassword(email) {
    return API.req('POST', '/api/auth/forgot-password', { email });
  },
  resetPassword(token, password) {
    return API.req('POST', '/api/auth/reset-password', { token, password });
  },
  sendContact(payload) {
    return API.req('POST', '/api/contact', payload);
  },
  uploadDataUrl(dataUrl, name, formId) {
    return API.req('POST', '/api/uploads', { dataUrl, name, formId });
  },
  async upload(file, formId) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read that file'));
      reader.readAsDataURL(file);
    });
    return API.uploadDataUrl(dataUrl, file.name, formId);
  },
  async uploadOrgBanner(file) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read that file'));
      reader.readAsDataURL(file);
    });
    return API.req('POST', '/api/org/banner', { dataUrl, name: file.name });
  },
  removeOrgBanner() {
    return API.req('DELETE', '/api/org/banner');
  },
  req(method, url, obj) {
    return API.raw(method, url, obj !== undefined ? JSON.stringify(obj) : null);
  }
};

export const EMPTY_DB = () => ({ users: [], forms: [], responses: [], log: [] });

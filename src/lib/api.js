/* ================= DATA LAYER (REST API) ================= */
export const API = {
  async raw(method, url, body) {
    const r = await fetch(url, {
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
  req(method, url, obj) {
    return API.raw(method, url, obj !== undefined ? JSON.stringify(obj) : null);
  }
};

export const EMPTY_DB = () => ({ users: [], forms: [], responses: [], log: [] });

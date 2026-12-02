import { useSyncExternalStore } from 'react';
import { API, EMPTY_DB } from '../lib/api.js';
import { PLANS, THEMES, newField, monthKey } from '../lib/plans.js';
import { id } from '../lib/helpers.js';
import { slugify, validSlug } from '../lib/slug.js';

/* ================= STATE / QUERIES ================= */
const state = {
  booted: false,
  user: null,
  view: 'login',
  authMode: 'login',
  tabRole: 'admin',
  bForm: null,
  sel: null,
  fillForm: null,
  fillSrc: 'link',
  fillBack: 'home',
  fillPreview: false,
  respForm: 'all',
  db: EMPTY_DB(),
  pub: null,
  pubPath: '',
  modal: null,
  drawer: null,
  toasts: []
};

let version = 0;
const listeners = new Set();
let started = false;
let navigateImpl = null;

function setNavigator(fn) {
  navigateImpl = fn;
}

function navigateTo(path, opts) {
  if (navigateImpl && path) navigateImpl(path, opts);
}

function routeForView(v) {
  switch (v) {
    case 'landing': return '/';
    case 'contact': return '/contact';
    case 'resetPassword': return '/reset-password';
    case 'login': return state.authMode === 'register' ? '/register' : '/login';
    case 'home': return '/app';
    case 'forms': return '/app/forms';
    case 'responses': return '/app/responses';
    case 'settings': return '/app/settings';
    case 'plan': return '/app/plan';
    case 'builder': return state.bForm ? '/app/forms/' + state.bForm + '/builder' : '/app/forms';
    case 'superhome': return '/admin';
    case 'admins': return '/admin/admins';
    case 'audit': return '/admin/audit';
    case 'log': return '/admin/log';
    case 'suspended': return '/suspended';
    case 'fill': {
      if (state.fillPreview) return state.fillForm ? '/preview/' + state.fillForm : '/';
      const f = state.db.forms.find((x) => x.id === state.fillForm);
      const owner = f && state.db.users.find((u) => u.id === f.ownerId);
      if (f && owner && owner.orgSlug) {
        return '/' + owner.orgSlug + '/' + (f.slug || slugify(f.name));
      }
      return state.fillForm ? '/f/' + state.fillForm : '/';
    }
    default: return '/';
  }
}

function applyView(v) {
  state.view = v;
  state.drawer = null;
  emit();
  window.scrollTo(0, 0);
}

function emit() {
  version++;
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useApp() {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version
  );
  return store;
}

/* ================= SNAPSHOT / SYNC ================= */
let SNAP = null;
let saveTimer = null;
let flying = 0;
let chain = Promise.resolve();
let PENDING_LOGS = [];

const curMonthCount = (oid) => (state.pub ? state.pub.monthCount : monthCount(oid));

const formView = (f) => ({
  name: f.name,
  slug: f.slug || '',
  desc: f.desc || '',
  accent: f.accent,
  published: !!f.published,
  collecting: !!f.collecting,
  submitNote: f.submitNote || '',
  fields: JSON.stringify(f.fields || []),
  theme: JSON.stringify(f.theme || {})
});

function takeSnapshot() {
  SNAP = { users: {}, forms: {}, responses: {} };
  state.db.users.forEach((u) => {
    if (u.role === 'admin') SNAP.users[u.id] = { plan: u.plan, status: u.status };
  });
  state.db.forms.forEach((f) => (SNAP.forms[f.id] = formView(f)));
  state.db.responses.forEach((r) => (SNAP.responses[r.id] = r.formId));
}

function relinkUser() {
  const uid = state.user && state.user.id;
  state.user = state.db.users.find((u) => u.id === uid) || state.user;
}

function mergeUser(next) {
  if (!next || !next.id) return;
  state.user = state.user && state.user.id === next.id ? { ...state.user, ...next } : state.user;
  const i = state.db.users.findIndex((u) => u.id === next.id);
  if (i >= 0) state.db.users[i] = { ...state.db.users[i], ...next };
  emit();
}

/* Works out what changed since the last sync and returns it (or null). Also advances the snapshot. */
function diffOps() {
  const ops = {};
  const sup = state.user && state.user.role === 'super';
  const fUp = [];
  const fDel = [];
  const live = new Set();
  state.db.forms.forEach((f) => {
    live.add(f.id);
    const cur = formView(f);
    const old = SNAP.forms[f.id];
    if (!old) {
      fUp.push({
        id: f.id,
        name: cur.name,
        desc: cur.desc,
        accent: cur.accent,
        published: cur.published,
        collecting: cur.collecting,
        submitNote: cur.submitNote,
        fields: f.fields,
        theme: f.theme || {}
      });
      SNAP.forms[f.id] = cur;
      return;
    }
    const patch = {};
    Object.keys(cur).forEach((k) => {
      if (cur[k] !== old[k]) patch[k] = k === 'fields' ? f.fields : k === 'theme' ? f.theme || {} : cur[k];
    });
    if (Object.keys(patch).length) {
      patch.id = f.id;
      fUp.push(patch);
      SNAP.forms[f.id] = cur;
    }
  });
  Object.keys(SNAP.forms).forEach((fid) => {
    if (!live.has(fid)) {
      fDel.push(fid);
      delete SNAP.forms[fid];
    }
  });
  if (fUp.length || fDel.length) ops.forms = { upsert: fUp, delete: fDel };

  const rLive = new Set(state.db.responses.map((r) => r.id));
  const rDel = [];
  Object.keys(SNAP.responses).forEach((rid) => {
    if (!rLive.has(rid)) {
      if (!fDel.includes(SNAP.responses[rid])) rDel.push(rid);
      delete SNAP.responses[rid];
    }
  });
  if (rDel.length && !sup) ops.responses = { delete: rDel };

  if (sup) {
    const uCr = [];
    const uUp = [];
    const uDel = [];
    const liveU = new Set();
    state.db.users.forEach((u) => {
      if (u.role !== 'admin') return;
      liveU.add(u.id);
      const old = SNAP.users[u.id];
      if (!old) {
        uCr.push({ id: u.id, name: u.name, email: u.email, plan: u.plan, hue: u.hue });
        SNAP.users[u.id] = { plan: u.plan, status: u.status };
        delete u.pass;
        return;
      }
      const p = {};
      if (u.plan !== old.plan) p.plan = u.plan;
      if (u.status !== old.status) p.status = u.status;
      if (u.pass) {
        p.resetPassword = true;
        delete u.pass;
      }
      if (Object.keys(p).length) {
        p.id = u.id;
        uUp.push(p);
        SNAP.users[u.id] = { plan: u.plan, status: u.status };
      }
    });
    Object.keys(SNAP.users).forEach((uid) => {
      if (!liveU.has(uid)) {
        uDel.push(uid);
        delete SNAP.users[uid];
      }
    });
    if (uCr.length || uUp.length || uDel.length) ops.users = { create: uCr, update: uUp, delete: uDel };
  }
  if (PENDING_LOGS.length) ops.logs = PENDING_LOGS.splice(0);
  return Object.keys(ops).length ? ops : null;
}

function sessionLost() {
  state.user = null;
  state.authMode = 'login';
  state.bForm = null;
  state.sel = null;
  state.db = EMPTY_DB();
  SNAP = null;
  PENDING_LOGS = [];
  applyView('login');
  navigateTo('/login', { replace: true });
  toast('Session expired — please sign in again', 'warn');
}

async function loadData() {
  state.db = await API.req('GET', '/api/bootstrap');
  takeSnapshot();
}

async function reloadAll() {
  await loadData();
  relinkUser();
  emit();
}

/* save() is called after every mutation (exactly like the demo); changes are pushed to the server shortly after */
function save() {
  if (state.pub || !state.user) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 450);
}

function flush() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (state.pub || !state.user || !SNAP) return chain;
  const ops = diffOps();
  if (!ops) return chain;
  const body = JSON.stringify(ops);
  flying++;
  chain = chain
    .then(() => API.raw('POST', '/api/sync', body))
    .catch(async (e) => {
      if (e.status === 401) {
        sessionLost();
        return;
      }
      toast(e.message || 'Could not save your changes', 'err');
      try {
        await reloadAll();
      } catch (_) {}
    })
    .finally(() => {
      flying--;
    });
  return chain;
}

function logAct(text, actor) {
  state.db.log.unshift({ ts: Date.now(), text, actor: actor || (state.user && state.user.id) || 'sys' });
  state.db.log = state.db.log.slice(0, 80);
  PENDING_LOGS.push({ text });
}

/* picks up responses / plan changes made elsewhere while you sit on a read-only screen */
async function refreshRemote() {
  if (state.pub || !state.user || !SNAP || saveTimer || flying || document.hidden) return;
  const sup = state.user.role === 'super';
  if (!(sup ? ['superhome', 'log'] : ['home', 'responses']).includes(state.view)) return;
  if (state.modal || state.drawer) return;
  try {
    const d = await API.req('GET', '/api/bootstrap');
    if (saveTimer || flying || !state.user) return;
    const slim = (x) => JSON.stringify([x.users, x.forms, x.responses, sup ? x.log : 0]);
    if (slim(d) === slim(state.db)) return;
    state.db = d;
    relinkUser();
    takeSnapshot();
    emit();
  } catch (e) {
    if (e.status === 401) sessionLost();
  }
}

/* ================= UI PRIMITIVES ================= */
let toastSeq = 0;
function toast(msg, type = 'ok') {
  const t = { id: ++toastSeq, msg, type, out: false };
  state.toasts = [...state.toasts, t];
  emit();
  setTimeout(() => {
    state.toasts = state.toasts.map((x) => (x.id === t.id ? { ...x, out: true } : x));
    emit();
  }, 3200);
  setTimeout(() => {
    state.toasts = state.toasts.filter((x) => x.id !== t.id);
    emit();
  }, 3520);
}

function openModal(type, props = {}) {
  state.modal = { type, props };
  emit();
}

function closeModal() {
  state.modal = null;
  emit();
}

function confirmBox(title, msg, label, cb) {
  openModal('confirm', { title, msg, label, onConfirm: cb });
}

function openDrawer(rid) {
  state.drawer = rid;
  emit();
}

function closeDrawer() {
  state.drawer = null;
  emit();
}

/* ================= ROUTER / QUERIES ================= */
function go(v) {
  if (v === 'login') state.pub = null;
  applyView(v);
  navigateTo(routeForView(v));
}

function openAuth(mode = 'login') {
  state.authMode = mode === 'register' ? 'register' : 'login';
  go('login');
}

/* Applies a browser URL to the in-memory view (boot, back/forward, direct links). */
function syncRoute(pathname) {
  const raw = pathname || '/';
  const p = raw !== '/' ? raw.replace(/\/+$/, '') : '/';

  const legacy = p.match(/^\/f\/([A-Za-z0-9_-]+)$/);
  if (legacy) {
    if (state.pubPath !== p || state.view !== 'fill') openPublic(legacy[1]);
    return;
  }
  const preview = p.match(/^\/preview\/([A-Za-z0-9_-]+)$/);
  if (preview) {
    if (!state.user) {
      state.authMode = 'login';
      applyView('login');
      navigateTo('/login', { replace: true });
      return;
    }
    const known = state.db.forms.find((f) => f.id === preview[1]);
    if (known) {
      state.fillForm = preview[1];
      state.fillPreview = true;
      state.pubPath = p;
      if (state.view !== 'fill') applyView('fill');
      return;
    }
    if (state.pubPath !== p || state.view !== 'fill') openPreview(preview[1]);
    return;
  }
  const orgForm = p.match(/^\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)$/);
  if (orgForm && validSlug(orgForm[1])) {
    if (state.pubPath !== p || state.view !== 'fill') openPublicBySlug(orgForm[1], orgForm[2]);
    return;
  }

  if (p === '/reset-password') {
    if (state.view !== 'resetPassword') applyView('resetPassword');
    return;
  }

  if (p === '/contact') {
    if (state.view !== 'contact') applyView('contact');
    return;
  }

  if (p === '/login' || p === '/register') {
    if (state.user) {
      const home = state.user.role === 'super' ? 'superhome' : 'home';
      applyView(home);
      navigateTo(routeForView(home), { replace: true });
      return;
    }
    state.authMode = p === '/register' ? 'register' : 'login';
    if (state.view !== 'login') applyView('login');
    return;
  }

  if (!state.user) {
    if (p.startsWith('/app') || p.startsWith('/admin') || p === '/suspended') {
      state.authMode = 'login';
      if (state.view !== 'login') applyView('login');
      navigateTo('/login', { replace: true });
      return;
    }
    if (state.view !== 'landing') applyView('landing');
    return;
  }

  if (state.user.role === 'super' && ['/app', '/app/forms', '/app/responses', '/app/plan', '/app/settings'].includes(p)) {
    applyView('superhome');
    navigateTo('/admin', { replace: true });
    return;
  }
  if (state.user.role !== 'super' && p.startsWith('/admin')) {
    applyView('home');
    navigateTo('/app', { replace: true });
    return;
  }
  if (p === '/' || p === '/app') {
    const home = state.user.role === 'super' ? 'superhome' : 'home';
    applyView(home);
    navigateTo(routeForView(home), { replace: true });
    return;
  }
  if (p === '/app/forms') return applyView('forms');
  if (p === '/app/responses') return applyView('responses');
  if (p === '/app/settings') return applyView('settings');
  if (p === '/app/plan') return applyView('plan');
  const builder = p.match(/^\/app\/forms\/([A-Za-z0-9_-]+)\/builder$/);
  if (builder) {
    state.bForm = builder[1];
    state.sel = null;
    return applyView('builder');
  }
  if (p === '/admin') return applyView('superhome');
  if (p === '/admin/admins') return applyView('admins');
  if (p === '/admin/audit') return applyView('audit');
  if (p === '/admin/log') return applyView('log');
  if (p === '/suspended') return applyView('suspended');

  const home = state.user.role === 'super' ? 'superhome' : 'home';
  applyView(home);
  navigateTo(routeForView(home), { replace: true });
}

function curForm() {
  return state.db.forms.find((f) => f.id === state.bForm);
}

function curFill() {
  return state.db.forms.find((f) => f.id === state.fillForm);
}

function selF() {
  const f = curForm();
  return f ? f.fields.find((x) => x.id === state.sel) || null : null;
}

function formIds(ownerId) {
  return state.db.forms.filter((f) => f.ownerId === ownerId).map((f) => f.id);
}

function respTotal(ownerId) {
  const ids = formIds(ownerId);
  return state.db.responses.filter((r) => ids.includes(r.formId)).length;
}

function monthCount(ownerId) {
  const ids = formIds(ownerId);
  const mk = monthKey(Date.now());
  return state.db.responses.filter((r) => ids.includes(r.formId) && monthKey(r.ts) === mk).length;
}

function ensureBuilder() {
  if (state.user.role === 'super') {
    if (!state.bForm && state.db.forms.length) state.bForm = state.db.forms[0].id;
    if (!state.bForm) {
      toast('No forms to inspect yet', 'warn');
      return;
    }
  } else if (!state.bForm) {
    const f = state.db.forms.find((f) => f.ownerId === state.user.id);
    if (f) state.bForm = f.id;
    else {
      newForm();
      return;
    }
  }
  go('builder');
}

/* ================= AUTH ================= */
async function login(email, password) {
  const { user: u } = await API.req('POST', '/api/auth/login', { email, password });
  if (u.status === 'suspended') {
    state.user = u;
    applyView('suspended');
    navigateTo('/suspended', { replace: true });
    toast('Account is suspended', 'err');
    return;
  }
  state.pub = null;
  await loadData();
  state.user = state.db.users.find((x) => x.id === u.id) || u;
  state.tabRole = u.role;
  const home = u.role === 'super' ? 'superhome' : 'home';
  applyView(home);
  navigateTo(routeForView(home), { replace: true });
  toast('Welcome back, ' + u.name.split(' ')[0]);
}

function logout() {
  flush().finally(() => {
    API.req('POST', '/api/auth/logout')
      .catch(() => {})
      .finally(() => {
        state.user = null;
        state.authMode = 'login';
        state.bForm = null;
        state.sel = null;
        state.db = EMPTY_DB();
        SNAP = null;
        PENDING_LOGS = [];
        go('login');
      });
  });
}

async function boot() {
  if (started) return;
  started = true;
  try {
    const m = location.pathname.match(/^\/f\/([A-Za-z0-9_-]+)\/?$/);
    if (m) {
      await openPublic(m[1]);
      return;
    }
    const orgForm = location.pathname.match(/^\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)\/?$/);
    if (orgForm && validSlug(orgForm[1])) {
      await openPublicBySlug(orgForm[1], orgForm[2]);
      return;
    }
    try {
      const { user } = await API.req('GET', '/api/auth/me');
      if (user.status === 'suspended') {
        state.user = user;
        applyView('suspended');
        navigateTo('/suspended', { replace: true });
        return;
      }
      await loadData();
      state.user = state.db.users.find((x) => x.id === user.id) || user;
      state.tabRole = user.role;
      const payment = new URLSearchParams(location.search).get('payment');
      if (payment) {
        applyView('plan');
        navigateTo('/app/plan', { replace: true });
        toast(
          payment === 'success' ? 'Payment received — your plan is active.' :
          payment === 'pending' ? 'Payment is being confirmed.' : 'Payment was not completed.',
          payment === 'success' ? 'ok' : 'err'
        );
      } else {
        syncRoute(location.pathname);
      }
    } catch (e) {
      state.user = null;
      syncRoute(location.pathname);
    }
  } finally {
    state.booted = true;
    emit();
  }
}

async function loadPublic(url, preview = false) {
  try {
    const j = await API.req('GET', url);
    state.pub = { monthCount: j.monthCount, orgName: j.owner.orgName };
    state.db = { users: [j.owner], forms: [j.form], responses: [], log: [] };
    SNAP = null;
    state.fillForm = j.form.id;
    state.fillSrc = new URLSearchParams(location.search).get('src') === 'qr' ? 'qr' : 'link';
    state.fillPreview = preview;
    state.pubPath = location.pathname;
    state.view = 'fill';
    if (!preview) state.user = null;
    emit();
  } catch (e) {
    history.replaceState(null, '', '/');
    state.view = 'login';
    emit();
    toast(e.status === 404 ? 'That form does not exist' : e.message || 'Could not load the form', 'err');
  }
}

async function openPublic(fid) {
  return loadPublic('/api/public/forms/' + encodeURIComponent(fid));
}

async function openPublicBySlug(org, slug) {
  return loadPublic('/api/public/org/' + encodeURIComponent(org) + '/forms/' + encodeURIComponent(slug));
}

async function openPreview(fid) {
  return loadPublic('/api/public/forms/' + encodeURIComponent(fid), true);
}

/* ================= FORMS ================= */
function newForm() {
  const u = state.user;
  const p = PLANS[u.plan];
  const n = state.db.forms.filter((f) => f.ownerId === u.id).length;
  if (n >= p.forms) {
    openUpgradeGate();
    return;
  }
  const emailField = newField('email');
  emailField.label = 'Email (optional)';
  emailField.required = false;
  emailField.ph = 'you@example.com';
  const f = {
    id: 'fw' + id().slice(0, 6),
    ownerId: u.id,
    name: 'Untitled form',
    slug: 'untitled-form',
    desc: '',
    accent: THEMES[n % THEMES.length],
    published: false,
    collecting: false,
    createdAt: Date.now(),
    submitNote: '',
    fields: [emailField],
    theme: {}
  };
  state.db.forms.unshift(f);
  logAct('created form “Untitled form”');
  save();
  state.bForm = f.id;
  go('builder');
}

function newFormFromTemplate(t) {
  const u = state.user;
  const p = PLANS[u.plan];
  const n = state.db.forms.filter((f) => f.ownerId === u.id).length;
  if (n >= p.forms) {
    openUpgradeGate();
    return;
  }
  const tplFields = (t.fields || []).map((fd) => ({ ...fd, id: id() }));
  if (!tplFields.some((fd) => fd.type === 'email')) {
    const emailField = newField('email');
    emailField.label = 'Email (optional)';
    emailField.required = false;
    emailField.ph = 'you@example.com';
    tplFields.push(emailField);
  }
  const f = {
    id: 'fw' + id().slice(0, 6),
    ownerId: u.id,
    name: t.name,
    slug: slugify(t.name) || 'form',
    desc: t.desc || '',
    accent: t.accent || THEMES[n % THEMES.length],
    published: false,
    collecting: false,
    createdAt: Date.now(),
    submitNote: t.submitNote || '',
    fields: tplFields,
    theme: t.theme || {}
  };
  state.db.forms.unshift(f);
  logAct('created form “' + f.name + '” from a template');
  save();
  state.bForm = f.id;
  state.sel = null;
  go('builder');
  toast('Template ready — make it yours');
}

function duplicateForm(fid) {
  const f = state.db.forms.find((x) => x.id === fid);
  const nf = JSON.parse(JSON.stringify(f));
  nf.id = 'fw' + id().slice(0, 6);
  nf.name = f.name + ' (copy)';
  nf.slug = slugify(nf.name);
  nf.published = false;
  nf.collecting = false;
  nf.createdAt = Date.now();
  nf.fields.forEach((x) => (x.id = id()));
  state.db.forms.unshift(nf);
  logAct('duplicated “' + f.name + '”');
  save();
  toast('Form duplicated');
  emit();
}

function deleteForm(fid) {
  const f = state.db.forms.find((x) => x.id === fid);
  if (!f) return;
  state.db.forms = state.db.forms.filter((x) => x.id !== fid);
  state.db.responses = state.db.responses.filter((r) => r.formId !== fid);
  logAct('deleted form “' + f.name + '”');
  save();
  toast('Form deleted');
  emit();
}

function togglePublishForm(fid) {
  const f = state.db.forms.find((x) => x.id === fid);
  if (!f) return;
  if (!f.published && f.fields.length === 0) {
    toast('Add at least one field before publishing', 'err');
    return;
  }
  f.published = !f.published;
  f.collecting = f.published;
  logAct((f.published ? 'published “' : 'unpublished “') + f.name + '”');
  save();
  toast(f.published ? '“' + f.name + '” is live' : '“' + f.name + '” taken offline');
  emit();
}

function toggleAuditForm(fid) {
  const f = state.db.forms.find((x) => x.id === fid);
  if (!f) return;
  f.published = !f.published;
  f.collecting = f.published;
  logAct((f.published ? 'force-published “' : 'force-killed “') + f.name + '”');
  save();
  toast('“' + f.name + '” ' + (f.published ? 'force-published' : 'force-killed'), f.published ? 'ok' : 'warn');
  emit();
}

/* ================= BUILDER ================= */
function setFormName(name) {
  const f = curForm();
  if (!f) return;
  f.name = name;
  f.slug = slugify(name) || 'form';
  save();
  emit();
}

function updateFormProp(k, v) {
  const f = curForm();
  if (!f) return;
  f[k] = v;
  save();
  emit();
}

function setFormTheme(patch) {
  const f = curForm();
  if (!f) return;
  f.theme = { ...(f.theme || {}), ...patch };
  save();
  emit();
}

function setPreset(preset) {
  const f = curForm();
  if (!f || !preset) return;
  f.accent = preset.accent;
  f.theme = { ...(f.theme || {}), ...preset.theme, preset: preset.id };
  save();
  emit();
  toast(preset.name + ' theme applied');
}

function setAccent(t) {
  const f = curForm();
  if (!f) return;
  f.accent = t;
  save();
  emit();
}

function toggleBuilderPublish() {
  const f = curForm();
  if (!f) return;
  if (!f.published && f.fields.length === 0) {
    toast('Add at least one field before publishing', 'err');
    return;
  }
  f.published = !f.published;
  f.collecting = f.published;
  logAct((f.published ? 'published “' : 'unpublished “') + f.name + '”');
  save();
  toast(f.published ? 'Form is live — link & QR ready' : 'Form taken off the air');
  emit();
}

function togglePropsCollecting() {
  const f = curForm();
  if (!f) return;
  f.published = !f.published;
  f.collecting = f.published;
  save();
  toast(f.published ? 'Collecting responses' : 'Collection paused', 'warn');
  emit();
}

function selectField(fid) {
  state.sel = fid;
  emit();
}

function clearSelection() {
  state.sel = null;
  emit();
}

function addField(type) {
  const f = curForm();
  if (!f) return;
  const nf = newField(type);
  f.fields.push(nf);
  state.sel = nf.id;
  save();
  emit();
}

function insertField(type, idx) {
  const f = curForm();
  if (!f) return;
  const nf = newField(type);
  f.fields.splice(idx, 0, nf);
  state.sel = nf.id;
  save();
  emit();
}

function moveField(fid, idx) {
  const f = curForm();
  if (!f) return;
  const oi = f.fields.findIndex((x) => x.id === fid);
  if (oi < 0) return;
  const m = f.fields.splice(oi, 1)[0];
  if (oi < idx) idx--;
  f.fields.splice(idx, 0, m);
  state.sel = m.id;
  save();
  emit();
}

function moveFieldStep(dir, fid) {
  const f = curForm();
  if (!f) return;
  const i = f.fields.findIndex((x) => x.id === fid);
  const j = i + dir;
  if (j < 0 || j >= f.fields.length) return;
  const tmp = f.fields[i];
  f.fields[i] = f.fields[j];
  f.fields[j] = tmp;
  save();
  emit();
}

function deleteField(fid) {
  const f = curForm();
  if (!f) return;
  const target = fid || state.sel;
  f.fields = f.fields.filter((x) => x.id !== target);
  if (state.sel === target) state.sel = null;
  save();
  toast('Field removed');
  emit();
}

function updateSelectedProp(k, v) {
  const s = selF();
  if (!s) return;
  if (k === 'min') s.min = v === '' ? null : Number(v);
  else if (k === 'max') s.max = Number(v);
  else s[k] = v;
  save();
  emit();
}

function toggleRequired() {
  const s = selF();
  if (!s) return;
  s.required = !s.required;
  save();
  emit();
}

function updateOption(i, val) {
  const s = selF();
  if (!s || !s.options) return;
  s.options[+i] = val;
  save();
  emit();
}

function removeOption(i) {
  const s = selF();
  if (!s || !s.options) return;
  s.options.splice(+i, 1);
  save();
  emit();
}

function addOption() {
  const s = selF();
  if (!s || !s.options) return;
  s.options.push('Option ' + (s.options.length + 1));
  save();
  emit();
}

function openBuilder(fid) {
  state.bForm = fid;
  go('builder');
}

function inspectForm(fid) {
  state.bForm = fid;
  go('builder');
}

function openResponsesFor(fid) {
  state.respForm = fid;
  go('responses');
}

function previewForm() {
  const f = curForm();
  if (!f) return;
  const ro = state.user.role === 'super';
  state.fillForm = f.id;
  state.fillSrc = 'link';
  state.fillBack = ro ? 'audit' : 'forms';
  state.fillPreview = true;
  state.pubPath = '/preview/' + f.id;
  go('fill');
}

/* ================= SHARE ================= */
function openShare(fid) {
  openModal('share', { fid });
}

function toggleShareCollecting(fid) {
  const f = state.db.forms.find((x) => x.id === fid);
  if (!f) return;
  f.collecting = !f.collecting;
  if (f.collecting) f.published = true;
  save();
  toast(f.collecting ? 'Collecting responses' : 'Collection paused', 'warn');
  emit();
}

function openFillFromShare(fid, src) {
  const f = state.db.forms.find((x) => x.id === fid);
  if (!f) return;
  state.fillForm = f.id;
  state.fillSrc = src;
  state.fillBack = state.user.role === 'super' ? 'audit' : 'forms';
  state.fillPreview = !f.published;
  state.pubPath = routeForView('fill');
  closeModal();
  go('fill');
}

function openUpgradeGate() {
  openModal('upgrade');
}

function openPlanRequest(pref) {
  openModal('planRequest', { pref });
}

function sendPlanRequest(k, note) {
  const nt = (note || '').trim();
  logAct('requested a move to ' + PLANS[k].name + (nt ? ' — “' + nt + '”' : ''), state.user.id);
  save();
  closeModal();
  toast('Request sent to superuser');
}

/* ================= RESPONSES ================= */
function setRespForm(v) {
  state.respForm = v;
  emit();
}

function clearResponses() {
  const u = state.user;
  const forms = state.db.forms.filter((f) => f.ownerId === u.id);
  state.db.responses = state.db.responses.filter(
    (r) => !forms.some((f) => f.id === r.formId) || (state.respForm !== 'all' && r.formId !== state.respForm)
  );
  logAct('cleared a batch of responses');
  save();
  toast('Responses cleared');
  emit();
}

function deleteResponse(rid) {
  state.db.responses = state.db.responses.filter((x) => x.id !== rid);
  save();
  toast('Response deleted');
  closeDrawer();
  emit();
}

/* ================= ADMINS / SUPER ================= */
function updateAdminPlan(aid, plan) {
  const a = state.db.users.find((u) => u.id === aid);
  if (!a) return;
  const old = a.plan;
  a.plan = plan;
  logAct('moved ' + a.name + ' from ' + PLANS[old].name + ' to ' + PLANS[plan].name);
  save();
  toast(a.name + ' → ' + PLANS[plan].name + ' plan');
  emit();
}

function toggleAdminStatus(aid) {
  const a = state.db.users.find((u) => u.id === aid);
  if (!a) return;
  a.status = a.status === 'active' ? 'suspended' : 'active';
  logAct(a.status === 'active' ? 'reactivated ' + a.name : 'suspended ' + a.name);
  save();
  toast(a.name + ' ' + (a.status === 'active' ? 'reactivated' : 'suspended'), a.status === 'active' ? 'ok' : 'warn');
  emit();
}

function resetAdminPassword(aid) {
  const a = state.db.users.find((u) => u.id === aid);
  if (!a) return;
  a.pass = 'demo123';
  save();
  toast('Password for ' + a.name + ' reset to demo123');
  emit();
}

function deleteAdmin(aid) {
  const a = state.db.users.find((u) => u.id === aid);
  if (!a) return;
  state.db.users = state.db.users.filter((u) => u.id !== aid);
  const fi = state.db.forms.filter((f) => f.ownerId === a.id).map((f) => f.id);
  state.db.forms = state.db.forms.filter((f) => f.ownerId !== a.id);
  state.db.responses = state.db.responses.filter((r) => !fi.includes(r.formId));
  logAct('deleted account ' + a.name);
  save();
  toast('Account deleted');
  emit();
}

function createAdmin(name, email, plan) {
  state.db.users.push({
    id: id(),
    role: 'admin',
    name,
    email,
    pass: 'demo123',
    plan,
    status: 'active',
    hue: Math.floor(Math.random() * 360),
    createdAt: Date.now()
  });
  logAct('created admin ' + name + ' on ' + PLANS[plan].name);
  save();
  closeModal();
  toast('Admin account created');
  emit();
}

/* ================= FILL / RESPONDENT ================= */
async function submitResponse(fid, data, source) {
  const r = await API.req('POST', '/api/public/forms/' + encodeURIComponent(fid) + '/responses', { data, source });
  if (!state.pub && r.response) {
    state.db.responses.push(r.response);
    if (SNAP) SNAP.responses[r.response.id] = fid;
  }
  return r;
}

function leaveFill() {
  state.fillPreview = false;
  state.pubPath = '';
  if (state.user) go(state.fillBack || 'home');
  else go('landing');
}

/* ================= EXPORTS / INIT ================= */
async function flushOnHide() {
  if (state.pub || !state.user || !SNAP) return;
  const ops = diffOps();
  if (!ops) return;
  try {
    fetch('/api/sync', {
      method: 'POST',
      credentials: 'include',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ops)
    });
  } catch (e) {}
}

export const store = {
  state,
  emit,
  go,
  openAuth,
  setNavigator,
  syncRoute,
  login,
  logout,
  mergeUser,
  boot,
  openPublic,
  openPublicBySlug,
  refreshRemote,
  flushOnHide,
  flush,
  save,
  toast,
  openModal,
  closeModal,
  confirmBox,
  openDrawer,
  closeDrawer,
  curForm,
  curFill,
  selF,
  formIds,
  respTotal,
  monthCount,
  curMonthCount,
  ensureBuilder,
  newForm,
  newFormFromTemplate,
  duplicateForm,
  deleteForm,
  togglePublishForm,
  toggleAuditForm,
  setFormName,
  updateFormProp,
  setFormTheme,
  setPreset,
  setAccent,
  toggleBuilderPublish,
  togglePropsCollecting,
  selectField,
  clearSelection,
  addField,
  insertField,
  moveField,
  moveFieldStep,
  deleteField,
  updateSelectedProp,
  toggleRequired,
  updateOption,
  removeOption,
  addOption,
  openBuilder,
  inspectForm,
  openResponsesFor,
  previewForm,
  openShare,
  toggleShareCollecting,
  openFillFromShare,
  openUpgradeGate,
  openPlanRequest,
  sendPlanRequest,
  setRespForm,
  clearResponses,
  deleteResponse,
  updateAdminPlan,
  toggleAdminStatus,
  resetAdminPassword,
  deleteAdmin,
  createAdmin,
  submitResponse,
  leaveFill,
  logAct
};

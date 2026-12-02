import { activePlan } from './config.js';

// Shapes DB rows into exactly what the UI expects (timestamps as epoch milliseconds).
export const serializeUser = (u) => {
  const o = {
    id: u.id,
    role: u.role,
    name: u.name,
    email: u.email,
    orgName: u.orgName || u.name,
    orgSlug: u.orgSlug || '',
    bannerImage: u.bannerImage || '',
    phone: u.phone || '',
    emailVerified: u.emailVerified !== false,
    mustChangePassword: u.mustChangePassword === true,
    status: u.status,
    hue: u.hue,
    createdAt: u.createdAt.getTime()
  };
  if (u.role !== 'super') o.plan = activePlan(u);
  if (u.planExpiresAt) o.planExpiresAt = u.planExpiresAt.getTime();
  if (u.termsVersion) o.termsVersion = u.termsVersion;
  return o;
};

export const serializeForm = (f) => ({
  id: f.id,
  ownerId: f.ownerId,
  name: f.name,
  slug: f.slug || '',
  desc: f.desc,
  accent: f.accent,
  published: f.published,
  collecting: f.collecting,
  createdAt: f.createdAt.getTime(),
  submitNote: f.submitNote,
  fields: Array.isArray(f.fields) ? f.fields : [],
  theme: f.theme && typeof f.theme === 'object' ? f.theme : {}
});

export const serializeResponse = (r) => ({
  id: r.id,
  formId: r.formId,
  ts: r.ts.getTime(),
  source: r.source,
  data: r.data
});

export const serializeLog = (l) => ({ ts: l.ts.getTime(), text: l.text, actor: l.actorId || 'sys' });

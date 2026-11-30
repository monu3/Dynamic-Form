// Shapes DB rows into exactly what the UI expects (timestamps as epoch milliseconds).
export const serializeUser = (u) => {
  const o = {
    id: u.id,
    role: u.role,
    name: u.name,
    email: u.email,
    status: u.status,
    hue: u.hue,
    createdAt: u.createdAt.getTime()
  };
  if (u.plan) o.plan = u.plan;
  return o;
};

export const serializeForm = (f) => ({
  id: f.id,
  ownerId: f.ownerId,
  name: f.name,
  desc: f.desc,
  accent: f.accent,
  published: f.published,
  collecting: f.collecting,
  createdAt: f.createdAt.getTime(),
  submitNote: f.submitNote,
  fields: Array.isArray(f.fields) ? f.fields : []
});

export const serializeResponse = (r) => ({
  id: r.id,
  formId: r.formId,
  ts: r.ts.getTime(),
  source: r.source,
  data: r.data
});

export const serializeLog = (l) => ({ ts: l.ts.getTime(), text: l.text, actor: l.actorId || 'sys' });

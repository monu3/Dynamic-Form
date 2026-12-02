import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PLANS, activePlan } from './config.js';
import { HttpError, bad, str, isId, EMAIL_RE } from './util.js';
import { slugify, validSlug } from './slug.js';
import { sanitizeFields, sanitizeFormPatch } from './validate.js';
import { serializeUser, serializeForm, serializeResponse, serializeLog } from './serialize.js';

export const startOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
};
export const monthCount = (db, ownerId) =>
  db.response.count({ where: { form: { ownerId }, ts: { gte: startOfMonth() } } });

/* ---------- GET /api/bootstrap : everything the signed-in user may see ---------- */
export async function bootstrap(prisma, user) {
  if (user.role === 'super') {
    const [users, forms, responses, log] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.form.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.response.findMany({ orderBy: { ts: 'asc' } }),
      prisma.log.findMany({ orderBy: { ts: 'desc' }, take: 80 })
    ]);
    return {
      users: users.map(serializeUser),
      forms: forms.map(serializeForm),
      responses: responses.map(serializeResponse),
      log: log.map(serializeLog)
    };
  }
  const [forms, responses] = await Promise.all([
    prisma.form.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: 'desc' } }),
    prisma.response.findMany({ where: { form: { ownerId: user.id } }, orderBy: { ts: 'asc' } })
  ]);
  return {
    users: [serializeUser(user)],
    forms: forms.map(serializeForm),
    responses: responses.map(serializeResponse),
    log: []
  };
}

/* ---------- POST /api/sync : apply the changes the UI made ---------- */
export async function applySync(prisma, user, body, cfg) {
  const ops = body && typeof body === 'object' ? body : {};
  const isSuper = user.role === 'super';
  if (ops.users && !isSuper) throw new HttpError(403, 'Only the superuser can manage accounts');

  await prisma.$transaction(async (tx) => {
    if (ops.users) await syncUsers(tx, user, ops.users, cfg);
    if (ops.forms) await syncForms(tx, user, ops.forms);
    if (ops.responses && !isSuper) await syncResponses(tx, user, ops.responses);
    if (Array.isArray(ops.logs) && ops.logs.length) {
      await tx.log.createMany({
        data: ops.logs.slice(0, 50).map((l) => ({ text: str(l && l.text, 300), actorId: user.id }))
      });
    }
  }, { timeout: 20000 });
}

const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 5000) : []);
const asList = (v) => (Array.isArray(v) ? v : []);

async function uniqueOrgSlug(tx, base) {
  const root = slugify(base) || 'org';
  let slug = root;
  let n = 2;
  while (await tx.user.findUnique({ where: { orgSlug: slug }, select: { id: true } })) {
    slug = root + '-' + n++;
  }
  return slug;
}

async function uniqueFormSlug(tx, ownerId, name, excludeId = '') {
  const base = slugify(name) || 'form';
  let slug = base;
  let n = 2;
  while (await tx.form.findFirst({
    where: { ownerId, slug, id: { not: excludeId } },
    select: { id: true }
  })) {
    slug = base + '-' + n++;
  }
  return slug;
}

async function syncForms(tx, user, ops) {
  const isSuper = user.role === 'super';
  for (const patch of asList(ops.upsert)) {
    if (!patch || !isId(patch.id)) throw bad('Invalid form id');
    const existing = await tx.form.findUnique({ where: { id: patch.id } });

    if (!existing) {
      if (isSuper) throw new HttpError(403, 'Superusers cannot create forms');
      const plan = PLANS[activePlan(user)];
      const owned = await tx.form.count({ where: { ownerId: user.id } });
      if (owned >= plan.forms) throw new HttpError(403, 'Plan limit reached — upgrade to create more forms');
      const data = sanitizeFormPatch(patch);
      data.slug = await uniqueFormSlug(tx, user.id, data.name || 'Untitled form');
      if (data.published && !(data.fields || []).length) throw bad('Add at least one field before publishing');
      await tx.form.create({ data: { id: patch.id, ownerId: user.id, ...data } });
      continue;
    }

    let data;
    if (isSuper) {
      // superusers only flip the on-air switches
      data = {};
      if ('published' in patch) data.published = !!patch.published;
      if ('collecting' in patch) data.collecting = !!patch.collecting;
    } else {
      if (existing.ownerId !== user.id) throw new HttpError(403, 'Not your form');
      data = sanitizeFormPatch(patch);
      if (data.name && data.name !== existing.name) {
        data.slug = await uniqueFormSlug(tx, existing.ownerId, data.name, existing.id);
      }
      const fieldCount = (data.fields || existing.fields || []).length;
      if (data.published && fieldCount === 0) throw bad('Add at least one field before publishing');
    }
    if (Object.keys(data).length) await tx.form.update({ where: { id: patch.id }, data });
  }

  const del = ids(ops.delete);
  if (del.length) {
    await tx.form.deleteMany({ where: { id: { in: del }, ...(isSuper ? {} : { ownerId: user.id }) } });
  }
}

async function syncResponses(tx, user, ops) {
  const del = ids(ops.delete);
  if (del.length) await tx.response.deleteMany({ where: { id: { in: del }, form: { ownerId: user.id } } });
}

async function syncUsers(tx, actor, ops, cfg) {
  for (const c of asList(ops.create)) {
    const name = str(c && c.name, 80).trim();
    const email = str(c && c.email, 200).trim().toLowerCase();
    if (!name || !EMAIL_RE.test(email)) throw bad('Name and a valid email are required');
    if (!PLANS[c.plan]) throw bad('Invalid plan');
    if (await tx.user.findUnique({ where: { email } })) throw new HttpError(409, 'That email already exists');
    const id = isId(c.id) && !(await tx.user.findUnique({ where: { id: c.id } })) ? c.id : randomBytes(5).toString('hex');
    const hue = Number.isInteger(c.hue) && c.hue >= 0 && c.hue < 360 ? c.hue : Math.floor(Math.random() * 360);
    const base = slugify((email.split('@')[0] || name));
    const orgSlug = await uniqueOrgSlug(tx, validSlug(base) ? base : 'org-' + base);
    await tx.user.create({
      data: {
        id, role: 'admin', name, email, plan: c.plan, status: 'active', hue,
        orgName: name, orgSlug, mustChangePassword: true,
        passwordHash: await bcrypt.hash(cfg.defaultPassword, 10)
      }
    });
  }

  for (const u of asList(ops.update)) {
    const target = u && (await tx.user.findUnique({ where: { id: u.id } }));
    if (!target || target.role !== 'admin') throw new HttpError(404, 'Admin account not found');
    const data = {};
    // Only a superuser may change plans through sync; payments set the plan server-side.
    if ('plan' in u && actor.role === 'super') {
      if (!PLANS[u.plan]) throw bad('Invalid plan');
      data.plan = u.plan;
    }
    if ('status' in u) {
      if (u.status !== 'active' && u.status !== 'suspended') throw bad('Invalid status');
      data.status = u.status;
    }
    if (u.resetPassword) {
      data.passwordHash = await bcrypt.hash(cfg.defaultPassword, 10);
      data.mustChangePassword = true;
    }
    if (Object.keys(data).length) await tx.user.update({ where: { id: target.id }, data });
  }

  for (const id of ids(ops.delete)) {
    const target = await tx.user.findUnique({ where: { id } });
    if (!target) continue;
    if (target.role !== 'admin') throw new HttpError(403, 'Cannot delete this account');
    await tx.user.delete({ where: { id } }); // forms + responses cascade
  }
}

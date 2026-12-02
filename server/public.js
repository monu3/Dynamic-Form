import { Router } from 'express';
import { PLANS, activePlan } from './config.js';
import { HttpError, bad, ah, isId, rateLimit } from './util.js';
import { validateAnswers } from './validate.js';
import { serializeForm, serializeResponse } from './serialize.js';
import { monthCount } from './data.js';
import { sendSubmissionNotification } from './mailer.js';

export function publicRouter(prisma, optionalAuth, cfg) {
  const r = Router();

  const byId = async (id) => {
    if (!isId(id)) return {};
    const form = await prisma.form.findUnique({ where: { id } });
    if (!form) return {};
    const owner = await prisma.user.findUnique({ where: { id: form.ownerId } });
    return owner ? { form, owner } : {};
  };

  // /<organization>/<form> — the shareable URL.
  const bySlug = async (org, slug) => {
    const owner = await prisma.user.findUnique({ where: { orgSlug: org } });
    if (!owner) return {};
    const form = await prisma.form.findUnique({
      where: { ownerId_slug: { ownerId: owner.id, slug } }
    });
    return form ? { form, owner } : {};
  };

  const showForm = async (req, res, found) => {
    const { form, owner } = found;
    if (!form || !owner) throw new HttpError(404, 'Form not found');

    const out = serializeForm(form);
    if (!form.published) {
      // drafts reveal nothing to the public
      out.fields = [];
      out.desc = '';
      out.submitNote = '';
    }
    if (owner.status === 'suspended') out.collecting = false;
    res.json({
      form: out,
      owner: {
        id: owner.id,
        name: owner.orgName || owner.name,
        orgName: owner.orgName || owner.name,
        orgSlug: owner.orgSlug,
        bannerImage: owner.bannerImage || '',
        plan: activePlan(owner),
        role: owner.role,
        status: owner.status
      },
      monthCount: await monthCount(prisma, owner.id)
    });
  };

  const submit = async (req, res, found) => {
    const { form, owner } = found;
    if (!form || !owner) throw new HttpError(404, 'Form not found');

    // the owner (or a superuser) may submit from the builder's preview, even on a draft
    const viewer = req.user;
    const isPreviewer = viewer && (viewer.id === owner.id || viewer.role === 'super');
    if (!isPreviewer) {
      if (!form.published) throw new HttpError(403, 'This form is not live');
      if (!form.collecting || owner.status === 'suspended') throw new HttpError(403, 'This form is paused');
    }

    const plan = PLANS[activePlan(owner)];
    if ((await monthCount(prisma, owner.id)) >= plan.resp) throw new HttpError(403, 'Response limit reached');

    const fields = Array.isArray(form.fields) ? form.fields : [];
    const data = validateAnswers(fields, req.body && req.body.data);
    const source = req.body && req.body.source === 'qr' ? 'qr' : 'link';

    const row = await prisma.response.create({ data: { formId: form.id, source, data } });
    await prisma.log.create({
      data: { text: 'a respondent submitted “' + form.name + '” ' + (source === 'qr' ? 'via QR' : 'via link'), actorId: owner.id }
    });
    if (!isPreviewer) {
      sendSubmissionNotification(cfg, { owner, form, fields, data, source }).catch((e) => {
        console.error('[mail] Submission notification failed:', e && e.message);
      });
    }
    res.status(201).json({ response: serializeResponse(row) });
  };

  // Legacy ID links still work.
  r.get('/forms/:id', rateLimit(120, 60_000), ah(async (req, res) => {
    await showForm(req, res, await byId(req.params.id));
  }));
  r.post('/forms/:id/responses', rateLimit(30, 60_000), optionalAuth, ah(async (req, res) => {
    await submit(req, res, await byId(req.params.id));
  }));

  // Preferred public links: /api/public/org/:org/forms/:slug
  r.get('/org/:org/forms/:slug', rateLimit(120, 60_000), ah(async (req, res) => {
    await showForm(req, res, await bySlug(req.params.org, req.params.slug));
  }));
  r.post('/org/:org/forms/:slug/responses', rateLimit(30, 60_000), optionalAuth, ah(async (req, res) => {
    await submit(req, res, await bySlug(req.params.org, req.params.slug));
  }));

  return r;
}

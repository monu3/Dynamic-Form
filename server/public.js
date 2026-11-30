import { Router } from 'express';
import { PLANS } from './config.js';
import { HttpError, bad, ah, isId, rateLimit } from './util.js';
import { validateAnswers } from './validate.js';
import { serializeForm, serializeResponse } from './serialize.js';
import { monthCount } from './data.js';

export function publicRouter(prisma, optionalAuth) {
  const r = Router();

  // The respondent-facing form (no login needed)
  r.get('/forms/:id', rateLimit(120, 60_000), ah(async (req, res) => {
    if (!isId(req.params.id)) throw new HttpError(404, 'Form not found');
    const form = await prisma.form.findUnique({ where: { id: req.params.id } });
    if (!form) throw new HttpError(404, 'Form not found');
    const owner = await prisma.user.findUnique({ where: { id: form.ownerId } });
    if (!owner) throw new HttpError(404, 'Form not found');

    const suspended = owner.status === 'suspended';
    const out = serializeForm(form);
    if (!form.published) {
      // drafts reveal nothing to the public
      out.fields = [];
      out.desc = '';
      out.submitNote = '';
    }
    if (suspended) out.collecting = false;
    res.json({
      form: out,
      owner: { id: owner.id, name: owner.name, plan: owner.plan || 'starter', role: owner.role, status: owner.status },
      monthCount: await monthCount(prisma, owner.id)
    });
  }));

  // Submit a response
  r.post('/forms/:id/responses', rateLimit(30, 60_000), optionalAuth, ah(async (req, res) => {
    if (!isId(req.params.id)) throw new HttpError(404, 'Form not found');
    const form = await prisma.form.findUnique({ where: { id: req.params.id } });
    if (!form) throw new HttpError(404, 'Form not found');
    const owner = await prisma.user.findUnique({ where: { id: form.ownerId } });
    if (!owner) throw new HttpError(404, 'Form not found');

    // the owner (or a superuser) may submit from the builder's preview, even on a draft
    const viewer = req.user;
    const isPreviewer = viewer && (viewer.id === owner.id || viewer.role === 'super');
    if (!isPreviewer) {
      if (!form.published) throw new HttpError(403, 'This form is not live');
      if (!form.collecting || owner.status === 'suspended') throw new HttpError(403, 'This form is paused');
    }

    const plan = PLANS[owner.plan || 'starter'];
    if ((await monthCount(prisma, owner.id)) >= plan.resp) throw new HttpError(403, 'Response limit reached');

    const fields = Array.isArray(form.fields) ? form.fields : [];
    const data = validateAnswers(fields, req.body && req.body.data);
    const source = req.body && req.body.source === 'qr' ? 'qr' : 'link';

    const row = await prisma.response.create({ data: { formId: form.id, source, data } });
    await prisma.log.create({
      data: { text: 'a respondent submitted “' + form.name + '” ' + (source === 'qr' ? 'via QR' : 'via link'), actorId: owner.id }
    });
    res.status(201).json({ response: serializeResponse(row) });
  }));

  return r;
}

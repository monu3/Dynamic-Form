import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { PLANS } from './config.js';
import { HttpError, bad } from './util.js';

const SIGNED_REQUEST_FIELDS = 'total_amount,transaction_uuid,product_code';
const REQUIRED_RESPONSE_FIELDS = ['status', 'total_amount', 'transaction_uuid', 'product_code'];
const PAISA = 100;

// Signs exactly the fields named in signed_field_names, in that order.
export function esewaSign(fields, signedFieldNames, secret) {
  const message = String(signedFieldNames)
    .split(',')
    .map((name) => name + '=' + (fields[name] ?? ''))
    .join(',');
  return createHmac('sha256', secret).update(message).digest('base64');
}

const rupees = (paisa) => (paisa / PAISA).toFixed(2);

export async function createCheckout(prisma, cfg, userId, planKey) {
  const plan = PLANS[planKey];
  if (!plan || !plan.price) throw bad('That plan cannot be purchased');
  const amountPaisa = plan.price * PAISA;
  const transactionUuid = randomUUID();
  await prisma.order.create({
    data: { userId, plan: planKey, amountPaisa, transactionUuid, status: 'pending' }
  });

  const fields = {
    amount: rupees(amountPaisa),
    tax_amount: '0',
    product_service_charge: '0',
    product_delivery_charge: '0',
    total_amount: rupees(amountPaisa),
    transaction_uuid: transactionUuid,
    product_code: cfg.esewa.productCode,
    success_url: cfg.esewa.successUrl,
    failure_url: cfg.esewa.failureUrl,
    signed_field_names: SIGNED_REQUEST_FIELDS
  };
  fields.signature = esewaSign(fields, SIGNED_REQUEST_FIELDS, cfg.esewa.secretKey);
  return { formUrl: cfg.esewa.formUrl, fields };
}

// eSewa returns ?data=<base64 JSON> on the browser redirect.
export function decodeCallback(cfg, dataParam) {
  try {
    const raw = String(dataParam || '').replace(/ /g, '+');
    const payload = JSON.parse(Buffer.from(raw, 'base64').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !payload.signed_field_names) return null;
    const covered = String(payload.signed_field_names).split(',');
    if (!REQUIRED_RESPONSE_FIELDS.every((f) => covered.includes(f))) return null;
    const expected = esewaSign(payload, payload.signed_field_names, cfg.esewa.secretKey);
    const got = String(payload.signature || '');
    const a = Buffer.from(expected);
    const b = Buffer.from(got);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    if (payload.status !== 'COMPLETE' || payload.product_code !== cfg.esewa.productCode) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

export async function checkStatus(cfg, transactionUuid, totalAmount) {
  const url = new URL(cfg.esewa.statusUrl);
  url.search = new URLSearchParams({
    product_code: cfg.esewa.productCode,
    total_amount: totalAmount,
    transaction_uuid: transactionUuid
  }).toString();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const json = await res.json();
    return json && typeof json === 'object' ? json : null;
  } catch (e) {
    return null; // unknown, never treat a timeout as a failed payment
  }
}

// Idempotent: a refresh or a reconciliation pass cannot apply a payment twice.
export async function fulfillOrder(prisma, order, transactionCode) {
  if (!order || order.status !== 'pending') return false;
  const updated = await prisma.order.updateMany({
    where: { id: order.id, status: 'pending' },
    data: { status: 'paid', refId: transactionCode || null, paidAt: new Date() }
  });
  if (!updated.count) return false;
  const current = await prisma.user.findUnique({
    where: { id: order.userId },
    select: { planExpiresAt: true }
  });
  // Renewing early keeps the remaining days instead of throwing them away.
  const from = current && current.planExpiresAt && current.planExpiresAt > new Date()
    ? current.planExpiresAt.getTime()
    : Date.now();
  const expires = new Date(from + 30 * 24 * 60 * 60 * 1000);
  await prisma.user.update({
    where: { id: order.userId },
    data: { plan: order.plan, planExpiresAt: expires, status: 'active' }
  });
  await prisma.log.create({
    data: {
      text: 'eSewa payment completed for the ' + order.plan + ' plan',
      actorId: order.userId
    }
  });
  return true;
}

export async function reconcilePending(prisma, cfg) {
  const cutoff = new Date(Date.now() - 5 * 60 * 1000);
  const pending = await prisma.order.findMany({
    where: { status: 'pending', createdAt: { lt: cutoff } },
    take: 50
  });
  let paid = 0;
  for (const order of pending) {
    const result = await checkStatus(cfg, order.transactionUuid, rupees(order.amountPaisa));
    if (result && result.status === 'COMPLETE') {
      if (await fulfillOrder(prisma, order, result.ref_id)) paid++;
    } else if (result && ['CANCELED', 'NOT_FOUND'].includes(result.status)) {
      await prisma.order.updateMany({
        where: { id: order.id, status: 'pending' },
        data: { status: 'failed' }
      });
    }
  }
  return paid;
}

// Runs on boot and hourly so a missed callback cannot leave a lapsed plan active.
export async function expireSubscriptions(prisma) {
  const expired = await prisma.user.findMany({
    where: { planExpiresAt: { lt: new Date() } }
  });
  for (const user of expired) {
    if (!user.plan || user.plan === 'starter') continue;
    await prisma.user.update({
      where: { id: user.id },
      data: { plan: 'starter', planExpiresAt: null }
    });
    await prisma.log.create({
      data: { text: 'Subscription expired — plan reset to Starter', actorId: user.id }
    });
  }
  return expired.length;
}

export const esewaHelpers = { rupees };

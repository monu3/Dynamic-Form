import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { loadConfig } from './config.js';
import { createApp } from './app.js';
import { reconcilePending, expireSubscriptions } from './esewa.js';

const cfg = loadConfig();
const prisma = new PrismaClient();
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const app = createApp(prisma, cfg, { distDir });

const server = app.listen(cfg.port, () => console.log(`🚀 Formwright API on http://localhost:${cfg.port}`));

expireSubscriptions(prisma).catch((e) => console.error('Subscription expiry failed', e));
const expiryTimer = setInterval(() => {
  expireSubscriptions(prisma).catch((e) => console.error('Subscription expiry failed', e));
}, 60 * 60 * 1000);
expiryTimer.unref();

// Catch payments whose browser redirect never arrived.
const reconcile = setInterval(() => {
  reconcilePending(prisma, cfg).catch((e) => console.error('eSewa reconciliation failed', e));
}, 60_000);
reconcile.unref();

const stop = async () => {
  clearInterval(reconcile);
  clearInterval(expiryTimer);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

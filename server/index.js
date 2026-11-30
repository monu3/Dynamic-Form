import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { loadConfig } from './config.js';
import { createApp } from './app.js';

const cfg = loadConfig();
const prisma = new PrismaClient();
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const app = createApp(prisma, cfg, { distDir });

const server = app.listen(cfg.port, () => console.log(`🚀 Formwright API on http://localhost:${cfg.port}`));

const stop = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

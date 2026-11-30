// Seeds the exact demo dataset (5 accounts, 5 forms, 10 responses, activity log).
//   npm run db:seed            -> demo data
//   npm run db:seed:minimal    -> only the superuser (uses SUPER_* from .env)
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

/*__DEMO_SEED__*/

const prisma = new PrismaClient();
const minimal = process.argv.includes('--minimal');

async function main() {
  const hadUsers = (await prisma.user.count()) > 0;

  if (minimal) {
    const email = (process.env.SUPER_EMAIL || 'super@formwright.io').toLowerCase();
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        id: 'u_sup', role: 'super', name: process.env.SUPER_NAME || 'Superuser', email,
        passwordHash: await bcrypt.hash(process.env.SUPER_PASSWORD || 'super123', 10),
        status: 'active', hue: 158
      }
    });
    console.log('Superuser ready:', email);
    return;
  }

  const { users, forms, responses, log } = seed();
  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: {
        id: u.id, role: u.role, name: u.name, email: u.email,
        passwordHash: await bcrypt.hash(u.pass, 10),
        plan: u.plan ?? null, status: u.status, hue: u.hue, createdAt: new Date(u.createdAt)
      }
    });
  }
  for (const f of forms) {
    await prisma.form.upsert({
      where: { id: f.id },
      update: {},
      create: {
        id: f.id, ownerId: f.ownerId, name: f.name, desc: f.desc, accent: f.accent,
        published: f.published, collecting: f.collecting, submitNote: f.submitNote,
        fields: f.fields, createdAt: new Date(f.createdAt)
      }
    });
  }
  await prisma.response.createMany({
    data: responses.map((r) => ({ id: r.id, formId: r.formId, ts: new Date(r.ts), source: r.source, data: r.data })),
    skipDuplicates: true
  });
  if (!hadUsers) {
    await prisma.log.createMany({
      data: log.map((l) => ({ ts: new Date(l.ts), text: l.text, actorId: l.actor === 'sys' ? null : l.actor }))
    });
  }
  console.log('Demo data seeded. Logins:\n  super@formwright.io / super123\n  avery@studio.co / demo123\n  noah@coastal.io / demo123\n  mira@loop.agency / demo123\n  leo@bright.co / demo123 (suspended)');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

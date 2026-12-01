// Removes the seeded demo admin accounts (and their forms/responses) from a database.
// Usage: npm run db:clean-demo
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const DEMO_EMAILS = [
  'avery@studio.co',
  'noah@coastal.io',
  'mira@loop.agency',
  'leo@bright.co'
];

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: { email: { in: DEMO_EMAILS }, role: 'admin' },
    select: { id: true, email: true }
  });
  if (!users.length) {
    console.log('No demo accounts found.');
    return;
  }
  const ids = users.map((u) => u.id);
  await prisma.log.deleteMany({ where: { actorId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  console.log('Removed demo accounts:', users.map((u) => u.email).join(', '));
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

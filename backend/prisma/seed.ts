import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/** Creates (or refreshes) the admin account. Credentials come from the environment. */
async function main() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN', passwordHash },
    create: { name: 'Admin', email, passwordHash, role: 'ADMIN' },
  });
  console.log(`Admin ready: ${email}`);
}

main().finally(() => prisma.$disconnect());

import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Admin@123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@auragems.com' },
    update: {},
    create: {
      email: 'admin@auragems.com',
      passwordHash,
      firstName: 'Aura',
      lastName: 'Admin',
      role: Role.SUPER_ADMIN,
      isEmailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'customer@auragems.com' },
    update: {},
    create: {
      email: 'customer@auragems.com',
      passwordHash: await bcrypt.hash('Customer@123', 12),
      firstName: 'Jane',
      lastName: 'Doe',
      role: Role.CUSTOMER,
      isEmailVerified: true,
    },
  });

  const permissions = [
    { role: Role.CUSTOMER, permissions: ['read:products', 'write:orders', 'write:reviews'] },
    { role: Role.ADMIN, permissions: ['manage:products', 'manage:orders', 'read:analytics'] },
    { role: Role.SUPER_ADMIN, permissions: ['*'] },
  ];

  for (const p of permissions) {
    await prisma.rolePermission.upsert({
      where: { role: p.role },
      update: { permissions: p.permissions },
      create: p,
    });
  }

  console.log('Auth seed completed');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

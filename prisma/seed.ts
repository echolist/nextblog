import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create default settings
    await prisma.settings.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        siteTitle: 'Next Blog',
        primaryColor: '#0066cc',
        secondaryColor: '#666666',
        siteLanguage: 'en',
      },
    });

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error('ADMIN_PASSWORD is required');
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  });

  // Create sample category
  await prisma.category.upsert({
    where: { slug: 'general' },
    update: {},
    create: {
      name: 'General',
      slug: 'general',
    },
  });

  // Create sample menu items
  await prisma.menuItem.deleteMany();
  await prisma.menuItem.createMany({
    data: [
      { label: 'Home', url: '/', order: 0 },
      { label: 'Blog', url: '/blog', order: 1 },
      { label: 'About', url: '/page/about', order: 2 },
    ],
  });

  console.log('Database seeded successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

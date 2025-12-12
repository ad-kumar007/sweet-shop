import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sweetshop.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@sweetshop.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@sweetshop.com' },
    update: {},
    create: {
      name: 'Regular User',
      email: 'user@sweetshop.com',
      passwordHash: userPassword,
      role: 'USER',
    },
  });
  console.log('✅ Created regular user:', user.email);

  // Create sample sweets
  const sweets = [
    { name: 'Gulab Jamun', category: 'Indian', price: 5.99, quantity: 50 },
    { name: 'Rasgulla', category: 'Indian', price: 4.99, quantity: 40 },
    { name: 'Jalebi', category: 'Indian', price: 3.99, quantity: 60 },
    { name: 'Chocolate Truffle', category: 'Chocolate', price: 8.99, quantity: 30 },
    { name: 'Dark Chocolate Bar', category: 'Chocolate', price: 6.99, quantity: 25 },
    { name: 'Baklava', category: 'Middle Eastern', price: 7.99, quantity: 35 },
    { name: 'Ladoo', category: 'Indian', price: 4.49, quantity: 45 },
    { name: 'Barfi', category: 'Indian', price: 5.49, quantity: 55 },
  ];

  for (const sweet of sweets) {
    await prisma.sweet.upsert({
      where: { id: sweet.name.toLowerCase().replace(/\s+/g, '-') },
      update: sweet,
      create: sweet,
    });
  }
  console.log('✅ Created sample sweets:', sweets.length);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

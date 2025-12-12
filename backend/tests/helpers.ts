import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export const createTestUser = async (
  overrides: Partial<{
    name: string;
    email: string;
    password: string;
    role: 'USER' | 'ADMIN';
  }> = {}
) => {
  const password = overrides.password || 'password123';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: overrides.name || 'Test User',
      email: overrides.email || `test-${Date.now()}@example.com`,
      passwordHash,
      role: overrides.role || 'USER',
    },
  });

  return { user, password };
};

export const createTestSweet = async (
  overrides: Partial<{
    name: string;
    category: string;
    price: number;
    quantity: number;
  }> = {}
) => {
  return prisma.sweet.create({
    data: {
      name: overrides.name || `Test Sweet ${Date.now()}`,
      category: overrides.category || 'Test Category',
      price: overrides.price ?? 9.99,
      quantity: overrides.quantity ?? 10,
    },
  });
};

export const generateTestToken = (user: {
  id: string;
  email: string;
  role: string;
}) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || 'test-secret-key',
    { expiresIn: '1h' }
  );
};

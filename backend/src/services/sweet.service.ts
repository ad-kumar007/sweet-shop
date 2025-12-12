import prisma from '../lib/prisma';
import {
  CreateSweetInput,
  UpdateSweetInput,
  SearchSweetInput,
} from '../validators/sweet.validator';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class SweetService {
  async create(data: CreateSweetInput) {
    const sweet = await prisma.sweet.create({
      data: {
        name: data.name,
        category: data.category,
        price: data.price,
        quantity: data.quantity,
      },
    });

    return sweet;
  }

  async findAll() {
    return prisma.sweet.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async search(filters: SearchSweetInput) {
    const where: {
      name?: { contains: string };
      category?: { contains: string };
      price?: { gte?: number; lte?: number };
    } = {};

    if (filters.name) {
      where.name = { contains: filters.name };
    }

    if (filters.category) {
      where.category = { contains: filters.category };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
    }

    return prisma.sweet.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const sweet = await prisma.sweet.findUnique({
      where: { id },
    });

    if (!sweet) {
      throw new NotFoundError('Sweet not found');
    }

    return sweet;
  }

  async update(id: string, data: UpdateSweetInput) {
    await this.findById(id);

    return prisma.sweet.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return prisma.sweet.delete({
      where: { id },
    });
  }

  async purchase(id: string, quantity: number = 1) {
    // Use atomic decrement to avoid race conditions
    const sweet = await prisma.sweet.findUnique({ where: { id } });
    
    if (!sweet) {
      throw new NotFoundError('Sweet not found');
    }

    if (sweet.quantity < quantity) {
      throw new BadRequestError(
        `Insufficient stock. Available: ${sweet.quantity}, Requested: ${quantity}`
      );
    }

    // Atomic update with WHERE clause to ensure quantity hasn't changed
    const updated = await prisma.sweet.updateMany({
      where: {
        id,
        quantity: { gte: quantity },
      },
      data: {
        quantity: { decrement: quantity },
      },
    });

    if (updated.count === 0) {
      throw new BadRequestError('Insufficient stock or sweet not found');
    }

    return prisma.sweet.findUnique({ where: { id } }) as Promise<typeof sweet>;
  }

  async restock(id: string, quantity: number) {
    await this.findById(id);

    return prisma.sweet.update({
      where: { id },
      data: {
        quantity: { increment: quantity },
      },
    });
  }
}

export const sweetService = new SweetService();

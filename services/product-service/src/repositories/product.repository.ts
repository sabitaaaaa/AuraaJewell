import { prisma } from '../lib/prisma';

export interface ProductFilters {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  metalType?: string;
  gemstone?: string;
  search?: string;
  tags?: string[];
  isFeatured?: boolean;
}

export class ProductRepository {
  async findMany(filters: ProductFilters, page: number, limit: number, sortBy = 'createdAt', sortOrder: 'asc' | 'desc' = 'desc') {
    const where: Record<string, unknown> = { isActive: true };

    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.metalType) where.metalType = filters.metalType;
    if (filters.gemstone) where.gemstone = filters.gemstone;
    if (filters.isFeatured) where.isFeatured = true;
    if (filters.minPrice || filters.maxPrice) {
      where.price = {};
      if (filters.minPrice) (where.price as Record<string, number>).gte = filters.minPrice;
      if (filters.maxPrice) (where.price as Record<string, number>).lte = filters.maxPrice;
    }
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { tags: { has: filters.search.toLowerCase() } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where: where as never,
        include: { category: true, inventory: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.product.count({ where: where as never }),
    ]);

    return { items, total };
  }

  async findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true, inventory: true },
    });
  }

  async findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: { category: true, inventory: true },
    });
  }

  async create(data: Parameters<typeof prisma.product.create>[0]['data']) {
    return prisma.product.create({
      data,
      include: { category: true, inventory: true },
    });
  }

  async update(id: string, data: Parameters<typeof prisma.product.update>[0]['data']) {
    return prisma.product.update({
      where: { id },
      data,
      include: { category: true, inventory: true },
    });
  }

  async delete(id: string) {
    return prisma.product.update({ where: { id }, data: { isActive: false } });
  }

  async getRecommendations(productId?: string, limit = 8) {
    if (productId) {
      const product = await this.findById(productId);
      if (product) {
        return prisma.product.findMany({
          where: {
            isActive: true,
            id: { not: productId },
            OR: [
              { categoryId: product.categoryId },
              { metalType: product.metalType },
              { tags: { hasSome: product.tags } },
            ],
          },
          include: { inventory: true },
          take: limit,
          orderBy: { averageRating: 'desc' },
        });
      }
    }
    return prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: { inventory: true },
      take: limit,
      orderBy: { averageRating: 'desc' },
    });
  }
}

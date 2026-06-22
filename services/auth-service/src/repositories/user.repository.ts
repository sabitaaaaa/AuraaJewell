import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isEmailVerified: true,
        avatar: true,
        phone: true,
        addresses: true,
        wishlist: true,
        createdAt: true,
      },
    });
  }

  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role?: Role;
    emailVerifyToken?: string;
  }) {
    return prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role || Role.CUSTOMER,
        emailVerifyToken: data.emailVerifyToken,
      },
    });
  }

  async update(id: string, data: Record<string, unknown>) {
    return prisma.user.update({ where: { id }, data: data as never });
  }

  async findAll(page: number, limit: number, role?: Role) {
    const where = role ? { role } : {};
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isEmailVerified: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  async updateWishlist(userId: string, productIds: string[]) {
    return prisma.user.update({
      where: { id: userId },
      data: { wishlist: productIds },
      select: { wishlist: true },
    });
  }
}

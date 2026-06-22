import { prisma } from '../lib/prisma';

export class SessionRepository {
  async create(data: {
    userId: string;
    refreshToken: string;
    userAgent?: string;
    ipAddress?: string;
    expiresAt: Date;
  }) {
    return prisma.session.create({ data });
  }

  async findByRefreshToken(token: string) {
    return prisma.session.findUnique({
      where: { refreshToken: token },
      include: { user: true },
    });
  }

  async deleteByToken(token: string) {
    return prisma.session.delete({ where: { refreshToken: token } });
  }

  async deleteAllForUser(userId: string) {
    return prisma.session.deleteMany({ where: { userId } });
  }

  async deleteExpired() {
    return prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }
}

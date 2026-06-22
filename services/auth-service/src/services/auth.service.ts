import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Role } from '@prisma/client';
import {
  AppError,
  EXCHANGES,
  ROUTING_KEYS,
  publishEvent,
  UnauthorizedError,
  ValidationError,
} from '@aura-gems/shared';
import { config } from '../config';
import { UserRepository } from '../repositories/user.repository';
import { SessionRepository } from '../repositories/session.repository';

export class AuthService {
  constructor(
    private userRepo = new UserRepository(),
    private sessionRepo = new SessionRepository()
  ) {}

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) throw new ValidationError('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, config.bcryptRounds);
    const emailVerifyToken = uuidv4();

    const user = await this.userRepo.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      emailVerifyToken,
    });

    await publishEvent(EXCHANGES.USERS, ROUTING_KEYS.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
    });

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async login(email: string, password: string, meta?: { userAgent?: string; ip?: string }) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const tokens = await this.issueTokens(user.id, user.email, user.role, meta);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    const session = await this.sessionRepo.findByRefreshToken(refreshToken);
    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    await this.sessionRepo.deleteByToken(refreshToken);
    return this.issueTokens(session.user.id, session.user.email, session.user.role);
  }

  async logout(refreshToken: string) {
    await this.sessionRepo.deleteByToken(refreshToken).catch(() => null);
    return { message: 'Logged out successfully' };
  }

  async verifyEmail(token: string) {
    const { prisma } = await import('../lib/prisma');
    const match = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
    if (!match) throw new AppError(400, 'Invalid verification token');
    await this.userRepo.update(match.id, { isEmailVerified: true, emailVerifyToken: null });
    return { message: 'Email verified successfully' };
  }

  async requestPasswordReset(email: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) return { message: 'If email exists, reset link sent' };

    const resetToken = uuidv4();
    const resetTokenExpiry = new Date(Date.now() + 3600000);
    await this.userRepo.update(user.id, { resetToken, resetTokenExpiry });

    await publishEvent(EXCHANGES.NOTIFICATIONS, ROUTING_KEYS.SEND_EMAIL, {
      to: user.email,
      subject: 'Password Reset - Aura Gems',
      template: 'password-reset',
      data: { token: resetToken, name: user.firstName },
    });

    return { message: 'If email exists, reset link sent' };
  }

  async resetPassword(token: string, newPassword: string) {
    const { prisma } = await import('../lib/prisma');
    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
    });
    if (!user) throw new AppError(400, 'Invalid or expired reset token');

    const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
    await this.userRepo.update(user.id, {
      passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
    });
    await this.sessionRepo.deleteAllForUser(user.id);
    return { message: 'Password reset successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new AppError(404, 'User not found');
    return user;
  }

  async updateProfile(userId: string, data: Partial<{ firstName: string; lastName: string; phone: string; avatar: string }>) {
    return this.userRepo.update(userId, data);
  }

  async getWishlist(userId: string) {
    const user = await this.userRepo.findById(userId);
    return user?.wishlist || [];
  }

  async updateWishlist(userId: string, productIds: string[]) {
    const result = await this.userRepo.updateWishlist(userId, productIds);
    return result.wishlist;
  }

  verifyAccessToken(token: string) {
    try {
      return jwt.verify(token, config.jwtSecret) as {
        userId: string;
        email: string;
        role: Role;
      };
    } catch {
      throw new UnauthorizedError('Invalid token');
    }
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: Role,
    meta?: { userAgent?: string; ip?: string }
  ) {
    const payload = { userId, email, role };
    const accessToken = jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    } as jwt.SignOptions);

    const refreshToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.sessionRepo.create({
      userId,
      refreshToken,
      userAgent: meta?.userAgent,
      ipAddress: meta?.ip,
      expiresAt,
    });

    return { accessToken, refreshToken, expiresIn: config.jwtExpiresIn };
  }

  private sanitizeUser(user: { id: string; email: string; firstName: string; lastName: string; role: Role; isEmailVerified: boolean }) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    };
  }
}

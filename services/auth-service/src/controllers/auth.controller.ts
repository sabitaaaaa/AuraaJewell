import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';

const authService = new AuthService();
const userRepo = new UserRepository();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export class AuthController {
  async register(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const result = await authService.register(data);
      res.status(201).json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async login(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await authService.login(data.email, data.password, {
        userAgent: req.headers['user-agent'],
        ip: req.ip,
      });
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async refresh(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
      const result = await authService.refresh(refreshToken);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
      const result = await authService.logout(refreshToken);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const profile = await authService.getProfile(req.user!.userId);
      res.json({ success: true, data: profile });
    } catch (e) {
      next(e);
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = z
        .object({
          firstName: z.string().optional(),
          lastName: z.string().optional(),
          phone: z.string().optional(),
          avatar: z.string().url().optional(),
        })
        .parse(req.body);
      const profile = await authService.updateProfile(req.user!.userId, data);
      res.json({ success: true, data: profile });
    } catch (e) {
      next(e);
    }
  }

  async verifyEmail(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { token } = z.object({ token: z.string() }).parse(req.query);
      const result = await authService.verifyEmail(token as string);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async forgotPassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const result = await authService.requestPasswordReset(email);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async resetPassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { token, password } = z
        .object({ token: z.string(), password: z.string().min(8) })
        .parse(req.body);
      const result = await authService.resetPassword(token, password);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async wishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.method === 'GET') {
        const list = await authService.getWishlist(req.user!.userId);
        return res.json({ success: true, data: list });
      }
      const { productIds } = z.object({ productIds: z.array(z.string()) }).parse(req.body);
      const list = await authService.updateWishlist(req.user!.userId, productIds);
      res.json({ success: true, data: list });
    } catch (e) {
      next(e);
    }
  }

  async listUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const role = req.query.role as Role | undefined;
      const result = await userRepo.findAll(page, limit, role);
      res.json({
        success: true,
        data: {
          items: result.items,
          total: result.total,
          page,
          limit,
          totalPages: Math.ceil(result.total / limit),
        },
      });
    } catch (e) {
      next(e);
    }
  }

  async validateToken(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const header = req.headers.authorization;
      if (!header?.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'No token' });
      }
      const payload = authService.verifyAccessToken(header.slice(7));
      res.json({ success: true, data: payload });
    } catch (e) {
      next(e);
    }
  }
}

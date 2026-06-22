import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { ForbiddenError, UnauthorizedError } from '@aura-gems/shared';
import { AuthService } from '../services/auth.service';

export interface AuthRequest extends Request {
  user?: { userId: string; email: string; role: Role };
}

const authService = new AuthService();

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('No token provided'));
  }
  try {
    const token = header.slice(7);
    req.user = authService.verifyAccessToken(token);
    next();
  } catch {
    next(new UnauthorizedError('Invalid token'));
  }
}

export function authorize(...roles: Role[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new UnauthorizedError());
    if (roles.length && !roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
}

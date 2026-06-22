import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { PrismaClient, ReviewStatus } from '@prisma/client';
import { AppError, EXCHANGES, ROUTING_KEYS, logger, publishEvent } from '@aura-gems/shared';

const app = express();
const prisma = new PrismaClient();
const port = parseInt(process.env.PORT || '3005', 10);

interface AuthRequest extends Request {
  user?: { userId: string; role: string };
}

function auth(req: AuthRequest, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return next(new AppError(401, 'Unauthorized'));
  try {
    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'dev-secret') as AuthRequest['user'];
    next();
  } catch {
    next(new AppError(401, 'Invalid token'));
  }
}

app.use(helmet());
app.use(cors());
app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'review-service' }));

app.get('/product/:productId', async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { productId: req.params.productId, status: ReviewStatus.APPROVED },
    orderBy: { createdAt: 'desc' },
  });
  const avg =
    reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ success: true, data: { reviews, averageRating: avg, count: reviews.length } });
});

app.post('/', auth, async (req: AuthRequest, res, next) => {
  try {
    const body = z
      .object({
        productId: z.string(),
        rating: z.number().int().min(1).max(5),
        title: z.string().optional(),
        comment: z.string().min(10),
        userName: z.string(),
      })
      .parse(req.body);

    const review = await prisma.review.create({
      data: {
        ...body,
        userId: req.user!.userId,
        status: ReviewStatus.PENDING,
      },
    });
    await publishEvent(EXCHANGES.PRODUCTS, ROUTING_KEYS.REVIEW_CREATED, {
      productId: body.productId,
      rating: body.rating,
    });
    res.status(201).json({ success: true, data: review });
  } catch (e) {
    next(e);
  }
});

app.patch('/:id/moderate', auth, async (req: AuthRequest, res, next) => {
  try {
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role)) {
      throw new AppError(403, 'Forbidden');
    }
    const { status } = z.object({ status: z.nativeEnum(ReviewStatus) }).parse(req.body);
    const review = await prisma.review.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json({ success: true, data: review });
  } catch (e) {
    next(e);
  }
});

app.get('/moderation/pending', auth, async (req: AuthRequest, res, next) => {
  try {
    if (!['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role)) throw new AppError(403, 'Forbidden');
    const reviews = await prisma.review.findMany({
      where: { status: ReviewStatus.PENDING },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: reviews });
  } catch (e) {
    next(e);
  }
});

app.post('/:id/report', auth, async (req: AuthRequest, res, next) => {
  try {
    const { reason } = z.object({ reason: z.string() }).parse(req.body);
    const report = await prisma.reviewReport.create({
      data: { reviewId: req.params.id, userId: req.user!.userId, reason },
    });
    res.status(201).json({ success: true, data: report });
  } catch (e) {
    next(e);
  }
});

app.use((err: Error, _req: Request, res: Response) => {
  if (err instanceof AppError) return res.status(err.statusCode).json({ success: false, message: err.message });
  res.status(500).json({ success: false, message: err.message });
});

prisma.$connect().then(() => app.listen(port, '0.0.0.0', () => logger.info(`Review service on port ${port}`)));

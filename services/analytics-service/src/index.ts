import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import {
  AppError,
  EXCHANGES,
  ROUTING_KEYS,
  cacheGet,
  cacheSet,
  logger,
  subscribeToEvents,
} from '@aura-gems/shared';

const app = express();
const prisma = new PrismaClient();
const port = parseInt(process.env.PORT || '3007', 10);

function adminAuth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return next(new AppError(401, 'Unauthorized'));
  try {
    const user = jwt.verify(h.slice(7), process.env.JWT_SECRET || 'dev-secret') as { role: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) return next(new AppError(403, 'Forbidden'));
    next();
  } catch {
    next(new AppError(401, 'Invalid token'));
  }
}

async function recordEvent(type: string, data: Record<string, unknown>) {
  await prisma.analyticsEvent.create({
    data: {
      type,
      userId: data.userId as string | undefined,
      productId: data.productId as string | undefined,
      orderId: data.orderId as string | undefined,
      amount: data.amount as number | undefined,
      metadata: data as object,
    },
  });

  if (type === 'order.completed' && data.amount) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await prisma.dailySales.upsert({
      where: { date: today },
      update: { revenue: { increment: data.amount as number }, orders: { increment: 1 } },
      create: { date: today, revenue: data.amount as number, orders: 1 },
    });
  }
}

async function setupConsumers() {
  await subscribeToEvents(
    EXCHANGES.ORDERS,
    [ROUTING_KEYS.ORDER_CREATED],
    'analytics-orders',
    async (_key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as Record<string, unknown>;
      await recordEvent('order.created', payload);
    }
  );

  await subscribeToEvents(
    EXCHANGES.PAYMENTS,
    [ROUTING_KEYS.PAYMENT_COMPLETED],
    'analytics-payments',
    async (_key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as Record<string, unknown>;
      await recordEvent('order.completed', payload);
    }
  );

  await subscribeToEvents(
    EXCHANGES.ANALYTICS,
    [ROUTING_KEYS.ANALYTICS_EVENT],
    'analytics-events',
    async (_key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as Record<string, unknown>;
      await recordEvent((payload.type as string) || 'custom', payload);
    }
  );
}

app.use(helmet());
app.use(cors());
app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'analytics-service' }));

app.get('/dashboard', adminAuth, async (_req, res, next) => {
  try {
    const cacheKey = 'analytics:dashboard';
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json({ success: true, data: cached });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [events, dailySales, recentOrders] = await Promise.all([
      prisma.analyticsEvent.groupBy({
        by: ['type'],
        _count: true,
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.dailySales.findMany({
        where: { date: { gte: thirtyDaysAgo } },
        orderBy: { date: 'asc' },
      }),
      prisma.analyticsEvent.findMany({
        where: { type: { in: ['order.created', 'order.completed'] } },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalRevenue = dailySales.reduce((s, d) => s + d.revenue, 0);
    const totalOrders = dailySales.reduce((s, d) => s + d.orders, 0);

    const dashboard = {
      totalRevenue,
      totalOrders,
      eventBreakdown: events,
      revenueChart: dailySales.map((d) => ({
        date: d.date.toISOString().split('T')[0],
        revenue: d.revenue,
        orders: d.orders,
      })),
      recentActivity: recentOrders,
    };

    await cacheSet(cacheKey, dashboard, 60);
    res.json({ success: true, data: dashboard });
  } catch (e) {
    next(e);
  }
});

app.post('/track', async (req, res) => {
  await recordEvent(req.body.type || 'page.view', req.body);
  res.json({ success: true });
});

app.use((err: Error, _req: Request, res: Response) => {
  if (err instanceof AppError) return res.status(err.statusCode).json({ success: false, message: err.message });
  res.status(500).json({ success: false, message: err.message });
});

prisma.$connect().then(async () => {
  await setupConsumers();
  app.listen(port, '0.0.0.0', () => logger.info(`Analytics service on port ${port}`));
});

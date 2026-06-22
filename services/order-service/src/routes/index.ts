import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { OrderStatus } from '@prisma/client';
import { AuthRequest, authenticate, authorize } from '../middleware/auth.middleware';
import { OrderService } from '../services/order.service';

const router = Router();
const service = new OrderService();
const updateStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().optional(),
  trackingNumber: z.string().optional(),
});

router.post('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const body = z
      .object({
        items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })),
        shippingAddress: z.object({
          street: z.string(),
          city: z.string(),
          state: z.string(),
          zipCode: z.string(),
          country: z.string(),
        }),
        couponCode: z.string().optional(),
      })
      .parse(req.body);

    const order = await service.createOrder({
      userId: req.user!.userId,
      email: req.user!.email,
      ...body,
      token: req.headers.authorization?.slice(7),
    });
    res.status(201).json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
});

router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as OrderStatus | undefined;
    const result = await service.listOrders(
      isAdmin && req.query.all === 'true' ? undefined : req.user!.userId,
      page,
      limit,
      status
    );
    res.json({ success: true, data: result });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);
    const order = await service.getOrder(
      req.params.id,
      isAdmin ? undefined : req.user!.userId
    );
    res.json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
});

router.patch('/:id/status', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = updateStatusSchema.parse(req.body);
    const order = await service.updateStatus(req.params.id, parsed.status, parsed.note, parsed.trackingNumber);
    res.json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
});

router.get('/:id/invoice', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const pdf = await service.generateInvoice(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${req.params.id}.pdf`);
    res.send(pdf);
  } catch (e) {
    next(e);
  }
});

export default router;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import Stripe from 'stripe';
import { z } from 'zod';
import { PrismaClient, PaymentStatus } from '@prisma/client';
import { AppError, EXCHANGES, ROUTING_KEYS, logger, publishEvent } from '@aura-gems/shared';

const app = express();
const prisma = new PrismaClient();
const port = parseInt(process.env.PORT || '3004', 10);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2024-06-20',
});

app.use(helmet());
app.use(cors());

app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'payment-service' }));

app.post('/checkout', express.json(), async (req, res, next) => {
  try {
    const { orderId, userId, amount, email, successUrl, cancelUrl } = z
      .object({
        orderId: z.string(),
        userId: z.string(),
        amount: z.number().positive(),
        email: z.string().email(),
        successUrl: z.string().url(),
        cancelUrl: z.string().url(),
      })
      .parse(req.body);

    const payment = await prisma.payment.create({
      data: { orderId, userId, amount, status: PaymentStatus.PENDING },
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `Aura Gems Order` },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: { orderId, paymentId: payment.id, userId },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: { stripeSessionId: session.id },
    });

    res.json({ success: true, data: { sessionId: session.id, url: session.url } });
  } catch (e) {
    next(e);
  }
});

app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { orderId, paymentId, userId } = session.metadata || {};

      if (paymentId) {
        await prisma.payment.update({
          where: { id: paymentId },
          data: {
            status: PaymentStatus.COMPLETED,
            stripePaymentId: session.payment_intent as string,
          },
        });
        await prisma.transaction.create({
          data: {
            paymentId,
            type: 'CHARGE',
            amount: (session.amount_total || 0) / 100,
            status: 'COMPLETED',
            reference: session.id,
          },
        });
        await publishEvent(EXCHANGES.PAYMENTS, ROUTING_KEYS.PAYMENT_COMPLETED, {
          orderId,
          paymentId,
          amount: (session.amount_total || 0) / 100,
          userId,
        });
      }
    }
    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook error', { error: (err as Error).message });
    res.status(400).send('Webhook Error');
  }
});

app.post('/refund/:paymentId', express.json(), async (req, res, next) => {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: req.params.paymentId } });
    if (!payment?.stripePaymentId) throw new AppError(404, 'Payment not found');

    const refund = await stripe.refunds.create({ payment_intent: payment.stripePaymentId });
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: PaymentStatus.REFUNDED },
    });
    await publishEvent(EXCHANGES.PAYMENTS, ROUTING_KEYS.PAYMENT_REFUNDED, {
      orderId: payment.orderId,
      paymentId: payment.id,
    });
    res.json({ success: true, data: refund });
  } catch (e) {
    next(e);
  }
});

app.get('/:orderId', async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({ where: { orderId: req.params.orderId } });
    res.json({ success: true, data: payments });
  } catch (e) {
    next(e);
  }
});

app.use((err: Error, _req: express.Request, res: express.Response) => {
  if (err instanceof AppError) return res.status(err.statusCode).json({ success: false, message: err.message });
  res.status(500).json({ success: false, message: err.message });
});

prisma.$connect().then(() => {
  app.listen(port, '0.0.0.0', () => logger.info(`Payment service on port ${port}`));
});

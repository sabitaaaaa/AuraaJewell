import express from 'express';
import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';
import {
  EXCHANGES,
  ROUTING_KEYS,
  logger,
  subscribeToEvents,
} from '@aura-gems/shared';

const app = express();
const prisma = new PrismaClient();
const port = parseInt(process.env.PORT || '3006', 10);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
});

async function sendEmail(to: string, subject: string, html: string, type: string, userId?: string) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@auragems.com',
      to,
      subject,
      html,
    });
    await prisma.notification.create({
      data: { userId, email: to, type, subject, body: html, status: 'SENT' },
    });
    logger.info('Email sent', { to, subject });
  } catch (err) {
    await prisma.notification.create({
      data: { userId, email: to, type, subject, body: html, status: 'FAILED' },
    });
    logger.error('Email failed', { error: (err as Error).message });
  }
}

const templates: Record<string, (data: Record<string, string>) => string> = {
  'order-created': (d) =>
    `<h1>Thank you for your order!</h1><p>Hi ${d.name}, your order ${d.orderId} has been placed. Total: $${d.total}</p>`,
  'password-reset': (d) =>
    `<h1>Reset your password</h1><p>Hi ${d.name}, use this token: ${d.token}</p>`,
  'low-stock': (d) =>
    `<h1>Low Stock Alert</h1><p>Product ${d.name} is low on stock (${d.stock} remaining)</p>`,
  promotional: (d) => `<h1>${d.title}</h1><p>${d.message}</p>`,
};

async function setupConsumers() {
  await subscribeToEvents(
    EXCHANGES.NOTIFICATIONS,
    [ROUTING_KEYS.SEND_EMAIL],
    'notification-email',
    async (_key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as { to?: string; subject?: string; template?: string; data?: Record<string, string> };
      if (!payload.to || !payload.subject || !payload.template || !payload.data) return;
      const html = templates[payload.template]?.(payload.data) || payload.subject;
      await sendEmail(payload.to, payload.subject, html, payload.template);
    }
  );

  await subscribeToEvents(
    EXCHANGES.ORDERS,
    [ROUTING_KEYS.ORDER_CREATED, ROUTING_KEYS.ORDER_UPDATED],
    'notification-orders',
    async (key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as { email?: string; orderId?: string; total?: number; status?: string };
      if (key === ROUTING_KEYS.ORDER_CREATED && payload.email) {
        await sendEmail(
          payload.email,
          'Order Confirmation - Aura Gems',
          templates['order-created']({
            name: 'Customer',
            orderId: payload.orderId || '',
            total: String(payload.total || 0),
          }),
          'order-created'
        );
      }
    }
  );

  await subscribeToEvents(
    EXCHANGES.PRODUCTS,
    [ROUTING_KEYS.PRODUCT_LOW_STOCK],
    'notification-stock',
    async (_key, content: unknown) => {
      if (!content || typeof content !== 'object') return;
      const payload = content as { name?: string; currentStock?: number };
      if (!payload.name || typeof payload.currentStock !== 'number') return;
      await sendEmail(
        process.env.ADMIN_EMAIL || 'admin@auragems.com',
        'Low Stock Alert',
        templates['low-stock']({ name: payload.name, stock: String(payload.currentStock) }),
        'low-stock'
      );
    }
  );
}

app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'notification-service' }));

app.get('/', async (_req, res) => {
  const notifications = await prisma.notification.findMany({
    take: 50,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: notifications });
});

app.post('/promotional', express.json(), async (req, res) => {
  const { emails, title, message } = req.body;
  for (const email of emails as string[]) {
    await sendEmail(email, title, templates.promotional({ title, message }), 'promotional');
  }
  res.json({ success: true, message: 'Promotional emails queued' });
});

prisma.$connect().then(async () => {
  await setupConsumers();
  app.listen(port, '0.0.0.0', () => logger.info(`Notification service on port ${port}`));
});

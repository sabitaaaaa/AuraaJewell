import { OrderStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import PDFDocument from 'pdfkit';
import {
  AppError,
  EXCHANGES,
  ROUTING_KEYS,
  publishEvent,
  subscribeToEvents,
} from '@aura-gems/shared';
import { prisma } from '../lib/prisma';
import { getProduct } from '../lib/product-client';
import { broadcastOrderUpdate } from '../ws/order.socket';

function generateOrderNumber() {
  return `AG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export class OrderService {
  async createOrder(data: {
    userId: string;
    email: string;
    items: Array<{ productId: string; quantity: number }>;
    shippingAddress: { street: string; city: string; state: string; zipCode: string; country: string };
    couponCode?: string;
    token?: string;
  }) {
    const orderItems = [];
    let subtotal = 0;

    for (const item of data.items) {
      const product = await getProduct(item.productId, data.token);
      if (!product) throw new AppError(400, `Product ${item.productId} not found`);
      const available = (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0);
      if (available < item.quantity) {
        throw new AppError(400, `Insufficient stock for ${product.name}`);
      }
      orderItems.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        quantity: item.quantity,
        image: product.images?.[0],
      });
      subtotal += product.price * item.quantity;
    }

    const tax = subtotal * 0.08;
    const shipping = subtotal > 1000 ? 0 : 25;
    const discount = 0;
    const total = subtotal - discount + tax + shipping;

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: data.userId,
        email: data.email,
        items: orderItems,
        subtotal,
        discount,
        tax,
        shipping,
        total,
        couponCode: data.couponCode,
        shippingAddress: data.shippingAddress,
        statusHistory: [{ status: OrderStatus.PENDING, timestamp: new Date(), note: 'Order placed' }],
      },
    });

    await publishEvent(EXCHANGES.ORDERS, ROUTING_KEYS.ORDER_CREATED, {
      orderId: order.id,
      userId: data.userId,
      email: data.email,
      total: order.total,
      items: orderItems,
    });

    broadcastOrderUpdate(data.userId, order);
    return order;
  }

  async getOrder(id: string, userId?: string) {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new AppError(404, 'Order not found');
    if (userId && order.userId !== userId) throw new AppError(403, 'Access denied');
    return order;
  }

  async listOrders(userId: string | undefined, page: number, limit: number, status?: OrderStatus) {
    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (status) where.status = status;

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where: where as never,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where: where as never }),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateStatus(orderId: string, status: OrderStatus, note?: string, trackingNumber?: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError(404, 'Order not found');

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        trackingNumber: trackingNumber || order.trackingNumber,
        statusHistory: [
          ...order.statusHistory,
          { status, note, timestamp: new Date() },
        ],
      },
    });

    await publishEvent(EXCHANGES.ORDERS, ROUTING_KEYS.ORDER_UPDATED, {
      orderId,
      status,
      userId: order.userId,
      email: order.email,
    });

    broadcastOrderUpdate(order.userId, updated);
    return updated;
  }

  async confirmPayment(orderId: string, paymentId: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError(404, 'Order not found');
    return prisma.order.update({
      where: { id: orderId },
      data: {
        paymentId,
        status: OrderStatus.CONFIRMED,
        statusHistory: [
          ...order.statusHistory,
          { status: OrderStatus.CONFIRMED, note: 'Payment received', timestamp: new Date() },
        ],
      },
    });
  }

  async generateInvoice(orderId: string): Promise<Buffer> {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError(404, 'Order not found');

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('Aura Gems - Invoice', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Order: ${order.orderNumber}`);
      doc.text(`Date: ${order.createdAt.toISOString().split('T')[0]}`);
      doc.text(`Status: ${order.status}`);
      doc.moveDown();
      order.items.forEach((item) => {
        doc.text(`${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`);
      });
      doc.moveDown();
      doc.text(`Subtotal: $${order.subtotal.toFixed(2)}`);
      doc.text(`Tax: $${order.tax.toFixed(2)}`);
      doc.text(`Shipping: $${order.shipping.toFixed(2)}`);
      doc.fontSize(14).text(`Total: $${order.total.toFixed(2)}`, { underline: true });
      doc.end();
    });
  }

  setupEventListeners() {
    subscribeToEvents(
      EXCHANGES.PAYMENTS,
      [ROUTING_KEYS.PAYMENT_COMPLETED],
      'order-service-payments',
      async (_key, content: unknown) => {
        const payload = content as { orderId?: string; paymentId?: string };
        if (!payload.orderId || !payload.paymentId) return;
        await this.updateStatus(payload.orderId, OrderStatus.CONFIRMED, 'Payment received');
        await prisma.order.update({
          where: { id: payload.orderId },
          data: { paymentId: payload.paymentId },
        });
      }
    ).catch(console.error);
  }
}

export const EXCHANGES = {
  ORDERS: 'aura.orders',
  PAYMENTS: 'aura.payments',
  PRODUCTS: 'aura.products',
  USERS: 'aura.users',
  NOTIFICATIONS: 'aura.notifications',
  ANALYTICS: 'aura.analytics',
} as const;

export const ROUTING_KEYS = {
  ORDER_CREATED: 'order.created',
  ORDER_UPDATED: 'order.updated',
  ORDER_CANCELLED: 'order.cancelled',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  PAYMENT_REFUNDED: 'payment.refunded',
  PRODUCT_LOW_STOCK: 'product.low_stock',
  PRODUCT_CREATED: 'product.created',
  USER_REGISTERED: 'user.registered',
  REVIEW_CREATED: 'review.created',
  SEND_EMAIL: 'notification.email',
  ANALYTICS_EVENT: 'analytics.event',
} as const;

export interface OrderCreatedEvent {
  orderId: string;
  userId: string;
  email: string;
  total: number;
  items: Array<{ productId: string; name: string; quantity: number; price: number }>;
}

export interface PaymentCompletedEvent {
  orderId: string;
  paymentId: string;
  amount: number;
  userId: string;
}

export interface LowStockEvent {
  productId: string;
  name: string;
  currentStock: number;
  threshold: number;
}

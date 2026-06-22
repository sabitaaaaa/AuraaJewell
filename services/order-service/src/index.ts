import http from 'http';
import { logger } from '@aura-gems/shared';
import app from './app';
import { prisma } from './lib/prisma';
import { initWebSocket } from './ws/order.socket';
import { OrderService } from './services/order.service';

const port = parseInt(process.env.PORT || '3003', 10);
const orderService = new OrderService();

async function bootstrap() {
  await prisma.$connect();
  orderService.setupEventListeners();

  const server = http.createServer(app);
  initWebSocket(server);

  server.listen(port, '0.0.0.0', () => logger.info(`Order service on port ${port} (WebSocket /ws)`));
}

bootstrap();

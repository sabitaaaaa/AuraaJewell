import cron from 'node-cron';
import { logger } from '@aura-gems/shared';
import app from './app';
import { prisma } from './lib/prisma';
import { ProductService } from './services/product.service';

const port = parseInt(process.env.PORT || '3002', 10);
const productService = new ProductService();

async function bootstrap() {
  await prisma.$connect();

  cron.schedule('0 6 * * *', async () => {
    try {
      const price = await productService.updateGoldPrice();
      logger.info('Gold price updated', { price: price.pricePerGram });
    } catch (err) {
      logger.error('Gold price update failed', { error: (err as Error).message });
    }
  });

  app.listen(port, '0.0.0.0', () => logger.info(`Product service on port ${port}`));
}

bootstrap();

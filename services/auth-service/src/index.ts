import { logger } from '@aura-gems/shared';
import { config } from './config';
import app from './app';
import { prisma } from './lib/prisma';

async function bootstrap() {
  try {
    await prisma.$connect();
    app.listen(config.port, '0.0.0.0', () => {
      logger.info(`Auth service running on port ${config.port}`);
    });
  } catch (err) {
    logger.error('Failed to start auth service', { error: (err as Error).message });
    process.exit(1);
  }
}

bootstrap();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { AppError, logger } from '@aura-gems/shared';
import routes from './routes';

const app = express();
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'order-service' }));
app.use('/', routes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof AppError) return res.status(err.statusCode).json({ success: false, message: err.message });
  logger.error('Order error', { error: err.message });
  res.status(500).json({ success: false, message: 'Internal server error' });
});

export default app;

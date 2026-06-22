import amqp from 'amqplib';
import { logger } from './logger';

type AmqpConnection = Awaited<ReturnType<typeof amqp.connect>>;
type AmqpChannel = Awaited<ReturnType<AmqpConnection['createChannel']>>;

let connection: AmqpConnection | null = null;
let channel: AmqpChannel | null = null;
let rabbitDisabled = process.env.SKIP_RABBITMQ === 'true';

export function isRabbitMQEnabled(): boolean {
  return !rabbitDisabled;
}

export async function connectRabbitMQ(): Promise<AmqpChannel | null> {
  if (rabbitDisabled) return null;
  if (channel) return channel;

  const url = process.env.RABBITMQ_URL || 'amqp://127.0.0.1:5672';
  try {
    connection = await amqp.connect(url);
    channel = await connection.createChannel();
    logger.info('RabbitMQ connected');
    return channel;
  } catch (err) {
    logger.warn('RabbitMQ unavailable — events disabled for local dev', {
      error: (err as Error).message,
    });
    rabbitDisabled = true;
    return null;
  }
}

export async function publishEvent(
  exchange: string,
  routingKey: string,
  payload: unknown
): Promise<void> {
  const ch = await connectRabbitMQ();
  if (!ch) return;
  try {
    await ch.assertExchange(exchange, 'topic', { durable: true });
    ch.publish(exchange, routingKey, Buffer.from(JSON.stringify(payload)), {
      persistent: true,
      contentType: 'application/json',
      timestamp: Date.now(),
    });
    logger.debug('Event published', { exchange, routingKey });
  } catch (err) {
    logger.warn('Event publish skipped', { error: (err as Error).message });
  }
}

export async function subscribeToEvents(
  exchange: string,
  routingKeys: string[],
  queueName: string,
  handler: (routingKey: string, content: unknown) => Promise<void>
): Promise<void> {
  const ch = await connectRabbitMQ();
  if (!ch) return;
  try {
    await ch.assertExchange(exchange, 'topic', { durable: true });
    const q = await ch.assertQueue(queueName, { durable: true });

    for (const key of routingKeys) {
      await ch.bindQueue(q.queue, exchange, key);
    }

    ch.consume(q.queue, async (msg) => {
      if (!msg) return;
      try {
        const content = JSON.parse(msg.content.toString());
        await handler(msg.fields.routingKey, content);
        ch.ack(msg);
      } catch (err) {
        logger.error('Event handler error', { error: (err as Error).message });
        ch.nack(msg, false, false);
      }
    });

    logger.info('Subscribed to events', { exchange, queue: queueName, routingKeys });
  } catch (err) {
    logger.warn('Event subscribe skipped', { error: (err as Error).message });
  }
}

import 'dotenv/config';
import Redis from 'ioredis';
import {
  REDIS_CHANNELS,
  PriceUpdatePubSubPayload,
} from '@pricerush/shared-types';
import process from 'process';

const redisUrl =
  process.env.REDIS_URL ||
  `redis://${process.env.REDIS_HOST ?? 'localhost'}:${process.env.REDIS_PORT ?? '6379'}`;

export const redisPublisher = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
  // A live update is worth nothing later, so fail at once instead of waiting
  // for Redis: waiting would stop the whole normalizer.
  enableOfflineQueue: false,
  commandTimeout: 1000,
  retryStrategy(times) {
    return Math.min(times * 200, 2000);
  },
});

redisPublisher.on('error', (err) => {
  console.error('[Redis Publisher Error]', err.message);
});

export async function publishPriceUpdate(
  payload: PriceUpdatePubSubPayload,
): Promise<void> {
  try {
    await redisPublisher.publish(
      REDIS_CHANNELS.PRICE_UPDATES,
      JSON.stringify(payload),
    );
  } catch (err) {
    console.error('Failed to publish price update to Redis:', err);
  }
}

import {
  Injectable,
  Inject,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import Redis from 'ioredis';
import { PubSub } from 'graphql-subscriptions';
import {
  REDIS_CHANNELS,
  PriceUpdatePubSubPayload,
} from '@pricerush/shared-types';
import { REDIS_CLIENT, REDIS_SUB_CLIENT, PUB_SUB } from './redis.constants';

@Injectable()
export class RedisSubscriberService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisSubscriberService.name);

  constructor(
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
    @Inject(REDIS_SUB_CLIENT) private readonly redisSub: Redis,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  onModuleInit(): void {
    this.redisSub.on('message', async (channel, message) => {
      if (channel === REDIS_CHANNELS.PRICE_UPDATES) {
        try {
          const payload = JSON.parse(message) as PriceUpdatePubSubPayload;
          this.logger.log(
            `Received price update for product ${payload.productId} in store ${payload.storeId}: ${payload.price}`,
          );

          const cacheKey = `cache:top-discounts:${payload.storeId}`;
          await this.redisClient.del(cacheKey).catch((err) => {
            this.logger.warn(
              `Failed to invalidate cache ${cacheKey}: ${err.message}`,
            );
          });

          this.pubSub.publish('priceUpdated', {
            priceUpdated: payload,
          });

          if (payload.isPromo) {
            this.pubSub.publish('storeDiscountAdded', {
              storeDiscountAdded: payload,
            });
          }
        } catch (err) {
          this.logger.error(
            'Error handling Redis price update message:',
            err,
          );
        }
      }
    });

    // Not awaited: without Redis it would keep the api from starting. ioredis
    // subscribes once it connects.
    this.redisSub.subscribe(REDIS_CHANNELS.PRICE_UPDATES).then(
      () =>
        this.logger.log(
          `Subscribed to Redis channel: ${REDIS_CHANNELS.PRICE_UPDATES}`,
        ),
      (err) =>
        this.logger.error(
          `Failed to subscribe to Redis channel: ${REDIS_CHANNELS.PRICE_UPDATES}`,
          err,
        ),
    );
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.redisSub.unsubscribe(REDIS_CHANNELS.PRICE_UPDATES);
    } catch (err) {
      this.logger.warn('Error during redis unsubscribe:', err);
    }
  }
}

import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';
import { PubSub } from 'graphql-subscriptions';
import { REDIS_CLIENT, REDIS_SUB_CLIENT, PUB_SUB } from './redis.constants';
import { RedisSubscriberService } from './redis-subscriber.service';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const redisUrl =
          process.env.REDIS_URL ||
          `redis://${process.env.REDIS_HOST ?? 'localhost'}:${process.env.REDIS_PORT ?? '6379'}`;
        const client = new Redis(redisUrl, {
          maxRetriesPerRequest: null,
          // The cache is optional: without Redis a request must fail at once
          // and go to the database, not wait.
          enableOfflineQueue: false,
          commandTimeout: 1000,
          retryStrategy(times) {
            return Math.min(times * 200, 2000);
          },
        });
        client.on('error', (err) => {
          console.error('[Redis Client Error]', err.message);
        });
        return client;
      },
    },
    {
      provide: REDIS_SUB_CLIENT,
      useFactory: () => {
        const redisUrl =
          process.env.REDIS_URL ||
          `redis://${process.env.REDIS_HOST ?? 'localhost'}:${process.env.REDIS_PORT ?? '6379'}`;
        const sub = new Redis(redisUrl, {
          maxRetriesPerRequest: null,
          retryStrategy(times) {
            return Math.min(times * 200, 2000);
          },
        });
        sub.on('error', (err) => {
          console.error('[Redis Sub Client Error]', err.message);
        });
        return sub;
      },
    },
    {
      provide: PUB_SUB,
      useValue: new PubSub(),
    },
    RedisSubscriberService,
  ],
  exports: [REDIS_CLIENT, REDIS_SUB_CLIENT, PUB_SUB, RedisSubscriberService],
})
export class RedisModule {}

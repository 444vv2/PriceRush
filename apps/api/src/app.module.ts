import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DrizzleModule } from './db/drizzle.module';
import { StoresModule } from './stores/stores.module';
import { ProductsModule } from './products/products.module';
import { PricesModule } from './prices/prices.module';
import { CartModule } from './cart/cart.module';
import { AuthModule } from './auth/auth.module';
import { FavoritesModule } from './favorites/favorites.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { PriceHistoryModule } from './price-history/price-history.module';
import { PriceAlertsModule } from './price-alerts/price-alerts.module';
import { RedisModule } from './redis/redis.module';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'path';
import { hideInternalError, hideInternalErrorsInResult } from './common/hide-internal-error';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DrizzleModule,
    RedisModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      formatError: hideInternalError,
      includeStacktraceInErrorResponses: false,
      subscriptions: {
        'graphql-ws': {
          onNext: (_ctx, _id, _payload, _args, result) => hideInternalErrorsInResult(result),
        },
      },
    }),

    StoresModule,
    ProductsModule,
    PricesModule,
    AuthModule,
    CartModule,
    FavoritesModule,
    SchedulerModule,
    PriceHistoryModule,
    PriceAlertsModule,
  ],
})
export class AppModule {}

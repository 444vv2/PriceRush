import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/drizzle.module';
import * as schema from '@pricerush/shared-types';
import { PriceHistoryPeriod } from './models/price-history-period.enum';

interface PeriodConfig {
  truncUnit: 'day' | 'month';
  intervalDays: number;
}

const PERIOD_CONFIG: Record<PriceHistoryPeriod, PeriodConfig> = {
  [PriceHistoryPeriod.WEEK]: { truncUnit: 'day', intervalDays: 7 },
  [PriceHistoryPeriod.MONTH]: { truncUnit: 'day', intervalDays: 30 },
  [PriceHistoryPeriod.YEAR]: { truncUnit: 'month', intervalDays: 365 },
};

interface PriceHistoryRow {
  bucket: string;
  average_price: string;
  [key: string]: unknown;
}

@Injectable()
export class PriceHistoryService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async getPriceHistory(productId: string, period: PriceHistoryPeriod) {
    const { truncUnit, intervalDays } = PERIOD_CONFIG[period];

    const result = await this.db.execute<PriceHistoryRow>(sql`
      SELECT
        date_trunc(${truncUnit}, collected_at at time zone 'utc', 'Europe/Kyiv') AS bucket,
        AVG(price) AS average_price
      FROM prices
      WHERE product_id = ${productId}
        AND collected_at >= now() - (${intervalDays} || ' days')::interval
      GROUP BY bucket
      ORDER BY bucket ASC
    `);

    return result.rows.map((row) => ({
      date: new Date(row.bucket).toISOString(),
      averagePrice: Number(row.average_price).toFixed(2),
    }));
  }
}

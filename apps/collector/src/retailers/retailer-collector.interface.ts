import type { CollectRequestMessage } from '@pricerush/shared-types';

export interface RetailerCollector {
  readonly retailerId: string;
  collect(request: CollectRequestMessage): Promise<void>;
}

export const RETAILER_COLLECTORS = Symbol('RETAILER_COLLECTORS');

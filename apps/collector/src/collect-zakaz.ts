import { publishRawPrices } from './kafka/producer';
import { fetchPromotions } from './zakaz/zakaz-api.client';
import { toRawPriceMessage } from './zakaz/zakaz-row-mapper';

export interface StoreTarget {
  chain: string;
  externalStoreId: string;
  label: string;
}

export async function collectZakazForStore(target: StoreTarget): Promise<void> {
  console.log(`Fetching ${target.label} (${target.externalStoreId})...`);
  const { results: items } = await fetchPromotions(target.externalStoreId);
  console.log(`Fetched ${items.length} discounted products`);

  const messages = items.map((item) =>
    toRawPriceMessage(item, target.chain, target.externalStoreId),
  );
  await publishRawPrices(messages);

  console.log(`Published ${messages.length} messages to raw-prices`);
}

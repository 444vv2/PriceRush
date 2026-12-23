/**
 * Runs one retailer collector against the live site without Kafka or Nest DI
 * and prints what would be published to raw-prices.
 *
 *   npm run collect:dry-run -w collector -- <retailerId> [storeChain]
 *
 * Runs from the compiled build: tsx rewrites Crawlee's ESM into CommonJS and
 * breaks import.meta.resolve in its fingerprint generator.
 */
import 'dotenv/config';
import type {
  CollectRequestMessage,
  RawPriceMessage,
} from '@pricerush/shared-types';
import type { KafkaProducerService } from './kafka/kafka-producer.service';
import type { RetailerCollector } from './retailers/retailer-collector.interface';
import { AtbService } from './atb/atb.service';
import { AtbFetcher } from './atb/request_consumer/atb.fetcher';
import { BlyzenkoService } from './blyzenko/blyzenko.service';
import { BlyzenkoFetcher } from './blyzenko/request_consumer/blyzenko.fetcher';
import { BlyzenkoParser } from './blyzenko/request_consumer/blyzenko.parser';
import { RukavychkaService } from './rukavychka/rukavychka.service';
import { RukavychkaFetcher } from './rukavychka/request_consumer/rukavychka.fetcher';
import { RukavychkaParser } from './rukavychka/request_consumer/rukavychka.parser';
import { SilpoService } from './silpo/silpo.service';
import { SilpoFetcher } from './silpo/request_consumer/silpo.fetcher';
import { SilpoParser } from './silpo/request_consumer/silpo.parser';
import { ZakazCollectorService } from './zakaz/zakaz-collector.service';
import { ZakazApiClient } from './zakaz/request_consumer/zakaz-api.client';

const published: RawPriceMessage[] = [];
const producer = {
  publishRawPrices: async (messages: RawPriceMessage[]) => {
    published.push(...messages);
  },
} as unknown as KafkaProducerService;

const collectors: Record<string, [RetailerCollector, string]> = {
  atb: [new AtbService(new AtbFetcher(), producer), 'ATB'],
  rukavychka: [
    new RukavychkaService(
      new RukavychkaFetcher(new RukavychkaParser()),
      producer,
    ),
    'RUKAVYCHKA',
  ],
  blyzenko: [
    new BlyzenkoService(new BlyzenkoFetcher(), new BlyzenkoParser(), producer),
    'BLYZENKO',
  ],
  silpo: [
    new SilpoService(new SilpoFetcher(new SilpoParser()), producer),
    'SILPO',
  ],
  zakaz: [new ZakazCollectorService(new ZakazApiClient(), producer), 'NOVUS'],
};

async function main(): Promise<void> {
  const [retailerId, chainArg] = process.argv.slice(2);
  const entry = collectors[retailerId];
  if (!entry) {
    console.error(
      `Usage: collect:dry-run <${Object.keys(collectors).join('|')}> [storeChain]`,
    );
    process.exit(1);
  }

  const [collector, defaultChain] = entry;
  const request: CollectRequestMessage = {
    retailerId,
    storeChain: chainArg ?? defaultChain,
  };

  const started = Date.now();
  await collector.collect(request);

  const keys = new Set(published.map((m) => m.barcode ?? m.rawName));
  console.log(
    `\n${retailerId} (${request.storeChain}): ${published.length} messages, ` +
      `${keys.size} unique keys, ${published.filter((m) => m.oldPrice).length} with oldPrice, ` +
      `${published.filter((m) => m.barcode).length} with barcode, ` +
      `${published.filter((m) => m.validUntil).length} with validUntil, ` +
      `${Math.round((Date.now() - started) / 1000)}s`,
  );
  console.log(JSON.stringify(published.slice(0, 3), null, 2));
}

main().catch((err) => {
  console.error('Dry run failed:', err);
  process.exit(1);
});

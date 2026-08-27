import 'dotenv/config';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { RawPriceMessage } from '@pricerush/shared-types';
import { consumer } from './kafka/consumer';
import { processRawPrice } from './process-raw-price';
import process from 'process';

async function main(): Promise<void> {
  await consumer.connect();
  await consumer.subscribe({
    topic: KAFKA_TOPICS.RAW_PRICES,
    fromBeginning: true,
  });

  console.log('Normalizer started, waiting for messages in raw-prices...');

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;

      const raw = JSON.parse(message.value.toString()) as RawPriceMessage;

      try {
        await processRawPrice(raw);
        console.log(`Processed ${raw.rawName} (${raw.storeExternalId})`);
      } catch (err) {
        console.error(`Processing error for "${raw.rawName}":`, err);
        throw err;
      }
    },
  });
}

main().catch((err) => {
  console.error('Normalizer failed:', err);
  process.exit(1);
});

process.on('SIGINT', async () => {
  console.log('\nStopping normalizer...');
  await consumer.disconnect();
  process.exit(0);
});

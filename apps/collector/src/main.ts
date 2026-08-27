import 'dotenv/config';
import { KAFKA_TOPICS } from '@pricerush/shared-types';
import type { CollectRequestMessage } from '@pricerush/shared-types';
import { collectZakazForStore } from './collect-zakaz';
import { consumer } from './kafka/consumer';
import { disconnectProducer } from './kafka/producer';
import process from 'process';

// Той самий ідентифікатор, що й у SchedulerService.IMPLEMENTED_RETAILERS
// на боці api. Якщо колись зʼявиться другий адаптер (наприклад, для АТБ),
// тут буде реєстр { retailerId → handler }, а не одне жорстко зашите значення.
const SUPPORTED_RETAILER_ID = 'zakaz';

function parseCollectRequest(value: Buffer): CollectRequestMessage {
  const request = JSON.parse(
    value.toString(),
  ) as Partial<CollectRequestMessage>;

  if (
    typeof request.retailerId !== 'string' ||
    typeof request.storeChain !== 'string' ||
    typeof request.storeExternalId !== 'string'
  ) {
    throw new Error(
      'Invalid collect request: retailerId, storeChain and storeExternalId must be strings',
    );
  }

  return {
    retailerId: request.retailerId,
    storeChain: request.storeChain,
    storeExternalId: request.storeExternalId,
  };
}

async function handleCollectRequest(
  request: CollectRequestMessage,
): Promise<void> {
  if (request.retailerId !== SUPPORTED_RETAILER_ID) {
    throw new Error(`Unsupported retailerId: ${request.retailerId}`);
  }

  await collectZakazForStore({
    chain: request.storeChain,
    externalStoreId: request.storeExternalId,
    label: request.storeChain,
  });
}

async function shutdown(exitCode: number): Promise<never> {
  await consumer.disconnect();
  await disconnectProducer();
  process.exit(exitCode);
}

async function main(): Promise<void> {
  await consumer.connect();
  await consumer.subscribe({ topic: KAFKA_TOPICS.COLLECT_REQUESTS });

  console.log('Collector started, waiting for messages in collect-requests...');

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;

      const request = parseCollectRequest(message.value);
      await handleCollectRequest(request);
      console.log(
        `Collected ${request.storeChain} (${request.storeExternalId}) from collect request`,
      );
    },
  });
}

main().catch(async (err) => {
  console.error('Collector failed:', err);
  await shutdown(1);
});

process.on('SIGINT', () => void shutdown(0));
process.on('SIGTERM', () => void shutdown(0));

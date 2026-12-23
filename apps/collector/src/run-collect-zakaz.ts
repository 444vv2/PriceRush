import { collectZakazForStore } from './collect-zakaz';
import { disconnectProducer } from './kafka/producer';
import process from 'process';

collectZakazForStore({
  chain: 'NOVUS',
  externalStoreId: '482010201',
  label: 'Novus Lviv',
})
  .catch((err) => {
    console.error('Collector failed:', err);
    process.exitCode = 1;
  })
  .finally(disconnectProducer);

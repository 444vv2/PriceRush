import { MemoryStorageBackend } from 'crawlee';

/**
 * Shared options for every Crawlee crawler in the collector.
 * Each call returns a fresh in-memory storage, so crawlers never share a
 * request queue between runs and nothing is written to ./storage.
 */
export function crawlerDefaults() {
  return {
    storageBackend: new MemoryStorageBackend(),
    maxRequestRetries: 3,
    maxConcurrency: 3,
    maxRequestsPerMinute: 60,
    requestHandlerTimeoutSecs: 60,
  };
}

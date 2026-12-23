interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var _gravityTtlCache: Map<string, CacheEntry> | undefined;
  // eslint-disable-next-line no-var
  var _gravityInFlight: Map<string, Promise<unknown>> | undefined;
}

function getCacheMap(): Map<string, CacheEntry> {
  if (!globalThis._gravityTtlCache) {
    globalThis._gravityTtlCache = new Map<string, CacheEntry>();
  }
  return globalThis._gravityTtlCache;
}

function getInFlightMap(): Map<string, Promise<unknown>> {
  if (!globalThis._gravityInFlight) {
    globalThis._gravityInFlight = new Map<string, Promise<unknown>>();
  }
  return globalThis._gravityInFlight;
}

/**
 * Coalesces concurrent requests and caches results in memory for `ttlMs`.
 * Always call `invalidateCachePrefix` on mutations so edits reflect immediately.
 */
export async function cachedQuery<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cache = getCacheMap();
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const inFlight = getInFlightMap();
  const existingPromise = inFlight.get(key);
  if (existingPromise) {
    return existingPromise as Promise<T>;
  }

  const promise = fetcher()
    .then((result) => {
      cache.set(key, { value: result, expiresAt: Date.now() + ttlMs });
      inFlight.delete(key);
      return result;
    })
    .catch((err) => {
      inFlight.delete(key);
      throw err;
    });

  inFlight.set(key, promise);
  return promise;
}

export function invalidateCachePrefix(prefix: string): void {
  const cache = getCacheMap();
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}

export function invalidateAllCache(): void {
  getCacheMap().clear();
}

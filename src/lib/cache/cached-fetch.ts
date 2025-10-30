import { unstable_cache, revalidateTag } from 'next/cache';
import { logger } from '@/lib/logger/logger';

export interface CacheOptions {
  keyParts: string[];
  revalidate?: number | false;
  tags?: string[];
}

/**
 * Wraps a function with Next.js caching
 */
export async function cachedFetch<T>(
  fn: () => Promise<T>,
  options: CacheOptions
): Promise<T> {
  const { keyParts, revalidate, tags } = options;

  const cachedFn = unstable_cache(fn, keyParts, {
    revalidate,
    tags,
  });

  try {
    return await cachedFn();
  } catch (error) {
    logger.error('Cached fetch failed', {
      keyParts,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Invalidates cache by tag
 */
export async function invalidateCache(tag: string): Promise<void> {
  try {
    revalidateTag(tag);
    logger.debug('Cache invalidated', { tag });
  } catch (error) {
    logger.error('Failed to invalidate cache', {
      tag,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Implements stale-while-revalidate pattern
 * Returns cached data immediately if available, and revalidates in background
 */
export async function staleWhileRevalidate<T>(
  fn: () => Promise<T>,
  options: CacheOptions
): Promise<T> {
  // Use Next.js built-in stale-while-revalidate via revalidate option
  return await cachedFetch(fn, options);
}

/**
 * Cache-first strategy for stable data
 * Caches indefinitely until manually invalidated
 */
export async function cacheFirst<T>(
  fn: () => Promise<T>,
  keyParts: string[],
  tags: string[]
): Promise<T> {
  return await cachedFetch(fn, {
    keyParts,
    revalidate: false, // Cache indefinitely
    tags,
  });
}

/**
 * Network-first strategy with cache fallback
 * Always tries to fetch fresh data, falls back to cache on failure
 */
export async function networkFirst<T>(
  fn: () => Promise<T>,
  options: CacheOptions
): Promise<T> {
  try {
    // Always try to get fresh data
    const result = await fn();

    // Cache the fresh result
    const cachedFn = unstable_cache(
      () => Promise.resolve(result),
      options.keyParts,
      {
        revalidate: options.revalidate,
        tags: options.tags,
      }
    );

    await cachedFn();

    return result;
  } catch (error) {
    logger.warn('Network request failed, trying cache', {
      keyParts: options.keyParts,
    });

    // Fall back to cached version
    try {
      return await cachedFetch(fn, options);
    } catch (cacheError) {
      // Both network and cache failed
      throw error;
    }
  }
}

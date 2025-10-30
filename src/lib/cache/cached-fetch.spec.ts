import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/cache', () => ({
  unstable_cache: vi.fn((fn) => fn),
  revalidateTag: vi.fn(),
}));

describe('Cached Fetch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('cachedFetch', () => {
    it('should accept cache options', async () => {
      const { cachedFetch } = await import('./cached-fetch');

      const fn = vi.fn().mockResolvedValue({ data: 'test' });

      const result = await cachedFetch(fn, {
        keyParts: ['test', 'key'],
        revalidate: 3600,
        tags: ['test-tag'],
      });

      expect(result).toEqual({ data: 'test' });
      expect(fn).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      const { cachedFetch } = await import('./cached-fetch');

      const fn = vi.fn().mockRejectedValue(new Error('Test error'));

      await expect(
        cachedFetch(fn, {
          keyParts: ['test', 'key'],
          revalidate: 3600,
        })
      ).rejects.toThrow('Test error');
    });
  });

  describe('invalidateCache', () => {
    it('should revalidate tag', async () => {
      const { invalidateCache } = await import('./cached-fetch');
      const { revalidateTag } = await import('next/cache');

      await invalidateCache('test-tag');

      expect(revalidateTag).toHaveBeenCalledWith('test-tag');
    });
  });

  describe('staleWhileRevalidate', () => {
    it('should return data on success', async () => {
      const { staleWhileRevalidate } = await import('./cached-fetch');

      const fn = vi.fn().mockResolvedValue({ data: 'test' });

      const result = await staleWhileRevalidate(fn, {
        keyParts: ['test'],
        revalidate: 60,
      });

      expect(result).toEqual({ data: 'test' });
    });

    it('should handle cache misses', async () => {
      const { staleWhileRevalidate } = await import('./cached-fetch');

      const fn = vi.fn().mockResolvedValue({ data: 'fresh' });

      const result = await staleWhileRevalidate(fn, {
        keyParts: ['test'],
        revalidate: 60,
      });

      expect(result).toEqual({ data: 'fresh' });
    });
  });
});

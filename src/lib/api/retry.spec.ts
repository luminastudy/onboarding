import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Retry Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('exponentialBackoff', () => {
    it('should return correct delay for attempt number', () => {
      const { exponentialBackoff } = require('./retry');

      expect(exponentialBackoff(0)).toBe(1000); // 1s
      expect(exponentialBackoff(1)).toBe(2000); // 2s
      expect(exponentialBackoff(2)).toBe(4000); // 4s
      expect(exponentialBackoff(3)).toBe(8000); // 8s
    });

    it('should cap at maximum delay', () => {
      const { exponentialBackoff } = require('./retry');

      expect(exponentialBackoff(10)).toBeLessThanOrEqual(32000);
    });
  });

  describe('shouldRetry', () => {
    it('should return true for 5xx errors', () => {
      const { shouldRetry } = require('./retry');

      expect(shouldRetry(500, 0)).toBe(true);
      expect(shouldRetry(502, 0)).toBe(true);
      expect(shouldRetry(503, 0)).toBe(true);
      expect(shouldRetry(504, 0)).toBe(true);
    });

    it('should return false for 4xx errors', () => {
      const { shouldRetry } = require('./retry');

      expect(shouldRetry(400, 0)).toBe(false);
      expect(shouldRetry(401, 0)).toBe(false);
      expect(shouldRetry(403, 0)).toBe(false);
      expect(shouldRetry(404, 0)).toBe(false);
    });

    it('should return false when max attempts reached', () => {
      const { shouldRetry } = require('./retry');

      expect(shouldRetry(500, 3)).toBe(false);
      expect(shouldRetry(503, 5)).toBe(false);
    });

    it('should return true for network errors within attempt limit', () => {
      const { shouldRetry } = require('./retry');

      expect(shouldRetry(0, 0)).toBe(true);
      expect(shouldRetry(0, 2)).toBe(true);
    });
  });

  describe('retryWithBackoff', () => {
    it('should succeed on first attempt', async () => {
      const { retryWithBackoff } = require('./retry');

      const fn = vi.fn().mockResolvedValue({ success: true });
      const result = await retryWithBackoff(fn);

      expect(result).toEqual({ success: true });
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should retry on 5xx errors', async () => {
      const { retryWithBackoff } = require('./retry');

      const fn = vi
        .fn()
        .mockRejectedValueOnce({ status: 500 })
        .mockResolvedValueOnce({ success: true });

      const result = await retryWithBackoff(fn, { maxAttempts: 3, initialDelay: 10 });

      expect(result).toEqual({ success: true });
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it('should throw after max attempts', async () => {
      const { retryWithBackoff } = require('./retry');

      const fn = vi.fn().mockRejectedValue({ status: 500 });

      await expect(
        retryWithBackoff(fn, { maxAttempts: 3, initialDelay: 10 })
      ).rejects.toThrow();

      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should not retry on 4xx errors', async () => {
      const { retryWithBackoff } = require('./retry');

      const fn = vi.fn().mockRejectedValue({ status: 404 });

      await expect(
        retryWithBackoff(fn, { maxAttempts: 3, initialDelay: 10 })
      ).rejects.toThrow();

      expect(fn).toHaveBeenCalledTimes(1);
    });
  });
});

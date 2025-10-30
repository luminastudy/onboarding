import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  withRetry,
  createRetryableFunction,
  retryImmediate,
  retryWithFixedDelay,
  isRetrySuccess,
  createApiRetryOptions,
  createDatabaseRetryOptions,
  type RetryOptions,
} from './retry-logic';

describe('Retry Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('withRetry', () => {
    it('should succeed on first attempt', async () => {
      const mockFn = vi.fn().mockResolvedValue('success');
      const result = await withRetry(mockFn);

      expect(result.success).toBe(true);
      expect(result.data).toBe('success');
      expect(result.attempts).toBe(1);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should retry on retryable error', async () => {
      const mockFn = vi
        .fn()
        .mockRejectedValueOnce(new Error('ECONNREFUSED'))
        .mockResolvedValue('success');

      const result = await withRetry(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
      });

      expect(result.success).toBe(true);
      expect(result.data).toBe('success');
      expect(result.attempts).toBe(2);
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('should not retry on non-retryable error', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('VALIDATION_ERROR'));

      const result = await withRetry(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
      });

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('VALIDATION_ERROR');
      expect(result.attempts).toBe(1);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should stop after max attempts', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));

      const result = await withRetry(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
      });

      expect(result.success).toBe(false);
      expect(result.attempts).toBe(3);
      expect(mockFn).toHaveBeenCalledTimes(3);
    });

    it('should use exponential backoff', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('ETIMEDOUT'));

      const startTime = Date.now();
      await withRetry(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 100,
        backoffMultiplier: 2,
      });
      const duration = Date.now() - startTime;

      // Should have delays of: 100ms, 200ms (total ~300ms + execution time)
      expect(duration).toBeGreaterThan(250);
      expect(mockFn).toHaveBeenCalledTimes(3);
    });

    it('should respect max delay', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('NETWORK_ERROR'));

      const startTime = Date.now();
      await withRetry(mockFn, {
        maxAttempts: 4,
        initialDelayMs: 1000,
        maxDelayMs: 500,
        backoffMultiplier: 2,
      });
      const duration = Date.now() - startTime;

      // All delays capped at 500ms, so total ~1500ms for 3 retries
      expect(duration).toBeLessThan(2000);
      expect(mockFn).toHaveBeenCalledTimes(4);
    });

    it('should call onRetry callback', async () => {
      const mockFn = vi
        .fn()
        .mockRejectedValueOnce(new Error('ECONNRESET'))
        .mockResolvedValue('success');
      const onRetry = vi.fn();

      await withRetry(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
        onRetry,
      });

      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(onRetry).toHaveBeenCalledWith(1, expect.any(Error));
    });

    it('should handle custom retryable errors', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('CUSTOM_ERROR'));

      const result = await withRetry(mockFn, {
        maxAttempts: 2,
        initialDelayMs: 10,
        retryableErrors: ['CUSTOM_ERROR'],
      });

      expect(result.success).toBe(false);
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('createRetryableFunction', () => {
    it('should create retryable function that succeeds', async () => {
      const mockFn = vi.fn().mockResolvedValue('result');
      const retryable = createRetryableFunction(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
      });

      const result = await retryable('arg1', 'arg2');

      expect(result).toBe('result');
      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
    });

    it('should retry and eventually succeed', async () => {
      const mockFn = vi
        .fn()
        .mockRejectedValueOnce(new Error('ECONNREFUSED'))
        .mockResolvedValue('success');
      const retryable = createRetryableFunction(mockFn, {
        maxAttempts: 3,
        initialDelayMs: 10,
      });

      const result = await retryable();

      expect(result).toBe('success');
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('should throw after max retries', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('ETIMEDOUT'));
      const retryable = createRetryableFunction(mockFn, {
        maxAttempts: 2,
        initialDelayMs: 10,
      });

      await expect(retryable()).rejects.toThrow();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('retryImmediate', () => {
    it('should retry without delay', async () => {
      const mockFn = vi
        .fn()
        .mockRejectedValueOnce(new Error('ECONNREFUSED'))
        .mockResolvedValue('success');

      const startTime = Date.now();
      const result = await retryImmediate(mockFn, 3);
      const duration = Date.now() - startTime;

      expect(result).toBe('success');
      expect(duration).toBeLessThan(100); // Should be nearly instant
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('should throw after max attempts', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));

      await expect(retryImmediate(mockFn, 2)).rejects.toThrow();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('retryWithFixedDelay', () => {
    it('should use fixed delay between retries', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('NETWORK_ERROR'));

      const startTime = Date.now();
      try {
        await retryWithFixedDelay(mockFn, 100, 3);
      } catch {
        // Expected to fail
      }
      const duration = Date.now() - startTime;

      // Should have 2 delays of 100ms each (~200ms + execution)
      expect(duration).toBeGreaterThan(180);
      expect(duration).toBeLessThan(400);
      expect(mockFn).toHaveBeenCalledTimes(3);
    });

    it('should succeed with fixed delay', async () => {
      const mockFn = vi
        .fn()
        .mockRejectedValueOnce(new Error('TIMEOUT'))
        .mockResolvedValue('success');

      const result = await retryWithFixedDelay(mockFn, 50, 3);

      expect(result).toBe('success');
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('isRetrySuccess', () => {
    it('should return true for successful result with data', () => {
      const result = {
        success: true,
        data: 'test',
        attempts: 1,
      };

      expect(isRetrySuccess(result)).toBe(true);
    });

    it('should return false for successful result without data', () => {
      const result = {
        success: true,
        data: undefined,
        attempts: 1,
      };

      expect(isRetrySuccess(result)).toBe(false);
    });

    it('should return false for failed result', () => {
      const result = {
        success: false,
        error: new Error('Failed'),
        attempts: 3,
      };

      expect(isRetrySuccess(result)).toBe(false);
    });
  });

  describe('createApiRetryOptions', () => {
    it('should return API retry options', () => {
      const options = createApiRetryOptions();

      expect(options.maxAttempts).toBe(3);
      expect(options.initialDelayMs).toBe(500);
      expect(options.maxDelayMs).toBe(5000);
      expect(options.retryableErrors).toContain('ECONNREFUSED');
      expect(options.retryableErrors).toContain('FETCH_ERROR');
    });
  });

  describe('createDatabaseRetryOptions', () => {
    it('should return database retry options', () => {
      const options = createDatabaseRetryOptions();

      expect(options.maxAttempts).toBe(5);
      expect(options.initialDelayMs).toBe(100);
      expect(options.maxDelayMs).toBe(2000);
      expect(options.retryableErrors).toContain('DEADLOCK');
      expect(options.retryableErrors).toContain('LOCK_TIMEOUT');
    });
  });
});

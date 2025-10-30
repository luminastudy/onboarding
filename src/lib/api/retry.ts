import { logger } from '@/lib/logger/logger';

const MAX_DELAY = 32000; // 32 seconds
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_INITIAL_DELAY = 1000; // 1 second

export interface RetryOptions {
  maxAttempts?: number;
  initialDelay?: number;
}

/**
 * Calculates exponential backoff delay
 */
export function exponentialBackoff(attempt: number): number {
  const delay = Math.min(DEFAULT_INITIAL_DELAY * Math.pow(2, attempt), MAX_DELAY);
  return delay;
}

/**
 * Determines if a request should be retried based on status code and attempt number
 */
export function shouldRetry(statusCode: number, attempt: number): boolean {
  const maxAttempts = DEFAULT_MAX_ATTEMPTS;

  // Don't retry if max attempts reached
  if (attempt >= maxAttempts) {
    return false;
  }

  // Retry on 5xx server errors
  if (statusCode >= 500 && statusCode < 600) {
    return true;
  }

  // Retry on network errors (status 0)
  if (statusCode === 0) {
    return true;
  }

  // Don't retry on 4xx client errors
  return false;
}

/**
 * Sleeps for a specified duration
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const maxAttempts = options.maxAttempts || DEFAULT_MAX_ATTEMPTS;
  const initialDelay = options.initialDelay || DEFAULT_INITIAL_DELAY;

  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const statusCode = (error as { status?: number }).status || 0;

      if (!shouldRetry(statusCode, attempt)) {
        logger.debug('Not retrying request', {
          attempt,
          statusCode,
          reason: attempt >= maxAttempts ? 'max attempts reached' : 'non-retryable error',
        });
        throw error;
      }

      const delay = Math.min(initialDelay * Math.pow(2, attempt), MAX_DELAY);

      logger.warn('Request failed, retrying', {
        attempt: attempt + 1,
        maxAttempts,
        statusCode,
        delayMs: delay,
      });

      await sleep(delay);
    }
  }

  throw lastError;
}

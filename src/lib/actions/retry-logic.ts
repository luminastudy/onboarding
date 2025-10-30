import { logger } from '../logger/logger';

export interface RetryOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffMultiplier?: number;
  retryableErrors?: string[];
  onRetry?: (attempt: number, error: Error) => void;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  attempts: number;
}

const DEFAULT_RETRY_OPTIONS: Required<Omit<RetryOptions, 'onRetry'>> = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
  retryableErrors: [
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
    'NETWORK_ERROR',
    'TIMEOUT',
    'SERVICE_UNAVAILABLE',
  ],
};

/**
 * Determines if an error is retryable
 * @param error - Error to check
 * @param retryableErrors - List of retryable error codes/messages
 * @returns True if error should be retried
 */
function isRetryableError(error: Error, retryableErrors: string[]): boolean {
  const errorMessage = error.message.toUpperCase();
  const errorName = error.name.toUpperCase();

  return retryableErrors.some(
    (retryable) =>
      errorMessage.includes(retryable.toUpperCase()) ||
      errorName.includes(retryable.toUpperCase())
  );
}

/**
 * Calculates delay for next retry attempt using exponential backoff
 * @param attempt - Current attempt number (0-indexed)
 * @param options - Retry options
 * @returns Delay in milliseconds
 */
function calculateDelay(attempt: number, options: Required<Omit<RetryOptions, 'onRetry'>>): number {
  const delay = options.initialDelayMs * Math.pow(options.backoffMultiplier, attempt);
  return Math.min(delay, options.maxDelayMs);
}

/**
 * Delays execution for specified milliseconds
 * @param ms - Milliseconds to delay
 * @returns Promise that resolves after delay
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes a function with retry logic for transient errors
 * @param fn - Function to execute
 * @param options - Retry options
 * @returns Result of execution with retry metadata
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<RetryResult<T>> {
  const config: Required<Omit<RetryOptions, 'onRetry'>> = {
    ...DEFAULT_RETRY_OPTIONS,
    ...options,
  };

  let lastError: Error | undefined;
  let attempts = 0;

  while (attempts < config.maxAttempts) {
    attempts++;

    try {
      const data = await fn();
      return {
        success: true,
        data,
        attempts,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      const isLastAttempt = attempts >= config.maxAttempts;
      const shouldRetry = isRetryableError(lastError, config.retryableErrors);

      if (!shouldRetry || isLastAttempt) {
        logger.debug('Not retrying operation', {
          attempts,
          error: lastError.message,
          shouldRetry,
          isLastAttempt,
        });

        return {
          success: false,
          error: lastError,
          attempts,
        };
      }

      const delayMs = calculateDelay(attempts - 1, config);

      logger.warn('Retrying operation after error', {
        attempt: attempts,
        maxAttempts: config.maxAttempts,
        error: lastError.message,
        nextRetryInMs: delayMs,
      });

      if (options.onRetry) {
        options.onRetry(attempts, lastError);
      }

      await delay(delayMs);
    }
  }

  return {
    success: false,
    error: lastError || new Error('Maximum retry attempts exceeded'),
    attempts,
  };
}

/**
 * Wraps a function with retry logic
 * @param fn - Function to wrap
 * @param options - Retry options
 * @returns Wrapped function with retry logic
 */
export function createRetryableFunction<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  options: RetryOptions = {}
): (...args: TArgs) => Promise<TReturn> {
  return async (...args: TArgs): Promise<TReturn> => {
    const result = await withRetry(() => fn(...args), options);

    if (result.success && result.data !== undefined) {
      return result.data;
    }

    throw result.error || new Error('Operation failed after retries');
  };
}

/**
 * Retries a failed operation immediately without delay
 * @param fn - Function to retry
 * @param maxAttempts - Maximum number of attempts
 * @returns Result of execution
 */
export async function retryImmediate<T>(
  fn: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  const result = await withRetry(fn, {
    maxAttempts,
    initialDelayMs: 0,
    maxDelayMs: 0,
  });

  if (result.success && result.data !== undefined) {
    return result.data;
  }

  throw result.error || new Error('Operation failed after immediate retries');
}

/**
 * Retries with fixed delay between attempts
 * @param fn - Function to retry
 * @param delayMs - Fixed delay in milliseconds
 * @param maxAttempts - Maximum number of attempts
 * @returns Result of execution
 */
export async function retryWithFixedDelay<T>(
  fn: () => Promise<T>,
  delayMs = 1000,
  maxAttempts = 3
): Promise<T> {
  const result = await withRetry(fn, {
    maxAttempts,
    initialDelayMs: delayMs,
    maxDelayMs: delayMs,
    backoffMultiplier: 1, // No backoff, fixed delay
  });

  if (result.success && result.data !== undefined) {
    return result.data;
  }

  throw result.error || new Error('Operation failed after fixed delay retries');
}

/**
 * Checks if a retry result was successful
 * @param result - Retry result
 * @returns True if successful
 */
export function isRetrySuccess<T>(result: RetryResult<T>): result is RetryResult<T> & { data: T } {
  return result.success && result.data !== undefined;
}

/**
 * Creates retry options for API calls
 * @returns Retry options configured for API calls
 */
export function createApiRetryOptions(): RetryOptions {
  return {
    maxAttempts: 3,
    initialDelayMs: 500,
    maxDelayMs: 5000,
    backoffMultiplier: 2,
    retryableErrors: [
      'ECONNREFUSED',
      'ECONNRESET',
      'ETIMEDOUT',
      'ENOTFOUND',
      'NETWORK_ERROR',
      'TIMEOUT',
      'SERVICE_UNAVAILABLE',
      'FETCH_ERROR',
    ],
  };
}

/**
 * Creates retry options for database operations
 * @returns Retry options configured for database operations
 */
export function createDatabaseRetryOptions(): RetryOptions {
  return {
    maxAttempts: 5,
    initialDelayMs: 100,
    maxDelayMs: 2000,
    backoffMultiplier: 2,
    retryableErrors: ['LOCK_TIMEOUT', 'DEADLOCK', 'CONNECTION_LOST', 'ETIMEDOUT'],
  };
}

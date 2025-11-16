import { logger } from '@/lib/logger/logger';

export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

export interface CircuitBreakerOptions {
  threshold: number; // Number of failures before opening circuit
  timeout: number; // Time in ms before attempting to close circuit
}

/**
 * Circuit breaker pattern implementation
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private nextAttempt = Date.now();
  private readonly threshold: number;
  private readonly timeout: number;

  constructor(options: CircuitBreakerOptions) {
    this.threshold = options.threshold;
    this.timeout = options.timeout;
  }

  /**
   * Executes a function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() < this.nextAttempt) {
        logger.warn('Circuit breaker is open, rejecting request');
        throw new Error('Circuit breaker is open');
      }

      // Transition to half-open
      this.state = CircuitState.HALF_OPEN;
      logger.info('Circuit breaker transitioning to half-open');
    }

    try {
      const result = await fn();

      // Success - reset or close circuit
      if (this.state === CircuitState.HALF_OPEN) {
        this.close();
      } else {
        this.failureCount = 0;
      }

      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  /**
   * Records a failure and potentially opens the circuit
   */
  private recordFailure(): void {
    this.failureCount++;

    if (this.state === CircuitState.HALF_OPEN) {
      // Failed during half-open, reopen circuit
      this.open();
      return;
    }

    if (this.failureCount >= this.threshold) {
      this.open();
    }
  }

  /**
   * Opens the circuit
   */
  private open(): void {
    this.state = CircuitState.OPEN;
    this.nextAttempt = Date.now() + this.timeout;
    logger.warn('Circuit breaker opened', {
      failureCount: this.failureCount,
      nextAttempt: new Date(this.nextAttempt).toISOString(),
    });
  }

  /**
   * Closes the circuit
   */
  private close(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    logger.info('Circuit breaker closed');
  }

  /**
   * Gets the current state
   */
  getState(): string {
    return this.state;
  }

  /**
   * Gets the failure count
   */
  getFailureCount(): number {
    return this.failureCount;
  }
}

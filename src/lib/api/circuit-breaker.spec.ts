import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Circuit Breaker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('CircuitBreaker', () => {
    it('should allow requests when circuit is closed', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 3, timeout: 1000 });
      const fn = vi.fn().mockResolvedValue({ success: true });

      const result = await breaker.execute(fn);

      expect(result).toEqual({ success: true });
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should open circuit after threshold failures', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 3, timeout: 100 });
      const fn = vi.fn().mockRejectedValue(new Error('Service error'));

      // Fail 3 times to open circuit
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();

      // Circuit should now be open
      await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker is open');
      expect(fn).toHaveBeenCalledTimes(3); // Not called on 4th attempt
    });

    it('should reset failure count on success', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 3, timeout: 1000 });
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error('Error 1'))
        .mockRejectedValueOnce(new Error('Error 2'))
        .mockResolvedValueOnce({ success: true });

      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).resolves.toEqual({ success: true });

      // Should still be closed after success
      await expect(breaker.execute(fn)).resolves.toBeDefined();
    });

    it('should transition to half-open after timeout', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 2, timeout: 50 });
      const fn = vi.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker is open');

      // Wait for timeout
      await new Promise((resolve) => setTimeout(resolve, 60));

      // Should allow one test request (half-open)
      fn.mockResolvedValueOnce({ success: true });
      await expect(breaker.execute(fn)).resolves.toEqual({ success: true });
    });

    it('should close circuit on successful half-open request', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 2, timeout: 50 });
      const fn = vi.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();

      // Wait for half-open
      await new Promise((resolve) => setTimeout(resolve, 60));

      // Successful request should close circuit
      fn.mockResolvedValue({ success: true });
      await expect(breaker.execute(fn)).resolves.toEqual({ success: true });
      await expect(breaker.execute(fn)).resolves.toEqual({ success: true });
    });

    it('should reopen circuit on failed half-open request', async () => {
      const { CircuitBreaker } = await import('./circuit-breaker');

      const breaker = new CircuitBreaker({ threshold: 2, timeout: 50 });
      const fn = vi.fn().mockRejectedValue(new Error('Service error'));

      // Open the circuit
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow();

      // Wait for half-open
      await new Promise((resolve) => setTimeout(resolve, 60));

      // Failed half-open request should reopen circuit
      await expect(breaker.execute(fn)).rejects.toThrow();
      await expect(breaker.execute(fn)).rejects.toThrow('Circuit breaker is open');
    });
  });
});

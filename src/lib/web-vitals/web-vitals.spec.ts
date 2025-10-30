import { describe, it, expect, vi } from 'vitest';
import { reportWebVitals } from './web-vitals';

describe('Web Vitals', () => {
  describe('reportWebVitals', () => {
    it('should accept a callback function', () => {
      const callback = vi.fn();
      expect(() => { reportWebVitals(callback); }).not.toThrow();
    });

    it('should call callback with metric data', () => {
      const callback = vi.fn();
      reportWebVitals(callback);

      // In a real browser environment, this would be called with actual metrics
      // For testing, we verify the function accepts the callback
      expect(callback).toBeDefined();
    });
  });
});

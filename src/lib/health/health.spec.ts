import { describe, it, expect } from 'vitest';
import { getHealthStatus, getReadinessStatus } from './health';

describe('Health Check', () => {
  describe('getHealthStatus', () => {
    it('should return healthy status', () => {
      const health = getHealthStatus();

      expect(health.status).toBe('healthy');
      expect(health.timestamp).toBeInstanceOf(Date);
      expect(health.service).toBe('onboarding-service');
      expect(health.version).toBeDefined();
    });

    it('should include uptime information', () => {
      const health = getHealthStatus();

      expect(health.uptime).toBeGreaterThan(0);
      expect(typeof health.uptime).toBe('number');
    });
  });

  describe('getReadinessStatus', () => {
    it('should return ready when all dependencies are healthy', async () => {
      const readiness = await getReadinessStatus();

      expect(readiness.status).toBe('ready');
      expect(readiness.checks).toBeDefined();
      expect(Array.isArray(readiness.checks)).toBe(true);
    });

    it('should include dependency checks', async () => {
      const readiness = await getReadinessStatus();

      expect(readiness.checks.length).toBeGreaterThan(0);

      readiness.checks.forEach((check) => {
        expect(check).toHaveProperty('name');
        expect(check).toHaveProperty('status');
        expect(['healthy', 'unhealthy', 'degraded']).toContain(check.status);
      });
    });
  });
});

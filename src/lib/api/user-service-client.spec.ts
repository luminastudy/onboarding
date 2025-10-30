import { describe, it, expect, vi, beforeEach } from 'vitest';

global.fetch = vi.fn();

vi.mock('./retry', () => ({
  retryWithBackoff: vi.fn((fn) => fn()),
}));

vi.mock('./circuit-breaker', () => ({
  CircuitBreaker: vi.fn().mockImplementation(() => ({
    execute: vi.fn((fn) => fn()),
  })),
}));

describe('User Service Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.USER_SERVICE_URL = 'http://localhost:3004';
  });

  describe('UserServiceClient', () => {
    it('should create client with base URL', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      const client = new UserServiceClient();
      expect(client).toBeDefined();
    });

    it('should include authorization header when token provided', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const client = new UserServiceClient('test-token');
      await client.getProgress('session-123');

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        })
      );
    });

    it('should set default timeout', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const client = new UserServiceClient();
      await client.getProgress('session-123');

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          signal: expect.any(AbortSignal),
        })
      );
    });
  });

  describe('getProgress', () => {
    it('should fetch progress for session', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      const mockProgress = {
        sessionId: 'session-123',
        currentStep: 'welcome',
        completedSteps: [],
        data: {},
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        expiresAt: '2025-01-08T00:00:00Z',
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, progress: mockProgress }),
      } as Response);

      const client = new UserServiceClient();
      const result = await client.getProgress('session-123');

      expect(result).toEqual(mockProgress);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3004/api/onboarding/progress/session-123',
        expect.any(Object)
      );
    });

    it('should return null when progress not found', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 404,
      } as Response);

      const client = new UserServiceClient();
      const result = await client.getProgress('session-123');

      expect(result).toBeNull();
    });

    it('should throw on API errors', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      const client = new UserServiceClient();

      await expect(client.getProgress('session-123')).rejects.toThrow();
    });
  });

  describe('saveProgress', () => {
    it('should save progress successfully', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      const progressData = {
        sessionId: 'session-123',
        currentStep: 'goals',
        completedSteps: ['welcome'],
        data: {
          welcome: { viewed: true, timestamp: '2025-01-01T00:00:00Z' },
        },
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const client = new UserServiceClient();
      const result = await client.saveProgress(progressData);

      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3004/api/onboarding/progress',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(progressData),
        })
      );
    });

    it('should return false on save failure', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 500,
      } as Response);

      const client = new UserServiceClient();
      const result = await client.saveProgress({
        sessionId: 'session-123',
        currentStep: 'welcome',
        completedSteps: [],
        data: {},
      });

      expect(result).toBe(false);
    });
  });

  describe('deleteProgress', () => {
    it('should delete progress successfully', async () => {
      const { UserServiceClient } = await import('./user-service-client');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const client = new UserServiceClient();
      const result = await client.deleteProgress('session-123');

      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3004/api/onboarding/progress/session-123',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });
});

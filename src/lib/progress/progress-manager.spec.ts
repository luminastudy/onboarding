import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/api/user-service-client', () => ({
  UserServiceClient: vi.fn().mockImplementation(() => ({
    getProgress: vi.fn(),
    saveProgress: vi.fn(),
    deleteProgress: vi.fn(),
  })),
}));

vi.mock('@/lib/auth/session-detection', () => ({
  detectSession: vi.fn(),
}));

describe('Progress Manager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ProgressManager', () => {
    it('should create manager with session', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'anonymous',
        sessionId: 'anon_123',
        session: {} as never,
      });

      const manager = await ProgressManager.create();
      expect(manager).toBeDefined();
    });

    it('should use authenticated session when available', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'authenticated',
        userId: 'user-123',
        session: { accessToken: 'token' } as never,
      });

      const manager = await ProgressManager.create();
      expect(manager).toBeDefined();
    });
  });

  describe('loadProgress', () => {
    it('should load progress from user service', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');
      const { UserServiceClient } = await import('@/lib/api/user-service-client');

      const mockProgress = {
        sessionId: 'session-123',
        currentStep: 'goals',
        completedSteps: ['welcome'],
        data: {},
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
        expiresAt: '2025-01-08T00:00:00Z',
      };

      vi.mocked(detectSession).mockResolvedValue({
        type: 'anonymous',
        sessionId: 'session-123',
        session: {} as never,
      });

      const mockClient = new UserServiceClient();
      vi.mocked(mockClient.getProgress).mockResolvedValue(mockProgress);
      vi.mocked(UserServiceClient).mockImplementation(() => mockClient);

      const manager = await ProgressManager.create();
      const progress = await manager.loadProgress();

      expect(progress).toEqual(mockProgress);
      expect(mockClient.getProgress).toHaveBeenCalledWith('session-123');
    });

    it('should return null when no progress exists', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');
      const { UserServiceClient } = await import('@/lib/api/user-service-client');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'anonymous',
        sessionId: 'session-123',
        session: {} as never,
      });

      const mockClient = new UserServiceClient();
      vi.mocked(mockClient.getProgress).mockResolvedValue(null);
      vi.mocked(UserServiceClient).mockImplementation(() => mockClient);

      const manager = await ProgressManager.create();
      const progress = await manager.loadProgress();

      expect(progress).toBeNull();
    });
  });

  describe('saveProgress', () => {
    it('should save progress to user service', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');
      const { UserServiceClient } = await import('@/lib/api/user-service-client');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'anonymous',
        sessionId: 'session-123',
        session: {} as never,
      });

      const mockClient = new UserServiceClient();
      vi.mocked(mockClient.saveProgress).mockResolvedValue(true);
      vi.mocked(UserServiceClient).mockImplementation(() => mockClient);

      const manager = await ProgressManager.create();
      const result = await manager.saveProgress('goals', ['welcome'], {});

      expect(result).toBe(true);
      expect(mockClient.saveProgress).toHaveBeenCalledWith({
        sessionId: 'session-123',
        currentStep: 'goals',
        completedSteps: ['welcome'],
        data: {},
      });
    });

    it('should include userId for authenticated users', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');
      const { UserServiceClient } = await import('@/lib/api/user-service-client');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'authenticated',
        userId: 'user-123',
        session: { accessToken: 'token' } as never,
      });

      const mockClient = new UserServiceClient('token');
      vi.mocked(mockClient.saveProgress).mockResolvedValue(true);
      vi.mocked(UserServiceClient).mockImplementation(() => mockClient);

      const manager = await ProgressManager.create();
      await manager.saveProgress('goals', ['welcome'], {});

      expect(mockClient.saveProgress).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-123',
        })
      );
    });
  });

  describe('clearProgress', () => {
    it('should delete progress from user service', async () => {
      const { ProgressManager } = await import('./progress-manager');
      const { detectSession } = await import('@/lib/auth/session-detection');
      const { UserServiceClient } = await import('@/lib/api/user-service-client');

      vi.mocked(detectSession).mockResolvedValue({
        type: 'anonymous',
        sessionId: 'session-123',
        session: {} as never,
      });

      const mockClient = new UserServiceClient();
      vi.mocked(mockClient.deleteProgress).mockResolvedValue(true);
      vi.mocked(UserServiceClient).mockImplementation(() => mockClient);

      const manager = await ProgressManager.create();
      const result = await manager.clearProgress();

      expect(result).toBe(true);
      expect(mockClient.deleteProgress).toHaveBeenCalledWith('session-123');
    });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';

global.fetch = vi.fn();

describe('Onboarding Completion Check', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.USER_SERVICE_URL = 'http://localhost:3004';
  });

  describe('checkOnboardingCompletion', () => {
    it('should return true when onboarding is completed', async () => {
      const { checkOnboardingCompletion } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ onboardingCompleted: true }),
      } as Response);

      const result = await checkOnboardingCompletion('user-123', 'access-token');

      expect(result).toBe(true);
    });

    it('should return false when onboarding is not completed', async () => {
      const { checkOnboardingCompletion } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ onboardingCompleted: false }),
      } as Response);

      const result = await checkOnboardingCompletion('user-123', 'access-token');

      expect(result).toBe(false);
    });

    it('should return false when API call fails', async () => {
      const { checkOnboardingCompletion } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 500,
      } as Response);

      const result = await checkOnboardingCompletion('user-123', 'access-token');

      expect(result).toBe(false);
    });

    it('should return false when network error occurs', async () => {
      const { checkOnboardingCompletion } = await import('./completion-check');

      vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

      const result = await checkOnboardingCompletion('user-123', 'access-token');

      expect(result).toBe(false);
    });

    it('should include authorization header', async () => {
      const { checkOnboardingCompletion } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ onboardingCompleted: true }),
      } as Response);

      await checkOnboardingCompletion('user-123', 'test-token');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:3004/api/users/user-123/onboarding-status',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        })
      );
    });
  });

  describe('markOnboardingComplete', () => {
    it('should mark onboarding as complete', async () => {
      const { markOnboardingComplete } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const result = await markOnboardingComplete('user-123', 'access-token');

      expect(result).toBe(true);
    });

    it('should return false when API call fails', async () => {
      const { markOnboardingComplete } = await import('./completion-check');

      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 500,
      } as Response);

      const result = await markOnboardingComplete('user-123', 'access-token');

      expect(result).toBe(false);
    });
  });
});

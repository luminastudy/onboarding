import { describe, it, expect, vi, beforeEach } from 'vitest';
import { completeOnboardingAndRedirect } from './complete-onboarding';
import type { Session } from 'next-auth';

global.fetch = vi.fn();

describe('completeOnboardingAndRedirect', () => {
  const mockSession: Session = {
    user: {
      id: 'test-user-123',
      email: 'test@example.com',
    },
    accessToken: 'test-access-token',
    expires: new Date(Date.now() + 3600000).toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.USER_SERVICE_URL = 'http://localhost:3004';
    process.env.CLIENT_APP_URL = 'http://localhost:5173';
  });

  it('should call user-service completion endpoint with correct parameters', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        userId: 'test-user-123',
        onboardingCompleted: true,
        onboardingCompletedAt: new Date().toISOString(),
      }),
    });
    global.fetch = mockFetch;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3004/api/users/test-user-123/onboarding/complete',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Authorization': 'Bearer test-access-token',
          'Content-Type': 'application/json',
        }),
        body: expect.stringContaining('completedAt'),
      })
    );
  });

  it('should return client app URL on success', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        userId: 'test-user-123',
        onboardingCompleted: true,
        onboardingCompletedAt: new Date().toISOString(),
      }),
    });
    global.fetch = mockFetch;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(result).toEqual({
      success: true,
      redirectUrl: 'http://localhost:5173',
    });
  });

  it('should return error when USER_SERVICE_URL is not configured', async () => {
    delete process.env.USER_SERVICE_URL;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(result).toEqual({
      success: false,
      error: 'USER_SERVICE_URL not configured',
    });
  });

  it('should return error when CLIENT_APP_URL is not configured', async () => {
    delete process.env.CLIENT_APP_URL;
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    global.fetch = mockFetch;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(result).toEqual({
      success: false,
      error: 'CLIENT_APP_URL not configured',
    });
  });

  it('should handle API errors gracefully', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      text: async () => 'Server error',
    });
    global.fetch = mockFetch;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(result).toEqual({
      success: false,
      error: 'Failed to complete onboarding: 500',
    });
  });

  it('should handle network errors', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'));
    global.fetch = mockFetch;

    const result = await completeOnboardingAndRedirect('test-user-123', mockSession);

    expect(result).toEqual({
      success: false,
      error: 'Network error',
    });
  });

  it('should include completedAt timestamp in request body', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    global.fetch = mockFetch;

    const beforeCall = new Date().toISOString();
    await completeOnboardingAndRedirect('test-user-123', mockSession);
    const afterCall = new Date().toISOString();

    const callBody = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(callBody.completedAt).toBeDefined();
    expect(new Date(callBody.completedAt).getTime()).toBeGreaterThanOrEqual(new Date(beforeCall).getTime());
    expect(new Date(callBody.completedAt).getTime()).toBeLessThanOrEqual(new Date(afterCall).getTime());
  });
});

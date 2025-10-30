import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock NextAuth
vi.mock('next-auth', () => ({
  default: vi.fn((config) => ({
    handlers: { GET: vi.fn(), POST: vi.fn() },
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    config,
  })),
}));

vi.mock('next-auth/providers/keycloak', () => ({
  default: vi.fn((config) => ({
    id: 'keycloak',
    name: 'Keycloak',
    type: 'oauth',
    ...config,
  })),
}));

describe('Auth Configuration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.KEYCLOAK_CLIENT_ID = 'test-client-id';
    process.env.KEYCLOAK_CLIENT_SECRET = 'test-client-secret';
    process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/test';
    process.env.NODE_ENV = 'development';
  });

  describe('authConfig', () => {
    it('should export auth configuration', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig).toBeDefined();
    });

    it('should configure JWT session strategy', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.session?.strategy).toBe('jwt');
    });

    it('should configure session max age', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.session?.maxAge).toBe(30 * 24 * 60 * 60); // 30 days
    });

    it('should configure secure cookies for production', async () => {
      // Set NODE_ENV before importing to ensure secure flag is set
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      // Clear module cache to force re-evaluation with production env
      vi.resetModules();

      const { authConfig } = await import('./auth');

      expect(authConfig.cookies?.sessionToken?.options?.httpOnly).toBe(true);
      expect(authConfig.cookies?.sessionToken?.options?.sameSite).toBe('lax');
      expect(authConfig.cookies?.sessionToken?.options?.secure).toBe(true);

      // Restore original env
      process.env.NODE_ENV = originalEnv;
    });

    it('should configure custom sign-in page', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.pages?.signIn).toBe('/auth/signin');
    });

    it('should configure custom error page', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.pages?.error).toBe('/auth/error');
    });

    it('should include JWT callback', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.callbacks?.jwt).toBeDefined();
      expect(typeof authConfig.callbacks?.jwt).toBe('function');
    });

    it('should include session callback', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.callbacks?.session).toBeDefined();
      expect(typeof authConfig.callbacks?.session).toBe('function');
    });

    it('should include signIn event handler', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.events?.signIn).toBeDefined();
      expect(typeof authConfig.events?.signIn).toBe('function');
    });

    it('should include signOut event handler', async () => {
      const { authConfig } = await import('./auth');
      expect(authConfig.events?.signOut).toBeDefined();
      expect(typeof authConfig.events?.signOut).toBe('function');
    });
  });

  describe('signIn event', () => {
    beforeEach(() => {
      global.fetch = vi.fn();
      process.env.USER_SERVICE_URL = 'http://localhost:3003';
    });

    it('should call user-service to initialize onboarding status on signIn', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          userId: 'test-user-123',
          onboardingCompleted: false,
          onboardingStartedAt: new Date().toISOString(),
        }),
      });
      global.fetch = mockFetch;

      const { authConfig } = await import('./auth');

      const mockUser = { id: 'test-user-123', email: 'test@example.com' };
      const mockAccount = {
        provider: 'keycloak',
        access_token: 'test-access-token-123',
      };

      await authConfig.events?.signIn?.({ user: mockUser, account: mockAccount });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3003/api/users/test-user-123/onboarding/start',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-access-token-123',
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    it('should not throw error if user-service call fails', async () => {
      const mockFetch = vi.fn().mockRejectedValue(new Error('Network error'));
      global.fetch = mockFetch;

      const { authConfig } = await import('./auth');

      const mockUser = { id: 'test-user-123', email: 'test@example.com' };
      const mockAccount = {
        provider: 'keycloak',
        access_token: 'test-access-token',
      };

      // Should not throw - error is caught and logged
      await expect(
        authConfig.events?.signIn?.({ user: mockUser, account: mockAccount })
      ).resolves.not.toThrow();
    });

    it('should handle missing USER_SERVICE_URL gracefully', async () => {
      delete process.env.USER_SERVICE_URL;
      const mockFetch = vi.fn();
      global.fetch = mockFetch;

      const { authConfig } = await import('./auth');

      const mockUser = { id: 'test-user-123', email: 'test@example.com' };
      const mockAccount = {
        provider: 'keycloak',
        access_token: 'test-access-token',
      };

      // Should not crash even without USER_SERVICE_URL
      await expect(
        authConfig.events?.signIn?.({ user: mockUser, account: mockAccount })
      ).resolves.not.toThrow();
    });
  });

  describe('exported functions', () => {
    it('should export handlers', async () => {
      const { handlers } = await import('./auth');
      expect(handlers).toBeDefined();
    });

    it('should export auth function', async () => {
      const { auth } = await import('./auth');
      expect(auth).toBeDefined();
    });

    it('should export signIn function', async () => {
      const { signIn } = await import('./auth');
      expect(signIn).toBeDefined();
    });

    it('should export signOut function', async () => {
      const { signOut } = await import('./auth');
      expect(signOut).toBeDefined();
    });
  });
});

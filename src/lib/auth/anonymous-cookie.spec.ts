import { describe, it, expect, vi } from 'vitest';
import { cookies } from 'next/headers';

vi.mock('next/headers', () => ({
  cookies: vi.fn(),
}));

describe('Anonymous Cookie Management', () => {
  const mockCookies = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(cookies).mockReturnValue(mockCookies as never);
  });

  describe('getAnonymousSession', () => {
    it('should return session from cookie', async () => {
      const { getAnonymousSession } = await import('./anonymous-cookie');

      const mockSession = {
        id: 'anon_123',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1000000).toISOString(),
      };

      mockCookies.get.mockReturnValue({
        value: JSON.stringify(mockSession),
      });

      const session = await getAnonymousSession();

      expect(session).toBeDefined();
      expect(session?.id).toBe('anon_123');
    });

    it('should return null when no cookie exists', async () => {
      const { getAnonymousSession } = await import('./anonymous-cookie');

      mockCookies.get.mockReturnValue(undefined);

      const session = await getAnonymousSession();

      expect(session).toBeNull();
    });

    it('should return null for expired session', async () => {
      const { getAnonymousSession } = await import('./anonymous-cookie');

      const expiredSession = {
        id: 'anon_123',
        createdAt: new Date(Date.now() - 1000000).toISOString(),
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      };

      mockCookies.get.mockReturnValue({
        value: JSON.stringify(expiredSession),
      });

      const session = await getAnonymousSession();

      expect(session).toBeNull();
    });

    it('should handle invalid JSON', async () => {
      const { getAnonymousSession } = await import('./anonymous-cookie');

      mockCookies.get.mockReturnValue({
        value: 'invalid-json',
      });

      const session = await getAnonymousSession();

      expect(session).toBeNull();
    });
  });

  describe('setAnonymousSession', () => {
    it('should set session cookie', async () => {
      const { setAnonymousSession, AnonymousSession } = await import('./anonymous-cookie');

      const session = new AnonymousSession('anon_test');
      await setAnonymousSession(session);

      expect(mockCookies.set).toHaveBeenCalledWith(
        'lumina.anonymous-session',
        expect.any(String),
        expect.objectContaining({
          httpOnly: true,
          secure: false,
          sameSite: 'lax',
          path: '/',
        })
      );
    });
  });

  describe('clearAnonymousSession', () => {
    it('should delete session cookie', async () => {
      const { clearAnonymousSession } = await import('./anonymous-cookie');

      await clearAnonymousSession();

      expect(mockCookies.delete).toHaveBeenCalledWith('lumina.anonymous-session');
    });
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  auth: vi.fn(),
}));

describe('Session Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getServerSession', () => {
    it('should retrieve session in server components', async () => {
      const { auth } = await import('@/lib/auth/auth');
      const { getServerSession } = await import('./session');

      const mockSession = {
        user: { id: 'user-123', email: 'test@example.com' },
        accessToken: 'access-token',
        idToken: 'id-token',
        expires: '2025-12-31',
      };

      vi.mocked(auth).mockResolvedValue(mockSession);

      const session = await getServerSession();
      expect(session).toEqual(mockSession);
      expect(auth).toHaveBeenCalled();
    });

    it('should return null when no session exists', async () => {
      const { auth } = await import('@/lib/auth/auth');
      const { getServerSession } = await import('./session');

      vi.mocked(auth).mockResolvedValue(null);

      const session = await getServerSession();
      expect(session).toBeNull();
    });
  });

  describe('requireAuth', () => {
    it('should return session when authenticated', async () => {
      const { auth } = await import('@/lib/auth/auth');
      const { requireAuth } = await import('./session');

      const mockSession = {
        user: { id: 'user-123', email: 'test@example.com' },
        accessToken: 'access-token',
        idToken: 'id-token',
        expires: '2025-12-31',
      };

      vi.mocked(auth).mockResolvedValue(mockSession);

      const session = await requireAuth();
      expect(session).toEqual(mockSession);
    });

    it('should throw error when not authenticated', async () => {
      const { auth } = await import('@/lib/auth/auth');
      const { requireAuth } = await import('./session');

      vi.mocked(auth).mockResolvedValue(null);

      await expect(requireAuth()).rejects.toThrow('Unauthorized');
    });
  });

  describe('isTokenExpired', () => {
    it('should return true when token is expired', () => {
      const { isTokenExpired } = require('./session');

      const pastTimestamp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      expect(isTokenExpired(pastTimestamp)).toBe(true);
    });

    it('should return false when token is valid', () => {
      const { isTokenExpired } = require('./session');

      const futureTimestamp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      expect(isTokenExpired(futureTimestamp)).toBe(false);
    });

    it('should return true when no expiry provided', () => {
      const { isTokenExpired } = require('./session');

      expect(isTokenExpired(undefined)).toBe(true);
    });
  });
});

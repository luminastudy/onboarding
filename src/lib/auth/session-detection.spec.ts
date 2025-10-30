import { describe, it, expect, vi } from 'vitest';

vi.mock('./session', () => ({
  getServerSession: vi.fn(),
}));

vi.mock('./anonymous-cookie', () => ({
  getOrCreateAnonymousSession: vi.fn(),
  AnonymousSession: class {
    id = 'anon_test';
    createdAt = new Date();
    expiresAt = new Date(Date.now() + 1000000);
  },
}));

describe('Session Detection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('detectSession', () => {
    it('should return authenticated session when user is signed in', async () => {
      const { getServerSession } = await import('./session');
      const { detectSession } = await import('./session-detection');

      const mockSession = {
        user: { id: 'user-123', email: 'test@example.com' },
        accessToken: 'token',
        idToken: 'id-token',
        expires: '2025-12-31',
      };

      vi.mocked(getServerSession).mockResolvedValue(mockSession);

      const session = await detectSession();

      expect(session.type).toBe('authenticated');
      if (session.type === 'authenticated') {
        expect(session.userId).toBe('user-123');
      }
    });

    it('should return anonymous session when user is not signed in', async () => {
      const { getServerSession } = await import('./session');
      const { detectSession } = await import('./session-detection');

      vi.mocked(getServerSession).mockResolvedValue(null);

      const session = await detectSession();

      expect(session.type).toBe('anonymous');
      if (session.type === 'anonymous') {
        expect(session.sessionId).toBeTruthy();
      }
    });
  });

  describe('isAuthenticatedSession', () => {
    it('should return true for authenticated sessions', async () => {
      const { isAuthenticatedSession } = await import('./session-detection');

      const session = {
        type: 'authenticated' as const,
        userId: 'user-123',
        session: {} as never,
      };

      expect(isAuthenticatedSession(session)).toBe(true);
    });

    it('should return false for anonymous sessions', async () => {
      const { isAuthenticatedSession } = await import('./session-detection');

      const session = {
        type: 'anonymous' as const,
        sessionId: 'anon_123',
        session: {} as never,
      };

      expect(isAuthenticatedSession(session)).toBe(false);
    });
  });

  describe('isAnonymousSession', () => {
    it('should return true for anonymous sessions', async () => {
      const { isAnonymousSession } = await import('./session-detection');

      const session = {
        type: 'anonymous' as const,
        sessionId: 'anon_123',
        session: {} as never,
      };

      expect(isAnonymousSession(session)).toBe(true);
    });

    it('should return false for authenticated sessions', async () => {
      const { isAnonymousSession } = await import('./session-detection');

      const session = {
        type: 'authenticated' as const,
        userId: 'user-123',
        session: {} as never,
      };

      expect(isAnonymousSession(session)).toBe(false);
    });
  });
});

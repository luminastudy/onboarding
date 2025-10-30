import { describe, it, expect, vi, beforeEach } from 'vitest';
import { refreshAccessToken } from './refresh-token';

global.fetch = vi.fn();

describe('Token Refresh', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/test';
    process.env.KEYCLOAK_CLIENT_ID = 'test-client';
    process.env.KEYCLOAK_CLIENT_SECRET = 'test-secret';
  });

  describe('refreshAccessToken', () => {
    it('should refresh token successfully', async () => {
      const mockResponse = {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        id_token: 'new-id-token',
        expires_in: 3600,
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await refreshAccessToken('old-refresh-token');

      expect(result).toBeDefined();
      expect(result?.accessToken).toBe('new-access-token');
      expect(result?.refreshToken).toBe('new-refresh-token');
      expect(result?.idToken).toBe('new-id-token');
      expect(result?.expiresAt).toBeGreaterThan(Math.floor(Date.now() / 1000));
    });

    it('should return null when refresh fails', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      } as Response);

      const result = await refreshAccessToken('invalid-refresh-token');

      expect(result).toBeNull();
    });

    it('should return null when missing configuration', async () => {
      delete process.env.KEYCLOAK_ISSUER;

      const result = await refreshAccessToken('refresh-token');

      expect(result).toBeNull();
    });

    it('should handle network errors', async () => {
      vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

      const result = await refreshAccessToken('refresh-token');

      expect(result).toBeNull();
    });

    it('should call token endpoint with correct parameters', async () => {
      const mockResponse = {
        access_token: 'new-token',
        refresh_token: 'new-refresh',
        id_token: 'new-id',
        expires_in: 3600,
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await refreshAccessToken('test-refresh-token');

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:8080/realms/test/protocol/openid-connect/token',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        })
      );
    });
  });
});

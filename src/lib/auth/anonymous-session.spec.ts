import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Anonymous Session Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateAnonymousSessionId', () => {
    it('should generate a unique session ID', () => {
      const { generateAnonymousSessionId } = require('./anonymous-session');

      const id1 = generateAnonymousSessionId();
      const id2 = generateAnonymousSessionId();

      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toBe(id2);
    });

    it('should generate ID with correct format', () => {
      const { generateAnonymousSessionId } = require('./anonymous-session');

      const id = generateAnonymousSessionId();

      expect(id).toMatch(/^anon_[a-z0-9]+$/);
    });
  });

  describe('isAnonymousSessionId', () => {
    it('should return true for anonymous session IDs', () => {
      const { isAnonymousSessionId } = require('./anonymous-session');

      expect(isAnonymousSessionId('anon_abc123')).toBe(true);
      expect(isAnonymousSessionId('anon_xyz789')).toBe(true);
    });

    it('should return false for non-anonymous session IDs', () => {
      const { isAnonymousSessionId } = require('./anonymous-session');

      expect(isAnonymousSessionId('user_123')).toBe(false);
      expect(isAnonymousSessionId('abc123')).toBe(false);
      expect(isAnonymousSessionId('')).toBe(false);
    });
  });

  describe('AnonymousSession', () => {
    it('should create anonymous session with ID', () => {
      const { AnonymousSession } = require('./anonymous-session');

      const session = new AnonymousSession();

      expect(session.id).toBeTruthy();
      expect(session.id).toMatch(/^anon_/);
      expect(session.createdAt).toBeInstanceOf(Date);
    });

    it('should track session expiry', () => {
      const { AnonymousSession } = require('./anonymous-session');

      const session = new AnonymousSession();
      const expiryTime = 7 * 24 * 60 * 60 * 1000; // 7 days

      expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now());
      expect(session.expiresAt.getTime()).toBeLessThan(Date.now() + expiryTime + 1000);
    });

    it('should determine if session is expired', () => {
      const { AnonymousSession } = require('./anonymous-session');

      const session = new AnonymousSession();
      expect(session.isExpired()).toBe(false);

      // Create expired session
      const expiredSession = new AnonymousSession();
      expiredSession.expiresAt = new Date(Date.now() - 1000);
      expect(expiredSession.isExpired()).toBe(true);
    });

    it('should serialize to JSON', () => {
      const { AnonymousSession } = require('./anonymous-session');

      const session = new AnonymousSession();
      const json = session.toJSON();

      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('createdAt');
      expect(json).toHaveProperty('expiresAt');
    });

    it('should deserialize from JSON', () => {
      const { AnonymousSession } = require('./anonymous-session');

      const original = new AnonymousSession();
      const json = original.toJSON();
      const restored = AnonymousSession.fromJSON(json);

      expect(restored.id).toBe(original.id);
      expect(restored.createdAt.getTime()).toBe(original.createdAt.getTime());
      expect(restored.expiresAt.getTime()).toBe(original.expiresAt.getTime());
    });
  });
});

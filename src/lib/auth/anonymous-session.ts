import { randomBytes } from 'crypto';

const ANONYMOUS_SESSION_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Generates a unique anonymous session ID
 */
export function generateAnonymousSessionId(): string {
  const randomPart = randomBytes(16).toString('hex');
  return `anon_${randomPart}`;
}

/**
 * Checks if a session ID is an anonymous session
 */
export function isAnonymousSessionId(sessionId: string): boolean {
  return sessionId.startsWith('anon_');
}

/**
 * Represents an anonymous user session
 */
export class AnonymousSession {
  id: string;
  createdAt: Date;
  expiresAt: Date;

  constructor(id?: string) {
    this.id = id || generateAnonymousSessionId();
    this.createdAt = new Date();
    this.expiresAt = new Date(Date.now() + ANONYMOUS_SESSION_TTL);
  }

  /**
   * Checks if the session is expired
   */
  isExpired(): boolean {
    return Date.now() > this.expiresAt.getTime();
  }

  /**
   * Serializes the session to JSON
   */
  toJSON(): { id: string; createdAt: string; expiresAt: string } {
    return {
      id: this.id,
      createdAt: this.createdAt.toISOString(),
      expiresAt: this.expiresAt.toISOString(),
    };
  }

  /**
   * Deserializes a session from JSON
   */
  static fromJSON(data: { id: string; createdAt: string; expiresAt: string }): AnonymousSession {
    const session = new AnonymousSession(data.id);
    session.createdAt = new Date(data.createdAt);
    session.expiresAt = new Date(data.expiresAt);
    return session;
  }
}

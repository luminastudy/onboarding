import { cookies } from 'next/headers';
import { AnonymousSession } from './anonymous-session';
import { logger } from '@/lib/logger/logger';

const COOKIE_NAME = 'lumina.anonymous-session';

/**
 * Retrieves the anonymous session from cookies
 */
export async function getAnonymousSession(): Promise<AnonymousSession | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(COOKIE_NAME);

    if (!cookie) {
      return null;
    }

    const data = JSON.parse(cookie.value);
    const session = AnonymousSession.fromJSON(data);

    if (session.isExpired()) {
      logger.debug('Anonymous session expired', { sessionId: session.id });
      await clearAnonymousSession();
      return null;
    }

    return session;
  } catch (error) {
    logger.error('Failed to retrieve anonymous session', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return null;
  }
}

/**
 * Sets the anonymous session in cookies
 */
export async function setAnonymousSession(session: AnonymousSession): Promise<void> {
  try {
    const cookieStore = await cookies();
    const value = JSON.stringify(session.toJSON());

    cookieStore.set(COOKIE_NAME, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: session.expiresAt,
    });

    logger.debug('Anonymous session set', { sessionId: session.id });
  } catch (error) {
    logger.error('Failed to set anonymous session', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Clears the anonymous session cookie
 */
export async function clearAnonymousSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    logger.debug('Anonymous session cleared');
  } catch (error) {
    logger.error('Failed to clear anonymous session', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Gets or creates an anonymous session
 */
export async function getOrCreateAnonymousSession(): Promise<AnonymousSession> {
  let session = await getAnonymousSession();

  if (!session) {
    session = new AnonymousSession();
    await setAnonymousSession(session);
    logger.info('New anonymous session created', { sessionId: session.id });
  }

  return session;
}

export { AnonymousSession };

import { getServerSession } from './session';
import { getOrCreateAnonymousSession, AnonymousSession } from './anonymous-cookie';
import { Session } from 'next-auth';

export interface UserSession {
  type: 'authenticated';
  userId: string;
  session: Session;
}

export interface AnonymousUserSession {
  type: 'anonymous';
  sessionId: string;
  session: AnonymousSession;
}

export type OnboardingSession = UserSession | AnonymousUserSession;

/**
 * Detects and returns the appropriate session type (authenticated or anonymous)
 */
export async function detectSession(): Promise<OnboardingSession> {
  const authSession = await getServerSession();

  if (authSession && authSession.user && authSession.user.id) {
    return {
      type: 'authenticated',
      userId: authSession.user.id,
      session: authSession,
    };
  }

  const anonymousSession = await getOrCreateAnonymousSession();

  return {
    type: 'anonymous',
    sessionId: anonymousSession.id,
    session: anonymousSession,
  };
}

/**
 * Checks if the session is authenticated
 */
export function isAuthenticatedSession(
  session: OnboardingSession
): session is UserSession {
  return session.type === 'authenticated';
}

/**
 * Checks if the session is anonymous
 */
export function isAnonymousSession(
  session: OnboardingSession
): session is AnonymousUserSession {
  return session.type === 'anonymous';
}

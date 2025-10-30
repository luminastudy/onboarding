import { auth } from '@/lib/auth/auth';
import { Session } from 'next-auth';

/**
 * Retrieves the current session in server components
 */
export async function getServerSession(): Promise<Session | null> {
  return await auth();
}

/**
 * Requires authentication - throws if no session exists
 */
export async function requireAuth(): Promise<Session> {
  const session = await getServerSession();

  if (!session) {
    throw new Error('Unauthorized');
  }

  return session;
}

/**
 * Checks if a token is expired based on its expiration timestamp
 */
export function isTokenExpired(expiresAt: number | undefined): boolean {
  if (!expiresAt) {
    return true;
  }

  const now = Math.floor(Date.now() / 1000);
  const buffer = 60; // 60 second buffer before actual expiration

  return now >= expiresAt - buffer;
}

/**
 * Gets user ID from session
 */
export async function getUserId(): Promise<string | null> {
  const session = await getServerSession();
  return session?.user?.id || null;
}

/**
 * Checks if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getServerSession();
  return session !== null;
}

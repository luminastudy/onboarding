import { logger } from '@/lib/logger/logger';
import { UserServiceClient } from '@/lib/api/user-service-client';
import { unstable_cache } from 'next/cache';
import type { OnboardingProgress } from '@/lib/api/user-service-types';

/**
 * Cache tags for invalidation
 */
const COMPLETION_CACHE_TAG = 'onboarding-completion';

/**
 * Cached completion status check (5 minute TTL)
 */
const getCachedCompletionStatus = unstable_cache(
  async (userId: string, accessToken: string) => {
    const client = new UserServiceClient(accessToken);
    const status = await client.getCompletionStatus(userId);
    return status?.onboardingCompleted || false;
  },
  ['onboarding-completion-status'],
  {
    revalidate: 300, // 5 minutes
    tags: [COMPLETION_CACHE_TAG],
  }
);

/**
 * Checks if a user has completed the onboarding process
 */
export async function checkOnboardingCompletion(
  userId: string,
  accessToken: string
): Promise<boolean> {
  try {
    return await getCachedCompletionStatus(userId, accessToken);
  } catch (error) {
    logger.error('Error checking onboarding completion', {
      userId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  }
}

/**
 * Marks the onboarding process as complete for a user (idempotent)
 */
export async function markOnboardingComplete(
  userId: string,
  accessToken: string,
  completedData: OnboardingProgress['data']
): Promise<boolean> {
  try {
    const client = new UserServiceClient(accessToken);

    const response = await client.completeOnboarding({
      userId,
      completedData,
    });

    if (!response) {
      return false;
    }

    // Invalidate completion status cache
    await invalidateCompletionCache();

    logger.info('Onboarding marked as complete', {
      userId,
      completedAt: response.status.completedAt,
    });

    return true;
  } catch (error) {
    logger.error('Error marking onboarding complete', {
      userId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  }
}

/**
 * Invalidates the completion status cache
 */
export async function invalidateCompletionCache(): Promise<void> {
  const { revalidateTag } = await import('next/cache');
  revalidateTag(COMPLETION_CACHE_TAG);
}

/**
 * Gets the redirect URL for a user after completing onboarding
 */
export function getPostOnboardingRedirectUrl(): string {
  const clientUrl = process.env.CLIENT_APP_URL || 'http://localhost:5173';
  return clientUrl;
}

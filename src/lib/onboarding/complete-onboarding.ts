'use server';

import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth/session';
import { markOnboardingComplete, getPostOnboardingRedirectUrl } from './completion-check';
import { clearAnonymousSession } from '@/lib/auth/anonymous-cookie';
import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';

/**
 * Server action to complete the onboarding process
 */
export async function completeOnboarding(): Promise<never> {
  try {
    // Require authentication to complete onboarding
    const session = await requireAuth();

    // Load final progress data
    const progressManager = await ProgressManager.create();
    const progress = await progressManager.loadProgress();

    if (!progress) {
      logger.error('No progress data found for completion', { userId: session.user.id });
      throw new Error('No progress data found');
    }

    // Mark onboarding as complete in user service with completion data
    const success = await markOnboardingComplete(
      session.user.id,
      session.accessToken,
      progress.data
    );

    if (!success) {
      logger.error('Failed to complete onboarding', { userId: session.user.id });
      throw new Error('Failed to complete onboarding');
    }

    // Clear progress and anonymous session data
    await progressManager.clearProgress();
    await clearAnonymousSession();

    // Redirect to main application
    const redirectUrl = getPostOnboardingRedirectUrl();
    logger.info('Onboarding completed, redirecting', {
      userId: session.user.id,
      redirectUrl,
    });

    redirect(redirectUrl);
  } catch (error) {
    logger.error('Error in completeOnboarding', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

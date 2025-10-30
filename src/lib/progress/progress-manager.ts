import { UserServiceClient } from '@/lib/api/user-service-client';
import { detectSession, type OnboardingSession } from '@/lib/auth/session-detection';
import type { OnboardingProgress, SaveProgressRequest } from '@/lib/api/user-service-types';
import { logger } from '@/lib/logger/logger';

/**
 * Manages onboarding progress persistence
 */
export class ProgressManager {
  private readonly client: UserServiceClient;
  private readonly session: OnboardingSession;

  private constructor(session: OnboardingSession) {
    this.session = session;

    const accessToken =
      session.type === 'authenticated' ? session.session.accessToken : undefined;

    this.client = new UserServiceClient(accessToken);
  }

  /**
   * Creates a ProgressManager instance with current session
   */
  static async create(): Promise<ProgressManager> {
    const session = await detectSession();
    return new ProgressManager(session);
  }

  /**
   * Gets the session ID for the current user
   */
  getSessionId(): string {
    return this.session.type === 'authenticated'
      ? this.session.userId
      : this.session.sessionId;
  }

  /**
   * Gets the user ID if authenticated
   */
  getUserId(): string | null {
    return this.session.type === 'authenticated' ? this.session.userId : null;
  }

  /**
   * Loads progress from user service
   */
  async loadProgress(): Promise<OnboardingProgress | null> {
    try {
      const sessionId = this.getSessionId();
      const progress = await this.client.getProgress(sessionId);

      if (progress) {
        // Check if progress is expired
        const expiresAt = new Date(progress.expiresAt);
        if (expiresAt < new Date()) {
          logger.info('Progress expired, clearing', { sessionId });
          await this.clearProgress();
          return null;
        }
      }

      return progress;
    } catch (error) {
      logger.error('Failed to load progress', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }

  /**
   * Saves progress to user service
   */
  async saveProgress(
    currentStep: string,
    completedSteps: string[],
    data: OnboardingProgress['data']
  ): Promise<boolean> {
    try {
      const request: SaveProgressRequest = {
        sessionId: this.getSessionId(),
        currentStep,
        completedSteps,
        data,
      };

      // Include userId for authenticated users
      const userId = this.getUserId();
      if (userId) {
        request.userId = userId;
      }

      const success = await this.client.saveProgress(request);

      if (success) {
        logger.debug('Progress saved successfully', {
          sessionId: request.sessionId,
          currentStep,
          completedCount: completedSteps.length,
        });
      }

      return success;
    } catch (error) {
      logger.error('Failed to save progress', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Updates a specific step's data
   */
  async updateStepData(
    step: keyof OnboardingProgress['data'],
    stepData: OnboardingProgress['data'][keyof OnboardingProgress['data']]
  ): Promise<boolean> {
    const progress = await this.loadProgress();

    if (!progress) {
      // Create new progress with this step
      return await this.saveProgress(step, [step], {
        [step]: stepData,
      } as OnboardingProgress['data']);
    }

    // Update existing progress
    const updatedData = {
      ...progress.data,
      [step]: stepData,
    };

    const completedSteps = progress.completedSteps.includes(step)
      ? progress.completedSteps
      : [...progress.completedSteps, step];

    return await this.saveProgress(step, completedSteps, updatedData);
  }

  /**
   * Clears progress from user service
   */
  async clearProgress(): Promise<boolean> {
    try {
      const sessionId = this.getSessionId();
      return await this.client.deleteProgress(sessionId);
    } catch (error) {
      logger.error('Failed to clear progress', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Checks if a step is completed
   */
  async isStepCompleted(step: string): Promise<boolean> {
    const progress = await this.loadProgress();
    return progress?.completedSteps.includes(step) || false;
  }

  /**
   * Gets the current step
   */
  async getCurrentStep(): Promise<string | null> {
    const progress = await this.loadProgress();
    return progress?.currentStep || null;
  }
}

import { logger } from '@/lib/logger/logger';
import { retryWithBackoff } from './retry';
import { CircuitBreaker } from './circuit-breaker';
import type {
  OnboardingProgress,
  SaveProgressRequest,
  ProgressResponse,
  OnboardingStatus,
  CompleteOnboardingRequest,
  CompleteOnboardingResponse,
} from './user-service-types';

const REQUEST_TIMEOUT = 10000; // 10 seconds

/**
 * Client for user-service API operations
 */
export class UserServiceClient {
  private readonly baseUrl: string;
  private readonly accessToken?: string;
  private readonly circuitBreaker: CircuitBreaker;

  constructor(accessToken?: string) {
    const userServiceUrl = process.env.USER_SERVICE_URL;

    if (!userServiceUrl) {
      throw new Error('USER_SERVICE_URL environment variable is not configured');
    }

    this.baseUrl = userServiceUrl;
    this.accessToken = accessToken;

    // Configure circuit breaker: open after 5 failures, retry after 30 seconds
    this.circuitBreaker = new CircuitBreaker({
      threshold: 5,
      timeout: 30000,
    });
  }

  /**
   * Creates headers for API requests
   */
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  /**
   * Makes an HTTP request with retry and circuit breaker
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => { controller.abort(); }, REQUEST_TIMEOUT);

    const fetchFn = async (): Promise<T> => {
      try {
        const response = await fetch(url, {
          ...options,
          headers: this.getHeaders(),
          signal: controller.signal,
        });

        if (!response.ok) {
          const error = {
            status: response.status,
            statusText: response.statusText,
            url,
          };

          logger.warn('API request failed', error);
          throw error;
        }

        return await response.json();
      } finally {
        clearTimeout(timeoutId);
      }
    };

    // Wrap with circuit breaker and retry logic
    return await this.circuitBreaker.execute(() =>
      retryWithBackoff(fetchFn, {
        maxAttempts: 3,
        initialDelay: 1000,
      })
    );
  }

  /**
   * Gets onboarding progress for a session
   */
  async getProgress(sessionId: string): Promise<OnboardingProgress | null> {
    try {
      const response = await this.request<ProgressResponse>(
        `/api/onboarding/progress/${sessionId}`,
        { method: 'GET' }
      );

      return response.progress || null;
    } catch (error) {
      const status = (error as { status?: number }).status;

      if (status === 404) {
        logger.debug('Progress not found', { sessionId });
        return null;
      }

      logger.error('Failed to get progress', {
        sessionId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Saves onboarding progress
   */
  async saveProgress(progress: SaveProgressRequest): Promise<boolean> {
    try {
      await this.request<ProgressResponse>('/api/onboarding/progress', {
        method: 'POST',
        body: JSON.stringify(progress),
      });

      logger.info('Progress saved', {
        sessionId: progress.sessionId,
        currentStep: progress.currentStep,
      });

      return true;
    } catch (error) {
      logger.error('Failed to save progress', {
        sessionId: progress.sessionId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Deletes onboarding progress
   */
  async deleteProgress(sessionId: string): Promise<boolean> {
    try {
      await this.request<ProgressResponse>(
        `/api/onboarding/progress/${sessionId}`,
        { method: 'DELETE' }
      );

      logger.info('Progress deleted', { sessionId });
      return true;
    } catch (error) {
      logger.error('Failed to delete progress', {
        sessionId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Gets onboarding completion status for a user
   */
  async getCompletionStatus(userId: string): Promise<OnboardingStatus | null> {
    try {
      const response = await this.request<OnboardingStatus>(
        `/api/users/${userId}/onboarding-status`,
        { method: 'GET' }
      );

      return response;
    } catch (error) {
      const status = (error as { status?: number }).status;

      if (status === 404) {
        logger.debug('User not found', { userId });
        return null;
      }

      logger.error('Failed to get completion status', {
        userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Marks onboarding as complete (idempotent operation)
   */
  async completeOnboarding(
    request: CompleteOnboardingRequest
  ): Promise<CompleteOnboardingResponse | null> {
    try {
      const response = await this.request<CompleteOnboardingResponse>(
        `/api/users/${request.userId}/onboarding-complete`,
        {
          method: 'POST',
          body: JSON.stringify(request),
        }
      );

      logger.info('Onboarding marked as complete', {
        userId: request.userId,
        completedAt: response.status.completedAt,
      });

      return response;
    } catch (error) {
      logger.error('Failed to mark onboarding complete', {
        userId: request.userId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }
}

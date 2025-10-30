/**
 * Cache configuration for different data types
 */

export const CacheTags = {
  UNIVERSITIES: 'universities',
  DEGREES: 'degrees',
  SUBJECTS: 'subjects',
  USER_PROGRESS: 'user-progress',
  ONBOARDING_STATUS: 'onboarding-status',
} as const;

export const CacheTTL = {
  // Static data - cache for 1 hour
  UNIVERSITIES: 3600,
  DEGREES: 3600,
  SUBJECTS: 3600,

  // Dynamic data - cache for 5 minutes
  USER_PROGRESS: 300,
  ONBOARDING_STATUS: 300,

  // Session data - cache for 1 minute
  SESSION: 60,
} as const;

/**
 * Cache key generators for consistent key naming
 */
export const CacheKeys = {
  universities: () => ['universities', 'all'],
  university: (id: string) => ['university', id],
  degrees: (universityId: string) => ['degrees', universityId],
  degree: (id: string) => ['degree', id],
  subjects: (degreeId: string) => ['subjects', degreeId],
  userProgress: (sessionId: string) => ['user-progress', sessionId],
  onboardingStatus: (userId: string) => ['onboarding-status', userId],
} as const;

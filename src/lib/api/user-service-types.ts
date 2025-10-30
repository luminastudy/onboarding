/**
 * Onboarding progress data
 */
export interface OnboardingProgress {
  userId?: string;
  sessionId: string;
  currentStep: string;
  completedSteps: string[];
  data: {
    welcome?: {
      viewed: boolean;
      timestamp: string;
    };
    goals?: {
      selectedGoals: string[];
      customGoal?: string;
    };
    subjectSelection?: {
      universityId: string;
      universityName: string;
      degreeId: string;
      degreeName: string;
      subjects: {
        id: string;
        name: string;
      }[];
    };
    difficultyAssessment?: {
      subjectDifficulties: Record<string, 'beginner' | 'intermediate' | 'advanced'>;
    };
    learningStyle?: {
      preferredStyle: 'visual' | 'auditory' | 'reading-writing' | 'kinesthetic';
      studyEnvironment: ('quiet' | 'library' | 'home' | 'cafe' | 'outdoors' | 'group')[];
    };
    schedulePreferences?: {
      hoursPerWeek: number;
      preferredDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
      preferredTimes: ('early-morning' | 'morning' | 'afternoon' | 'evening' | 'night' | 'late-night')[];
    };
  };
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

/**
 * API request to save progress
 */
export interface SaveProgressRequest {
  sessionId: string;
  userId?: string;
  currentStep: string;
  completedSteps: string[];
  data: OnboardingProgress['data'];
}

/**
 * API response for progress operations
 */
export interface ProgressResponse {
  success: boolean;
  progress?: OnboardingProgress;
  message?: string;
}

/**
 * Onboarding completion status
 */
export interface OnboardingStatus {
  userId: string;
  onboardingCompleted: boolean;
  completedAt?: string;
}

/**
 * API request to mark onboarding complete
 */
export interface CompleteOnboardingRequest {
  userId: string;
  completedData: OnboardingProgress['data'];
}

/**
 * API response for completion
 */
export interface CompleteOnboardingResponse {
  success: boolean;
  status: OnboardingStatus;
  message?: string;
}

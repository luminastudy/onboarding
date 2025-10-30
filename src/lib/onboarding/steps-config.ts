/**
 * Configuration for onboarding steps
 */

export interface StepConfig {
  id: string;
  title: string;
  description: string;
  path: string;
  order: number;
  optional: boolean;
}

export const ONBOARDING_STEPS: StepConfig[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    description: 'Welcome to Lumina',
    path: '/welcome',
    order: 1,
    optional: false,
  },
  {
    id: 'goals',
    title: 'Your Goals',
    description: 'What do you want to achieve?',
    path: '/goals',
    order: 2,
    optional: false,
  },
  {
    id: 'profile-setup',
    title: 'Profile Setup',
    description: 'Tell us about your studies',
    path: '/profile-setup',
    order: 3,
    optional: false,
  },
  {
    id: 'subject-selection',
    title: 'Select Subjects',
    description: 'Choose subjects to focus on',
    path: '/subject-selection',
    order: 4,
    optional: false,
  },
  {
    id: 'difficulty-assessment',
    title: 'Difficulty Level',
    description: 'Assess your current knowledge',
    path: '/difficulty-assessment',
    order: 5,
    optional: false,
  },
  {
    id: 'learning-style',
    title: 'Learning Style',
    description: 'How do you learn best?',
    path: '/learning-style',
    order: 6,
    optional: true,
  },
  {
    id: 'schedule-preferences',
    title: 'Schedule',
    description: 'Set your study schedule',
    path: '/schedule-preferences',
    order: 7,
    optional: true,
  },
];

/**
 * Gets step by ID
 */
export function getStepById(id: string): StepConfig | null {
  return ONBOARDING_STEPS.find((step) => step.id === id) || null;
}

/**
 * Gets step by path
 */
export function getStepByPath(path: string): StepConfig | null {
  return ONBOARDING_STEPS.find((step) => step.path === path) || null;
}

/**
 * Gets next step
 */
export function getNextStep(currentStepId: string): StepConfig | null {
  const currentStep = getStepById(currentStepId);
  if (!currentStep) {
    return null;
  }

  const nextOrder = currentStep.order + 1;
  return ONBOARDING_STEPS.find((step) => step.order === nextOrder) || null;
}

/**
 * Gets previous step
 */
export function getPreviousStep(currentStepId: string): StepConfig | null {
  const currentStep = getStepById(currentStepId);
  if (!currentStep) {
    return null;
  }

  const previousOrder = currentStep.order - 1;
  return ONBOARDING_STEPS.find((step) => step.order === previousOrder) || null;
}

/**
 * Calculates progress percentage
 */
export function calculateProgress(completedSteps: string[]): number {
  const totalSteps = ONBOARDING_STEPS.length;
  const completedCount = completedSteps.length;
  return Math.round((completedCount / totalSteps) * 100);
}

/**
 * Checks if all required steps are completed
 */
export function areRequiredStepsCompleted(completedSteps: string[]): boolean {
  const requiredSteps = ONBOARDING_STEPS.filter((step) => !step.optional);
  return requiredSteps.every((step) => completedSteps.includes(step.id));
}

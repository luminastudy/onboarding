import { ONBOARDING_STEPS, type StepConfig } from '../onboarding/steps-config';
import { validateStepData, type ValidationResult } from '../validation/validator';
import type { StepId, StepDataMap } from '../validation/schemas';

export interface StepPrerequisite {
  stepId: StepId;
  reason: string;
}

export interface NavigationGuard {
  canNavigate: boolean;
  reason?: string;
  missingPrerequisites?: StepPrerequisite[];
}

export interface ProgressionState {
  completedSteps: string[];
  currentStep: string;
  data: Record<string, unknown>;
}

/**
 * Checks if a step can be accessed based on completed steps
 * @param targetStepId - The step to access
 * @param completedSteps - Array of completed step IDs
 * @returns NavigationGuard with access decision
 */
export function canAccessStep(
  targetStepId: string,
  completedSteps: string[]
): NavigationGuard {
  const targetStep = ONBOARDING_STEPS.find((step) => step.id === targetStepId);

  if (!targetStep) {
    return {
      canNavigate: false,
      reason: `Step "${targetStepId}" does not exist`,
    };
  }

  // Welcome step is always accessible
  if (targetStepId === 'welcome') {
    return { canNavigate: true };
  }

  // Find the previous required step
  const previousSteps = ONBOARDING_STEPS.filter(
    (step) => step.order < targetStep.order && !step.optional
  );

  const missingPrerequisites: StepPrerequisite[] = [];

  for (const prevStep of previousSteps) {
    if (!completedSteps.includes(prevStep.id)) {
      missingPrerequisites.push({
        stepId: prevStep.id as StepId,
        reason: `Step "${prevStep.title}" must be completed first`,
      });
    }
  }

  if (missingPrerequisites.length > 0) {
    return {
      canNavigate: false,
      reason: `Missing required steps: ${missingPrerequisites.map((p) => p.stepId).join(', ')}`,
      missingPrerequisites,
    };
  }

  return { canNavigate: true };
}

/**
 * Checks if a step is unlocked based on progression state
 * @param stepId - The step to check
 * @param state - Current progression state
 * @returns True if step is unlocked
 */
export function isStepUnlocked(stepId: string, state: ProgressionState): boolean {
  const guard = canAccessStep(stepId, state.completedSteps);
  return guard.canNavigate;
}

/**
 * Gets the next available step that can be accessed
 * @param currentStepId - Current step ID
 * @param completedSteps - Array of completed step IDs
 * @returns Next unlocked step or null
 */
export function getNextAvailableStep(
  currentStepId: string,
  completedSteps: string[]
): StepConfig | null {
  const currentStep = ONBOARDING_STEPS.find((step) => step.id === currentStepId);

  if (!currentStep) {
    return null;
  }

  const nextSteps = ONBOARDING_STEPS.filter((step) => step.order > currentStep.order).sort(
    (a, b) => a.order - b.order
  );

  for (const step of nextSteps) {
    // Skip already completed steps
    if (completedSteps.includes(step.id)) {
      continue;
    }

    const guard = canAccessStep(step.id, completedSteps);
    if (guard.canNavigate) {
      return step;
    }
  }

  return null;
}

/**
 * Validates if a step transition is allowed
 * @param fromStepId - Current step
 * @param toStepId - Target step
 * @param state - Current progression state
 * @returns NavigationGuard with transition decision
 */
export function validateStepTransition(
  fromStepId: string,
  toStepId: string,
  state: ProgressionState
): NavigationGuard {
  // Check if target step exists
  const targetStep = ONBOARDING_STEPS.find((step) => step.id === toStepId);

  if (!targetStep) {
    return {
      canNavigate: false,
      reason: `Target step "${toStepId}" does not exist`,
    };
  }

  // Check if target step is unlocked
  const accessGuard = canAccessStep(toStepId, state.completedSteps);

  if (!accessGuard.canNavigate) {
    return accessGuard;
  }

  // Allow backward navigation to any completed step
  if (state.completedSteps.includes(toStepId)) {
    return { canNavigate: true };
  }

  // Allow forward navigation only to the next sequential step
  const fromStep = ONBOARDING_STEPS.find((step) => step.id === fromStepId);

  if (!fromStep) {
    return {
      canNavigate: false,
      reason: `Current step "${fromStepId}" does not exist`,
    };
  }

  // Check if trying to skip steps
  const stepsInBetween = ONBOARDING_STEPS.filter(
    (step) => step.order > fromStep.order && step.order < targetStep.order && !step.optional
  );

  const incompleteSteps = stepsInBetween.filter(
    (step) => !state.completedSteps.includes(step.id)
  );

  if (incompleteSteps.length > 0) {
    return {
      canNavigate: false,
      reason: `Cannot skip steps. Complete: ${incompleteSteps.map((s) => s.title).join(', ')}`,
      missingPrerequisites: incompleteSteps.map((step) => ({
        stepId: step.id as StepId,
        reason: `Step "${step.title}" must be completed`,
      })),
    };
  }

  return { canNavigate: true };
}

/**
 * Validates step entry by checking prerequisites and data requirements
 * @param stepId - The step being entered
 * @param state - Current progression state
 * @returns ValidationResult with entry decision
 */
export function validateStepEntry(
  stepId: StepId,
  state: ProgressionState
): ValidationResult {
  const accessGuard = canAccessStep(stepId, state.completedSteps);

  if (!accessGuard.canNavigate) {
    return {
      success: false,
      error: accessGuard.reason,
    };
  }

  // Check if step has specific data dependencies
  if (stepId === 'subject-selection') {
    const profileData = state.data.subjectSelection as Record<string, unknown> | undefined;

    if (!profileData?.degreeId) {
      return {
        success: false,
        error: 'Profile setup must be completed before selecting subjects',
      };
    }
  }

  if (stepId === 'difficulty-assessment') {
    const subjectData = state.data.subjectSelection as Record<string, unknown> | undefined;

    if (!subjectData || !Array.isArray(subjectData.subjects) || subjectData.subjects.length === 0) {
      return {
        success: false,
        error: 'At least one subject must be selected before difficulty assessment',
      };
    }
  }

  return { success: true };
}

/**
 * Validates step exit by checking if step data is valid
 * @param stepId - The step being exited
 * @param stepData - Data from the step
 * @param allowIncomplete - Whether to allow exiting with incomplete data
 * @returns ValidationResult with exit decision
 */
export function validateStepExit<T extends StepId>(
  stepId: T,
  stepData: unknown,
  allowIncomplete = false
): ValidationResult<StepDataMap[T]> {
  // Optional steps can always be exited
  const step = ONBOARDING_STEPS.find((s) => s.id === stepId);

  if (step && step.optional && allowIncomplete) {
    return { success: true };
  }

  // Validate step data before allowing exit
  const validationResult = validateStepData(stepId, stepData);

  if (!validationResult.success && !allowIncomplete) {
    return {
      success: false,
      error: 'Please complete all required fields before proceeding',
      errors: validationResult.errors,
    };
  }

  return validationResult;
}

/**
 * Gets all unlocked steps in the onboarding flow
 * @param state - Current progression state
 * @returns Array of unlocked step configs
 */
export function getUnlockedSteps(state: ProgressionState): StepConfig[] {
  return ONBOARDING_STEPS.filter((step) => {
    const guard = canAccessStep(step.id, state.completedSteps);
    return guard.canNavigate;
  });
}

/**
 * Calculates which step the user should be on based on progression
 * @param state - Current progression state
 * @returns Recommended step config
 */
export function getRecommendedStep(state: ProgressionState): StepConfig {
  // If no steps completed, start at welcome
  if (state.completedSteps.length === 0) {
    return ONBOARDING_STEPS[0];
  }

  // Find first incomplete required step
  const incompleteStep = ONBOARDING_STEPS.find(
    (step) => !step.optional && !state.completedSteps.includes(step.id)
  );

  if (incompleteStep) {
    return incompleteStep;
  }

  // All required steps complete - return last step
  return ONBOARDING_STEPS[ONBOARDING_STEPS.length - 1];
}

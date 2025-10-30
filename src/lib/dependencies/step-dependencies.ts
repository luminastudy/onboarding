import type { StepId } from '../validation/schemas';
import { ONBOARDING_STEPS } from '../onboarding/steps-config';

export interface StepDependency {
  stepId: StepId;
  type: 'completion' | 'data' | 'field';
  fieldPath?: string;
  reason: string;
}

export interface DependencyCheckResult {
  satisfied: boolean;
  missingDependencies: StepDependency[];
  resolutionPath?: string[];
}

/**
 * Defines data dependencies between steps
 * Maps step IDs to their required data dependencies
 */
const STEP_DATA_DEPENDENCIES: Record<string, StepDependency[]> = {
  'subject-selection': [
    {
      stepId: 'profile-setup',
      type: 'completion',
      reason: 'Profile must be set up to select subjects',
    },
    {
      stepId: 'profile-setup',
      type: 'data',
      fieldPath: 'subjectSelection.degreeId',
      reason: 'Degree must be selected to choose subjects',
    },
  ],
  'difficulty-assessment': [
    {
      stepId: 'subject-selection',
      type: 'completion',
      reason: 'Subjects must be selected before assessing difficulty',
    },
    {
      stepId: 'subject-selection',
      type: 'data',
      fieldPath: 'subjectSelection.subjects',
      reason: 'At least one subject must be selected',
    },
  ],
  'learning-style': [
    {
      stepId: 'difficulty-assessment',
      type: 'completion',
      reason: 'Difficulty must be assessed before learning style',
    },
  ],
  'schedule-preferences': [
    {
      stepId: 'learning-style',
      type: 'completion',
      reason: 'Learning style must be selected before schedule',
    },
  ],
};

/**
 * Checks if all dependencies for a step are satisfied
 * @param stepId - Step to check dependencies for
 * @param completedSteps - Array of completed step IDs
 * @param progressData - Current progress data
 * @returns Dependency check result
 */
export function checkStepDependencies(
  stepId: StepId,
  completedSteps: string[],
  progressData: Record<string, unknown>
): DependencyCheckResult {
  const dependencies = STEP_DATA_DEPENDENCIES[stepId] || [];
  const missingDependencies: StepDependency[] = [];

  for (const dep of dependencies) {
    if (dep.type === 'completion') {
      if (!completedSteps.includes(dep.stepId)) {
        missingDependencies.push(dep);
      }
    } else if (dep.type === 'data' || dep.type === 'field') {
      if (!dep.fieldPath) {
        continue;
      }

      const hasData = checkFieldExists(progressData, dep.fieldPath);

      if (!hasData) {
        missingDependencies.push(dep);
      }
    }
  }

  if (missingDependencies.length > 0) {
    const resolutionPath = calculateResolutionPath(stepId, missingDependencies);
    return {
      satisfied: false,
      missingDependencies,
      resolutionPath,
    };
  }

  return {
    satisfied: true,
    missingDependencies: [],
  };
}

/**
 * Checks if a field exists in the progress data
 * @param data - Progress data
 * @param fieldPath - Dot-separated field path (e.g., 'subjectSelection.degreeId')
 * @returns True if field exists and has a truthy value
 */
function checkFieldExists(data: Record<string, unknown>, fieldPath: string): boolean {
  const parts = fieldPath.split('.');
  let current: unknown = data;

  for (const part of parts) {
    if (typeof current !== 'object' || current === null) {
      return false;
    }

    current = (current as Record<string, unknown>)[part];

    if (current === undefined || current === null) {
      return false;
    }
  }

  // For arrays, check if not empty
  if (Array.isArray(current)) {
    return current.length > 0;
  }

  return true;
}

/**
 * Calculates the resolution path for missing dependencies
 * @param _targetStepId - Target step ID
 * @param missingDependencies - Missing dependencies
 * @returns Array of step IDs to complete in order
 */
function calculateResolutionPath(
  _targetStepId: string,
  missingDependencies: StepDependency[]
): string[] {
  const requiredSteps = new Set<string>();

  // Add all missing dependency steps
  for (const dep of missingDependencies) {
    requiredSteps.add(dep.stepId);

    // Recursively add dependencies of dependencies
    const nestedDeps = STEP_DATA_DEPENDENCIES[dep.stepId] || [];
    for (const nestedDep of nestedDeps) {
      requiredSteps.add(nestedDep.stepId);
    }
  }

  // Sort by step order
  const sortedSteps = Array.from(requiredSteps).sort((a, b) => {
    const stepA = ONBOARDING_STEPS.find((s) => s.id === a);
    const stepB = ONBOARDING_STEPS.find((s) => s.id === b);

    if (!stepA || !stepB) {
      return 0;
    }

    return stepA.order - stepB.order;
  });

  return sortedSteps;
}

/**
 * Gets all dependencies for a step (both direct and transitive)
 * @param stepId - Step to get dependencies for
 * @returns Array of all dependencies
 */
export function getAllDependencies(stepId: StepId): StepDependency[] {
  const allDeps: StepDependency[] = [];
  const visited = new Set<string>();

  function collectDependencies(currentStepId: string): void {
    if (visited.has(currentStepId)) {
      return;
    }

    visited.add(currentStepId);

    const deps = STEP_DATA_DEPENDENCIES[currentStepId] || [];

    for (const dep of deps) {
      allDeps.push(dep);
      collectDependencies(dep.stepId);
    }
  }

  collectDependencies(stepId);

  return allDeps;
}

/**
 * Checks if a step has any dependencies
 * @param stepId - Step to check
 * @returns True if step has dependencies
 */
export function hasDependencies(stepId: StepId): boolean {
  return (STEP_DATA_DEPENDENCIES[stepId] || []).length > 0;
}

/**
 * Gets the immediate dependencies for a step
 * @param stepId - Step to get dependencies for
 * @returns Array of direct dependencies
 */
export function getImmediateDependencies(stepId: StepId): StepDependency[] {
  return STEP_DATA_DEPENDENCIES[stepId] || [];
}

/**
 * Validates all data dependencies are met for the current progress state
 * @param completedSteps - Completed step IDs
 * @param progressData - Progress data
 * @returns Map of step IDs to their dependency check results
 */
export function validateAllDependencies(
  completedSteps: string[],
  progressData: Record<string, unknown>
): Record<string, DependencyCheckResult> {
  const results: Record<string, DependencyCheckResult> = {};

  for (const step of ONBOARDING_STEPS) {
    const result = checkStepDependencies(step.id as StepId, completedSteps, progressData);
    results[step.id] = result;
  }

  return results;
}

/**
 * Gets a human-readable dependency description
 * @param dependency - Dependency to describe
 * @returns Description string
 */
export function describeDependency(dependency: StepDependency): string {
  const stepName =
    ONBOARDING_STEPS.find((s) => s.id === dependency.stepId)?.title || dependency.stepId;

  if (dependency.type === 'completion') {
    return `Complete "${stepName}" step`;
  }

  if (dependency.type === 'data' || dependency.type === 'field') {
    return `${dependency.reason} in "${stepName}" step`;
  }

  return dependency.reason;
}

/**
 * Formats dependency check results into user-friendly messages
 * @param result - Dependency check result
 * @returns Array of message strings
 */
export function formatDependencyMessages(result: DependencyCheckResult): string[] {
  if (result.satisfied) {
    return [];
  }

  const messages: string[] = [];

  for (const dep of result.missingDependencies) {
    messages.push(describeDependency(dep));
  }

  if (result.resolutionPath && result.resolutionPath.length > 0) {
    const pathSteps = result.resolutionPath
      .map((stepId) => ONBOARDING_STEPS.find((s) => s.id === stepId)?.title || stepId)
      .join(' → ');

    messages.push(`Complete these steps in order: ${pathSteps}`);
  }

  return messages;
}

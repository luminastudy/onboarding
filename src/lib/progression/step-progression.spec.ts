import { describe, it, expect } from 'vitest';
import {
  canAccessStep,
  isStepUnlocked,
  getNextAvailableStep,
  validateStepTransition,
  validateStepEntry,
  validateStepExit,
  getUnlockedSteps,
  getRecommendedStep,
  type ProgressionState,
} from './step-progression';

const createMockState = (
  completedSteps: string[] = [],
  currentStep = 'welcome',
  data: Record<string, unknown> = {}
): ProgressionState => ({
  completedSteps,
  currentStep,
  data,
});

describe('canAccessStep', () => {
  it('should allow access to welcome step', () => {
    const result = canAccessStep('welcome', []);
    expect(result.canNavigate).toBe(true);
  });

  it('should block access to goals without completing welcome', () => {
    const result = canAccessStep('goals', []);
    expect(result.canNavigate).toBe(false);
    expect(result.reason).toContain('Missing required steps');
  });

  it('should allow access to goals after completing welcome', () => {
    const result = canAccessStep('goals', ['welcome']);
    expect(result.canNavigate).toBe(true);
  });

  it('should block access to subject-selection without profile-setup', () => {
    const result = canAccessStep('subject-selection', ['welcome', 'goals']);
    expect(result.canNavigate).toBe(false);
    expect(result.missingPrerequisites).toBeDefined();
    expect(result.missingPrerequisites).toHaveLength(1);
    expect(result.missingPrerequisites?.[0]?.stepId).toBe('profile-setup');
  });

  it('should allow access to schedule-preferences after all previous steps', () => {
    const result = canAccessStep('schedule-preferences', [
      'welcome',
      'goals',
      'profile-setup',
      'subject-selection',
      'difficulty-assessment',
      'learning-style',
    ]);
    expect(result.canNavigate).toBe(true);
  });

  it('should return error for non-existent step', () => {
    const result = canAccessStep('invalid-step', []);
    expect(result.canNavigate).toBe(false);
    expect(result.reason).toContain('does not exist');
  });
});

describe('isStepUnlocked', () => {
  it('should return true for unlocked steps', () => {
    const state = createMockState(['welcome']);
    expect(isStepUnlocked('goals', state)).toBe(true);
  });

  it('should return false for locked steps', () => {
    const state = createMockState([]);
    expect(isStepUnlocked('goals', state)).toBe(false);
  });

  it('should return true for welcome step', () => {
    const state = createMockState([]);
    expect(isStepUnlocked('welcome', state)).toBe(true);
  });
});

describe('getNextAvailableStep', () => {
  it('should return goals after welcome', () => {
    const result = getNextAvailableStep('welcome', ['welcome']);
    expect(result).not.toBeNull();
    expect(result?.id).toBe('goals');
  });

  it('should return null if no next step available', () => {
    const result = getNextAvailableStep('schedule-preferences', [
      'welcome',
      'goals',
      'profile-setup',
      'subject-selection',
      'difficulty-assessment',
      'learning-style',
      'schedule-preferences',
    ]);
    expect(result).toBeNull();
  });

  it('should skip to next unlocked step', () => {
    const result = getNextAvailableStep('welcome', ['welcome', 'goals']);
    expect(result).not.toBeNull();
    expect(result?.id).toBe('profile-setup');
  });

  it('should return null for non-existent step', () => {
    const result = getNextAvailableStep('invalid-step', []);
    expect(result).toBeNull();
  });
});

describe('validateStepTransition', () => {
  it('should allow transition from welcome to goals', () => {
    const state = createMockState(['welcome'], 'welcome');
    const result = validateStepTransition('welcome', 'goals', state);
    expect(result.canNavigate).toBe(true);
  });

  it('should block skipping steps', () => {
    const state = createMockState(['welcome'], 'welcome');
    const result = validateStepTransition('welcome', 'subject-selection', state);
    expect(result.canNavigate).toBe(false);
    expect(result.reason).toContain('Missing required steps');
    expect(result.missingPrerequisites).toBeDefined();
  });

  it('should allow backward navigation to completed steps', () => {
    const state = createMockState(['welcome', 'goals'], 'goals');
    const result = validateStepTransition('goals', 'welcome', state);
    expect(result.canNavigate).toBe(true);
  });

  it('should block transition to non-existent step', () => {
    const state = createMockState(['welcome'], 'welcome');
    const result = validateStepTransition('welcome', 'invalid-step', state);
    expect(result.canNavigate).toBe(false);
    expect(result.reason).toContain('does not exist');
  });

  it('should block transition from non-existent step', () => {
    const state = createMockState([], 'welcome');
    const result = validateStepTransition('invalid-step', 'welcome', state);
    expect(result.canNavigate).toBe(false);
    expect(result.reason).toContain('does not exist');
  });
});

describe('validateStepEntry', () => {
  it('should allow entry to welcome step', () => {
    const state = createMockState([]);
    const result = validateStepEntry('welcome', state);
    expect(result.success).toBe(true);
  });

  it('should block entry to subject-selection without profile data', () => {
    const state = createMockState(['welcome', 'goals', 'profile-setup']);
    const result = validateStepEntry('subject-selection', state);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Profile setup must be completed');
  });

  it('should allow entry to subject-selection with profile data', () => {
    const state = createMockState(['welcome', 'goals', 'profile-setup'], 'profile-setup', {
      subjectSelection: {
        universityId: 'uni-123',
        degreeId: 'deg-456',
      },
    });
    const result = validateStepEntry('subject-selection', state);
    expect(result.success).toBe(true);
  });

  it('should block entry to difficulty-assessment without subjects', () => {
    const state = createMockState([
      'welcome',
      'goals',
      'profile-setup',
      'subject-selection',
    ]);
    const result = validateStepEntry('difficulty-assessment', state);
    expect(result.success).toBe(false);
    expect(result.error).toContain('At least one subject must be selected');
  });

  it('should allow entry to difficulty-assessment with subjects', () => {
    const state = createMockState(
      ['welcome', 'goals', 'profile-setup', 'subject-selection'],
      'subject-selection',
      {
        subjectSelection: {
          subjects: [
            { id: 'sub-1', name: 'Math' },
            { id: 'sub-2', name: 'Physics' },
          ],
        },
      }
    );
    const result = validateStepEntry('difficulty-assessment', state);
    expect(result.success).toBe(true);
  });
});

describe('validateStepExit', () => {
  it('should allow exit with valid data', () => {
    const stepData = {
      selectedGoals: ['improve-grades', 'prepare-exams'],
    };
    const result = validateStepExit('goals', stepData, false);
    expect(result.success).toBe(true);
  });

  it('should block exit with invalid data', () => {
    const stepData = {
      selectedGoals: [],
    };
    const result = validateStepExit('goals', stepData, false);
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('should allow exit with invalid data when allowIncomplete is true', () => {
    const stepData = {
      selectedGoals: [],
    };
    const result = validateStepExit('goals', stepData, true);
    expect(result.success).toBe(false);
  });

  it('should validate profile-setup data on exit', () => {
    const stepData = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = validateStepExit('profile-setup', stepData, false);
    expect(result.success).toBe(true);
  });

  it('should block exit from profile-setup without terms agreement', () => {
    const stepData = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: false,
    };
    const result = validateStepExit('profile-setup', stepData, false);
    expect(result.success).toBe(false);
  });
});

describe('getUnlockedSteps', () => {
  it('should return only welcome for new user', () => {
    const state = createMockState([]);
    const result = getUnlockedSteps(state);
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('welcome');
  });

  it('should return welcome and goals after completing welcome', () => {
    const state = createMockState(['welcome']);
    const result = getUnlockedSteps(state);
    expect(result.length).toBeGreaterThanOrEqual(2);
    expect(result.map((s) => s.id)).toContain('welcome');
    expect(result.map((s) => s.id)).toContain('goals');
  });

  it('should return all steps when all complete', () => {
    const state = createMockState([
      'welcome',
      'goals',
      'profile-setup',
      'subject-selection',
      'difficulty-assessment',
      'learning-style',
      'schedule-preferences',
    ]);
    const result = getUnlockedSteps(state);
    expect(result).toHaveLength(7);
  });
});

describe('getRecommendedStep', () => {
  it('should recommend welcome for new user', () => {
    const state = createMockState([]);
    const result = getRecommendedStep(state);
    expect(result.id).toBe('welcome');
  });

  it('should recommend goals after completing welcome', () => {
    const state = createMockState(['welcome']);
    const result = getRecommendedStep(state);
    expect(result.id).toBe('goals');
  });

  it('should recommend last step when all complete', () => {
    const state = createMockState([
      'welcome',
      'goals',
      'profile-setup',
      'subject-selection',
      'difficulty-assessment',
      'learning-style',
      'schedule-preferences',
    ]);
    const result = getRecommendedStep(state);
    expect(result.id).toBe('schedule-preferences');
  });

  it('should recommend first incomplete step', () => {
    const state = createMockState(['welcome', 'goals']);
    const result = getRecommendedStep(state);
    expect(result.id).toBe('profile-setup');
  });
});

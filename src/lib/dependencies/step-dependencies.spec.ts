import { describe, it, expect } from 'vitest';
import {
  checkStepDependencies,
  getAllDependencies,
  hasDependencies,
  getImmediateDependencies,
  validateAllDependencies,
  describeDependency,
  formatDependencyMessages,
  type StepDependency,
} from './step-dependencies';

describe('checkStepDependencies', () => {
  it('should pass for welcome step with no dependencies', () => {
    const result = checkStepDependencies('welcome', [], {});

    expect(result.satisfied).toBe(true);
    expect(result.missingDependencies).toHaveLength(0);
  });

  it('should fail for subject-selection without profile-setup', () => {
    const result = checkStepDependencies('subject-selection', [], {});

    expect(result.satisfied).toBe(false);
    expect(result.missingDependencies.length).toBeGreaterThan(0);
    expect(result.missingDependencies.some((d) => d.stepId === 'profile-setup')).toBe(true);
  });

  it('should pass for subject-selection with completed profile-setup and degree data', () => {
    const progressData = {
      subjectSelection: {
        universityId: 'uni-123',
        degreeId: 'deg-456',
      },
    };

    const result = checkStepDependencies('subject-selection', ['profile-setup'], progressData);

    expect(result.satisfied).toBe(true);
  });

  it('should fail for subject-selection without degree data', () => {
    const progressData = {
      subjectSelection: {
        universityId: 'uni-123',
      },
    };

    const result = checkStepDependencies('subject-selection', ['profile-setup'], progressData);

    expect(result.satisfied).toBe(false);
    expect(
      result.missingDependencies.some((d) => d.fieldPath === 'subjectSelection.degreeId')
    ).toBe(true);
  });

  it('should fail for difficulty-assessment without subjects', () => {
    const progressData = {
      subjectSelection: {
        subjects: [],
      },
    };

    const result = checkStepDependencies(
      'difficulty-assessment',
      ['subject-selection'],
      progressData
    );

    expect(result.satisfied).toBe(false);
    expect(
      result.missingDependencies.some((d) => d.fieldPath === 'subjectSelection.subjects')
    ).toBe(true);
  });

  it('should pass for difficulty-assessment with subjects', () => {
    const progressData = {
      subjectSelection: {
        subjects: [
          { id: 'sub-1', name: 'Math' },
          { id: 'sub-2', name: 'Physics' },
        ],
      },
    };

    const result = checkStepDependencies(
      'difficulty-assessment',
      ['subject-selection'],
      progressData
    );

    expect(result.satisfied).toBe(true);
  });

  it('should provide resolution path for missing dependencies', () => {
    const result = checkStepDependencies('difficulty-assessment', [], {});

    expect(result.satisfied).toBe(false);
    expect(result.resolutionPath).toBeDefined();
    expect(result.resolutionPath?.length).toBeGreaterThan(0);
  });
});

describe('getAllDependencies', () => {
  it('should return empty array for welcome step', () => {
    const result = getAllDependencies('welcome');

    expect(result).toHaveLength(0);
  });

  it('should return direct dependencies for subject-selection', () => {
    const result = getAllDependencies('subject-selection');

    expect(result.length).toBeGreaterThan(0);
    expect(result.some((d) => d.stepId === 'profile-setup')).toBe(true);
  });

  it('should return transitive dependencies for difficulty-assessment', () => {
    const result = getAllDependencies('difficulty-assessment');

    expect(result.length).toBeGreaterThan(0);
    // Should include both subject-selection and its dependencies
    expect(result.some((d) => d.stepId === 'subject-selection')).toBe(true);
  });

  it('should include all dependencies including multiple dependencies for same step', () => {
    const result = getAllDependencies('schedule-preferences');

    // Schedule-preferences depends on learning-style, which depends on difficulty-assessment,
    // which depends on subject-selection, which has multiple dependencies on profile-setup
    expect(result.length).toBeGreaterThan(0);

    // Check that we have the expected dependency chain
    const stepIds = result.map((d) => d.stepId);
    expect(stepIds.includes('learning-style')).toBe(true);
    expect(stepIds.includes('difficulty-assessment')).toBe(true);
    expect(stepIds.includes('subject-selection')).toBe(true);
    expect(stepIds.includes('profile-setup')).toBe(true);
  });
});

describe('hasDependencies', () => {
  it('should return false for welcome step', () => {
    expect(hasDependencies('welcome')).toBe(false);
  });

  it('should return false for goals step', () => {
    expect(hasDependencies('goals')).toBe(false);
  });

  it('should return true for subject-selection', () => {
    expect(hasDependencies('subject-selection')).toBe(true);
  });

  it('should return true for difficulty-assessment', () => {
    expect(hasDependencies('difficulty-assessment')).toBe(true);
  });
});

describe('getImmediateDependencies', () => {
  it('should return empty array for steps without dependencies', () => {
    const result = getImmediateDependencies('welcome');

    expect(result).toHaveLength(0);
  });

  it('should return only direct dependencies', () => {
    const result = getImmediateDependencies('subject-selection');

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((d) => d.stepId === 'profile-setup')).toBe(true);
  });

  it('should not include transitive dependencies', () => {
    const result = getImmediateDependencies('difficulty-assessment');

    // Should only include subject-selection, not profile-setup
    expect(result.every((d) => d.stepId === 'subject-selection')).toBe(true);
  });
});

describe('validateAllDependencies', () => {
  it('should validate all steps', () => {
    const result = validateAllDependencies([], {});

    expect(Object.keys(result).length).toBeGreaterThan(0);
    expect(result.welcome).toBeDefined();
    expect(result.goals).toBeDefined();
  });

  it('should mark satisfied dependencies correctly', () => {
    const progressData = {
      subjectSelection: {
        universityId: 'uni-123',
        degreeId: 'deg-456',
        subjects: [{ id: 'sub-1', name: 'Math' }],
      },
    };

    const result = validateAllDependencies(
      ['welcome', 'goals', 'profile-setup', 'subject-selection'],
      progressData
    );

    expect(result.welcome?.satisfied).toBe(true);
    expect(result['profile-setup']?.satisfied).toBe(true);
    expect(result['subject-selection']?.satisfied).toBe(true);
    expect(result['difficulty-assessment']?.satisfied).toBe(true);
  });

  it('should mark unsatisfied dependencies correctly', () => {
    const result = validateAllDependencies([], {});

    expect(result['subject-selection']?.satisfied).toBe(false);
    expect(result['difficulty-assessment']?.satisfied).toBe(false);
  });
});

describe('describeDependency', () => {
  it('should describe completion dependency', () => {
    const dep: StepDependency = {
      stepId: 'profile-setup',
      type: 'completion',
      reason: 'Profile must be set up',
    };

    const result = describeDependency(dep);

    expect(result).toContain('Profile Setup');
    expect(result).toContain('Complete');
  });

  it('should describe data dependency', () => {
    const dep: StepDependency = {
      stepId: 'subject-selection',
      type: 'data',
      fieldPath: 'subjectSelection.subjects',
      reason: 'At least one subject must be selected',
    };

    const result = describeDependency(dep);

    expect(result).toContain('At least one subject must be selected');
    expect(result).toContain('Select Subjects');
  });

  it('should handle unknown step ID gracefully', () => {
    const dep: StepDependency = {
      stepId: 'unknown-step' as never,
      type: 'completion',
      reason: 'Unknown step required',
    };

    const result = describeDependency(dep);

    expect(result).toBeDefined();
    expect(result.length).toBeGreaterThan(0);
  });
});

describe('formatDependencyMessages', () => {
  it('should return empty array for satisfied dependencies', () => {
    const result = formatDependencyMessages({
      satisfied: true,
      missingDependencies: [],
    });

    expect(result).toHaveLength(0);
  });

  it('should format missing dependencies', () => {
    const missingDeps: StepDependency[] = [
      {
        stepId: 'profile-setup',
        type: 'completion',
        reason: 'Profile must be set up',
      },
      {
        stepId: 'subject-selection',
        type: 'data',
        fieldPath: 'subjectSelection.subjects',
        reason: 'At least one subject must be selected',
      },
    ];

    const result = formatDependencyMessages({
      satisfied: false,
      missingDependencies: missingDeps,
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.some((msg) => msg.includes('Profile Setup'))).toBe(true);
    expect(result.some((msg) => msg.includes('Select Subjects'))).toBe(true);
  });

  it('should include resolution path when provided', () => {
    const result = formatDependencyMessages({
      satisfied: false,
      missingDependencies: [
        {
          stepId: 'profile-setup',
          type: 'completion',
          reason: 'Profile must be set up',
        },
      ],
      resolutionPath: ['welcome', 'goals', 'profile-setup'],
    });

    expect(result.some((msg) => msg.includes('Complete these steps in order'))).toBe(true);
    expect(result.some((msg) => msg.includes('→'))).toBe(true);
  });

  it('should handle empty resolution path', () => {
    const result = formatDependencyMessages({
      satisfied: false,
      missingDependencies: [
        {
          stepId: 'profile-setup',
          type: 'completion',
          reason: 'Profile must be set up',
        },
      ],
      resolutionPath: [],
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((msg) => !msg.includes('Complete these steps in order'))).toBe(true);
  });
});

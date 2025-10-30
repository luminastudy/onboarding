import { describe, it, expect } from 'vitest';
import {
  validateStepData,
  validateFields,
  isStepDataValid,
  validateRequiredFields,
} from './validator';

describe('validateStepData', () => {
  it('should validate correct goals data', () => {
    const data = {
      selectedGoals: ['improve-grades', 'prepare-exams'],
      customGoal: 'Learn AI',
    };
    const result = validateStepData('goals', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
    expect(result.errors).toBeUndefined();
  });

  it('should return errors for invalid goals data', () => {
    const data = {
      selectedGoals: [],
    };
    const result = validateStepData('goals', data);

    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
    expect(result.errors).toBeDefined();
    expect(result.errors).toHaveLength(1);
    expect(result.errors?.[0]?.field).toBe('selectedGoals');
    expect(result.errors?.[0]?.message).toBe('Please select at least one goal');
  });

  it('should validate correct profile setup data', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = validateStepData('profile-setup', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should return errors for missing required fields', () => {
    const data = {
      universityId: '',
      universityName: '',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = validateStepData('profile-setup', data);

    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
  });

  it('should return error for unknown step', () => {
    const data = { test: 'data' };
    const result = validateStepData('unknown-step' as never, data);

    expect(result.success).toBe(false);
    expect(result.error).toBe('Unknown step: unknown-step');
  });

  it('should validate schedule preferences with valid hours', () => {
    const data = {
      hoursPerWeek: 15,
      preferredDays: ['monday', 'wednesday'],
      preferredTimes: ['morning', 'afternoon'],
    };
    const result = validateStepData('schedule-preferences', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should reject schedule preferences with invalid hours', () => {
    const data = {
      hoursPerWeek: 0,
      preferredDays: ['monday'],
      preferredTimes: ['morning'],
    };
    const result = validateStepData('schedule-preferences', data);

    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors?.[0]?.field).toBe('hoursPerWeek');
  });

  it('should validate learning style data', () => {
    const data = {
      preferredStyle: 'visual',
      studyEnvironment: ['library', 'home'],
    };
    const result = validateStepData('learning-style', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should validate subject selection with multiple subjects', () => {
    const data = {
      subjects: [
        { id: 'sub-1', name: 'Math', credits: 5 },
        { id: 'sub-2', name: 'Physics', credits: 4 },
      ],
    };
    const result = validateStepData('subject-selection', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should reject subject selection with empty array', () => {
    const data = {
      subjects: [],
    };
    const result = validateStepData('subject-selection', data);

    expect(result.success).toBe(false);
    expect(result.errors?.[0]?.message).toBe('Please select at least one subject');
  });
});

describe('validateFields', () => {
  it('should validate individual fields correctly', () => {
    const data = {
      selectedGoals: ['improve-grades'],
      customGoal: 'Test goal',
    };
    const result = validateFields('goals', data);

    expect(result.selectedGoals).toBeNull();
    expect(result.customGoal).toBeNull();
  });

  it('should return errors for invalid fields', () => {
    const data = {
      selectedGoals: [],
    };
    const result = validateFields('goals', data);

    expect(result.selectedGoals).not.toBeNull();
    expect(result.selectedGoals?.message).toBe('Please select at least one goal');
  });

  it('should validate partial data', () => {
    const data = {
      hoursPerWeek: 10,
    };
    const result = validateFields('schedule-preferences', data);

    expect(result.hoursPerWeek).toBeNull();
  });

  it('should return empty object for unknown step', () => {
    const data = { test: 'data' };
    const result = validateFields('unknown-step' as never, data);

    expect(result).toEqual({});
  });

  it('should validate multiple fields with mixed validity', () => {
    const data = {
      hoursPerWeek: 5,
      preferredDays: [],
      preferredTimes: ['morning'],
    };
    const result = validateFields('schedule-preferences', data);

    expect(result.hoursPerWeek).toBeNull();
    expect(result.preferredDays).not.toBeNull();
    expect(result.preferredTimes).toBeNull();
  });
});

describe('isStepDataValid', () => {
  it('should return true for valid data', () => {
    const data = {
      selectedGoals: ['improve-grades'],
    };
    const result = isStepDataValid('goals', data);

    expect(result).toBe(true);
  });

  it('should return false for invalid data', () => {
    const data = {
      selectedGoals: [],
    };
    const result = isStepDataValid('goals', data);

    expect(result).toBe(false);
  });

  it('should return true for valid profile setup', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = isStepDataValid('profile-setup', data);

    expect(result).toBe(true);
  });

  it('should return false for invalid profile setup', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: false,
    };
    const result = isStepDataValid('profile-setup', data);

    expect(result).toBe(false);
  });
});

describe('validateRequiredFields', () => {
  it('should validate that all required fields are present', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = validateRequiredFields('profile-setup', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should return error for missing required fields', () => {
    const data = {
      universityId: '',
      universityName: '',
      degreeId: '',
      degreeName: '',
      agreedToTerms: false,
    };
    const result = validateRequiredFields('profile-setup', data);

    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
    expect(result.errors).toBeDefined();
  });

  it('should return error for null data', () => {
    const result = validateRequiredFields('goals', null);

    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid data format');
  });

  it('should return error for non-object data', () => {
    const result = validateRequiredFields('goals', 'string data');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Invalid data format');
  });

  it('should identify missing goals', () => {
    const data = {
      selectedGoals: [],
    };
    const result = validateRequiredFields('goals', data);

    expect(result.success).toBe(false);
    expect(result.error).toContain('selectedGoals');
  });

  it('should validate complete schedule preferences', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: ['monday', 'wednesday'],
      preferredTimes: ['morning', 'afternoon'],
    };
    const result = validateRequiredFields('schedule-preferences', data);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
  });

  it('should identify missing schedule fields', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: [],
      preferredTimes: [],
    };
    const result = validateRequiredFields('schedule-preferences', data);

    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThanOrEqual(1);
  });
});

import { describe, it, expect } from 'vitest';
import {
  sanitizeData,
  transformForStorage,
  transformFromStorage,
  applyMigrations,
  mergeStepData,
  serializeProgressData,
  deserializeProgressData,
  extractStepData,
  validateStorageStructure,
  type StorageFormat,
} from './data-transformer';
import type { GoalsStepData, ProfileSetupData } from '../validation/schemas';

describe('sanitizeData', () => {
  it('should remove null and undefined values', () => {
    const data = {
      field1: 'value',
      field2: null,
      field3: undefined,
      field4: 0,
    };

    const result = sanitizeData(data);

    expect(result.field1).toBe('value');
    expect(result.field2).toBeUndefined();
    expect(result.field3).toBeUndefined();
    expect(result.field4).toBe(0);
  });

  it('should trim strings', () => {
    const data = {
      name: '  John Doe  ',
      email: 'test@example.com  ',
    };

    const result = sanitizeData(data);

    expect(result.name).toBe('John Doe');
    expect(result.email).toBe('test@example.com');
  });

  it('should handle nested objects', () => {
    const data = {
      user: {
        name: '  Alice  ',
        age: 30,
      },
    };

    const result = sanitizeData(data);

    expect((result.user as Record<string, unknown>).name).toBe('Alice');
    expect((result.user as Record<string, unknown>).age).toBe(30);
  });

  it('should handle arrays', () => {
    const data = {
      items: ['  item1  ', 'item2', { name: '  nested  ' }],
    };

    const result = sanitizeData(data);

    expect(Array.isArray(result.items)).toBe(true);
    expect((result.items as unknown[])[0]).toBe('item1');
    expect((result.items as unknown[])[1]).toBe('item2');
    expect(((result.items as unknown[])[2] as Record<string, unknown>).name).toBe('nested');
  });
});

describe('transformForStorage', () => {
  it('should transform goals data for storage', () => {
    const goalsData: GoalsStepData = {
      selectedGoals: ['improve-grades', 'prepare-exams'],
      customGoal: 'Learn AI',
    };

    const result = transformForStorage('goals', goalsData);

    expect(result.version).toBe(1);
    expect(result.timestamp).toBeDefined();
    expect(result.data.goals).toEqual({
      selectedGoals: ['improve-grades', 'prepare-exams'],
      customGoal: 'Learn AI',
    });
  });

  it('should include timestamp in ISO format', () => {
    const goalsData: GoalsStepData = {
      selectedGoals: ['improve-grades'],
    };

    const result = transformForStorage('goals', goalsData);

    expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it('should sanitize data during transformation', () => {
    const goalsData: GoalsStepData = {
      selectedGoals: ['improve-grades'],
      customGoal: '  Learn AI  ',
    };

    const result = transformForStorage('goals', goalsData);

    expect((result.data.goals as Record<string, unknown>).customGoal).toBe('Learn AI');
  });
});

describe('transformFromStorage', () => {
  it('should transform versioned storage data back to step data', () => {
    const storageData: StorageFormat = {
      version: 1,
      timestamp: '2025-10-29T00:00:00Z',
      data: {
        goals: {
          selectedGoals: ['improve-grades'],
          customGoal: 'Test goal',
        },
      },
    };

    const result = transformFromStorage('goals', storageData);

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      selectedGoals: ['improve-grades'],
      customGoal: 'Test goal',
    });
  });

  it('should handle direct data format for backward compatibility', () => {
    const legacyData = {
      goals: {
        selectedGoals: ['improve-grades'],
      },
    };

    const result = transformFromStorage('goals', legacyData);

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      selectedGoals: ['improve-grades'],
    });
  });

  it('should return error when step data not found', () => {
    const storageData: StorageFormat = {
      version: 1,
      timestamp: '2025-10-29T00:00:00Z',
      data: {},
    };

    const result = transformFromStorage('goals', storageData);

    expect(result.success).toBe(false);
    expect(result.error).toContain('No data found');
  });

  it('should handle transformation errors gracefully', () => {
    const invalidData = null;

    const result = transformFromStorage('goals', invalidData as never);

    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });
});

describe('applyMigrations', () => {
  it('should return data unchanged for same version', () => {
    const data = { test: 'value' };
    const result = applyMigrations(data, 1, 1);

    expect(result).toEqual(data);
  });

  it('should handle forward migrations', () => {
    const data = { test: 'value' };
    const result = applyMigrations(data, 0, 1);

    expect(result).toBeDefined();
  });

  it('should apply multiple migrations sequentially', () => {
    const data = { test: 'value' };
    const result = applyMigrations(data, 0, 2);

    expect(result).toBeDefined();
  });
});

describe('mergeStepData', () => {
  it('should merge new step data with existing data', () => {
    const existingData = {
      welcome: { viewed: true },
    };

    const goalsData: GoalsStepData = {
      selectedGoals: ['improve-grades'],
    };

    const result = mergeStepData(existingData, 'goals', goalsData);

    expect(result.welcome).toEqual({ viewed: true });
    expect(result.goals).toEqual({ selectedGoals: ['improve-grades'] });
  });

  it('should overwrite existing step data', () => {
    const existingData = {
      goals: { selectedGoals: ['old-goal'] },
    };

    const goalsData: GoalsStepData = {
      selectedGoals: ['new-goal'],
    };

    const result = mergeStepData(existingData, 'goals', goalsData);

    expect(result.goals).toEqual({ selectedGoals: ['new-goal'] });
  });

  it('should sanitize data during merge', () => {
    const existingData = {};

    const goalsData: GoalsStepData = {
      selectedGoals: ['improve-grades'],
      customGoal: '  Trimmed Goal  ',
    };

    const result = mergeStepData(existingData, 'goals', goalsData);

    expect((result.goals as Record<string, unknown>).customGoal).toBe('Trimmed Goal');
  });
});

describe('serializeProgressData', () => {
  it('should serialize data to JSON string', () => {
    const data = {
      goals: { selectedGoals: ['improve-grades'] },
      welcome: { viewed: true },
    };

    const result = serializeProgressData(data);

    expect(typeof result).toBe('string');
    expect(JSON.parse(result)).toEqual(data);
  });

  it('should handle empty data', () => {
    const data = {};
    const result = serializeProgressData(data);

    expect(result).toBe('{}');
  });

  it('should handle nested data', () => {
    const data = {
      profile: {
        university: { id: '123', name: 'Test' },
      },
    };

    const result = serializeProgressData(data);
    const parsed = JSON.parse(result);

    expect(parsed.profile.university).toEqual({ id: '123', name: 'Test' });
  });
});

describe('deserializeProgressData', () => {
  it('should deserialize JSON string to data', () => {
    const jsonString = '{"goals":{"selectedGoals":["improve-grades"]}}';
    const result = deserializeProgressData(jsonString);

    expect(result).toEqual({
      goals: { selectedGoals: ['improve-grades'] },
    });
  });

  it('should throw error for invalid JSON', () => {
    const invalidJson = '{invalid json}';

    expect(() => deserializeProgressData(invalidJson)).toThrow();
  });

  it('should throw error for non-object JSON', () => {
    const primitiveJson = '"string value"';

    expect(() => deserializeProgressData(primitiveJson)).toThrow('Invalid progress data format');
  });

  it('should handle empty object', () => {
    const result = deserializeProgressData('{}');

    expect(result).toEqual({});
  });
});

describe('extractStepData', () => {
  it('should extract step data from progress data', () => {
    const progressData = {
      welcome: { viewed: true },
      goals: { selectedGoals: ['improve-grades'] },
    };

    const result = extractStepData(progressData, 'goals');

    expect(result).toEqual({ selectedGoals: ['improve-grades'] });
  });

  it('should return null for missing step data', () => {
    const progressData = {
      welcome: { viewed: true },
    };

    const result = extractStepData(progressData, 'goals');

    expect(result).toBeNull();
  });

  it('should handle complex step data', () => {
    const profileData: ProfileSetupData = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };

    const progressData = {
      'profile-setup': profileData,
    };

    const result = extractStepData(progressData, 'profile-setup');

    expect(result).toEqual(profileData);
  });
});

describe('validateStorageStructure', () => {
  it('should return true for valid object', () => {
    const data = { test: 'value' };

    expect(validateStorageStructure(data)).toBe(true);
  });

  it('should return false for null', () => {
    expect(validateStorageStructure(null)).toBe(false);
  });

  it('should return false for undefined', () => {
    expect(validateStorageStructure(undefined)).toBe(false);
  });

  it('should return false for primitives', () => {
    expect(validateStorageStructure('string')).toBe(false);
    expect(validateStorageStructure(123)).toBe(false);
    expect(validateStorageStructure(true)).toBe(false);
  });

  it('should return true for empty object', () => {
    expect(validateStorageStructure({})).toBe(true);
  });

  it('should return true for arrays', () => {
    expect(validateStorageStructure([])).toBe(true);
  });
});

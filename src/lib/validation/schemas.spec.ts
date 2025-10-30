import { describe, it, expect } from 'vitest';
import {
  WelcomeStepSchema,
  GoalsStepSchema,
  ProfileSetupSchema,
  SubjectSelectionSchema,
  DifficultyAssessmentSchema,
  LearningStyleSchema,
  SchedulePreferencesSchema,
} from './schemas';

describe('WelcomeStepSchema', () => {
  it('should validate valid welcome step data', () => {
    const data = { viewed: true };
    const result = WelcomeStepSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject invalid viewed value', () => {
    const data = { viewed: 'yes' };
    const result = WelcomeStepSchema.safeParse(data);
    expect(result.success).toBe(false);
  });
});

describe('GoalsStepSchema', () => {
  it('should validate valid goals data', () => {
    const data = {
      selectedGoals: ['improve-grades', 'prepare-exams'],
      customGoal: 'Learn advanced mathematics',
    };
    const result = GoalsStepSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject empty goals array', () => {
    const data = { selectedGoals: [] };
    const result = GoalsStepSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Please select at least one goal');
    }
  });

  it('should reject too many goals', () => {
    const data = {
      selectedGoals: Array(11).fill('goal'),
    };
    const result = GoalsStepSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Maximum 10 goals allowed');
    }
  });

  it('should validate without custom goal', () => {
    const data = {
      selectedGoals: ['improve-grades'],
    };
    const result = GoalsStepSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject custom goal over 200 characters', () => {
    const data = {
      selectedGoals: ['improve-grades'],
      customGoal: 'x'.repeat(201),
    };
    const result = GoalsStepSchema.safeParse(data);
    expect(result.success).toBe(false);
  });
});

describe('ProfileSetupSchema', () => {
  it('should validate valid profile setup data', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = ProfileSetupSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject missing university', () => {
    const data = {
      universityId: '',
      universityName: '',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: true,
    };
    const result = ProfileSetupSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should reject missing degree', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: '',
      degreeName: '',
      agreedToTerms: true,
    };
    const result = ProfileSetupSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should reject if terms not agreed', () => {
    const data = {
      universityId: 'uni-123',
      universityName: 'Test University',
      degreeId: 'deg-456',
      degreeName: 'Computer Science',
      agreedToTerms: false,
    };
    const result = ProfileSetupSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe(
        'You must agree to the terms and conditions'
      );
    }
  });
});

describe('SubjectSelectionSchema', () => {
  it('should validate valid subject selection', () => {
    const data = {
      subjects: [
        { id: 'sub-1', name: 'Mathematics', credits: 5 },
        { id: 'sub-2', name: 'Physics', credits: 4 },
      ],
    };
    const result = SubjectSelectionSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject empty subjects array', () => {
    const data = { subjects: [] };
    const result = SubjectSelectionSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Please select at least one subject');
    }
  });

  it('should reject too many subjects', () => {
    const data = {
      subjects: Array(21)
        .fill(null)
        .map((_, i) => ({ id: `sub-${i}`, name: `Subject ${i}` })),
    };
    const result = SubjectSelectionSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Maximum 20 subjects allowed');
    }
  });

  it('should validate subjects without credits', () => {
    const data = {
      subjects: [
        { id: 'sub-1', name: 'Mathematics' },
        { id: 'sub-2', name: 'Physics' },
      ],
    };
    const result = SubjectSelectionSchema.safeParse(data);
    expect(result.success).toBe(true);
  });
});

describe('DifficultyAssessmentSchema', () => {
  it('should validate valid difficulty assessment', () => {
    const data = {
      subjectDifficulties: {
        'sub-1': 'beginner',
        'sub-2': 'intermediate',
        'sub-3': 'advanced',
      },
    };
    const result = DifficultyAssessmentSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject invalid difficulty level', () => {
    const data = {
      subjectDifficulties: {
        'sub-1': 'expert',
      },
    };
    const result = DifficultyAssessmentSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should validate empty difficulties object', () => {
    const data = {
      subjectDifficulties: {},
    };
    const result = DifficultyAssessmentSchema.safeParse(data);
    expect(result.success).toBe(true);
  });
});

describe('LearningStyleSchema', () => {
  it('should validate valid learning style data', () => {
    const data = {
      preferredStyle: 'visual',
      studyEnvironment: ['library', 'home'],
    };
    const result = LearningStyleSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject invalid learning style', () => {
    const data = {
      preferredStyle: 'tactile',
      studyEnvironment: ['library'],
    };
    const result = LearningStyleSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should reject empty study environment', () => {
    const data = {
      preferredStyle: 'visual',
      studyEnvironment: [],
    };
    const result = LearningStyleSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe(
        'Please select at least one study environment'
      );
    }
  });

  it('should reject invalid study environment', () => {
    const data = {
      preferredStyle: 'visual',
      studyEnvironment: ['classroom'],
    };
    const result = LearningStyleSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should validate all study environments', () => {
    const data = {
      preferredStyle: 'auditory',
      studyEnvironment: ['quiet', 'library', 'home', 'cafe', 'outdoors', 'group'],
    };
    const result = LearningStyleSchema.safeParse(data);
    expect(result.success).toBe(true);
  });
});

describe('SchedulePreferencesSchema', () => {
  it('should validate valid schedule preferences', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: ['monday', 'wednesday', 'friday'],
      preferredTimes: ['morning', 'afternoon'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject hours below minimum', () => {
    const data = {
      hoursPerWeek: 0,
      preferredDays: ['monday'],
      preferredTimes: ['morning'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Please select at least 1 hour per week');
    }
  });

  it('should reject hours above maximum', () => {
    const data = {
      hoursPerWeek: 41,
      preferredDays: ['monday'],
      preferredTimes: ['morning'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Maximum 40 hours per week allowed');
    }
  });

  it('should reject non-integer hours', () => {
    const data = {
      hoursPerWeek: 5.5,
      preferredDays: ['monday'],
      preferredTimes: ['morning'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Hours must be a whole number');
    }
  });

  it('should reject empty preferred days', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: [],
      preferredTimes: ['morning'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe('Please select at least one preferred day');
    }
  });

  it('should reject empty preferred times', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: ['monday'],
      preferredTimes: [],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toBe(
        'Please select at least one preferred time'
      );
    }
  });

  it('should validate all days and times', () => {
    const data = {
      hoursPerWeek: 20,
      preferredDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      preferredTimes: ['early-morning', 'morning', 'afternoon', 'evening', 'night', 'late-night'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject invalid day', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: ['weekday'],
      preferredTimes: ['morning'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should reject invalid time', () => {
    const data = {
      hoursPerWeek: 10,
      preferredDays: ['monday'],
      preferredTimes: ['midday'],
    };
    const result = SchedulePreferencesSchema.safeParse(data);
    expect(result.success).toBe(false);
  });
});

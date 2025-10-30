import { z } from 'zod';

// Welcome Step Schema
export const WelcomeStepSchema = z.object({
  viewed: z.boolean(),
});

export type WelcomeStepData = z.infer<typeof WelcomeStepSchema>;

// Goals Step Schema
export const GoalsStepSchema = z.object({
  selectedGoals: z
    .array(z.string())
    .min(1, 'Please select at least one goal')
    .max(10, 'Maximum 10 goals allowed'),
  customGoal: z.string().max(200, 'Custom goal must be 200 characters or less').optional(),
});

export type GoalsStepData = z.infer<typeof GoalsStepSchema>;

// Profile Setup Schema
export const ProfileSetupSchema = z.object({
  universityId: z.string().min(1, 'Please select a university'),
  universityName: z.string().min(1, 'University name is required'),
  degreeId: z.string().min(1, 'Please select a degree'),
  degreeName: z.string().min(1, 'Degree name is required'),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the terms and conditions' }),
  }),
});

export type ProfileSetupData = z.infer<typeof ProfileSetupSchema>;

// Subject Selection Schema
export const SubjectSelectionSchema = z.object({
  subjects: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        credits: z.number().optional(),
      })
    )
    .min(1, 'Please select at least one subject')
    .max(20, 'Maximum 20 subjects allowed'),
});

export type SubjectSelectionData = z.infer<typeof SubjectSelectionSchema>;

// Difficulty Assessment Schema
export const DifficultyLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const DifficultyAssessmentSchema = z.object({
  subjectDifficulties: z.record(z.string(), DifficultyLevelSchema),
});

export type DifficultyAssessmentData = z.infer<typeof DifficultyAssessmentSchema>;
export type DifficultyLevel = z.infer<typeof DifficultyLevelSchema>;

// Learning Style Schema
export const LearningStyleSchema = z.object({
  preferredStyle: z.enum(['visual', 'auditory', 'reading-writing', 'kinesthetic'], {
    errorMap: () => ({ message: 'Please select a learning style' }),
  }),
  studyEnvironment: z
    .array(z.enum(['quiet', 'library', 'home', 'cafe', 'outdoors', 'group']))
    .min(1, 'Please select at least one study environment')
    .max(6, 'Maximum 6 study environments allowed'),
});

export type LearningStyleData = z.infer<typeof LearningStyleSchema>;

// Schedule Preferences Schema
export const SchedulePreferencesSchema = z.object({
  hoursPerWeek: z
    .number()
    .int('Hours must be a whole number')
    .min(1, 'Please select at least 1 hour per week')
    .max(40, 'Maximum 40 hours per week allowed'),
  preferredDays: z
    .array(
      z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])
    )
    .min(1, 'Please select at least one preferred day')
    .max(7, 'Maximum 7 days allowed'),
  preferredTimes: z
    .array(
      z.enum(['early-morning', 'morning', 'afternoon', 'evening', 'night', 'late-night'])
    )
    .min(1, 'Please select at least one preferred time')
    .max(6, 'Maximum 6 time slots allowed'),
});

export type SchedulePreferencesData = z.infer<typeof SchedulePreferencesSchema>;

// Combined schema map for all steps
export const STEP_SCHEMAS = {
  welcome: WelcomeStepSchema,
  goals: GoalsStepSchema,
  'profile-setup': ProfileSetupSchema,
  'subject-selection': SubjectSelectionSchema,
  'difficulty-assessment': DifficultyAssessmentSchema,
  'learning-style': LearningStyleSchema,
  'schedule-preferences': SchedulePreferencesSchema,
} as const;

export type StepId = keyof typeof STEP_SCHEMAS;
export interface StepDataMap {
  welcome: WelcomeStepData;
  goals: GoalsStepData;
  'profile-setup': ProfileSetupData;
  'subject-selection': SubjectSelectionData;
  'difficulty-assessment': DifficultyAssessmentData;
  'learning-style': LearningStyleData;
  'schedule-preferences': SchedulePreferencesData;
}

'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { DifficultyAssessmentData, DifficultyLevel } from '@/lib/validation/schemas';

export type { DifficultyAssessmentData, DifficultyLevel };

export type SubjectDifficulties = Record<string, DifficultyLevel>;

async function saveDifficultyAssessmentHandler(
  data: DifficultyAssessmentData
): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  // Get selected subjects
  const selectedSubjects = progress?.data?.subjectSelection?.subjects;
  if (!selectedSubjects || selectedSubjects.length === 0) {
    return {
      success: false,
      error: 'No subjects selected. Please complete subject selection first.',
      code: 'MISSING_SUBJECTS',
    };
  }

  // Validate all subjects have difficulty levels
  const allSubjectsAssessed = selectedSubjects.every((subject) =>
    data.subjectDifficulties[subject.id]
  );

  if (!allSubjectsAssessed) {
    return {
      success: false,
      error: 'Please assess difficulty level for all selected subjects',
      code: 'INCOMPLETE_ASSESSMENT',
    };
  }

  // Save difficulty assessment
  const success = await progressManager.updateStepData('difficultyAssessment', {
    subjectDifficulties: data.subjectDifficulties,
  });

  if (!success) {
    logger.error('Failed to save difficulty assessment', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save difficulty assessment',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Difficulty assessment saved', {
    sessionId: progressManager.getSessionId(),
    subjectCount: Object.keys(data.subjectDifficulties).length,
  });

  return { success: true };
}

export const saveDifficultyAssessment = createValidatedAction(
  saveDifficultyAssessmentHandler,
  {
    stepId: 'difficulty-assessment',
    actionName: 'saveDifficultyAssessment',
    retry: true,
  }
);

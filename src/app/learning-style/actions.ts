'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { LearningStyleData } from '@/lib/validation/schemas';

export type { LearningStyleData };

async function saveLearningStyleHandler(
  data: LearningStyleData
): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();

  const success = await progressManager.updateStepData('learningStyle', {
    preferredStyle: data.preferredStyle,
    studyEnvironment: data.studyEnvironment,
  });

  if (!success) {
    logger.error('Failed to save learning style', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save learning style preferences',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Learning style saved', {
    sessionId: progressManager.getSessionId(),
    preferredStyle: data.preferredStyle,
    environmentCount: data.studyEnvironment.length,
  });

  return { success: true };
}

export const saveLearningStyle = createValidatedAction(saveLearningStyleHandler, {
  stepId: 'learning-style',
  actionName: 'saveLearningStyle',
  retry: true,
});

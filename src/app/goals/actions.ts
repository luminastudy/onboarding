'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { GoalsStepData } from '@/lib/validation/schemas';

export type { GoalsStepData as GoalsData };

async function saveGoalsHandler(data: GoalsStepData): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();

  const success = await progressManager.updateStepData('goals', {
    selectedGoals: data.selectedGoals,
    customGoal: data.customGoal,
  });

  if (!success) {
    logger.error('Failed to save goals', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save goals',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Goals saved', {
    sessionId: progressManager.getSessionId(),
    goalsCount: data.selectedGoals.length,
  });

  return { success: true };
}

export const saveGoals = createValidatedAction(saveGoalsHandler, {
  stepId: 'goals',
  actionName: 'saveGoals',
  retry: true,
});

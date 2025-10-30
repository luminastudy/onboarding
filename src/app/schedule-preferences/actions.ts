'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { completeOnboarding } from '@/lib/onboarding/complete-onboarding';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { SchedulePreferencesData } from '@/lib/validation/schemas';

export type { SchedulePreferencesData };

async function saveSchedulePreferencesHandler(
  data: SchedulePreferencesData
): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();

  const success = await progressManager.updateStepData('schedulePreferences', {
    hoursPerWeek: data.hoursPerWeek,
    preferredDays: data.preferredDays,
    preferredTimes: data.preferredTimes,
  });

  if (!success) {
    logger.error('Failed to save schedule preferences', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save schedule preferences',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Schedule preferences saved', {
    sessionId: progressManager.getSessionId(),
    hoursPerWeek: data.hoursPerWeek,
  });

  // Complete onboarding after saving schedule
  await completeOnboarding();

  return { success: true };
}

export const saveSchedulePreferences = createValidatedAction(saveSchedulePreferencesHandler, {
  stepId: 'schedule-preferences',
  actionName: 'saveSchedulePreferences',
  retry: true,
});

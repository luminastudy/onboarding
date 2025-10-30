'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { ProfileSetupData } from '@/lib/validation/schemas';

export type { ProfileSetupData };

async function saveProfileSetupHandler(data: ProfileSetupData): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();

  // Update progress with profile setup data
  const success = await progressManager.updateStepData('subjectSelection', {
    universityId: data.universityId,
    universityName: data.universityName,
    degreeId: data.degreeId,
    degreeName: data.degreeName,
    subjects: [], // Will be populated in subject selection step
  });

  if (!success) {
    logger.error('Failed to save profile setup', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save profile data',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Profile setup saved', {
    sessionId: progressManager.getSessionId(),
    universityId: data.universityId,
    degreeId: data.degreeId,
  });

  return { success: true };
}

export const saveProfileSetup = createValidatedAction(saveProfileSetupHandler, {
  stepId: 'profile-setup',
  actionName: 'saveProfileSetup',
  retry: true,
});

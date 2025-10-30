'use server';

import { ProgressManager } from '@/lib/progress/progress-manager';
import { logger } from '@/lib/logger/logger';
import { createValidatedAction, type ActionResult } from '@/lib/actions/validated-action';
import type { SubjectSelectionData } from '@/lib/validation/schemas';

export type { SubjectSelectionData };

export interface SelectedSubject {
  id: string;
  name: string;
  credits?: number;
}

async function saveSubjectSelectionHandler(
  data: SubjectSelectionData
): Promise<ActionResult<void>> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  // Get existing profile data
  const existingProfile = progress?.data?.subjectSelection;
  if (!existingProfile) {
    return {
      success: false,
      error: 'Profile data not found. Please complete profile setup first.',
      code: 'MISSING_PROFILE',
    };
  }

  // Update with selected subjects
  const success = await progressManager.updateStepData('subjectSelection', {
    ...existingProfile,
    subjects: data.subjects,
  });

  if (!success) {
    logger.error('Failed to save subject selection', {
      sessionId: progressManager.getSessionId(),
    });
    return {
      success: false,
      error: 'Failed to save subject selection',
      code: 'SAVE_FAILED',
    };
  }

  logger.info('Subject selection saved', {
    sessionId: progressManager.getSessionId(),
    subjectCount: data.subjects.length,
  });

  return { success: true };
}

export const saveSubjectSelection = createValidatedAction(saveSubjectSelectionHandler, {
  stepId: 'subject-selection',
  actionName: 'saveSubjectSelection',
  retry: true,
});

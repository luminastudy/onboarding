import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { SchedulePreferencesContent } from '@/components/SchedulePreferencesStep/SchedulePreferencesContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';

export default async function SchedulePreferencesPage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('schedule-preferences');
  if (!currentStep) {
    throw new Error('Schedule preferences step not found');
  }

  const previousStep = getPreviousStep('schedule-preferences');
  const nextStep = getNextStep('schedule-preferences');
  const completedSteps = progress?.completedSteps || [];

  // Load saved schedule preferences if exists
  const savedSchedule = progress?.data?.schedulePreferences;

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
      nextLabel="Complete Onboarding"
    >
      <SchedulePreferencesContent savedSchedule={savedSchedule} />
    </OnboardingLayout>
  );
}

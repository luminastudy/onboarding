import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { GoalsContent } from '@/components/GoalsStep/GoalsContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';

export default async function GoalsPage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('goals');
  if (!currentStep) {
    throw new Error('Goals step not found');
  }

  const previousStep = getPreviousStep('goals');
  const nextStep = getNextStep('goals');
  const completedSteps = progress?.completedSteps || [];

  // Load saved goals if exists
  const savedGoals = progress?.data?.goals;

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <GoalsContent savedGoals={savedGoals} />
    </OnboardingLayout>
  );
}

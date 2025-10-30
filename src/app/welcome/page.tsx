import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { WelcomeContent } from '@/components/WelcomeStep/WelcomeContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';

export default async function WelcomePage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('welcome');
  if (!currentStep) {
    throw new Error('Welcome step not found');
  }

  const previousStep = getPreviousStep('welcome');
  const nextStep = getNextStep('welcome');
  const completedSteps = progress?.completedSteps || [];

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <WelcomeContent />
    </OnboardingLayout>
  );
}

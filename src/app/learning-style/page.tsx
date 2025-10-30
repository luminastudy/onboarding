import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { LearningStyleContent } from '@/components/LearningStyleStep/LearningStyleContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';

export default async function LearningStylePage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('learning-style');
  if (!currentStep) {
    throw new Error('Learning style step not found');
  }

  const previousStep = getPreviousStep('learning-style');
  const nextStep = getNextStep('learning-style');
  const completedSteps = progress?.completedSteps || [];

  // Load saved learning style if exists
  const savedLearningStyle = progress?.data?.learningStyle;

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <LearningStyleContent savedLearningStyle={savedLearningStyle} />
    </OnboardingLayout>
  );
}

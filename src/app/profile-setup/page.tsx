import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { ProfileSetupContent } from '@/components/ProfileSetupStep/ProfileSetupContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import { KnowledgeBaseClient } from '@/lib/api/knowledge-base-client';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';

export default async function ProfileSetupPage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('profile-setup');
  if (!currentStep) {
    throw new Error('Profile setup step not found');
  }

  const previousStep = getPreviousStep('profile-setup');
  const nextStep = getNextStep('profile-setup');
  const completedSteps = progress?.completedSteps || [];

  // Fetch universities from knowledge-base
  const knowledgeBaseClient = new KnowledgeBaseClient();
  const universities = await knowledgeBaseClient.getUniversities();

  // Load saved profile data if exists
  const savedProfile = progress?.data?.subjectSelection;

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <ProfileSetupContent
        universities={universities}
        savedProfile={savedProfile}
      />
    </OnboardingLayout>
  );
}

import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { SubjectSelectionContent } from '@/components/SubjectSelectionStep/SubjectSelectionContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import { KnowledgeBaseClient } from '@/lib/api/knowledge-base-client';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';
import { redirect } from 'next/navigation';

export default async function SubjectSelectionPage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('subject-selection');
  if (!currentStep) {
    throw new Error('Subject selection step not found');
  }

  // Check if profile setup is completed
  const savedProfile = progress?.data?.subjectSelection;
  if (!savedProfile?.degreeId) {
    redirect('/profile-setup');
  }

  const previousStep = getPreviousStep('subject-selection');
  const nextStep = getNextStep('subject-selection');
  const completedSteps = progress?.completedSteps || [];

  // Fetch subjects for the selected degree
  const knowledgeBaseClient = new KnowledgeBaseClient();
  const subjects = await knowledgeBaseClient.getSubjects(savedProfile.degreeId);

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <SubjectSelectionContent
        subjects={subjects}
        degreeInfo={{
          degreeId: savedProfile.degreeId,
          degreeName: savedProfile.degreeName,
          universityName: savedProfile.universityName,
        }}
        selectedSubjects={savedProfile.subjects || []}
      />
    </OnboardingLayout>
  );
}

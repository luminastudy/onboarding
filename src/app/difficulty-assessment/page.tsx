import { OnboardingLayout } from '@/components/OnboardingLayout/OnboardingLayout';
import { DifficultyAssessmentContent } from '@/components/DifficultyAssessmentStep/DifficultyAssessmentContent';
import { ProgressManager } from '@/lib/progress/progress-manager';
import {
  getStepById,
  getNextStep,
  getPreviousStep,
} from '@/lib/onboarding/steps-config';
import { redirect } from 'next/navigation';

export default async function DifficultyAssessmentPage(): Promise<JSX.Element> {
  const progressManager = await ProgressManager.create();
  const progress = await progressManager.loadProgress();

  const currentStep = getStepById('difficulty-assessment');
  if (!currentStep) {
    throw new Error('Difficulty assessment step not found');
  }

  // Check if subjects are selected
  const selectedSubjects = progress?.data?.subjectSelection?.subjects;
  if (!selectedSubjects || selectedSubjects.length === 0) {
    redirect('/subject-selection');
  }

  const previousStep = getPreviousStep('difficulty-assessment');
  const nextStep = getNextStep('difficulty-assessment');
  const completedSteps = progress?.completedSteps || [];

  // Load saved difficulty assessments if exists
  const savedAssessment = progress?.data?.difficultyAssessment;

  return (
    <OnboardingLayout
      currentStep={currentStep}
      previousStep={previousStep}
      nextStep={nextStep}
      completedSteps={completedSteps}
    >
      <DifficultyAssessmentContent
        subjects={selectedSubjects}
        savedAssessment={savedAssessment}
      />
    </OnboardingLayout>
  );
}

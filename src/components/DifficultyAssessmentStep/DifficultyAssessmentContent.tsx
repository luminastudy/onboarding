'use client';

import React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  saveDifficultyAssessment,
  type DifficultyLevel,
  type SubjectDifficulties,
} from '@/app/difficulty-assessment/actions';

interface DifficultyAssessmentContentProps {
  subjects: { id: string; name: string }[];
  savedAssessment?: {
    subjectDifficulties: SubjectDifficulties;
  };
}

const DIFFICULTY_LEVELS: {
  value: DifficultyLevel;
  label: string;
  description: string;
  color: string;
}[] = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'New to this subject or need to start from basics',
    color: '#10b981',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'Have some knowledge and want to build upon it',
    color: '#f59e0b',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Strong foundation, ready for advanced topics',
    color: '#ef4444',
  },
];

export function DifficultyAssessmentContent({
  subjects,
  savedAssessment,
}: DifficultyAssessmentContentProps): React.JSX.Element {
  const router = useRouter();
  const [difficulties, setDifficulties] = useState<SubjectDifficulties>(
    savedAssessment?.subjectDifficulties || {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setDifficulty = (subjectId: string, level: DifficultyLevel): void => {
    setDifficulties((prev) => ({
      ...prev,
      [subjectId]: level,
    }));
  };

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    const allAssessed = subjects.every((subject) => difficulties[subject.id]);
    if (!allAssessed) {
      setError('Please assess difficulty level for all selected subjects');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveDifficultyAssessment(difficulties);

      if (!result.success) {
        setError(result.error || 'Failed to save difficulty assessment');
        setIsSubmitting(false);
        return;
      }

      router.push('/learning-style');
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

  const assessedCount = Object.keys(difficulties).length;
  const allAssessed = assessedCount === subjects.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#fee',
            color: '#c33',
            borderRadius: '0.5rem',
            border: '1px solid #fcc',
          }}
        >
          {error}
        </div>
      )}

      <div>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          For each subject, select your current knowledge level. This helps us create a learning
          path that matches your experience.
        </p>
      </div>

      {/* Subjects List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {subjects.map((subject) => {
          const selectedLevel = difficulties[subject.id];

          return (
            <div
              key={subject.id}
              style={{
                padding: '1.5rem',
                backgroundColor: '#f9fafb',
                borderRadius: '0.75rem',
                border: '1px solid #e5e7eb',
              }}
            >
              <h4
                style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  marginBottom: '1rem',
                }}
              >
                {subject.name}
              </h4>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.75rem',
                }}
              >
                {DIFFICULTY_LEVELS.map((level) => {
                  const isSelected = selectedLevel === level.value;

                  return (
                    <button
                      key={level.value}
                      type="button"
                      onClick={() => { setDifficulty(subject.id, level.value); }}
                      style={{
                        padding: '1rem',
                        backgroundColor: isSelected ? '#ffffff' : 'white',
                        border: `2px solid ${isSelected ? level.color : '#e5e7eb'}`,
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div
                          style={{
                            width: '1rem',
                            height: '1rem',
                            borderRadius: '50%',
                            backgroundColor: isSelected ? level.color : '#e5e7eb',
                            transition: 'all 0.2s',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            color: isSelected ? level.color : '#111827',
                          }}
                        >
                          {level.label}
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: '0.75rem',
                          color: '#6b7280',
                          margin: 0,
                        }}
                      >
                        {level.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!allAssessed || isSubmitting}
        style={{
          width: '100%',
          padding: '0.75rem 1.5rem',
          backgroundColor: !allAssessed || isSubmitting ? '#9ca3af' : '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: !allAssessed || isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Saving...' : 'Continue'}
      </button>

      {/* Progress Indicator */}
      <p style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', margin: 0 }}>
        {assessedCount} of {subjects.length} subjects assessed
      </p>
    </div>
  );
}

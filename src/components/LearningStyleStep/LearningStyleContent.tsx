'use client';

import React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveLearningStyle, type LearningStyleData } from '@/app/learning-style/actions';

interface LearningStyleContentProps {
  savedLearningStyle?: LearningStyleData;
}

const LEARNING_STYLES = [
  {
    id: 'visual',
    title: 'Visual Learner',
    description: 'I learn best through diagrams, charts, and visual representations',
    icon: '👁️',
  },
  {
    id: 'auditory',
    title: 'Auditory Learner',
    description: 'I prefer listening to explanations and discussions',
    icon: '👂',
  },
  {
    id: 'reading-writing',
    title: 'Reading/Writing',
    description: 'I learn effectively through reading texts and taking notes',
    icon: '📝',
  },
  {
    id: 'kinesthetic',
    title: 'Hands-On Learner',
    description: 'I learn best by doing and practicing',
    icon: '✋',
  },
];

const STUDY_ENVIRONMENTS = [
  { id: 'quiet', label: 'Quiet spaces', icon: '🤫' },
  { id: 'library', label: 'Library', icon: '📚' },
  { id: 'home', label: 'At home', icon: '🏠' },
  { id: 'cafe', label: 'Coffee shops', icon: '☕' },
  { id: 'outdoors', label: 'Outdoors', icon: '🌳' },
  { id: 'group', label: 'Study groups', icon: '👥' },
];

export function LearningStyleContent({
  savedLearningStyle,
}: LearningStyleContentProps): React.JSX.Element {
  const router = useRouter();
  const [preferredStyle, setPreferredStyle] = useState(savedLearningStyle?.preferredStyle || '');
  const [studyEnvironment, setStudyEnvironment] = useState<string[]>(
    savedLearningStyle?.studyEnvironment || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleEnvironment = (envId: string): void => {
    setStudyEnvironment((prev) =>
      prev.includes(envId) ? prev.filter((id) => id !== envId) : [...prev, envId]
    );
  };

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    if (!preferredStyle) {
      setError('Please select a preferred learning style');
      return;
    }

    if (studyEnvironment.length === 0) {
      setError('Please select at least one study environment');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveLearningStyle({
        preferredStyle,
        studyEnvironment,
      });

      if (!result.success) {
        setError(result.error || 'Failed to save learning style');
        setIsSubmitting(false);
        return;
      }

      router.push('/schedule-preferences');
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

  const isFormValid = preferredStyle && studyEnvironment.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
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

      {/* Learning Style Selection */}
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem' }}>
          How do you learn best? <span style={{ color: '#ef4444' }}>*</span>
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          Select the learning style that resonates most with you.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem',
          }}
        >
          {LEARNING_STYLES.map((style) => {
            const isSelected = preferredStyle === style.id;

            return (
              <button
                key={style.id}
                type="button"
                onClick={() => { setPreferredStyle(style.id); }}
                style={{
                  padding: '1.5rem',
                  backgroundColor: isSelected ? '#eff6ff' : 'white',
                  border: `2px solid ${isSelected ? '#3b82f6' : '#e5e7eb'}`,
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ fontSize: '2rem', lineHeight: 1 }}>{style.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <h4
                        style={{
                          fontSize: '1rem',
                          fontWeight: '600',
                          color: isSelected ? '#1e40af' : '#111827',
                          margin: 0,
                        }}
                      >
                        {style.title}
                      </h4>
                      {isSelected && (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <circle cx="10" cy="10" r="10" fill="#3b82f6" />
                          <path
                            d="M6 10L9 13L14 8"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                      {style.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Study Environment Selection */}
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem' }}>
          Where do you study best? <span style={{ color: '#ef4444' }}>*</span>
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          Select all environments where you feel productive.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {STUDY_ENVIRONMENTS.map((env) => {
            const isSelected = studyEnvironment.includes(env.id);

            return (
              <button
                key={env.id}
                type="button"
                onClick={() => { toggleEnvironment(env.id); }}
                style={{
                  padding: '1rem',
                  backgroundColor: isSelected ? '#eff6ff' : 'white',
                  border: `2px solid ${isSelected ? '#3b82f6' : '#e5e7eb'}`,
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ fontSize: '2rem' }}>{env.icon}</div>
                  <span
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: isSelected ? '#1e40af' : '#111827',
                    }}
                  >
                    {env.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!isFormValid || isSubmitting}
        style={{
          width: '100%',
          padding: '0.75rem 1.5rem',
          backgroundColor: !isFormValid || isSubmitting ? '#9ca3af' : '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: !isFormValid || isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Saving...' : 'Continue'}
      </button>
    </div>
  );
}

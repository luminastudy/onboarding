'use client';

import React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveGoals } from '@/app/goals/actions';

interface GoalsContentProps {
  savedGoals?: {
    selectedGoals: string[];
    customGoal?: string;
  };
}

const GOAL_OPTIONS = [
  {
    id: 'improve-grades',
    title: 'Improve My Grades',
    description: 'Focus on understanding course material better to achieve higher grades',
    icon: '📈',
  },
  {
    id: 'exam-preparation',
    title: 'Prepare for Exams',
    description: 'Get ready for upcoming tests and final exams with structured study plans',
    icon: '📝',
  },
  {
    id: 'understand-concepts',
    title: 'Master Core Concepts',
    description: 'Build a strong foundation by deeply understanding key concepts',
    icon: '🎯',
  },
  {
    id: 'catch-up',
    title: 'Catch Up on Material',
    description: 'Fill knowledge gaps and get back on track with missed content',
    icon: '⏱️',
  },
  {
    id: 'advance-learning',
    title: 'Learn Beyond Curriculum',
    description: 'Explore advanced topics and go deeper than required coursework',
    icon: '🚀',
  },
  {
    id: 'career-prep',
    title: 'Career Preparation',
    description: 'Build skills and knowledge relevant to my future career goals',
    icon: '💼',
  },
];

export function GoalsContent({ savedGoals }: GoalsContentProps): React.JSX.Element {
  const router = useRouter();
  const [selectedGoals, setSelectedGoals] = useState<string[]>(savedGoals?.selectedGoals || []);
  const [customGoal, setCustomGoal] = useState(savedGoals?.customGoal || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleGoal = (goalId: string): void => {
    setSelectedGoals((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
  };

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    if (selectedGoals.length === 0) {
      setError('Please select at least one goal');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveGoals({
        selectedGoals,
        customGoal: customGoal.trim() || undefined,
      });

      if (!result.success) {
        setError(result.error || 'Failed to save goals');
        setIsSubmitting(false);
        return;
      }

      router.push('/profile-setup');
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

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
          Select all goals that apply to you. This helps us personalize your learning experience.
        </p>
      </div>

      {/* Goal Options Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
        }}
      >
        {GOAL_OPTIONS.map((goal) => {
          const isSelected = selectedGoals.includes(goal.id);
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => { toggleGoal(goal.id); }}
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
                <div
                  style={{
                    fontSize: '2rem',
                    lineHeight: 1,
                  }}
                >
                  {goal.icon}
                </div>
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
                      {goal.title}
                    </h4>
                    {isSelected && (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M16.5 5L7.5 14L3.5 10"
                          stroke="#3b82f6"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <p
                    style={{
                      fontSize: '0.875rem',
                      color: '#6b7280',
                      margin: 0,
                    }}
                  >
                    {goal.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Goal */}
      <div>
        <label
          htmlFor="custom-goal"
          style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            marginBottom: '0.5rem',
          }}
        >
          Other Goal (Optional)
        </label>
        <textarea
          id="custom-goal"
          value={customGoal}
          onChange={(e) => { setCustomGoal(e.target.value); }}
          placeholder="Describe any other learning goals you have..."
          rows={3}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            resize: 'vertical',
          }}
        />
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={selectedGoals.length === 0 || isSubmitting}
        style={{
          width: '100%',
          padding: '0.75rem 1.5rem',
          backgroundColor: selectedGoals.length === 0 || isSubmitting ? '#9ca3af' : '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: selectedGoals.length === 0 || isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Saving...' : 'Continue'}
      </button>

      {selectedGoals.length > 0 && (
        <p style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', margin: 0 }}>
          {selectedGoals.length} {selectedGoals.length === 1 ? 'goal' : 'goals'} selected
        </p>
      )}
    </div>
  );
}

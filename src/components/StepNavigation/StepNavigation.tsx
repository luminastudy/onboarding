'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface StepNavigationProps {
  currentStepId: string;
  previousPath: string | null;
  nextPath: string | null;
  canSkip: boolean;
  onNext?: () => Promise<void> | void;
  onBack?: () => Promise<void> | void;
  onSkip?: () => Promise<void> | void;
  isNextDisabled?: boolean;
  nextLabel?: string;
}

export function StepNavigation({
  currentStepId: _currentStepId,
  previousPath,
  nextPath,
  canSkip,
  onNext,
  onBack,
  onSkip,
  isNextDisabled = false,
  nextLabel = 'Continue',
}: StepNavigationProps): React.JSX.Element {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = async (): Promise<void> => {
    if (isNextDisabled || isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      if (onNext) {
        await onNext();
      }

      if (nextPath) {
        router.push(nextPath);
      }
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = async (): Promise<void> => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      if (onBack) {
        await onBack();
      }

      if (previousPath) {
        router.push(previousPath);
      }
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = async (): Promise<void> => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      if (onSkip) {
        await onSkip();
      }

      if (nextPath) {
        router.push(nextPath);
      }
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.5rem 0',
        borderTop: '1px solid #e5e7eb',
      }}
    >
      <div>
        {previousPath && (
          <button
            type="button"
            onClick={handleBack}
            disabled={isLoading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            ← Back
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        {canSkip && nextPath && (
          <button
            type="button"
            onClick={handleSkip}
            disabled={isLoading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: 'white',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
            }}
          >
            Skip
          </button>
        )}

        {nextPath && (
          <button
            type="button"
            onClick={handleNext}
            disabled={isNextDisabled || isLoading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: isNextDisabled ? '#9ca3af' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isNextDisabled || isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
            }}
          >
            {isLoading ? 'Loading...' : nextLabel} →
          </button>
        )}
      </div>
    </div>
  );
}

'use client';

import { ReactNode, useState } from 'react';
import { StepProgress } from '@/components/StepProgress/StepProgress';
import { StepNavigation } from '@/components/StepNavigation/StepNavigation';
import type { StepConfig } from '@/lib/onboarding/steps-config';

interface OnboardingLayoutProps {
  currentStep: StepConfig;
  previousStep: StepConfig | null;
  nextStep: StepConfig | null;
  completedSteps: string[];
  children: ReactNode;
  onNext?: () => Promise<void> | void;
  onBack?: () => Promise<void> | void;
  onSkip?: () => Promise<void> | void;
  isNextDisabled?: boolean;
  nextLabel?: string;
}

export function OnboardingLayout({
  currentStep,
  previousStep,
  nextStep,
  completedSteps,
  children,
  onNext,
  onBack,
  onSkip,
  isNextDisabled = false,
  nextLabel,
}: OnboardingLayoutProps): React.JSX.Element {
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f9fafb',
      }}
    >
      {/* Header */}
      <header
        style={{
          backgroundColor: 'white',
          borderBottom: '1px solid #e5e7eb',
          padding: '1rem 2rem',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '2rem',
                height: '2rem',
                backgroundColor: '#3b82f6',
                borderRadius: '0.5rem',
              }}
            />
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Lumina</h1>
          </div>

          <button
            type="button"
            onClick={() => { setShowKeyboardShortcuts(!showKeyboardShortcuts); }}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
            aria-label="Toggle keyboard shortcuts"
          >
            ⌨️ Shortcuts
          </button>
        </div>
      </header>

      {/* Progress Indicator */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
          <StepProgress currentStepId={currentStep.id} completedSteps={completedSteps} />
        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
          }}
          onClick={() => { setShowKeyboardShortcuts(false); }}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              padding: '2rem',
              maxWidth: '400px',
              width: '90%',
            }}
            onClick={(e) => { e.stopPropagation(); }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
              Keyboard Shortcuts
            </h2>
            <dl style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <dt style={{ color: '#6b7280' }}>Next step:</dt>
                <dd style={{ fontWeight: '600' }}>
                  <kbd
                    style={{
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '0.25rem',
                      border: '1px solid #d1d5db',
                    }}
                  >
                    Enter
                  </kbd>
                </dd>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <dt style={{ color: '#6b7280' }}>Previous step:</dt>
                <dd style={{ fontWeight: '600' }}>
                  <kbd
                    style={{
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '0.25rem',
                      border: '1px solid #d1d5db',
                    }}
                  >
                    Esc
                  </kbd>
                </dd>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <dt style={{ color: '#6b7280' }}>Skip (if available):</dt>
                <dd style={{ fontWeight: '600' }}>
                  <kbd
                    style={{
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '0.25rem',
                      border: '1px solid #d1d5db',
                    }}
                  >
                    S
                  </kbd>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => { setShowKeyboardShortcuts(false); }}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          maxWidth: '800px',
          width: '100%',
          margin: '0 auto',
          padding: '2rem',
        }}
      >
        {/* Step Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            {currentStep.title}
          </h2>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>{currentStep.description}</p>
        </div>

        {/* Step Content */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          }}
        >
          {children}
        </div>

        {/* Navigation */}
        <StepNavigation
          currentStepId={currentStep.id}
          previousPath={previousStep?.path || null}
          nextPath={nextStep?.path || null}
          canSkip={currentStep.optional}
          onNext={onNext}
          onBack={onBack}
          onSkip={onSkip}
          isNextDisabled={isNextDisabled}
          nextLabel={nextLabel}
        />
      </main>

      {/* Footer */}
      <footer
        style={{
          backgroundColor: 'white',
          borderTop: '1px solid #e5e7eb',
          padding: '1.5rem 2rem',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
          © 2025 Lumina. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

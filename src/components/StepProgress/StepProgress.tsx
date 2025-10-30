'use client';

import React from 'react';
import { ONBOARDING_STEPS, type StepConfig } from '@/lib/onboarding/steps-config';

interface StepProgressProps {
  currentStepId: string;
  completedSteps: string[];
}

export function StepProgress({ currentStepId, completedSteps }: StepProgressProps): React.JSX.Element {
  const getStepStatus = (step: StepConfig): 'completed' | 'current' | 'upcoming' => {
    if (completedSteps.includes(step.id)) {
      return 'completed';
    }
    if (step.id === currentStepId) {
      return 'current';
    }
    return 'upcoming';
  };

  return (
    <nav aria-label="Progress" style={{ width: '100%', padding: '1rem 0' }}>
      <ol
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          listStyle: 'none',
          padding: 0,
          margin: 0,
        }}
      >
        {ONBOARDING_STEPS.map((step, index) => {
          const status = getStepStatus(step);
          const isLast = index === ONBOARDING_STEPS.length - 1;

          return (
            <li
              key={step.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                  flex: 1,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '2.5rem',
                    height: '2.5rem',
                    borderRadius: '50%',
                    backgroundColor:
                      status === 'completed'
                        ? '#10b981'
                        : status === 'current'
                          ? '#3b82f6'
                          : '#e5e7eb',
                    color: status === 'upcoming' ? '#6b7280' : 'white',
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    border: status === 'current' ? '3px solid #1e40af' : 'none',
                  }}
                  aria-current={status === 'current' ? 'step' : undefined}
                >
                  {status === 'completed' ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M13.5 4L6 11.5L2.5 8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    step.order
                  )}
                </div>

                <div
                  style={{
                    marginTop: '0.5rem',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    color: status === 'current' ? '#1e40af' : '#6b7280',
                    fontWeight: status === 'current' ? '600' : '400',
                  }}
                >
                  {step.title}
                </div>

                {!isLast && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '1.25rem',
                      left: '50%',
                      width: '100%',
                      height: '2px',
                      backgroundColor: status === 'completed' ? '#10b981' : '#e5e7eb',
                      zIndex: -1,
                    }}
                    aria-hidden="true"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

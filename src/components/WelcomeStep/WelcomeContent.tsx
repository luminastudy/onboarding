'use client';

import React from 'react';
export function WelcomeContent(): React.JSX.Element {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <div
          style={{
            width: '5rem',
            height: '5rem',
            backgroundColor: '#3b82f6',
            borderRadius: '1rem',
            margin: '0 auto 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2L2 7L12 12L22 7L12 2Z"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 17L12 22L22 17"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 12L12 17L22 12"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '1rem' }}>
          Welcome to Lumina!
        </h3>
        <p style={{ fontSize: '1.125rem', color: '#6b7280', maxWidth: '600px', margin: '0 auto' }}>
          We're excited to help you create a personalized learning journey tailored to your goals
          and schedule.
        </p>
      </div>

      {/* Benefits Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div
          style={{
            padding: '1.5rem',
            backgroundColor: '#eff6ff',
            borderRadius: '0.75rem',
            border: '1px solid #bfdbfe',
          }}
        >
          <div
            style={{
              width: '3rem',
              height: '3rem',
              backgroundColor: '#3b82f6',
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 12L11 14L15 10"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="white"
                strokeWidth="2"
              />
            </svg>
          </div>
          <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            Personalized Roadmap
          </h4>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
            Get a customized learning path based on your university, degree, and current knowledge level.
          </p>
        </div>

        <div
          style={{
            padding: '1.5rem',
            backgroundColor: '#f0fdf4',
            borderRadius: '0.75rem',
            border: '1px solid #bbf7d0',
          }}
        >
          <div
            style={{
              width: '3rem',
              height: '3rem',
              backgroundColor: '#10b981',
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 8V12L15 15"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="white"
                strokeWidth="2"
              />
            </svg>
          </div>
          <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            Flexible Schedule
          </h4>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
            Learn at your own pace with a study schedule that adapts to your availability.
          </p>
        </div>

        <div
          style={{
            padding: '1.5rem',
            backgroundColor: '#fef3c7',
            borderRadius: '0.75rem',
            border: '1px solid #fde68a',
          }}
        >
          <div
            style={{
              width: '3rem',
              height: '3rem',
              backgroundColor: '#f59e0b',
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            Track Progress
          </h4>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
            Monitor your learning journey with detailed analytics and milestone tracking.
          </p>
        </div>
      </div>

      {/* What's Next Section */}
      <div
        style={{
          marginTop: '1rem',
          padding: '1.5rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.75rem',
          border: '1px solid #e5e7eb',
        }}
      >
        <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
          What to Expect
        </h4>
        <ul style={{ marginLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <li style={{ fontSize: '0.875rem', color: '#374151' }}>
            Tell us about your learning goals and motivations
          </li>
          <li style={{ fontSize: '0.875rem', color: '#374151' }}>
            Select your university, degree, and subjects to study
          </li>
          <li style={{ fontSize: '0.875rem', color: '#374151' }}>
            Assess your current knowledge level for each subject
          </li>
          <li style={{ fontSize: '0.875rem', color: '#374151' }}>
            Set up your preferred learning style and study schedule
          </li>
        </ul>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '1rem', marginBottom: 0 }}>
          This should take about <strong>5-7 minutes</strong> to complete.
        </p>
      </div>
    </div>
  );
}

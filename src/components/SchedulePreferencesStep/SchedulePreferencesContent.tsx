'use client';

import React from 'react';
import { useState } from 'react';
import {
  saveSchedulePreferences,
  type SchedulePreferencesData,
} from '@/app/schedule-preferences/actions';

interface SchedulePreferencesContentProps {
  savedSchedule?: SchedulePreferencesData;
}

const DAYS_OF_WEEK = [
  { id: 'monday', label: 'Monday', short: 'Mon' },
  { id: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { id: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { id: 'thursday', label: 'Thursday', short: 'Thu' },
  { id: 'friday', label: 'Friday', short: 'Fri' },
  { id: 'saturday', label: 'Saturday', short: 'Sat' },
  { id: 'sunday', label: 'Sunday', short: 'Sun' },
];

const TIME_SLOTS = [
  { id: 'early-morning', label: 'Early Morning', time: '5AM - 8AM', icon: '🌅' },
  { id: 'morning', label: 'Morning', time: '8AM - 12PM', icon: '☀️' },
  { id: 'afternoon', label: 'Afternoon', time: '12PM - 5PM', icon: '🌤️' },
  { id: 'evening', label: 'Evening', time: '5PM - 9PM', icon: '🌆' },
  { id: 'night', label: 'Night', time: '9PM - 12AM', icon: '🌙' },
  { id: 'late-night', label: 'Late Night', time: '12AM - 5AM', icon: '🌃' },
];

export function SchedulePreferencesContent({
  savedSchedule,
}: SchedulePreferencesContentProps): React.JSX.Element {
  const [hoursPerWeek, setHoursPerWeek] = useState(savedSchedule?.hoursPerWeek || 5);
  const [preferredDays, setPreferredDays] = useState<string[]>(
    savedSchedule?.preferredDays || []
  );
  const [preferredTimes, setPreferredTimes] = useState<string[]>(
    savedSchedule?.preferredTimes || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (dayId: string): void => {
    setPreferredDays((prev) =>
      prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]
    );
  };

  const toggleTime = (timeId: string): void => {
    setPreferredTimes((prev) =>
      prev.includes(timeId) ? prev.filter((id) => id !== timeId) : [...prev, timeId]
    );
  };

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    if (hoursPerWeek < 1) {
      setError('Please select at least 1 hour per week');
      return;
    }

    if (preferredDays.length === 0) {
      setError('Please select at least one preferred day');
      return;
    }

    if (preferredTimes.length === 0) {
      setError('Please select at least one preferred time');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveSchedulePreferences({
        hoursPerWeek,
        preferredDays,
        preferredTimes,
      });

      if (!result.success) {
        setError(result.error || 'Failed to save schedule preferences');
        setIsSubmitting(false);
        return;
      }

      // Completion will redirect automatically via completeOnboarding
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

  const isFormValid = hoursPerWeek >= 1 && preferredDays.length > 0 && preferredTimes.length > 0;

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

      {/* Hours Per Week */}
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem' }}>
          How many hours per week can you dedicate to studying?{' '}
          <span style={{ color: '#ef4444' }}>*</span>
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          We'll help you create a realistic study schedule based on your availability.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <input
            type="range"
            min="1"
            max="40"
            value={hoursPerWeek}
            onChange={(e) => { setHoursPerWeek(parseInt(e.target.value, 10)); }}
            style={{
              flex: 1,
              height: '0.5rem',
              borderRadius: '0.25rem',
              cursor: 'pointer',
            }}
          />
          <div
            style={{
              minWidth: '5rem',
              padding: '0.75rem 1rem',
              backgroundColor: '#eff6ff',
              border: '2px solid #3b82f6',
              borderRadius: '0.5rem',
              textAlign: 'center',
              fontWeight: '600',
              color: '#1e40af',
            }}
          >
            {hoursPerWeek} {hoursPerWeek === 1 ? 'hour' : 'hours'}
          </div>
        </div>
      </div>

      {/* Preferred Days */}
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem' }}>
          Which days work best for you? <span style={{ color: '#ef4444' }}>*</span>
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          Select all days when you're available to study.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {DAYS_OF_WEEK.map((day) => {
            const isSelected = preferredDays.includes(day.id);

            return (
              <button
                key={day.id}
                type="button"
                onClick={() => { toggleDay(day.id); }}
                style={{
                  padding: '1rem 0.5rem',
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
                    gap: '0.25rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      color: isSelected ? '#1e40af' : '#111827',
                    }}
                  >
                    {day.short}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferred Times */}
      <div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.75rem' }}>
          What times work best for you? <span style={{ color: '#ef4444' }}>*</span>
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          Select all time slots when you prefer to study.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {TIME_SLOTS.map((timeSlot) => {
            const isSelected = preferredTimes.includes(timeSlot.id);

            return (
              <button
                key={timeSlot.id}
                type="button"
                onClick={() => { toggleTime(timeSlot.id); }}
                style={{
                  padding: '1rem',
                  backgroundColor: isSelected ? '#eff6ff' : 'white',
                  border: `2px solid ${isSelected ? '#3b82f6' : '#e5e7eb'}`,
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ fontSize: '1.5rem' }}>{timeSlot.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: isSelected ? '#1e40af' : '#111827',
                        marginBottom: '0.25rem',
                      }}
                    >
                      {timeSlot.label}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{timeSlot.time}</div>
                  </div>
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
          backgroundColor: !isFormValid || isSubmitting ? '#9ca3af' : '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: !isFormValid || isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Completing...' : 'Complete Onboarding ✨'}
      </button>

      {isFormValid && (
        <p style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', margin: 0 }}>
          Your personalized learning roadmap will be created based on your preferences
        </p>
      )}
    </div>
  );
}

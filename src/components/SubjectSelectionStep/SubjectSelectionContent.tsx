'use client';

import React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Subject } from '@/lib/api/knowledge-base-client';
import { saveSubjectSelection, type SelectedSubject } from '@/app/subject-selection/actions';

interface SubjectSelectionContentProps {
  subjects: Subject[];
  degreeInfo: {
    degreeId: string;
    degreeName: string;
    universityName: string;
  };
  selectedSubjects: SelectedSubject[];
}

export function SubjectSelectionContent({
  subjects,
  degreeInfo,
  selectedSubjects: initialSelected,
}: SubjectSelectionContentProps): React.JSX.Element {
  const router = useRouter();
  const [selectedSubjects, setSelectedSubjects] = useState<Set<string>>(
    new Set(initialSelected.map((s) => s.id))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSubject = (subjectId: string): void => {
    setSelectedSubjects((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(subjectId)) {
        newSet.delete(subjectId);
      } else {
        newSet.add(subjectId);
      }
      return newSet;
    });
  };

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    if (selectedSubjects.size === 0) {
      setError('Please select at least one subject');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedSubjectsArray = Array.from(selectedSubjects).map((id) => {
        const subject = subjects.find((s) => s.id === id);
        return {
          id,
          name: subject?.name || '',
        };
      });

      const result = await saveSubjectSelection(selectedSubjectsArray);

      if (!result.success) {
        setError(result.error || 'Failed to save subject selection');
        setIsSubmitting(false);
        return;
      }

      router.push('/difficulty-assessment');
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Degree Info Banner */}
      <div
        style={{
          padding: '1rem',
          backgroundColor: '#eff6ff',
          borderRadius: '0.5rem',
          border: '1px solid #bfdbfe',
        }}
      >
        <div style={{ fontSize: '0.875rem', color: '#1e40af' }}>
          <strong>{degreeInfo.degreeName}</strong> at {degreeInfo.universityName}
        </div>
      </div>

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
          Select the subjects you want to focus on in your learning journey. You can select as many
          as you like.
        </p>
      </div>

      {/* Subjects Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '1rem',
        }}
      >
        {subjects.map((subject) => {
          const isSelected = selectedSubjects.has(subject.id);
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => { toggleSubject(subject.id); }}
              style={{
                padding: '1.25rem',
                backgroundColor: isSelected ? '#eff6ff' : 'white',
                border: `2px solid ${isSelected ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: '0.75rem',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
                position: 'relative',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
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
                    {subject.name}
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
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {subject.credits} credits
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {subjects.length === 0 && (
        <div
          style={{
            padding: '2rem',
            textAlign: 'center',
            color: '#6b7280',
            backgroundColor: '#f9fafb',
            borderRadius: '0.75rem',
            border: '1px solid #e5e7eb',
          }}
        >
          <p style={{ margin: 0 }}>
            No subjects found for this degree. Please contact support if this is unexpected.
          </p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={selectedSubjects.size === 0 || isSubmitting}
        style={{
          width: '100%',
          padding: '0.75rem 1.5rem',
          backgroundColor: selectedSubjects.size === 0 || isSubmitting ? '#9ca3af' : '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: selectedSubjects.size === 0 || isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Saving...' : 'Continue'}
      </button>

      {selectedSubjects.size > 0 && (
        <p style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', margin: 0 }}>
          {selectedSubjects.size} {selectedSubjects.size === 1 ? 'subject' : 'subjects'} selected
        </p>
      )}
    </div>
  );
}

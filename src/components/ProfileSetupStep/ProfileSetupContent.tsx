'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { University, Degree } from '@/lib/api/knowledge-base-client';
import { saveProfileSetup } from '@/app/profile-setup/actions';

interface ProfileSetupContentProps {
  universities: University[];
  savedProfile?: {
    universityId: string;
    universityName: string;
    degreeId: string;
    degreeName: string;
  };
}

export function ProfileSetupContent({
  universities,
  savedProfile,
}: ProfileSetupContentProps): React.JSX.Element {
  const router = useRouter();
  const [selectedUniversityId, setSelectedUniversityId] = useState(savedProfile?.universityId || '');
  const [selectedDegreeId, setSelectedDegreeId] = useState(savedProfile?.degreeId || '');
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [loadingDegrees, setLoadingDegrees] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter universities based on search query
  const filteredUniversities = universities.filter((uni) =>
    uni.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Load degrees when university is selected
  useEffect(() => {
    if (!selectedUniversityId) {
      setDegrees([]);
      return;
    }

    setLoadingDegrees(true);
    fetch(`/api/knowledge-base/universities/${selectedUniversityId}/degrees`)
      .then((res) => res.json())
      .then((data) => {
        setDegrees(data);
        setLoadingDegrees(false);
      })
      .catch((err) => {
        console.error('Failed to load degrees:', err);
        setLoadingDegrees(false);
      });
  }, [selectedUniversityId]);

  const handleSubmit = async (): Promise<void> => {
    setError(null);

    if (!selectedUniversityId || !selectedDegreeId || !agreedToTerms) {
      setError('Please complete all required fields and agree to the terms');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedUniversity = universities.find((u) => u.id === selectedUniversityId);
      const selectedDegree = degrees.find((d) => d.id === selectedDegreeId);

      if (!selectedUniversity || !selectedDegree) {
        setError('Invalid selection');
        setIsSubmitting(false);
        return;
      }

      const result = await saveProfileSetup({
        universityId: selectedUniversityId,
        universityName: selectedUniversity.name,
        degreeId: selectedDegreeId,
        degreeName: selectedDegree.name,
        agreedToTerms,
      });

      if (!result.success) {
        setError(result.error || 'Failed to save profile');
        setIsSubmitting(false);
        return;
      }

      // Navigate to next step
      router.push('/subject-selection');
    } catch (err) {
      setError('An unexpected error occurred');
      setIsSubmitting(false);
    }
  };

  const isFormValid = selectedUniversityId && selectedDegreeId && agreedToTerms;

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

      {/* University Selection */}
      <div>
        <label
          htmlFor="university-search"
          style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            marginBottom: '0.5rem',
          }}
        >
          University <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <input
          id="university-search"
          type="text"
          placeholder="Search for your university..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); }}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            marginBottom: '0.5rem',
          }}
        />
        <select
          value={selectedUniversityId}
          onChange={(e) => {
            setSelectedUniversityId(e.target.value);
            setSelectedDegreeId('');
          }}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            backgroundColor: 'white',
          }}
        >
          <option value="">Select a university</option>
          {filteredUniversities.map((university) => (
            <option key={university.id} value={university.id}>
              {university.name} ({university.country})
            </option>
          ))}
        </select>
      </div>

      {/* Degree Selection */}
      <div>
        <label
          htmlFor="degree-select"
          style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            marginBottom: '0.5rem',
          }}
        >
          Degree Program <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <select
          id="degree-select"
          value={selectedDegreeId}
          onChange={(e) => { setSelectedDegreeId(e.target.value); }}
          disabled={!selectedUniversityId || loadingDegrees}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            backgroundColor: 'white',
            cursor: !selectedUniversityId || loadingDegrees ? 'not-allowed' : 'pointer',
            opacity: !selectedUniversityId || loadingDegrees ? 0.6 : 1,
          }}
        >
          <option value="">
            {loadingDegrees
              ? 'Loading degrees...'
              : selectedUniversityId
                ? 'Select a degree'
                : 'Select a university first'}
          </option>
          {degrees.map((degree) => (
            <option key={degree.id} value={degree.id}>
              {degree.name} ({degree.level})
            </option>
          ))}
        </select>
      </div>

      {/* Terms Agreement */}
      <div
        style={{
          padding: '1rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.5rem',
          border: '1px solid #e5e7eb',
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => { setAgreedToTerms(e.target.checked); }}
            style={{
              width: '1.25rem',
              height: '1.25rem',
              marginTop: '0.125rem',
              cursor: 'pointer',
            }}
          />
          <span style={{ fontSize: '0.875rem', color: '#374151' }}>
            I agree to share my academic information with Lumina for the purpose of creating a
            personalized learning roadmap. I understand that Lumina will use this data to provide
            tailored learning recommendations and track my progress.{' '}
            <span style={{ color: '#ef4444' }}>*</span>
          </span>
        </label>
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

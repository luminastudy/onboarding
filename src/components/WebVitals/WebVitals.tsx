'use client';

import { useEffect } from 'react';
import { reportWebVitals } from '@/lib/web-vitals/web-vitals';

export function WebVitals(): null {
  useEffect(() => {
    reportWebVitals((_metric) => {
      // Metrics are automatically logged via the reportWebVitals function
      // Additional custom handling can be added here if needed
      // For example, sending to an analytics service
    });
  }, []);

  return null;
}

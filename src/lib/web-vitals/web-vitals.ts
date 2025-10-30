import { logger } from '@/lib/logger/logger';

interface Metric {
  id: string;
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
}

export function reportWebVitals(onPerfEntry?: (metric: Metric) => void): void {
  if (onPerfEntry && typeof window !== 'undefined') {
    void import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB, onINP }) => {
      const reportMetric = (metric: Metric): void => {
        logger.info('Web Vitals metric', {
          metric: metric.name,
          value: metric.value,
          rating: metric.rating,
          id: metric.id,
        });
        onPerfEntry(metric);
      };

      onCLS(reportMetric);
      onFID(reportMetric);
      onFCP(reportMetric);
      onLCP(reportMetric);
      onTTFB(reportMetric);
      onINP(reportMetric);
    });
  }
}

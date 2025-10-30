import { NextResponse } from 'next/server';
import { getHealthStatus } from '@/lib/health/health';
import { logger } from '@/lib/logger/logger';

export async function GET(): Promise<NextResponse> {
  try {
    const health = getHealthStatus();
    logger.debug('Health check requested', { status: health.status, uptime: health.uptime });
    return NextResponse.json(health, { status: 200 });
  } catch (error) {
    logger.error('Health check failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date(),
        service: 'onboarding-service',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}

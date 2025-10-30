import { NextResponse } from 'next/server';
import { getReadinessStatus } from '@/lib/health/health';
import { logger } from '@/lib/logger/logger';

export async function GET(): Promise<NextResponse> {
  try {
    const readiness = await getReadinessStatus();
    const statusCode = readiness.status === 'ready' ? 200 : 503;

    logger.debug('Readiness check requested', {
      status: readiness.status,
      checks: readiness.checks.length,
    });

    return NextResponse.json(readiness, { status: statusCode });
  } catch (error) {
    logger.error('Readiness check failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      {
        status: 'not_ready',
        checks: [],
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}

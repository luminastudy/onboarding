import { NextResponse } from 'next/server';
import { KnowledgeBaseClient } from '@/lib/api/knowledge-base-client';
import { logger } from '@/lib/logger/logger';

interface RouteParams {
  params: Promise<{
    universityId: string;
  }>;
}

export async function GET(
  _request: Request,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { universityId } = await params;

    if (!universityId) {
      return NextResponse.json(
        { error: 'University ID is required' },
        { status: 400 }
      );
    }

    const client = new KnowledgeBaseClient();
    const degrees = await client.getDegrees(universityId);

    return NextResponse.json(degrees);
  } catch (error) {
    logger.error('Failed to fetch degrees', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      { error: 'Failed to fetch degrees' },
      { status: 500 }
    );
  }
}

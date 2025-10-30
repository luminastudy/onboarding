import { NextResponse } from 'next/server';
import { signOut } from '@/lib/auth/auth';
import { logger } from '@/lib/logger/logger';
import { getServerSession } from '@/lib/auth/session';

export async function POST(): Promise<NextResponse> {
  try {
    const session = await getServerSession();

    if (session) {
      logger.info('User signing out', { userId: session.user.id });
    }

    await signOut({ redirect: false });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    logger.error('Sign out failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json({ success: false, error: 'Sign out failed' }, { status: 500 });
  }
}

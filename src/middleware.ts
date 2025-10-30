import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth/auth';

const publicPaths = [
  '/auth/signin',
  '/auth/error',
  '/api/auth',
  '/health',
  '/ready',
  '/_next',
  '/favicon.ico',
];

const onboardingPaths = [
  '/welcome',
  '/goals',
  '/subject-selection',
  '/difficulty-assessment',
  '/learning-style',
  '/schedule-preferences',
  '/review',
];

/**
 * Middleware for authentication and route protection
 */
export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check authentication for onboarding paths
  if (onboardingPaths.some((path) => pathname.startsWith(path))) {
    // Allow anonymous users to access onboarding
    // Session detection will handle anonymous vs authenticated flow
    return NextResponse.next();
  }

  // For all other paths, require authentication
  const session = await auth();

  if (!session) {
    const signInUrl = new URL('/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
  ],
};

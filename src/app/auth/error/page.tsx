import Link from 'next/link';
import { logger } from '@/lib/logger/logger';

interface ErrorPageProps {
  searchParams: Promise<{ error?: string }>;
}

const errorMessages: Record<string, string> = {
  Configuration: 'There is a problem with the server configuration.',
  AccessDenied: 'You do not have permission to sign in.',
  Verification: 'The verification link may have expired or already been used.',
  OAuthSignInError: 'Registration incomplete - please log in again.',
  OAuthCallbackError: 'Invalid or expired authorization code. Please try signing in again.',
  RefreshAccessTokenError: 'Session expired - please log in again.',
  NetworkError: 'Unable to connect to authentication server. Please check your connection and try again.',
  Default: 'An unexpected error occurred during authentication.',
};

export default async function AuthErrorPage({ searchParams }: ErrorPageProps): Promise<JSX.Element> {
  const params = await searchParams;
  const error = params.error || 'Default';
  const errorMessage = errorMessages[error] || errorMessages.Default;

  // Log authentication error with full context
  logger.error('Authentication error occurred', {
    error,
    errorMessage,
    timestamp: new Date().toISOString(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'server',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '2rem',
      }}
    >
      <div
        style={{
          maxWidth: '400px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#c33' }}>
          Authentication Error
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>{errorMessage}</p>

        <Link
          href="/auth/signin"
          style={{
            display: 'inline-block',
            backgroundColor: '#0070f3',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            textDecoration: 'none',
            fontSize: '1rem',
            fontWeight: '500',
          }}
        >
          Try Again
        </Link>
      </div>
    </div>
  );
}

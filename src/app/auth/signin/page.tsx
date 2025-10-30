import { signIn } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';

interface SignInPageProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps): Promise<JSX.Element> {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl || '/welcome';
  const error = params.error;

  async function handleSignIn(): Promise<never> {
    'use server';
    await signIn('keycloak', { redirectTo: callbackUrl });
    redirect(callbackUrl);
  }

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
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Welcome to Lumina
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Sign in to continue with your personalized learning journey
        </p>

        {error && (
          <div
            style={{
              backgroundColor: '#fee',
              color: '#c33',
              padding: '1rem',
              borderRadius: '0.5rem',
              marginBottom: '1rem',
            }}
          >
            Authentication error. Please try again.
          </div>
        )}

        <form action={handleSignIn}>
          <button
            type="submit"
            style={{
              width: '100%',
              backgroundColor: '#0070f3',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: 'pointer',
            }}
          >
            Sign in with Keycloak
          </button>
        </form>
      </div>
    </div>
  );
}

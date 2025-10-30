import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthErrorPage from './page';

describe('AuthErrorPage', () => {
  const createSearchParams = (error?: string) => Promise.resolve({ error });

  it('should display default error message when no error specified', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams() });
    render(Component);

    expect(screen.getByText(/An unexpected error occurred/i)).toBeTruthy();
  });

  it('should display OAuthSignInError message', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('OAuthSignInError') });
    render(Component);

    expect(screen.getByText(/Registration incomplete/i)).toBeTruthy();
    expect(screen.getByText(/please log in again/i)).toBeTruthy();
  });

  it('should display OAuthCallbackError message', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('OAuthCallbackError') });
    render(Component);

    expect(screen.getByText(/Invalid or expired authorization code/i)).toBeTruthy();
  });

  it('should display RefreshAccessTokenError message', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('RefreshAccessTokenError') });
    render(Component);

    expect(screen.getByText(/Session expired/i)).toBeTruthy();
    expect(screen.getByText(/please log in again/i)).toBeTruthy();
  });

  it('should display AccessDenied message', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('AccessDenied') });
    render(Component);

    expect(screen.getByText(/You do not have permission to sign in/i)).toBeTruthy();
  });

  it('should display Configuration error message', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('Configuration') });
    render(Component);

    expect(screen.getByText(/problem with the server configuration/i)).toBeTruthy();
  });

  it('should display network error message when Keycloak unavailable', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('NetworkError') });
    render(Component);

    expect(screen.getByText(/Unable to connect to authentication server/i)).toBeTruthy();
  });

  it('should have Try Again link', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams() });
    render(Component);

    const link = screen.getByRole('link', { name: /Try Again/i });
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/auth/signin');
  });

  it('should fall back to default message for unknown error types', async () => {
    const Component = await AuthErrorPage({ searchParams: createSearchParams('UnknownError') });
    render(Component);

    expect(screen.getByText(/An unexpected error occurred/i)).toBeTruthy();
  });
});

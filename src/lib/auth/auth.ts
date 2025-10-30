import NextAuth from 'next-auth';
import type { NextAuthConfig } from 'next-auth';
import Keycloak from 'next-auth/providers/keycloak';
import { logger } from '@/lib/logger/logger';
import { refreshAccessToken } from './refresh-token';
import { isTokenExpired } from './session';

export const authConfig: NextAuthConfig = {
  providers: [
    Keycloak({
      clientId: process.env.KEYCLOAK_CLIENT_ID,
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
      issuer: process.env.KEYCLOAK_ISSUER,
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: 'lumina.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      // Initial sign in
      if (account && profile) {
        logger.debug('JWT callback: new token created', {
          sub: token.sub,
          provider: account.provider,
        });

        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.idToken = account.id_token;
        token.expiresAt = account.expires_at;

        return token;
      }

      // Return previous token if not expired
      if (!isTokenExpired(token.expiresAt)) {
        return token;
      }

      // Token is expired, try to refresh it
      if (token.refreshToken) {
        logger.debug('Attempting to refresh expired token');

        const refreshedTokens = await refreshAccessToken(token.refreshToken);

        if (refreshedTokens) {
          return {
            ...token,
            accessToken: refreshedTokens.accessToken,
            refreshToken: refreshedTokens.refreshToken,
            idToken: refreshedTokens.idToken,
            expiresAt: refreshedTokens.expiresAt,
          };
        }
      }

      // Refresh failed, return token with error
      logger.warn('Failed to refresh token, session will be invalidated');
      return { ...token, error: 'RefreshAccessTokenError' };
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        session.accessToken = token.accessToken!;
        session.idToken = token.idToken!;
      }

      return session;
    },
  },
  events: {
    async signIn({ user, account }) {
      logger.info('User signed in', {
        userId: user.id,
        provider: account?.provider,
      });

      // Initialize onboarding status in user-service
      if (process.env.USER_SERVICE_URL && user.id && account?.access_token) {
        try {
          const response = await fetch(
            `${process.env.USER_SERVICE_URL}/api/users/${user.id}/onboarding/start`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${account.access_token}`,
                'Content-Type': 'application/json',
              },
            }
          );

          if (response.ok) {
            logger.info('Onboarding status initialized', { userId: user.id });
          } else {
            const errorText = await response.text();
            logger.warn('Failed to initialize onboarding status', {
              userId: user.id,
              status: response.status,
              error: errorText,
            });
          }
        } catch (error) {
          // Log but don't block - will retry later if needed
          logger.warn('Failed to initialize onboarding status', {
            userId: user.id,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      } else {
        if (!process.env.USER_SERVICE_URL) {
          logger.warn('USER_SERVICE_URL not configured, skipping onboarding status initialization');
        }
      }
    },
    async signOut(params) {
      if ('token' in params && params.token) {
        logger.info('User signed out', {
          userId: params.token.sub,
        });
      }
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

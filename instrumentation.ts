/**
 * Instrumentation file for Next.js 15
 * This file is executed once when the server starts
 * Used for environment validation and other startup tasks
 */

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { validateEnv } = await import('./src/lib/env/validateEnv');

    try {
      validateEnv();
      console.log('✓ Environment validation passed');
    } catch (error) {
      console.error('✗ Environment validation failed:', error instanceof Error ? error.message : error);
      // Fail fast - don't start the server with invalid configuration
      process.exit(1);
    }
  }
}

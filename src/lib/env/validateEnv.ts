/**
 * Environment variable validation for onboarding service
 * Ensures all required variables are set and validates URL protocols based on environment
 */

/**
 * Get required environment variable
 * @param name - Environment variable name
 * @returns Environment variable value
 * @throws Error if variable is not set or empty
 */
export function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

/**
 * Validate URL protocol based on environment
 * @param url - URL to validate
 * @param varName - Variable name for error messages
 * @throws Error if URL protocol is incorrect for the environment
 */
function validateUrlProtocol(url: string, varName: string): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const isLocalhost = url.includes('localhost') || url.includes('127.0.0.1');
  const isHttps = url.startsWith('https://');

  if (isProduction && !isLocalhost && !isHttps) {
    throw new Error(`${varName} must use HTTPS in production environment`);
  }

  if (!isProduction && isLocalhost && isHttps) {
    throw new Error(`${varName} should use HTTP for localhost in development`);
  }
}

/**
 * Validate all required environment variables for onboarding service
 * Call this at application startup to fail fast if configuration is invalid
 * @throws Error if any required variable is missing or invalid
 */
export function validateEnv(): void {
  // Required service URLs
  const userServiceUrl = getRequiredEnv('USER_SERVICE_URL');
  const clientAppUrl = getRequiredEnv('CLIENT_APP_URL');

  // Required Keycloak configuration
  getRequiredEnv('KEYCLOAK_ISSUER');
  getRequiredEnv('KEYCLOAK_CLIENT_ID');
  getRequiredEnv('KEYCLOAK_CLIENT_SECRET');

  // Validate URL protocols
  validateUrlProtocol(userServiceUrl, 'USER_SERVICE_URL');
  validateUrlProtocol(clientAppUrl, 'CLIENT_APP_URL');
}

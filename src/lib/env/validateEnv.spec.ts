import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateEnv, getRequiredEnv } from './validateEnv';

describe('validateEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset process.env before each test
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    // Restore original env
    process.env = originalEnv;
  });

  describe('validateEnv', () => {
    it('should pass when all required variables are set', () => {
      process.env.USER_SERVICE_URL = 'http://localhost:3004';
      process.env.CLIENT_APP_URL = 'http://localhost:5173';
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).not.toThrow();
    });

    it('should throw error when USER_SERVICE_URL is missing', () => {
      delete process.env.USER_SERVICE_URL;
      process.env.CLIENT_APP_URL = 'http://localhost:5173';
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow('Missing required environment variable: USER_SERVICE_URL');
    });

    it('should throw error when CLIENT_APP_URL is missing', () => {
      process.env.USER_SERVICE_URL = 'http://localhost:3004';
      delete process.env.CLIENT_APP_URL;
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow('Missing required environment variable: CLIENT_APP_URL');
    });

    it('should reject HTTP in production for USER_SERVICE_URL', () => {
      process.env.NODE_ENV = 'production';
      process.env.USER_SERVICE_URL = 'http://user-service.lumina.study';
      process.env.CLIENT_APP_URL = 'https://app.lumina.study';
      process.env.KEYCLOAK_ISSUER = 'https://keycloak.lumina.study/realms/lumina-prod';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow(
        'USER_SERVICE_URL must use HTTPS in production environment'
      );
    });

    it('should reject HTTP in production for CLIENT_APP_URL', () => {
      process.env.NODE_ENV = 'production';
      process.env.USER_SERVICE_URL = 'https://user-service.lumina.study';
      process.env.CLIENT_APP_URL = 'http://app.lumina.study';
      process.env.KEYCLOAK_ISSUER = 'https://keycloak.lumina.study/realms/lumina-prod';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow(
        'CLIENT_APP_URL must use HTTPS in production environment'
      );
    });

    it('should allow HTTP for localhost in production', () => {
      process.env.NODE_ENV = 'production';
      process.env.USER_SERVICE_URL = 'http://localhost:3004';
      process.env.CLIENT_APP_URL = 'http://localhost:5173';
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).not.toThrow();
    });

    it('should reject HTTPS for localhost in development', () => {
      process.env.NODE_ENV = 'development';
      process.env.USER_SERVICE_URL = 'https://localhost:3004';
      process.env.CLIENT_APP_URL = 'http://localhost:5173';
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      process.env.KEYCLOAK_CLIENT_ID = 'onboarding-service';
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow(
        'USER_SERVICE_URL should use HTTP for localhost in development'
      );
    });

    it('should validate all Keycloak variables are present', () => {
      process.env.USER_SERVICE_URL = 'http://localhost:3004';
      process.env.CLIENT_APP_URL = 'http://localhost:5173';
      process.env.KEYCLOAK_ISSUER = 'http://localhost:8080/realms/lumina-dev';
      delete process.env.KEYCLOAK_CLIENT_ID;
      process.env.KEYCLOAK_CLIENT_SECRET = 'secret';

      expect(() => { validateEnv(); }).toThrow('Missing required environment variable: KEYCLOAK_CLIENT_ID');
    });
  });

  describe('getRequiredEnv', () => {
    it('should return value when environment variable exists', () => {
      process.env.TEST_VAR = 'test-value';

      const result = getRequiredEnv('TEST_VAR');

      expect(result).toBe('test-value');
    });

    it('should throw error when environment variable is missing', () => {
      delete process.env.MISSING_VAR;

      expect(() => getRequiredEnv('MISSING_VAR')).toThrow(
        'Missing required environment variable: MISSING_VAR'
      );
    });

    it('should throw error when environment variable is empty string', () => {
      process.env.EMPTY_VAR = '';

      expect(() => getRequiredEnv('EMPTY_VAR')).toThrow(
        'Missing required environment variable: EMPTY_VAR'
      );
    });
  });
});

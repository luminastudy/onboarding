import { describe, it, expect, vi } from 'vitest';
import {
  createValidatedAction,
  createRetryableValidatedAction,
  createSimpleValidatedAction,
  withValidation,
  success,
  error,
  isSuccess,
  isError,
  type ValidatedActionHandler,
} from './validated-action';
import { createSuccessResult, createErrorResult } from './action-wrapper';
import type { GoalsStepData, ProfileSetupData } from '../validation/schemas';

describe('Validated Action', () => {
  describe('createValidatedAction', () => {
    it('should validate and execute with valid data', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi.fn().mockResolvedValue(
        createSuccessResult()
      );

      const action = createValidatedAction(handler, {
        stepId: 'goals',
        actionName: 'saveGoals',
      });

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(true);
      expect(handler).toHaveBeenCalledWith(validInput);
    });

    it('should reject invalid data', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi.fn();

      const action = createValidatedAction(handler, {
        stepId: 'goals',
        actionName: 'saveGoals',
      });

      const invalidInput = {
        selectedGoals: [], // Invalid: empty array
      };

      const result = await action(invalidInput);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe('VALIDATION_ERROR');
        expect(result.errors).toBeDefined();
      }
      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle handler errors', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi.fn().mockResolvedValue(
        createErrorResult('Handler failed')
      );

      const action = createValidatedAction(handler, {
        stepId: 'goals',
        actionName: 'saveGoals',
      });

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Handler failed');
      }
    });

    it('should retry on failure when retry enabled', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi
        .fn()
        .mockRejectedValueOnce(new Error('NETWORK_ERROR'))
        .mockResolvedValue(createSuccessResult({ saved: true }));

      const action = createValidatedAction(handler, {
        stepId: 'goals',
        actionName: 'saveGoals',
        retry: true,
        retryOptions: {
          maxAttempts: 3,
          initialDelayMs: 10,
        },
      });

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(true);
      expect(handler).toHaveBeenCalledTimes(2);
    });
  });

  describe('createRetryableValidatedAction', () => {
    it('should create action with retry enabled', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi
        .fn()
        .mockRejectedValueOnce(new Error('ECONNREFUSED'))
        .mockResolvedValue(createSuccessResult());

      const action = createRetryableValidatedAction(handler, {
        stepId: 'goals',
        actionName: 'saveGoals',
        retryOptions: {
          maxAttempts: 3,
          initialDelayMs: 10,
        },
      });

      const validInput: GoalsStepData = {
        selectedGoals: ['prepare-exams'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(true);
      expect(handler).toHaveBeenCalledTimes(2);
    });
  });

  describe('createSimpleValidatedAction', () => {
    it('should create action without retry', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi.fn().mockResolvedValue(
        createSuccessResult()
      );

      const action = createSimpleValidatedAction(handler, 'goals', 'saveGoals');

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(true);
      expect(handler).toHaveBeenCalledWith(validInput);
    });

    it('should not retry on failure', async () => {
      const handler: ValidatedActionHandler<'goals'> = vi.fn().mockRejectedValue(
        new Error('NETWORK_ERROR')
      );

      const action = createSimpleValidatedAction(handler, 'goals', 'saveGoals');

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await action(validInput);

      expect(result.success).toBe(false);
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  describe('withValidation', () => {
    it('should wrap action with validation', async () => {
      const mockAction = vi.fn().mockResolvedValue(createSuccessResult());
      const wrapped = withValidation(mockAction, 'goals');

      const validInput: GoalsStepData = {
        selectedGoals: ['improve-grades'],
      };

      const result = await wrapped(validInput);

      expect(result.success).toBe(true);
      expect(mockAction).toHaveBeenCalledWith(validInput);
    });

    it('should validate before calling action', async () => {
      const mockAction = vi.fn();
      const wrapped = withValidation(mockAction, 'goals');

      const invalidInput = {
        selectedGoals: [],
      };

      const result = await wrapped(invalidInput);

      expect(result.success).toBe(false);
      expect(mockAction).not.toHaveBeenCalled();
    });
  });

  describe('success and error helpers', () => {
    it('should create success result', () => {
      const result = success({ value: 'test' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ value: 'test' });
      }
    });

    it('should create success result without data', () => {
      const result = success();

      expect(result.success).toBe(true);
    });

    it('should create error result', () => {
      const result = error('Something went wrong', 'ERROR_CODE');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Something went wrong');
        expect(result.code).toBe('ERROR_CODE');
      }
    });
  });

  describe('isSuccess and isError type guards', () => {
    it('should identify success result', () => {
      const result = success({ value: 'test' });

      expect(isSuccess(result)).toBe(true);
      expect(isError(result)).toBe(false);
    });

    it('should identify error result', () => {
      const result = error('Failed');

      expect(isSuccess(result)).toBe(false);
      expect(isError(result)).toBe(true);
    });
  });

  describe('complex validation scenarios', () => {
    it('should validate profile setup data', async () => {
      const handler: ValidatedActionHandler<'profile-setup'> = vi.fn().mockResolvedValue(
        createSuccessResult()
      );

      const action = createValidatedAction(handler, {
        stepId: 'profile-setup',
        actionName: 'saveProfile',
      });

      const validInput: ProfileSetupData = {
        universityId: 'uni-123',
        universityName: 'Test University',
        degreeId: 'deg-456',
        degreeName: 'Computer Science',
        agreedToTerms: true,
      };

      const result = await action(validInput);

      expect(result.success).toBe(true);
    });

    it('should reject profile setup without terms agreement', async () => {
      const handler: ValidatedActionHandler<'profile-setup'> = vi.fn();

      const action = createValidatedAction(handler, {
        stepId: 'profile-setup',
        actionName: 'saveProfile',
      });

      const invalidInput = {
        universityId: 'uni-123',
        universityName: 'Test University',
        degreeId: 'deg-456',
        degreeName: 'Computer Science',
        agreedToTerms: false,
      };

      const result = await action(invalidInput);

      expect(result.success).toBe(false);
      expect(handler).not.toHaveBeenCalled();
    });
  });
});

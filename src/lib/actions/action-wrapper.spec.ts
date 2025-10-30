import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  withActionWrapper,
  createSuccessResult,
  createErrorResult,
  createValidationError,
  ActionExecutionError,
  throwActionError,
  isActionSuccess,
  isActionError,
  unwrapActionResult,
  formatValidationErrors,
  getFieldErrors,
  type ActionResult,
  type ValidationError,
} from './action-wrapper';

describe('Action Wrapper', () => {
  describe('withActionWrapper', () => {
    it('should execute action successfully', async () => {
      const mockAction = vi.fn().mockResolvedValue(createSuccessResult({ value: 'test' }));
      const wrapped = withActionWrapper(mockAction, { actionName: 'testAction' });

      const result = await wrapped({ input: 'data' });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ value: 'test' });
      }
      expect(mockAction).toHaveBeenCalledWith({ input: 'data' });
    });

    it('should handle action errors', async () => {
      const mockAction = vi.fn().mockResolvedValue(createErrorResult('Action failed'));
      const wrapped = withActionWrapper(mockAction, { actionName: 'testAction' });

      const result = await wrapped({ input: 'data' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Action failed');
      }
    });

    it('should catch and handle ActionExecutionError', async () => {
      const mockAction = vi.fn().mockRejectedValue(
        new ActionExecutionError('Execution failed', 'EXEC_ERROR')
      );
      const wrapped = withActionWrapper(mockAction, { actionName: 'testAction' });

      const result = await wrapped({ input: 'data' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Execution failed');
        expect(result.code).toBe('EXEC_ERROR');
      }
    });

    it('should catch and handle unexpected errors', async () => {
      const mockAction = vi.fn().mockRejectedValue(new Error('Unexpected error'));
      const wrapped = withActionWrapper(mockAction, { actionName: 'testAction' });

      const result = await wrapped({ input: 'data' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('An unexpected error occurred. Please try again.');
        expect(result.code).toBe('UNEXPECTED_ERROR');
      }
    });

    it('should handle validation errors in ActionExecutionError', async () => {
      const validationErrors: ValidationError[] = [
        { field: 'email', message: 'Invalid email' },
      ];
      const mockAction = vi.fn().mockRejectedValue(
        new ActionExecutionError('Validation failed', 'VALIDATION_ERROR', validationErrors)
      );
      const wrapped = withActionWrapper(mockAction, { actionName: 'testAction' });

      const result = await wrapped({ input: 'data' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toEqual(validationErrors);
      }
    });
  });

  describe('createSuccessResult', () => {
    it('should create success result with data', () => {
      const result = createSuccessResult({ value: 'test' });

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ value: 'test' });
    });

    it('should create success result with message', () => {
      const result = createSuccessResult(undefined, 'Operation completed');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Operation completed');
    });

    it('should create success result without data or message', () => {
      const result = createSuccessResult();

      expect(result.success).toBe(true);
      expect(result.data).toBeUndefined();
      expect(result.message).toBeUndefined();
    });
  });

  describe('createErrorResult', () => {
    it('should create error result with message', () => {
      const result = createErrorResult('Something went wrong');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Something went wrong');
    });

    it('should create error result with code', () => {
      const result = createErrorResult('Error occurred', 'ERR_CODE');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Error occurred');
      expect(result.code).toBe('ERR_CODE');
    });

    it('should create error result with validation errors', () => {
      const errors: ValidationError[] = [{ field: 'name', message: 'Name is required' }];
      const result = createErrorResult('Validation failed', 'VALIDATION_ERROR', errors);

      expect(result.success).toBe(false);
      expect(result.errors).toEqual(errors);
    });
  });

  describe('createValidationError', () => {
    it('should create validation error from errors array', () => {
      const errors: ValidationError[] = [
        { field: 'email', message: 'Invalid email' },
        { field: 'password', message: 'Password too short' },
      ];
      const result = createValidationError(errors);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email');
      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.errors).toEqual(errors);
    });

    it('should handle empty errors array', () => {
      const result = createValidationError([]);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Validation failed');
    });
  });

  describe('throwActionError', () => {
    it('should throw ActionExecutionError', () => {
      expect(() => {
        throwActionError('Error message');
      }).toThrow(ActionExecutionError);
    });

    it('should include error code', () => {
      expect(() => {
        throwActionError('Error message', 'ERR_CODE');
      }).toThrow('Error message');
    });

    it('should include validation errors', () => {
      const errors: ValidationError[] = [{ field: 'test', message: 'Test error' }];

      try {
        throwActionError('Validation failed', 'VALIDATION_ERROR', errors);
      } catch (error) {
        expect(error).toBeInstanceOf(ActionExecutionError);
        if (error instanceof ActionExecutionError) {
          expect(error.validationErrors).toEqual(errors);
        }
      }
    });
  });

  describe('isActionSuccess', () => {
    it('should return true for success result', () => {
      const result = createSuccessResult({ value: 'test' });
      expect(isActionSuccess(result)).toBe(true);
    });

    it('should return false for error result', () => {
      const result = createErrorResult('Error');
      expect(isActionSuccess(result)).toBe(false);
    });
  });

  describe('isActionError', () => {
    it('should return true for error result', () => {
      const result = createErrorResult('Error');
      expect(isActionError(result)).toBe(true);
    });

    it('should return false for success result', () => {
      const result = createSuccessResult({ value: 'test' });
      expect(isActionError(result)).toBe(false);
    });
  });

  describe('unwrapActionResult', () => {
    it('should return data from success result', () => {
      const result = createSuccessResult({ value: 'test' });
      const data = unwrapActionResult(result);

      expect(data).toEqual({ value: 'test' });
    });

    it('should throw for error result', () => {
      const result = createErrorResult('Error occurred', 'ERR_CODE');

      expect(() => {
        unwrapActionResult(result);
      }).toThrow(ActionExecutionError);
    });

    it('should throw with validation errors', () => {
      const errors: ValidationError[] = [{ field: 'test', message: 'Test error' }];
      const result = createErrorResult('Validation failed', 'VALIDATION_ERROR', errors);

      try {
        unwrapActionResult(result);
      } catch (error) {
        expect(error).toBeInstanceOf(ActionExecutionError);
        if (error instanceof ActionExecutionError) {
          expect(error.validationErrors).toEqual(errors);
        }
      }
    });
  });

  describe('formatValidationErrors', () => {
    it('should format single error', () => {
      const errors: ValidationError[] = [{ field: 'email', message: 'Invalid email' }];
      const formatted = formatValidationErrors(errors);

      expect(formatted).toBe('Invalid email');
    });

    it('should format multiple errors', () => {
      const errors: ValidationError[] = [
        { field: 'email', message: 'Invalid email' },
        { field: 'password', message: 'Password too short' },
      ];
      const formatted = formatValidationErrors(errors);

      expect(formatted).toContain('Invalid email');
      expect(formatted).toContain('Password too short');
      expect(formatted).toContain('Multiple errors');
    });

    it('should handle empty errors array', () => {
      const formatted = formatValidationErrors([]);

      expect(formatted).toBe('Validation failed');
    });
  });

  describe('getFieldErrors', () => {
    it('should create field error map', () => {
      const errors: ValidationError[] = [
        { field: 'email', message: 'Invalid email' },
        { field: 'password', message: 'Password too short' },
      ];
      const fieldErrors = getFieldErrors(errors);

      expect(fieldErrors).toEqual({
        email: 'Invalid email',
        password: 'Password too short',
      });
    });

    it('should handle empty errors array', () => {
      const fieldErrors = getFieldErrors([]);

      expect(fieldErrors).toEqual({});
    });

    it('should handle duplicate field errors', () => {
      const errors: ValidationError[] = [
        { field: 'email', message: 'Invalid email' },
        { field: 'email', message: 'Email already exists' },
      ];
      const fieldErrors = getFieldErrors(errors);

      // Should use the last error for the field
      expect(fieldErrors.email).toBe('Email already exists');
    });
  });
});

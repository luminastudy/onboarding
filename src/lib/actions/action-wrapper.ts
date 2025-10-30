import { logger } from '../logger/logger';
import type { ValidationError } from '../validation/validator';

export interface ActionSuccess<T = unknown> {
  success: true;
  data?: T;
  message?: string;
}

export interface ActionError {
  success: false;
  error: string;
  errors?: ValidationError[];
  code?: string;
}

export type ActionResult<T = unknown> = ActionSuccess<T> | ActionError;

export interface ActionOptions {
  actionName: string;
  requireAuth?: boolean;
  logInput?: boolean;
  logOutput?: boolean;
}

export class ActionExecutionError extends Error {
  constructor(
    message: string,
    public code?: string,
    public validationErrors?: ValidationError[]
  ) {
    super(message);
    this.name = 'ActionExecutionError';
  }
}

/**
 * Wraps a server action with error handling, logging, and validation
 * @param action - The server action to wrap
 * @param options - Configuration options
 * @returns Wrapped action with enhanced error handling
 */
export function withActionWrapper<TInput, TOutput>(
  action: (input: TInput) => Promise<ActionResult<TOutput>>,
  options: ActionOptions
): (input: TInput) => Promise<ActionResult<TOutput>> {
  return async (input: TInput): Promise<ActionResult<TOutput>> => {
    const startTime = Date.now();

    try {
      if (options.logInput) {
        logger.debug(`Action ${options.actionName} started`, {
          input,
        });
      } else {
        logger.debug(`Action ${options.actionName} started`);
      }

      const result = await action(input);

      const duration = Date.now() - startTime;

      if (result.success) {
        if (options.logOutput) {
          logger.info(`Action ${options.actionName} completed successfully`, {
            duration,
            data: result.data,
          });
        } else {
          logger.info(`Action ${options.actionName} completed successfully`, {
            duration,
          });
        }
      } else {
        logger.warn(`Action ${options.actionName} failed`, {
          duration,
          error: result.error,
          code: result.code,
        });
      }

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      if (error instanceof ActionExecutionError) {
        logger.error(`Action ${options.actionName} execution error`, {
          duration,
          error: error.message,
          code: error.code,
          validationErrors: error.validationErrors,
        });

        return {
          success: false,
          error: error.message,
          code: error.code,
          errors: error.validationErrors,
        };
      }

      logger.error(`Action ${options.actionName} unexpected error`, {
        duration,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });

      return {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
        code: 'UNEXPECTED_ERROR',
      };
    }
  };
}

/**
 * Creates a success result
 * @param data - Optional data to include in response
 * @param message - Optional success message
 * @returns Success action result
 */
export function createSuccessResult<T>(data?: T, message?: string): ActionSuccess<T> {
  return {
    success: true,
    data,
    message,
  };
}

/**
 * Creates an error result
 * @param error - Error message
 * @param code - Optional error code
 * @param errors - Optional validation errors
 * @returns Error action result
 */
export function createErrorResult(
  error: string,
  code?: string,
  errors?: ValidationError[]
): ActionError {
  return {
    success: false,
    error,
    code,
    errors,
  };
}

/**
 * Creates a validation error result from validation errors
 * @param errors - Validation errors
 * @returns Error action result with validation errors
 */
export function createValidationError(errors: ValidationError[]): ActionError {
  const firstError = errors[0];
  return {
    success: false,
    error: firstError?.message || 'Validation failed',
    code: 'VALIDATION_ERROR',
    errors,
  };
}

/**
 * Throws an ActionExecutionError
 * @param message - Error message
 * @param code - Optional error code
 * @param validationErrors - Optional validation errors
 */
export function throwActionError(
  message: string,
  code?: string,
  validationErrors?: ValidationError[]
): never {
  throw new ActionExecutionError(message, code, validationErrors);
}

/**
 * Checks if an action result is successful
 * @param result - Action result to check
 * @returns True if result is successful
 */
export function isActionSuccess<T>(result: ActionResult<T>): result is ActionSuccess<T> {
  return result.success;
}

/**
 * Checks if an action result is an error
 * @param result - Action result to check
 * @returns True if result is an error
 */
export function isActionError<T>(result: ActionResult<T>): result is ActionError {
  return !result.success;
}

/**
 * Extracts data from a successful action result or throws
 * @param result - Action result
 * @returns Data from successful result
 * @throws ActionExecutionError if result is an error
 */
export function unwrapActionResult<T>(result: ActionResult<T>): T | undefined {
  if (isActionSuccess(result)) {
    return result.data;
  }

  throw new ActionExecutionError(result.error, result.code, result.errors);
}

/**
 * Formats validation errors for display
 * @param errors - Validation errors
 * @returns Formatted error message
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) {
    return 'Validation failed';
  }

  if (errors.length === 1) {
    return errors[0].message;
  }

  return `Multiple errors: ${errors.map((e) => e.message).join(', ')}`;
}

/**
 * Gets field errors as a map for form display
 * @param errors - Validation errors
 * @returns Map of field names to error messages
 */
export function getFieldErrors(errors: ValidationError[]): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const error of errors) {
    fieldErrors[error.field] = error.message;
  }

  return fieldErrors;
}

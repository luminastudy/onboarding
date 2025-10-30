import { validateStepData } from '../validation/validator';
import type { StepId, StepDataMap } from '../validation/schemas';
import {
  createSuccessResult,
  createErrorResult,
  createValidationError,
  withActionWrapper,
  type ActionOptions,
  type ActionResult,
} from './action-wrapper';
import { withRetry, createApiRetryOptions, type RetryOptions } from './retry-logic';

// Re-export ActionResult for convenience
export type { ActionResult } from './action-wrapper';

export interface ValidatedActionOptions<T extends StepId> extends ActionOptions {
  stepId: T;
  retry?: boolean;
  retryOptions?: RetryOptions;
}

export type ValidatedActionHandler<T extends StepId, TOutput = void> = (
  data: StepDataMap[T]
) => Promise<ActionResult<TOutput>>;

/**
 * Creates a validated server action that integrates:
 * - Input validation using Zod schemas
 * - Error handling and logging
 * - Optional retry logic
 *
 * @param handler - The action handler that receives validated data
 * @param options - Configuration options
 * @returns Server action with validation and error handling
 */
export function createValidatedAction<T extends StepId, TOutput = void>(
  handler: ValidatedActionHandler<T, TOutput>,
  options: ValidatedActionOptions<T>
): (input: unknown) => Promise<ActionResult<TOutput>> {
  const actionWithWrapper = withActionWrapper(
    async (input: unknown): Promise<ActionResult<TOutput>> => {
      // Validate input data
      const validationResult = validateStepData(options.stepId, input);

      if (!validationResult.success) {
        return createValidationError(validationResult.errors || []);
      }

      // Execute handler with validated data
      const executeHandler = async (): Promise<ActionResult<TOutput>> => {
        return await handler(validationResult.data!);
      };

      // Apply retry logic if enabled
      if (options.retry) {
        const retryOptions = options.retryOptions || createApiRetryOptions();
        const retryResult = await withRetry(executeHandler, retryOptions);

        if (retryResult.success && retryResult.data) {
          return retryResult.data;
        }

        return createErrorResult(
          retryResult.error?.message || 'Operation failed after retries',
          'RETRY_EXHAUSTED'
        );
      }

      return await executeHandler();
    },
    options
  );

  return actionWithWrapper;
}

/**
 * Creates a validated action with retry enabled by default
 * @param handler - The action handler
 * @param options - Configuration options
 * @returns Server action with validation and retry logic
 */
export function createRetryableValidatedAction<T extends StepId, TOutput = void>(
  handler: ValidatedActionHandler<T, TOutput>,
  options: Omit<ValidatedActionOptions<T>, 'retry'>
): (input: unknown) => Promise<ActionResult<TOutput>> {
  return createValidatedAction(handler, {
    ...options,
    retry: true,
  });
}

/**
 * Creates a simple validated action without retry
 * @param handler - The action handler
 * @param stepId - Step identifier for validation
 * @param actionName - Name for logging
 * @returns Server action with validation
 */
export function createSimpleValidatedAction<T extends StepId, TOutput = void>(
  handler: ValidatedActionHandler<T, TOutput>,
  stepId: T,
  actionName: string
): (input: unknown) => Promise<ActionResult<TOutput>> {
  return createValidatedAction(handler, {
    stepId,
    actionName,
    retry: false,
  });
}

/**
 * Wraps an existing server action with validation
 * @param action - Existing server action
 * @param stepId - Step identifier for validation
 * @returns Action with validation
 */
export function withValidation<T extends StepId>(
  action: (data: StepDataMap[T]) => Promise<ActionResult>,
  stepId: T
): (input: unknown) => Promise<ActionResult> {
  return async (input: unknown): Promise<ActionResult> => {
    const validationResult = validateStepData(stepId, input);

    if (!validationResult.success) {
      return createValidationError(validationResult.errors || []);
    }

    return await action(validationResult.data!);
  };
}

/**
 * Helper to create a successful action result with type inference
 * @param data - Result data
 * @returns Typed success result
 */
export function success<T>(data?: T): ActionResult<T> {
  return createSuccessResult(data);
}

/**
 * Helper to create an error action result
 * @param message - Error message
 * @param code - Optional error code
 * @returns Error result
 */
export function error(message: string, code?: string): ActionResult {
  return createErrorResult(message, code);
}

/**
 * Type guard to check if action was successful
 * @param result - Action result
 * @returns True if successful
 */
export function isSuccess<T>(result: ActionResult<T>): result is { success: true; data?: T } {
  return result.success;
}

/**
 * Type guard to check if action failed
 * @param result - Action result
 * @returns True if failed
 */
export function isError(result: ActionResult): result is { success: false; error: string } {
  return !result.success;
}

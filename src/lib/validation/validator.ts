import { z } from 'zod';
import { STEP_SCHEMAS, type StepId, type StepDataMap } from './schemas';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult<T = unknown> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
  error?: string;
}

/**
 * Validates step data against its schema
 * @param stepId - The step identifier
 * @param data - The data to validate
 * @returns ValidationResult with typed data or errors
 */
export function validateStepData<T extends StepId>(
  stepId: T,
  data: unknown
): ValidationResult<StepDataMap[T]> {
  const schema = STEP_SCHEMAS[stepId];

  if (!schema) {
    return {
      success: false,
      error: `Unknown step: ${stepId}`,
    };
  }

  try {
    const validatedData = schema.parse(data) as StepDataMap[T];
    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const validationErrors: ValidationError[] = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return {
        success: false,
        errors: validationErrors,
        error: validationErrors[0]?.message || 'Validation failed',
      };
    }

    return {
      success: false,
      error: 'An unexpected validation error occurred',
    };
  }
}

/**
 * Validates multiple fields individually and returns field-level results
 * @param stepId - The step identifier
 * @param data - The data to validate
 * @returns Map of field names to validation results
 */
export function validateFields<T extends StepId>(
  stepId: T,
  data: Partial<StepDataMap[T]>
): Record<string, ValidationError | null> {
  const schema = STEP_SCHEMAS[stepId];

  if (!schema) {
    return {};
  }

  const results: Record<string, ValidationError | null> = {};

  try {
    schema.parse(data);
    // If parse succeeds, all fields are valid
    Object.keys(data).forEach((key) => {
      results[key] = null;
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Mark all provided fields as valid initially
      Object.keys(data).forEach((key) => {
        results[key] = null;
      });

      // Override with actual errors
      error.errors.forEach((err) => {
        const field = err.path.join('.');
        results[field] = {
          field,
          message: err.message,
        };
      });
    }
  }

  return results;
}

/**
 * Checks if a step's data is valid
 * @param stepId - The step identifier
 * @param data - The data to validate
 * @returns True if valid, false otherwise
 */
export function isStepDataValid<T extends StepId>(
  stepId: T,
  data: unknown
): data is StepDataMap[T] {
  const result = validateStepData(stepId, data);
  return result.success;
}

/**
 * Validates that all required fields for a step are present
 * @param stepId - The step identifier
 * @param data - The data to check
 * @returns ValidationResult indicating if required fields are present
 */
export function validateRequiredFields<T extends StepId>(
  stepId: T,
  data: unknown
): ValidationResult {
  if (!data || typeof data !== 'object') {
    return {
      success: false,
      error: 'Invalid data format',
    };
  }

  const result = validateStepData(stepId, data);

  if (!result.success) {
    const missingFields = result.errors?.filter((err) =>
      err.message.includes('required') || err.message.includes('Please select')
    );

    return {
      success: false,
      errors: missingFields,
      error: missingFields && missingFields.length > 0
        ? `Missing required fields: ${missingFields.map((e) => e.field).join(', ')}`
        : result.error,
    };
  }

  return {
    success: true,
    data: result.data,
  };
}

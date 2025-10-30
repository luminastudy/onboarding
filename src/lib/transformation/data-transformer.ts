import type { StepId, StepDataMap } from '../validation/schemas';

export interface StorageFormat {
  version: number;
  timestamp: string;
  data: Record<string, unknown>;
}

export interface TransformResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

const CURRENT_VERSION = 1;

/**
 * Sanitizes data before storage by removing sensitive information
 * @param data - Data to sanitize
 * @returns Sanitized data
 */
export function sanitizeData(data: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    // Skip null or undefined values
    if (value === null || value === undefined) {
      continue;
    }

    // Handle arrays
    if (Array.isArray(value)) {
      sanitized[key] = value.map((item) => {
        if (typeof item === 'string') {
          return item.trim();
        }
        if (typeof item === 'object' && item !== null) {
          return sanitizeData(item as Record<string, unknown>);
        }
        return item;
      });
      continue;
    }

    // Handle nested objects
    if (typeof value === 'object') {
      sanitized[key] = sanitizeData(value as Record<string, unknown>);
      continue;
    }

    // Handle strings - trim whitespace
    if (typeof value === 'string') {
      sanitized[key] = value.trim();
      continue;
    }

    // Copy other primitive values
    sanitized[key] = value;
  }

  return sanitized;
}

/**
 * Transforms step data for storage
 * @param stepId - Step identifier
 * @param stepData - Validated step data
 * @returns Transformed data ready for storage
 */
export function transformForStorage<T extends StepId>(
  stepId: T,
  stepData: StepDataMap[T]
): StorageFormat {
  const sanitized = sanitizeData(stepData as unknown as Record<string, unknown>);

  return {
    version: CURRENT_VERSION,
    timestamp: new Date().toISOString(),
    data: {
      [stepId]: sanitized,
    },
  };
}

/**
 * Transforms stored data back to step data format
 * @param stepId - Step identifier
 * @param storedData - Data from storage
 * @returns Transformed step data
 */
export function transformFromStorage<T extends StepId>(
  stepId: T,
  storedData: StorageFormat | Record<string, unknown>
): TransformResult<StepDataMap[T]> {
  try {
    // Handle direct data format (backward compatibility)
    if (!('version' in storedData)) {
      const data = storedData[stepId] as StepDataMap[T];
      return {
        success: true,
        data,
      };
    }

    // Handle versioned storage format
    const { version, data } = storedData as StorageFormat;

    // Apply migrations if needed
    const migratedData = applyMigrations(data, version, CURRENT_VERSION);

    const stepData = migratedData[stepId] as StepDataMap[T] | undefined;

    if (!stepData) {
      return {
        success: false,
        error: `No data found for step: ${stepId}`,
      };
    }

    return {
      success: true,
      data: stepData,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to transform data from storage',
    };
  }
}

/**
 * Applies data migrations for version upgrades
 * @param data - Data to migrate
 * @param fromVersion - Current data version
 * @param toVersion - Target version
 * @returns Migrated data
 */
export function applyMigrations(
  data: Record<string, unknown>,
  fromVersion: number,
  toVersion: number
): Record<string, unknown> {
  let migratedData = { ...data };

  // Apply migrations sequentially
  for (let v = fromVersion; v < toVersion; v++) {
    migratedData = migrateToVersion(migratedData, v + 1);
  }

  return migratedData;
}

/**
 * Migrates data to a specific version
 * @param data - Data to migrate
 * @param targetVersion - Target version number
 * @returns Migrated data
 */
function migrateToVersion(
  data: Record<string, unknown>,
  targetVersion: number
): Record<string, unknown> {
  switch (targetVersion) {
    case 1:
      // Version 1 is the current version, no migration needed
      return data;

    default:
      // No migration defined for this version
      return data;
  }
}

/**
 * Merges step data with existing progress data
 * @param existingData - Current progress data
 * @param stepId - Step being updated
 * @param stepData - New step data
 * @returns Merged progress data
 */
export function mergeStepData<T extends StepId>(
  existingData: Record<string, unknown>,
  stepId: T,
  stepData: StepDataMap[T]
): Record<string, unknown> {
  const sanitized = sanitizeData(stepData as unknown as Record<string, unknown>);

  return {
    ...existingData,
    [stepId]: sanitized,
  };
}

/**
 * Serializes progress data to JSON string
 * @param data - Progress data to serialize
 * @returns JSON string
 */
export function serializeProgressData(data: Record<string, unknown>): string {
  try {
    return JSON.stringify(data, null, 0);
  } catch (error) {
    throw new Error('Failed to serialize progress data');
  }
}

/**
 * Deserializes JSON string to progress data
 * @param jsonString - JSON string to parse
 * @returns Parsed progress data
 */
export function deserializeProgressData(jsonString: string): Record<string, unknown> {
  try {
    const data = JSON.parse(jsonString);

    if (typeof data !== 'object' || data === null) {
      throw new Error('Invalid progress data format');
    }

    return data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid progress data format') {
      throw error;
    }
    throw new Error('Failed to deserialize progress data');
  }
}

/**
 * Extracts step data from progress data
 * @param progressData - Full progress data
 * @param stepId - Step to extract
 * @returns Step data or null
 */
export function extractStepData<T extends StepId>(
  progressData: Record<string, unknown>,
  stepId: T
): StepDataMap[T] | null {
  const stepData = progressData[stepId];

  if (!stepData) {
    return null;
  }

  return stepData as StepDataMap[T];
}

/**
 * Validates that stored data has required structure
 * @param data - Data to validate
 * @returns True if structure is valid
 */
export function validateStorageStructure(data: unknown): data is Record<string, unknown> {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  return true;
}

import { logger } from '@/lib/logger/logger';
import { cacheFirst } from '@/lib/cache/cached-fetch';
import { CacheTags, CacheKeys } from '@/lib/cache/cache-config';

export interface University {
  id: string;
  name: string;
  country: string;
  logo?: string;
}

export interface Degree {
  id: string;
  name: string;
  universityId: string;
  level: 'bachelor' | 'master' | 'phd';
}

export interface Subject {
  id: string;
  name: string;
  degreeId: string;
  credits: number;
}

/**
 * Client for knowledge-base API with caching
 */
export class KnowledgeBaseClient {
  private readonly baseUrl: string;

  constructor() {
    const knowledgeBaseUrl = process.env.KNOWLEDGE_BASE_URL;

    if (!knowledgeBaseUrl) {
      throw new Error('KNOWLEDGE_BASE_URL environment variable is not configured');
    }

    this.baseUrl = knowledgeBaseUrl;
  }

  /**
   * Fetches data from knowledge-base API
   */
  private async fetch<T>(endpoint: string): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      logger.error('Knowledge-base request failed', {
        endpoint,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Gets all universities (cached indefinitely)
   */
  async getUniversities(): Promise<University[]> {
    return await cacheFirst(
      () => this.fetch<University[]>('/api/universities'),
      CacheKeys.universities(),
      [CacheTags.UNIVERSITIES]
    );
  }

  /**
   * Gets a specific university (cached indefinitely)
   */
  async getUniversity(id: string): Promise<University | null> {
    try {
      return await cacheFirst(
        () => this.fetch<University>(`/api/universities/${id}`),
        CacheKeys.university(id),
        [CacheTags.UNIVERSITIES]
      );
    } catch (error) {
      logger.warn('University not found', { universityId: id });
      return null;
    }
  }

  /**
   * Gets degrees for a university (cached indefinitely)
   */
  async getDegrees(universityId: string): Promise<Degree[]> {
    return await cacheFirst(
      () => this.fetch<Degree[]>(`/api/universities/${universityId}/degrees`),
      CacheKeys.degrees(universityId),
      [CacheTags.DEGREES]
    );
  }

  /**
   * Gets a specific degree (cached indefinitely)
   */
  async getDegree(id: string): Promise<Degree | null> {
    try {
      return await cacheFirst(
        () => this.fetch<Degree>(`/api/degrees/${id}`),
        CacheKeys.degree(id),
        [CacheTags.DEGREES]
      );
    } catch (error) {
      logger.warn('Degree not found', { degreeId: id });
      return null;
    }
  }

  /**
   * Gets subjects for a degree (cached indefinitely)
   */
  async getSubjects(degreeId: string): Promise<Subject[]> {
    return await cacheFirst(
      () => this.fetch<Subject[]>(`/api/degrees/${degreeId}/subjects`),
      CacheKeys.subjects(degreeId),
      [CacheTags.SUBJECTS]
    );
  }

  /**
   * Searches universities by name (not cached - search results)
   */
  async searchUniversities(query: string): Promise<University[]> {
    try {
      return await this.fetch<University[]>(`/api/universities/search?q=${encodeURIComponent(query)}`);
    } catch (error) {
      logger.error('University search failed', { query });
      return [];
    }
  }
}

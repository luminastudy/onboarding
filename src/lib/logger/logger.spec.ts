import { describe, it, expect, vi, beforeEach } from 'vitest';
import { logger } from './logger';

describe('Logger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  describe('debug', () => {
    it('should log debug messages in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      logger.debug('test debug message', { context: 'test' });

      expect(console.log).toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('info', () => {
    it('should log info messages', () => {
      logger.info('test info message', { context: 'test' });

      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('warn', () => {
    it('should log warning messages', () => {
      logger.warn('test warning message', { context: 'test' });

      expect(console.warn).toHaveBeenCalled();
    });
  });

  describe('error', () => {
    it('should log error messages', () => {
      logger.error('test error message', { context: 'test' });

      expect(console.error).toHaveBeenCalled();
    });

    it('should handle Error objects', () => {
      const error = new Error('test error');
      logger.error('error occurred', { error });

      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('structured output', () => {
    it('should include timestamp in log output', () => {
      logger.info('test message');

      const logCall = (console.log as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(logCall).toContain('"timestamp"');
    });

    it('should include level in log output', () => {
      logger.info('test message');

      const logCall = (console.log as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(logCall).toContain('"level":"info"');
    });

    it('should include message in log output', () => {
      logger.info('test message');

      const logCall = (console.log as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(logCall).toContain('"message":"test message"');
    });
  });
});

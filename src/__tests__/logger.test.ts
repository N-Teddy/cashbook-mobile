import { describe, expect, it } from 'vitest';
import { logger, sanitizeLogData } from '@/utils/logger';

describe('Logger and Sensitive Data Redaction', () => {
  it('redacts sensitive keys in objects', () => {
    const sensitivePayload = {
      email: 'user@example.com',
      password: 'SuperSecretPassword123!',
      pin: '1234',
      token: 'jwt.token.here',
      refreshToken: 'refresh.token.here',
      safeData: {
        accountId: 'acc-123',
        amount: 5000,
        authorization: 'Bearer secret',
      },
    };

    const sanitized = sanitizeLogData(sensitivePayload) as Record<string, unknown>;

    expect(sanitized.email).toBe('user@example.com');
    expect(sanitized.password).toBe('[REDACTED]');
    expect(sanitized.pin).toBe('[REDACTED]');
    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.refreshToken).toBe('[REDACTED]');
    const safeData = sanitized.safeData as Record<string, unknown>;
    expect(safeData.accountId).toBe('acc-123');
    expect(safeData.amount).toBe(5000);
    expect(safeData.authorization).toBe('[REDACTED]');
  });

  it('redacts sensitive keys inside arrays', () => {
    const list = [
      { id: '1', secret: 'my-secret' },
      { id: '2', code: '654321' },
    ];

    const sanitized = sanitizeLogData(list) as Array<Record<string, unknown>>;

    expect(sanitized[0].secret).toBe('[REDACTED]');
    expect(sanitized[1].code).toBe('[REDACTED]');
  });

  it('handles null, undefined and primitives safely', () => {
    expect(sanitizeLogData(null)).toBeNull();
    expect(sanitizeLogData(undefined)).toBeUndefined();
    expect(sanitizeLogData('simple string')).toBe('simple string');
    expect(sanitizeLogData(42)).toBe(42);
  });

  it('provides working logging methods without throwing', () => {
    expect(() => logger.debug('Debug test message', { key: 'value' })).not.toThrow();
    expect(() => logger.info('Info test message')).not.toThrow();
    expect(() => logger.warn('Warn test message', { warnDetail: 'test' })).not.toThrow();
    expect(() =>
      logger.error('Error test message', new Error('Fail'), { context: 'test' }),
    ).not.toThrow();
  });

  it('creates namespaced child loggers', () => {
    const authLog = logger.createNamespace('AUTH_MODULE');
    expect(authLog).toBeDefined();
    expect(typeof authLog.info).toBe('function');
  });
});

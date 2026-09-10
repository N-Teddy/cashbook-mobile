import { consoleTransport, logger as createRNLogger } from 'react-native-logs';
import { ENV } from '@/config/env.config';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const SENSITIVE_KEYS = new Set([
  'password',
  'currentpassword',
  'newpassword',
  'pin',
  'oldpin',
  'newpin',
  'code',
  'token',
  'refreshtoken',
  'accesstoken',
  'idtoken',
  'authorization',
  'secret',
]);

export function sanitizeLogData(data: unknown): unknown {
  if (data === null || data === undefined) return data;
  if (typeof data !== 'object') return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeLogData(item));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeLogData(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

// React Native / Expo dedicated structured logger instance
const baseRNLogger = createRNLogger.createLogger<typeof consoleTransport, LogLevel>({
  severity: ENV.isProduction ? 'warn' : 'debug',
  transport: consoleTransport,
  transportOptions: {
    colors: {
      debug: 'white',
      info: 'blueBright',
      warn: 'yellowBright',
      error: 'redBright',
    },
  },
  async: true,
  dateFormat: 'time',
  printLevel: true,
  printDate: true,
  enabled: true,
});

class AppLogger {
  private rnLog = baseRNLogger;

  debug(message: string, context?: unknown) {
    const sanitized = context !== undefined ? sanitizeLogData(context) : undefined;
    if (sanitized !== undefined) {
      this.rnLog.debug(message, sanitized);
    } else {
      this.rnLog.debug(message);
    }
  }

  info(message: string, context?: unknown) {
    const sanitized = context !== undefined ? sanitizeLogData(context) : undefined;
    if (sanitized !== undefined) {
      this.rnLog.info(message, sanitized);
    } else {
      this.rnLog.info(message);
    }
  }

  warn(message: string, context?: unknown) {
    const sanitized = context !== undefined ? sanitizeLogData(context) : undefined;
    if (sanitized !== undefined) {
      this.rnLog.warn(message, sanitized);
    } else {
      this.rnLog.warn(message);
    }
  }

  error(message: string, error?: unknown, context?: unknown) {
    const errPayload = error instanceof Error ? error.message : error;
    const sanitized = context !== undefined ? sanitizeLogData(context) : undefined;
    if (sanitized !== undefined) {
      this.rnLog.error(message, errPayload ?? '', sanitized);
    } else if (errPayload !== undefined) {
      this.rnLog.error(message, errPayload);
    } else {
      this.rnLog.error(message);
    }
  }

  /**
   * Creates a namespaced child logger (e.g. for a specific domain module or service)
   */
  createNamespace(name: string) {
    return this.rnLog.extend(name);
  }
}

export const logger = new AppLogger();

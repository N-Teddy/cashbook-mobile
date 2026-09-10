import type { NotificationStyle, Severity } from '@/constants/response-codes';

export interface BackendErrorResponsePayload {
  code: number;
  message: string;
  messageKey: string;
  severity: Severity;
  notificationStyle: NotificationStyle;
  details?: unknown;
  hint?: string;
  retryAfter?: number;
  timestamp: string;
  path: string;
}

export interface BackendErrorResponse {
  success: false;
  error: BackendErrorResponsePayload;
}

export interface AppError {
  status: number;
  code: number;
  messageKey: string;
  message: string;
  severity: Severity;
  notificationStyle: NotificationStyle;
  details?: unknown;
  hint?: string;
  retryAfter?: number;
  timestamp: string;
  path?: string;
  isNetworkError: boolean;
  isTimeout: boolean;
  isAuthError: boolean;
}

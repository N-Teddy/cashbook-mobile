import axios, { type AxiosError } from 'axios';
import type { AppError, BackendErrorResponse } from '@/api/types/error.types';
import { RESPONSE_CODES } from '@/constants/response-codes';

function isBackendErrorResponse(data: unknown): data is BackendErrorResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    (data as Record<string, unknown>).success === false &&
    'error' in data &&
    typeof (data as Record<string, unknown>).error === 'object' &&
    (data as Record<string, unknown>).error !== null
  );
}

export function normalizeApiError(error: unknown): AppError {
  const now = new Date().toISOString();

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status || 0;
    const responseData = axiosError.response?.data;

    // Backend formatted error response envelope
    if (isBackendErrorResponse(responseData)) {
      const backendErr = responseData.error;
      let resolvedMessage = backendErr.message || 'An error occurred.';
      if (
        Array.isArray(backendErr.details) &&
        backendErr.details.length > 0 &&
        typeof backendErr.details[0] === 'string'
      ) {
        resolvedMessage = backendErr.details[0];
      }

      return {
        status,
        code: backendErr.code,
        messageKey: backendErr.messageKey || `error.http_${status}`,
        message: resolvedMessage,
        severity: backendErr.severity || 'ERROR',
        notificationStyle: backendErr.notificationStyle || 'error',
        details: backendErr.details,
        hint: backendErr.hint,
        retryAfter: backendErr.retryAfter,
        timestamp: backendErr.timestamp || now,
        path: backendErr.path || axiosError.config?.url,
        isNetworkError: false,
        isTimeout: false,
        isAuthError: status === 401,
      };
    }

    // Request Timeout (must be checked before generic missing response)
    if (
      axiosError.code === 'ECONNABORTED' ||
      axiosError.code === 'ETIMEDOUT' ||
      axiosError.message?.toLowerCase().includes('timeout')
    ) {
      return {
        status: 408,
        code: RESPONSE_CODES.UNKNOWN_EXCEPTION,
        messageKey: 'error.timeout',
        message: 'The request took too long and timed out. Please try again.',
        severity: 'WARNING',
        notificationStyle: 'warning',
        timestamp: now,
        path: axiosError.config?.url,
        isNetworkError: false,
        isTimeout: true,
        isAuthError: false,
      };
    }

    // Network disconnection (no response received or network error code)
    if (axiosError.code === 'ERR_NETWORK' || !axiosError.response) {
      return {
        status: 0,
        code: RESPONSE_CODES.UNKNOWN_EXCEPTION,
        messageKey: 'error.network',
        message: 'Unable to connect to the server. Please check your network connection.',
        severity: 'ERROR',
        notificationStyle: 'error',
        timestamp: now,
        path: axiosError.config?.url,
        isNetworkError: true,
        isTimeout: false,
        isAuthError: false,
      };
    }

    // Generic HTTP error with non-standard body
    const genericMessage =
      typeof responseData === 'string' ? responseData : axiosError.message || 'Request failed';

    return {
      status,
      code: status === 401 ? RESPONSE_CODES.UNAUTHORIZED : RESPONSE_CODES.UNKNOWN_EXCEPTION,
      messageKey: `error.http_${status}`,
      message: genericMessage,
      severity: status >= 500 ? 'CRITICAL' : 'ERROR',
      notificationStyle: 'error',
      timestamp: now,
      path: axiosError.config?.url,
      isNetworkError: false,
      isTimeout: false,
      isAuthError: status === 401,
    };
  }

  // Native JavaScript Error
  if (error instanceof Error) {
    return {
      status: 500,
      code: RESPONSE_CODES.UNKNOWN_EXCEPTION,
      messageKey: 'error.unknown',
      message: error.message,
      severity: 'ERROR',
      notificationStyle: 'error',
      timestamp: now,
      isNetworkError: false,
      isTimeout: false,
      isAuthError: false,
    };
  }

  // Completely unknown error type
  return {
    status: 500,
    code: RESPONSE_CODES.UNKNOWN_EXCEPTION,
    messageKey: 'error.unknown',
    message: 'An unexpected error occurred.',
    severity: 'CRITICAL',
    notificationStyle: 'critical',
    details: error,
    timestamp: now,
    isNetworkError: false,
    isTimeout: false,
    isAuthError: false,
  };
}

import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';
import { normalizeApiError } from '@/api/client/error-normalizer';
import { RESPONSE_CODES } from '@/constants/response-codes';

describe('Error Normalizer', () => {
  it('correctly normalizes structured backend error envelope', () => {
    const backendPayload = {
      success: false,
      error: {
        code: RESPONSE_CODES.FUND_INSUFFICIENT_BALANCE,
        messageKey: 'error.fund_insufficient_balance',
        message: 'Fund balance is insufficient for this withdrawal',
        severity: 'ERROR',
        notificationStyle: 'banner',
        details: { currentBalance: 150, requestedAmount: 500 },
        hint: 'Top up the fund before withdrawing.',
        timestamp: '2026-09-10T10:00:00.000Z',
        path: '/funds/123/withdraw',
      },
    };

    const mockConfig = {
      headers: new AxiosHeaders(),
      url: '/funds/123/withdraw',
    } as unknown as InternalAxiosRequestConfig;

    const axiosError = new AxiosError(
      'Request failed with status code 400',
      'ERR_BAD_REQUEST',
      mockConfig,
      {},
      {
        status: 400,
        statusText: 'Bad Request',
        data: backendPayload,
        headers: {},
        config: mockConfig,
      },
    );

    const normalized = normalizeApiError(axiosError);

    expect(normalized.status).toBe(400);
    expect(normalized.code).toBe(RESPONSE_CODES.FUND_INSUFFICIENT_BALANCE);
    expect(normalized.messageKey).toBe('error.fund_insufficient_balance');
    expect(normalized.message).toBe('Fund balance is insufficient for this withdrawal');
    expect(normalized.severity).toBe('ERROR');
    expect(normalized.notificationStyle).toBe('banner');
    expect(normalized.details).toEqual({ currentBalance: 150, requestedAmount: 500 });
    expect(normalized.hint).toBe('Top up the fund before withdrawing.');
    expect(normalized.isNetworkError).toBe(false);
    expect(normalized.isTimeout).toBe(false);
    expect(normalized.isAuthError).toBe(false);
  });

  it('correctly normalizes network disconnection errors', () => {
    const mockConfig = {
      headers: new AxiosHeaders(),
      url: '/transactions',
    } as unknown as InternalAxiosRequestConfig;

    const networkError = new AxiosError(
      'Network Error',
      'ERR_NETWORK',
      mockConfig,
      undefined,
      undefined, // no response received
    );

    const normalized = normalizeApiError(networkError);

    expect(normalized.status).toBe(0);
    expect(normalized.isNetworkError).toBe(true);
    expect(normalized.isTimeout).toBe(false);
    expect(normalized.messageKey).toBe('error.network');
    expect(normalized.path).toBe('/transactions');
  });

  it('correctly normalizes timeout errors', () => {
    const mockConfig = {
      headers: new AxiosHeaders(),
      url: '/dashboard',
    } as unknown as InternalAxiosRequestConfig;

    const timeoutError = new AxiosError('timeout of 15000ms exceeded', 'ECONNABORTED', mockConfig);

    const normalized = normalizeApiError(timeoutError);

    expect(normalized.status).toBe(408);
    expect(normalized.isTimeout).toBe(true);
    expect(normalized.isNetworkError).toBe(false);
    expect(normalized.messageKey).toBe('error.timeout');
    expect(normalized.path).toBe('/dashboard');
  });

  it('correctly flags 401 unauthorized errors', () => {
    const mockConfig = {
      headers: new AxiosHeaders(),
      url: '/auth/me',
    } as unknown as InternalAxiosRequestConfig;

    const authError = new AxiosError(
      'Request failed with status code 401',
      'ERR_BAD_REQUEST',
      mockConfig,
      {},
      {
        status: 401,
        statusText: 'Unauthorized',
        data: { message: 'Unauthorized' },
        headers: {},
        config: mockConfig,
      },
    );

    const normalized = normalizeApiError(authError);

    expect(normalized.status).toBe(401);
    expect(normalized.isAuthError).toBe(true);
    expect(normalized.code).toBe(RESPONSE_CODES.UNAUTHORIZED);
  });

  it('normalizes standard JavaScript Error instances', () => {
    const standardError = new Error('Unexpected client runtime failure');
    const normalized = normalizeApiError(standardError);

    expect(normalized.status).toBe(500);
    expect(normalized.message).toBe('Unexpected client runtime failure');
    expect(normalized.messageKey).toBe('error.unknown');
    expect(normalized.isNetworkError).toBe(false);
  });

  it('normalizes completely unknown error objects or primitives', () => {
    const unknownError = { strangePayload: 'custom_failure' };
    const normalized = normalizeApiError(unknownError);

    expect(normalized.status).toBe(500);
    expect(normalized.messageKey).toBe('error.unknown');
    expect(normalized.severity).toBe('CRITICAL');
    expect(normalized.details).toEqual(unknownError);
  });
});

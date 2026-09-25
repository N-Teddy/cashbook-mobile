import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { normalizeApiError } from '@/api/client/error-normalizer';
import {
  generateUUID,
  IDEMPOTENCY_HEADER,
  PROFILE_ID_HEADER,
  REQUEST_ID_HEADER,
} from '@/api/client/idempotency';
import type { AuthTokens } from '@/auth/auth-types';
import { tokenManager } from '@/auth/token-manager';
import { ENV } from '@/config/env.config';
import { logger } from '@/utils/logger';

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
  _skipProfileHeader?: boolean;
  idempotencyKey?: string;
}

export function setupInterceptors(apiClient: AxiosInstance): void {
  // ==========================================
  // REQUEST INTERCEPTOR
  // ==========================================
  apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const customConfig = config as CustomRequestConfig;

      // 1. Authorization Header
      const accessToken = tokenManager.getAccessToken();
      if (accessToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      // 2. Active Profile Context Header
      const activeProfileId = tokenManager.getActiveProfileId();
      if (
        activeProfileId &&
        !customConfig._skipProfileHeader &&
        !config.headers[PROFILE_ID_HEADER]
      ) {
        config.headers[PROFILE_ID_HEADER] = activeProfileId;
      }

      // 3. Request Tracking ID
      if (!config.headers[REQUEST_ID_HEADER]) {
        config.headers[REQUEST_ID_HEADER] = generateUUID();
      }

      // 4. Idempotency Key
      if (customConfig.idempotencyKey && !config.headers[IDEMPOTENCY_HEADER]) {
        config.headers[IDEMPOTENCY_HEADER] = customConfig.idempotencyKey;
      }

      logger.debug(`[HTTP Request] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    },
    (error) => {
      return Promise.reject(normalizeApiError(error));
    },
  );

  // ==========================================
  // RESPONSE INTERCEPTOR
  // ==========================================
  apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
      logger.debug(
        `[HTTP Response] ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`,
      );

      // Unwrap backend StandardResponse / PaginatedResponse envelope
      // Backend returns { success: true, code: 1000, data: T, meta?: PaginationMeta }
      if (
        response.data &&
        typeof response.data === 'object' &&
        'success' in response.data &&
        response.data.success === true &&
        'data' in response.data
      ) {
        // If it's a paginated response, preserve items and meta
        if ('meta' in response.data) {
          response.data = {
            items: response.data.data,
            meta: response.data.meta,
          };
        } else {
          response.data = response.data.data;
        }
      }

      return response;
    },
    async (error: AxiosError) => {
      const originalRequest = error.config as CustomRequestConfig | undefined;
      const status = error.response?.status;

      // Handle 401 Unauthorized with single-flight refresh token rotation
      if (
        status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !originalRequest._skipAuthRefresh &&
        !originalRequest.url?.includes('/auth/refresh') &&
        !originalRequest.url?.includes('/auth/login')
      ) {
        originalRequest._retry = true;

        try {
          // Trigger single-flight refresh
          const newTokens = await tokenManager.refreshTokenSingleFlight(
            async (refreshToken: string): Promise<AuthTokens> => {
              // Direct Axios call to avoid recursive interceptor loops
              const baseUrl = apiClient.defaults.baseURL || ENV.apiUrl;
              const refreshResponse = await axios.post(
                `${baseUrl}/auth/refresh`,
                { refreshToken },
                {
                  headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                  },
                },
              );

              // Backend wraps in StandardResponse: { success: true, data: { accessToken, refreshToken } }
              const payload = refreshResponse.data?.data || refreshResponse.data;
              return payload as AuthTokens;
            },
          );

          // Retry the original request with the fresh access token
          originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
          return apiClient(originalRequest);
        } catch (refreshErr) {
          logger.warn('Token refresh failed during request retry.', refreshErr);
          return Promise.reject(normalizeApiError(error));
        }
      }

      // Normalize all errors to uniform AppError
      return Promise.reject(normalizeApiError(error));
    },
  );
}

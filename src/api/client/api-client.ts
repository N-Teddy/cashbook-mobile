import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { setupInterceptors } from '@/api/client/interceptors';
import { ENV } from '@/config/env.config';

export interface ApiRequestConfig extends AxiosRequestConfig {
  _skipAuthRefresh?: boolean;
  _skipProfileHeader?: boolean;
  idempotencyKey?: string;
}

function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: ENV.apiUrl,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
  });

  setupInterceptors(instance);
  return instance;
}

export const apiClient = createApiClient();

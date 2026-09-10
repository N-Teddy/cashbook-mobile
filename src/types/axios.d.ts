import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    _retry?: boolean;
    _skipAuthRefresh?: boolean;
    _skipProfileHeader?: boolean;
    idempotencyKey?: string;
  }

  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
    _skipAuthRefresh?: boolean;
    _skipProfileHeader?: boolean;
    idempotencyKey?: string;
  }
}

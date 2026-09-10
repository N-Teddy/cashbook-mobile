/**
 * Application Environment Configuration
 *
 * Access to environment variables is centralized here.
 * Never access process.env directly in feature code.
 */

export interface AppEnvConfig {
  apiUrl: string;
  isProduction: boolean;
  isDevelopment: boolean;
  environment: 'development' | 'production' | 'staging';
  enableVerboseLogging: boolean;
}

const getEnvironment = (): 'development' | 'production' | 'staging' => {
  const env = process.env.EXPO_PUBLIC_ENV || process.env.NODE_ENV || 'development';
  if (env === 'production') return 'production';
  if (env === 'staging') return 'staging';
  return 'development';
};

const getApiUrl = (): string => {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(
        '[Cashbook ENV Warning]: EXPO_PUBLIC_API_URL is not defined! Please set EXPO_PUBLIC_API_URL in your frontend/.env file.',
      );
    }
    return 'http://localhost:3000/api/v1';
  }
  return url;
};

const currentEnv = getEnvironment();

export const ENV: AppEnvConfig = Object.freeze({
  apiUrl: getApiUrl(),
  environment: currentEnv,
  isProduction: currentEnv === 'production',
  isDevelopment: currentEnv === 'development',
  enableVerboseLogging: currentEnv !== 'production',
});

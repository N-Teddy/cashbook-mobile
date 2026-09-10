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

const DEFAULT_API_URL = 'http://localhost:3000/api/v1';

const getEnvironment = (): 'development' | 'production' | 'staging' => {
  const env = process.env.EXPO_PUBLIC_ENV || process.env.NODE_ENV || 'development';
  if (env === 'production') return 'production';
  if (env === 'staging') return 'staging';
  return 'development';
};

const currentEnv = getEnvironment();

export const ENV: AppEnvConfig = Object.freeze({
  apiUrl: process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL,
  environment: currentEnv,
  isProduction: currentEnv === 'production',
  isDevelopment: currentEnv === 'development',
  enableVerboseLogging: currentEnv !== 'production',
});

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { apiClient } from '@/api/client/api-client';
import { ENV } from '@/config/env.config';
import { logger } from '@/utils/logger';

const CUSTOM_API_URL_KEY = 'cashbook_custom_api_url';

let activeApiUrl: string = ENV.apiUrl;

/**
 * Normalizes any user-entered base URL:
 * - Trims whitespace
 * - Adds protocol (https:// by default, http:// for localhost/IPs)
 * - Removes trailing slash
 * - Appends /api/v1 if not present
 */
export function normalizeApiUrl(rawUrl: string): string {
  let cleaned = rawUrl.trim();
  if (!cleaned) return ENV.apiUrl;

  // Add protocol if missing
  if (!/^https?:\/\//i.test(cleaned)) {
    if (
      cleaned.startsWith('localhost') ||
      cleaned.startsWith('127.0.0.1') ||
      /^192\.168\./.test(cleaned) ||
      /^10\./.test(cleaned)
    ) {
      cleaned = `http://${cleaned}`;
    } else {
      cleaned = `https://${cleaned}`;
    }
  }

  // Remove trailing slashes
  cleaned = cleaned.replace(/\/+$/, '');

  // Append /api/v1 if not already ending with it
  if (!/\/api\/v1$/i.test(cleaned)) {
    cleaned = `${cleaned}/api/v1`;
  }

  return cleaned;
}

/**
 * Retrieves the stored custom API URL from SecureStore, if set.
 */
export async function getStoredApiUrl(): Promise<string | null> {
  try {
    const stored = await SecureStore.getItemAsync(CUSTOM_API_URL_KEY);
    return stored || null;
  } catch (error) {
    logger.warn('Failed to read custom API URL from SecureStore', error);
    return null;
  }
}

/**
 * Sets and applies a new API base URL.
 * Persists to SecureStore and updates the axios apiClient instance.
 */
export async function setStoredApiUrl(rawUrl: string): Promise<string> {
  const normalized = normalizeApiUrl(rawUrl);
  try {
    await SecureStore.setItemAsync(CUSTOM_API_URL_KEY, normalized);
  } catch (error) {
    logger.warn('Failed to save custom API URL to SecureStore', error);
  }
  activeApiUrl = normalized;
  apiClient.defaults.baseURL = normalized;
  logger.info(`[ApiUrl] Active API URL set to: ${normalized}`);
  return normalized;
}

/**
 * Clears the custom API URL from SecureStore and resets to default.
 */
export async function clearStoredApiUrl(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(CUSTOM_API_URL_KEY);
  } catch (error) {
    logger.warn('Failed to remove custom API URL from SecureStore', error);
  }
  activeApiUrl = ENV.apiUrl;
  apiClient.defaults.baseURL = ENV.apiUrl;
  logger.info(`[ApiUrl] Reset API URL to default: ${ENV.apiUrl}`);
}

/**
 * Gets the current in-memory active API URL.
 */
export function getActiveApiUrl(): string {
  return activeApiUrl;
}

/**
 * Initializes the API URL on app startup.
 */
export async function initApiUrl(): Promise<{ url: string; isCustom: boolean }> {
  const stored = await getStoredApiUrl();
  if (stored) {
    activeApiUrl = stored;
    apiClient.defaults.baseURL = stored;
    return { url: stored, isCustom: true };
  }
  activeApiUrl = ENV.apiUrl;
  apiClient.defaults.baseURL = ENV.apiUrl;
  return { url: ENV.apiUrl, isCustom: false };
}

/**
 * Tests connection to the provided API URL.
 * Hits the backend `/health` endpoint with a 5-second timeout.
 */
export async function testApiConnection(
  rawUrl: string,
): Promise<{ success: boolean; message: string }> {
  const normalized = normalizeApiUrl(rawUrl);
  try {
    const healthUrl = `${normalized}/health`;
    const res = await axios.get(healthUrl, {
      timeout: 5000,
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
    });

    if (res.status >= 200 && res.status < 300) {
      return {
        success: true,
        message: 'Backend reached successfully!',
      };
    }

    return {
      success: true,
      message: `Connected (HTTP status: ${res.status})`,
    };
  } catch (err: any) {
    // If we received an HTTP response (even 401 or 404), the server is at least reachable
    if (err.response) {
      return {
        success: true,
        message: `Server responded with status ${err.response.status}`,
      };
    }

    if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
      return {
        success: false,
        message: 'Connection timed out. Check that ngrok is running and active.',
      };
    }

    return {
      success: false,
      message: err.message || 'Could not connect to the backend server.',
    };
  }
}

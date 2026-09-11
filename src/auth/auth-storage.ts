import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { logger } from '@/utils/logger';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'cashbook_access_token',
  REFRESH_TOKEN: 'cashbook_refresh_token',
  ACTIVE_PROFILE_ID: 'cashbook_active_profile_id',
  USER_DATA: 'cashbook_user_data',
  ONBOARDING_COMPLETED: 'cashbook_onboarding_completed',
  BIOMETRICS_ENABLED: 'cashbook_biometrics_enabled',
  PROFILE_SETUP_STEP: 'cashbook_profile_setup_step',
} as const;

export type ProfileSetupStep = 'security' | 'pocket' | 'completed';

// In-memory fallback for test environments or when storage is unavailable
const memoryStorage = new Map<string, string>();

async function isSecureStoreAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    // Security policy: NEVER fallback to localStorage (vulnerable to XSS and unencrypted).
    // Ephemeral in-memory fallback only for non-secure environments/tests.
    memoryStorage.set(key, value);
  } catch (err) {
    logger.error(`Failed to store item securely for key: ${key}`, err);
    memoryStorage.set(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      return await SecureStore.getItemAsync(key);
    }

    return memoryStorage.get(key) ?? null;
  } catch (err) {
    logger.error(`Failed to read item from secure store for key: ${key}`, err);
    return memoryStorage.get(key) ?? null;
  }
}

async function deleteItem(key: string): Promise<void> {
  try {
    const isSecure = await isSecureStoreAvailable();
    if (isSecure) {
      await SecureStore.deleteItemAsync(key);
      return;
    }

    memoryStorage.delete(key);
  } catch (err) {
    logger.error(`Failed to delete item from secure store for key: ${key}`, err);
    memoryStorage.delete(key);
  }
}

export const AuthStorage = {
  async getAccessToken(): Promise<string | null> {
    return getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  async setAccessToken(token: string): Promise<void> {
    return setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
  },

  async getRefreshToken(): Promise<string | null> {
    return getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  async setRefreshToken(token: string): Promise<void> {
    return setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
  },

  async getActiveProfileId(): Promise<string | null> {
    return getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
  },

  async setActiveProfileId(profileId: string | null): Promise<void> {
    if (!profileId) {
      return deleteItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    }
    return setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, profileId);
  },

  async getUserData(): Promise<string | null> {
    return getItem(STORAGE_KEYS.USER_DATA);
  },

  async setUserData(userDataJson: string): Promise<void> {
    return setItem(STORAGE_KEYS.USER_DATA, userDataJson);
  },

  async hasCompletedOnboarding(): Promise<boolean> {
    const val = await getItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return val === 'true';
  },

  async setOnboardingCompleted(completed = true): Promise<void> {
    if (!completed) {
      return deleteItem(STORAGE_KEYS.ONBOARDING_COMPLETED);
    }
    return setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
  },

  async isBiometricsEnabled(profileId?: string): Promise<boolean> {
    const key = profileId
      ? `${STORAGE_KEYS.BIOMETRICS_ENABLED}_${profileId}`
      : STORAGE_KEYS.BIOMETRICS_ENABLED;
    const val = await getItem(key);
    return val === 'true';
  },

  async setBiometricsEnabled(enabled: boolean, profileId?: string): Promise<void> {
    const key = profileId
      ? `${STORAGE_KEYS.BIOMETRICS_ENABLED}_${profileId}`
      : STORAGE_KEYS.BIOMETRICS_ENABLED;
    if (!enabled) {
      return deleteItem(key);
    }
    return setItem(key, 'true');
  },

  async getProfileSetupStep(profileId: string): Promise<ProfileSetupStep | null> {
    if (!profileId) return null;
    const key = `${STORAGE_KEYS.PROFILE_SETUP_STEP}_${profileId}`;
    const val = await getItem(key);
    if (val === 'security' || val === 'pocket' || val === 'completed') {
      return val;
    }
    return null;
  },

  async setProfileSetupStep(profileId: string, step: ProfileSetupStep): Promise<void> {
    if (!profileId) return;
    const key = `${STORAGE_KEYS.PROFILE_SETUP_STEP}_${profileId}`;
    return setItem(key, step);
  },

  async clearAll(): Promise<void> {
    await Promise.all([
      deleteItem(STORAGE_KEYS.ACCESS_TOKEN),
      deleteItem(STORAGE_KEYS.REFRESH_TOKEN),
      deleteItem(STORAGE_KEYS.ACTIVE_PROFILE_ID),
      deleteItem(STORAGE_KEYS.USER_DATA),
      deleteItem(STORAGE_KEYS.ONBOARDING_COMPLETED),
      deleteItem(STORAGE_KEYS.BIOMETRICS_ENABLED),
    ]);
    memoryStorage.clear();
  },
};

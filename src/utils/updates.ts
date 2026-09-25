import * as Updates from 'expo-updates';
import { logger } from '@/utils/logger';

export interface UpdateCheckResult {
  status: 'available' | 'up-to-date' | 'dev' | 'error';
  message: string;
}

export async function checkForAppUpdate(_interactive = false): Promise<UpdateCheckResult> {
  if (__DEV__ || !Updates.isEnabled) {
    return {
      status: 'dev',
      message: 'Over-The-Air updates are only active in standalone release builds.',
    };
  }

  try {
    logger.info('[Updates] Checking for remote updates...');
    const check = await Updates.checkForUpdateAsync();

    if (check.isAvailable) {
      logger.info('[Updates] New update found. Downloading...');
      await Updates.fetchUpdateAsync();
      return {
        status: 'available',
        message: 'A new update was downloaded! Restart the app to apply it.',
      };
    }

    return {
      status: 'up-to-date',
      message: 'Cashbook is already up to date!',
    };
  } catch (error: unknown) {
    logger.warn('[Updates] Failed checking for updates', error);
    const msg =
      error instanceof Error
        ? error.message
        : 'Could not reach update server. Check your connection.';
    return {
      status: 'error',
      message: msg,
    };
  }
}

export async function reloadApp(): Promise<void> {
  try {
    await Updates.reloadAsync();
  } catch (error) {
    logger.error('[Updates] Failed to reload app', error);
  }
}

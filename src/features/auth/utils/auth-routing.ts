import { router } from 'expo-router';
import { AuthStorage } from '@/auth/auth-storage';
import { tokenManager } from '@/auth/token-manager';
import { accountsApi } from '@/features/accounts/api/accounts.api';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import type { Profile } from '@/features/profiles/types/profiles.types';
import { logger } from '@/utils/logger';

export type PostAuthRoute =
  | { pathname: '/(auth)/profile-setup' }
  | { pathname: '/(auth)/security-setup'; params: { profileId: string } }
  | { pathname: '/(auth)/first-account'; params: { profileId: string } }
  | { pathname: '/(tabs)' };

/**
 * Evaluates user profiles and pockets (accounts) to determine the exact next screen
 * an authenticated user must be routed to.
 *
 * Rules:
 * 1. 0 profiles -> /(auth)/profile-setup
 * 2. Profiles exist, but 0 accounts (pockets):
 *    - If setup step is 'security' (or neither PIN nor biometric configured) -> /(auth)/security-setup
 *    - If setup step is 'pocket' (or security skipped/configured) -> /(auth)/first-account
 * 3. Accounts exist (>0) -> /(tabs)
 */
export async function determinePostAuthRoute(
  preferredProfileId?: string | null,
): Promise<PostAuthRoute> {
  let profileId = preferredProfileId || tokenManager.getActiveProfileId();
  let profile: Profile | null = null;

  try {
    const profiles = await profilesApi.getProfiles();
    if (!profiles || profiles.length === 0) {
      return { pathname: '/(auth)/profile-setup' };
    }

    if (profileId) {
      profile = profiles.find((p) => p.id === profileId) || null;
    }
    if (!profile) {
      profile = profiles.find((p) => p.isDefault) || profiles[0];
      profileId = profile.id;
      await tokenManager.setActiveProfileId(profileId);
    }
  } catch (err) {
    logger.error('Failed to fetch profiles during route check', err);
    if (!profileId) {
      return { pathname: '/(auth)/profile-setup' };
    }
  }

  if (!profileId) {
    return { pathname: '/(auth)/profile-setup' };
  }

  // Check accounts for this active profile
  try {
    const accounts = await accountsApi.getAccounts();
    if (accounts && accounts.length > 0) {
      await AuthStorage.setProfileSetupStep(profileId, 'completed');
      return { pathname: '/(tabs)' };
    }
  } catch (err) {
    logger.error('Failed to fetch accounts during route check', err);
  }

  // 0 pockets exist: determine whether user should be on security-setup or first-account
  const step = await AuthStorage.getProfileSetupStep(profileId);

  if (step === 'pocket') {
    return {
      pathname: '/(auth)/first-account',
      params: { profileId },
    };
  }

  if (step === 'security') {
    return {
      pathname: '/(auth)/security-setup',
      params: { profileId },
    };
  }

  // If step is unset: inspect if security was already configured
  const biometricsEnabled = await AuthStorage.isBiometricsEnabled(profileId);
  if (profile?.hasPin || biometricsEnabled) {
    return {
      pathname: '/(auth)/first-account',
      params: { profileId },
    };
  }

  // Default to security setup if profile exists but no security or pocket was completed
  return {
    pathname: '/(auth)/security-setup',
    params: { profileId },
  };
}

/**
 * Evaluates the required destination and executes router.replace.
 */
export async function navigateToPostAuthRoute(preferredProfileId?: string | null): Promise<void> {
  const route = await determinePostAuthRoute(preferredProfileId);
  router.replace(route as Parameters<typeof router.replace>[0]);
}

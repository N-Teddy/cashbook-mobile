import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthStorage } from '@/auth/auth-storage';
import { accountsApi } from '@/features/accounts/api/accounts.api';
import type { Account } from '@/features/accounts/types/accounts.types';
import { determinePostAuthRoute } from '@/features/auth/utils/auth-routing';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import type { Profile } from '@/features/profiles/types/profiles.types';

vi.mock('@/features/profiles/api/profiles.api');
vi.mock('@/features/accounts/api/accounts.api');
vi.mock('expo-router', () => ({
  router: {
    replace: vi.fn(),
    push: vi.fn(),
    back: vi.fn(),
    canGoBack: vi.fn().mockReturnValue(true),
  },
}));

describe('determinePostAuthRoute', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await AuthStorage.clearAll();
  });

  it('routes to profile-setup if user has 0 profiles', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([]);
    const route = await determinePostAuthRoute();
    expect(route).toEqual({ pathname: '/(auth)/profile-setup' });
  });

  it('routes to security-setup if user has profile, 0 accounts, and step is security', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([
      {
        id: 'prof-1',
        name: 'Personal',
        isDefault: true,
        hasPin: false,
        country: 'CM',
        currency: 'XAF',
        userId: 'u1',
      } as unknown as Profile,
    ]);
    vi.mocked(accountsApi.getAccounts).mockResolvedValueOnce([]);
    await AuthStorage.setProfileSetupStep('prof-1', 'security');

    const route = await determinePostAuthRoute('prof-1');
    expect(route).toEqual({
      pathname: '/(auth)/security-setup',
      params: { profileId: 'prof-1' },
    });
  });

  it('routes to first-account if user has profile, 0 accounts, and step is pocket', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([
      {
        id: 'prof-1',
        name: 'Personal',
        isDefault: true,
        hasPin: false,
        country: 'CM',
        currency: 'XAF',
        userId: 'u1',
      } as unknown as Profile,
    ]);
    vi.mocked(accountsApi.getAccounts).mockResolvedValueOnce([]);
    await AuthStorage.setProfileSetupStep('prof-1', 'pocket');

    const route = await determinePostAuthRoute('prof-1');
    expect(route).toEqual({
      pathname: '/(auth)/first-account',
      params: { profileId: 'prof-1' },
    });
  });

  it('routes to (tabs) if user has accounts (>0)', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([
      {
        id: 'prof-1',
        name: 'Personal',
        isDefault: true,
        hasPin: true,
        country: 'CM',
        currency: 'XAF',
        userId: 'u1',
      } as unknown as Profile,
    ]);
    vi.mocked(accountsApi.getAccounts).mockResolvedValueOnce([
      { id: 'acc-1', name: 'Cash Wallet', currentBalance: 1000 } as unknown as Account,
    ]);

    const route = await determinePostAuthRoute('prof-1');
    expect(route).toEqual({ pathname: '/(tabs)' });
    expect(await AuthStorage.getProfileSetupStep('prof-1')).toBe('completed');
  });

  it('routes to first-account if step is unset but profile has PIN', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([
      {
        id: 'prof-1',
        name: 'Personal',
        isDefault: true,
        hasPin: true,
        country: 'CM',
        currency: 'XAF',
        userId: 'u1',
      } as unknown as Profile,
    ]);
    vi.mocked(accountsApi.getAccounts).mockResolvedValueOnce([]);

    const route = await determinePostAuthRoute('prof-1');
    expect(route).toEqual({
      pathname: '/(auth)/first-account',
      params: { profileId: 'prof-1' },
    });
  });

  it('routes to security-setup if step is unset and profile has no PIN or biometrics', async () => {
    vi.mocked(profilesApi.getProfiles).mockResolvedValueOnce([
      {
        id: 'prof-1',
        name: 'Personal',
        isDefault: true,
        hasPin: false,
        country: 'CM',
        currency: 'XAF',
        userId: 'u1',
      } as unknown as Profile,
    ]);
    vi.mocked(accountsApi.getAccounts).mockResolvedValueOnce([]);

    const route = await determinePostAuthRoute('prof-1');
    expect(route).toEqual({
      pathname: '/(auth)/security-setup',
      params: { profileId: 'prof-1' },
    });
  });
});

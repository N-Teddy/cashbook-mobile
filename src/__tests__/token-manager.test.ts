import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tokenManager } from '@/auth/token-manager';

describe('TokenManager', () => {
  beforeEach(async () => {
    await tokenManager.clearSession();
  });

  it('starts unauthenticated with null tokens and profile', () => {
    expect(tokenManager.isAuthenticated()).toBe(false);
    expect(tokenManager.getAccessToken()).toBeNull();
    expect(tokenManager.getRefreshToken()).toBeNull();
    expect(tokenManager.getActiveProfileId()).toBeNull();
  });

  it('sets and retrieves tokens in memory and updates auth state', async () => {
    await tokenManager.setTokens({
      accessToken: 'test_access_token',
      refreshToken: 'test_refresh_token',
    });

    expect(tokenManager.isAuthenticated()).toBe(true);
    expect(tokenManager.getAccessToken()).toBe('test_access_token');
    expect(tokenManager.getRefreshToken()).toBe('test_refresh_token');
  });

  it('sets and retrieves active profile ID and notifies listeners', async () => {
    const profileListener = vi.fn();
    const unsubscribe = tokenManager.onProfileChanged(profileListener);

    await tokenManager.setActiveProfileId('profile_123');

    expect(tokenManager.getActiveProfileId()).toBe('profile_123');
    expect(profileListener).toHaveBeenCalledWith('profile_123');

    unsubscribe();
  });

  it('clears session and notifies session expired listeners', async () => {
    const expiredListener = vi.fn();
    const unsubscribe = tokenManager.onSessionExpired(expiredListener);

    await tokenManager.setTokens({
      accessToken: 'access_1',
      refreshToken: 'refresh_1',
    });
    await tokenManager.setActiveProfileId('profile_1');

    await tokenManager.clearSession();

    expect(tokenManager.isAuthenticated()).toBe(false);
    expect(tokenManager.getAccessToken()).toBeNull();
    expect(tokenManager.getRefreshToken()).toBeNull();
    expect(tokenManager.getActiveProfileId()).toBeNull();
    expect(expiredListener).toHaveBeenCalled();

    unsubscribe();
  });

  it('executes single-flight refresh: exactly 1 network call for concurrent requests', async () => {
    await tokenManager.setTokens({
      accessToken: 'expired_access_token',
      refreshToken: 'valid_refresh_token',
    });

    let networkCallCount = 0;
    const mockRefreshExecutor = vi.fn(async (refreshToken: string) => {
      networkCallCount += 1;
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 50));
      return {
        accessToken: `new_access_for_${refreshToken}`,
        refreshToken: `new_refresh_for_${refreshToken}`,
      };
    });

    // 5 concurrent callers invoke single flight refresh
    const callers = [
      tokenManager.refreshTokenSingleFlight(mockRefreshExecutor),
      tokenManager.refreshTokenSingleFlight(mockRefreshExecutor),
      tokenManager.refreshTokenSingleFlight(mockRefreshExecutor),
      tokenManager.refreshTokenSingleFlight(mockRefreshExecutor),
      tokenManager.refreshTokenSingleFlight(mockRefreshExecutor),
    ];

    const results = await Promise.all(callers);

    // Assert: Only 1 network call occurred
    expect(mockRefreshExecutor).toHaveBeenCalledTimes(1);
    expect(networkCallCount).toBe(1);

    // Assert: All 5 callers received identical refreshed tokens
    for (const result of results) {
      expect(result.accessToken).toBe('new_access_for_valid_refresh_token');
      expect(result.refreshToken).toBe('new_refresh_for_valid_refresh_token');
    }

    // Assert: In-memory state is updated
    expect(tokenManager.getAccessToken()).toBe('new_access_for_valid_refresh_token');
    expect(tokenManager.getRefreshToken()).toBe('new_refresh_for_valid_refresh_token');
  });

  it('handles refresh rejection: clears session and rejects all concurrent callers', async () => {
    await tokenManager.setTokens({
      accessToken: 'expired_access_token',
      refreshToken: 'revoked_refresh_token',
    });

    const sessionExpiredListener = vi.fn();
    tokenManager.onSessionExpired(sessionExpiredListener);

    const mockFailingExecutor = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      throw new Error('Refresh token revoked');
    });

    const callers = [
      tokenManager.refreshTokenSingleFlight(mockFailingExecutor),
      tokenManager.refreshTokenSingleFlight(mockFailingExecutor),
      tokenManager.refreshTokenSingleFlight(mockFailingExecutor),
    ];

    await expect(Promise.all(callers)).rejects.toThrow('Refresh token revoked');

    expect(mockFailingExecutor).toHaveBeenCalledTimes(1);
    expect(tokenManager.isAuthenticated()).toBe(false);
    expect(tokenManager.getAccessToken()).toBeNull();
    expect(sessionExpiredListener).toHaveBeenCalled();
  });
});

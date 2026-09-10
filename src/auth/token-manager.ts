import { AuthStorage } from '@/auth/auth-storage';
import type { AuthTokens } from '@/auth/auth-types';
import { logger } from '@/utils/logger';

type VoidCallback = () => void;
type TokensCallback = (tokens: AuthTokens) => void;
type ProfileCallback = (profileId: string | null) => void;

class TokenManager {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private activeProfileId: string | null = null;
  private isHydrated = false;

  private refreshPromise: Promise<AuthTokens> | null = null;

  private sessionExpiredListeners = new Set<VoidCallback>();
  private tokensUpdatedListeners = new Set<TokensCallback>();
  private profileChangedListeners = new Set<ProfileCallback>();

  /**
   * Hydrates the in-memory token state from persistent storage.
   * Safe to call multiple times; will only load once unless forceReload is true.
   */
  async initialize(forceReload = false): Promise<void> {
    if (this.isHydrated && !forceReload) return;

    try {
      const [accessToken, refreshToken, activeProfileId] = await Promise.all([
        AuthStorage.getAccessToken(),
        AuthStorage.getRefreshToken(),
        AuthStorage.getActiveProfileId(),
      ]);

      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      this.activeProfileId = activeProfileId;
      this.isHydrated = true;
    } catch (err) {
      logger.error('Failed to hydrate token manager from storage', err);
      this.isHydrated = true;
    }
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    return this.refreshToken;
  }

  getActiveProfileId(): string | null {
    return this.activeProfileId;
  }

  isAuthenticated(): boolean {
    return Boolean(this.accessToken);
  }

  async setTokens(tokens: AuthTokens): Promise<void> {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;

    await Promise.all([
      AuthStorage.setAccessToken(tokens.accessToken),
      AuthStorage.setRefreshToken(tokens.refreshToken),
    ]);

    for (const listener of this.tokensUpdatedListeners) {
      try {
        listener(tokens);
      } catch (err) {
        logger.error('Error in tokensUpdated listener', err);
      }
    }
  }

  async setActiveProfileId(profileId: string | null): Promise<void> {
    this.activeProfileId = profileId;
    await AuthStorage.setActiveProfileId(profileId);

    for (const listener of this.profileChangedListeners) {
      try {
        listener(profileId);
      } catch (err) {
        logger.error('Error in profileChanged listener', err);
      }
    }
  }

  async clearSession(): Promise<void> {
    this.accessToken = null;
    this.refreshToken = null;
    this.activeProfileId = null;

    await AuthStorage.clearAll();

    for (const listener of this.sessionExpiredListeners) {
      try {
        listener();
      } catch (err) {
        logger.error('Error in sessionExpired listener', err);
      }
    }
  }

  /**
   * Single-flight token refresh mutex.
   * Ensures only one concurrent refresh request runs against the backend,
   * completely preventing refresh token reuse detection collisions.
   */
  async refreshTokenSingleFlight(
    refreshExecutor: (refreshToken: string) => Promise<AuthTokens>,
  ): Promise<AuthTokens> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const currentRefreshToken = this.refreshToken;
    if (!currentRefreshToken) {
      await this.clearSession();
      throw new Error('No refresh token available');
    }

    this.refreshPromise = (async () => {
      try {
        const newTokens = await refreshExecutor(currentRefreshToken);
        await this.setTokens(newTokens);
        return newTokens;
      } catch (err) {
        logger.warn('Token refresh failed. Invalidating session.', err);
        await this.clearSession();
        throw err;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  onSessionExpired(listener: VoidCallback): () => void {
    this.sessionExpiredListeners.add(listener);
    return () => {
      this.sessionExpiredListeners.delete(listener);
    };
  }

  onTokensUpdated(listener: TokensCallback): () => void {
    this.tokensUpdatedListeners.add(listener);
    return () => {
      this.tokensUpdatedListeners.delete(listener);
    };
  }

  onProfileChanged(listener: ProfileCallback): () => void {
    this.profileChangedListeners.add(listener);
    return () => {
      this.profileChangedListeners.delete(listener);
    };
  }
}

export const tokenManager = new TokenManager();

import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthStorage } from '@/auth/auth-storage';
import type { AuthSessionState, AuthTokens, AuthUser } from '@/auth/auth-types';
import { tokenManager } from '@/auth/token-manager';
import { logger } from '@/utils/logger';

export interface AuthContextValue extends AuthSessionState {
  signIn: (tokens: AuthTokens, user: AuthUser, defaultProfileId?: string) => Promise<void>;
  signOut: () => Promise<void>;
  switchProfile: (profileId: string) => Promise<void>;
  setUser: (user: AuthUser) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AuthSessionState>({
    user: null,
    activeProfileId: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        await tokenManager.initialize();

        const token = tokenManager.getAccessToken();
        const activeProfile = tokenManager.getActiveProfileId();
        const savedUserJson = await AuthStorage.getUserData();

        let parsedUser: AuthUser | null = null;
        if (savedUserJson) {
          try {
            parsedUser = JSON.parse(savedUserJson);
          } catch {
            parsedUser = null;
          }
        }

        if (isMounted) {
          setSession({
            user: parsedUser,
            activeProfileId: activeProfile,
            isAuthenticated: Boolean(token),
            isLoading: false,
          });
        }
      } catch (err) {
        logger.error('Failed to initialize auth state', err);
        if (isMounted) {
          setSession({
            user: null,
            activeProfileId: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      }
    }

    initAuth();

    // Listen for session expiration events emitted by TokenManager
    const unbindSessionExpired = tokenManager.onSessionExpired(() => {
      if (isMounted) {
        setSession({
          user: null,
          activeProfileId: null,
          isAuthenticated: false,
          isLoading: false,
        });
        router.replace('/(auth)/welcome');
      }
    });

    // Listen for profile switches
    const unbindProfileChanged = tokenManager.onProfileChanged((newProfileId) => {
      if (isMounted) {
        setSession((prev) => ({
          ...prev,
          activeProfileId: newProfileId,
        }));
        queryClient.resetQueries();
      }
    });

    return () => {
      isMounted = false;
      unbindSessionExpired();
      unbindProfileChanged();
    };
  }, [queryClient]);

  const signIn = async (
    tokens: AuthTokens,
    user: AuthUser,
    defaultProfileId?: string,
  ): Promise<void> => {
    await tokenManager.setTokens(tokens);
    await AuthStorage.setUserData(JSON.stringify(user));

    const selectedProfile = defaultProfileId ?? null;
    if (selectedProfile) {
      await tokenManager.setActiveProfileId(selectedProfile);
    }

    setSession({
      user,
      activeProfileId: selectedProfile,
      isAuthenticated: true,
      isLoading: false,
    });
  };

  const signOut = async (): Promise<void> => {
    await tokenManager.clearSession();
    queryClient.clear();
    setSession({
      user: null,
      activeProfileId: null,
      isAuthenticated: false,
      isLoading: false,
    });
    router.replace('/(auth)/welcome');
  };

  const switchProfile = async (profileId: string): Promise<void> => {
    await tokenManager.setActiveProfileId(profileId);
    setSession((prev) => ({
      ...prev,
      activeProfileId: profileId,
    }));
    await queryClient.resetQueries();
  };

  const setUser = async (user: AuthUser): Promise<void> => {
    await AuthStorage.setUserData(JSON.stringify(user));
    setSession((prev) => ({
      ...prev,
      user,
    }));
  };

  const value: AuthContextValue = {
    ...session,
    signIn,
    signOut,
    switchProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

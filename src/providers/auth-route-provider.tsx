import { router, useSegments } from 'expo-router';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthStorage } from '@/auth/auth-storage';
import { accountsApi } from '@/features/accounts/api/accounts.api';
import { determinePostAuthRoute } from '@/features/auth/utils/auth-routing';
import { useAuth } from '@/providers/auth-provider';
import { logger } from '@/utils/logger';

export interface AuthRouteContextValue {
  navigatePostAuth: (preferredProfileId?: string | null) => Promise<void>;
  isRouting: boolean;
}

const AuthRouteContext = createContext<AuthRouteContextValue>({
  navigatePostAuth: async () => {},
  isRouting: false,
});

export function useAuthRoute(): AuthRouteContextValue {
  return useContext(AuthRouteContext);
}

export function AuthRouteProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, activeProfileId, isLoading } = useAuth();
  const segments = useSegments();
  const [isRouting, setIsRouting] = useState(false);
  const isNavigatingRef = useRef(false);

  const navigatePostAuth = useCallback(
    async (preferredProfileId?: string | null) => {
      if (isNavigatingRef.current) return;
      isNavigatingRef.current = true;
      setIsRouting(true);
      try {
        const targetRoute = await determinePostAuthRoute(preferredProfileId ?? activeProfileId);
        router.replace(targetRoute as Parameters<typeof router.replace>[0]);
      } catch (err) {
        logger.error('Failed to navigate to post-auth route', err);
      } finally {
        isNavigatingRef.current = false;
        setIsRouting(false);
      }
    },
    [activeProfileId],
  );

  useEffect(() => {
    if (isLoading || isNavigatingRef.current) return;

    const segmentList = segments as readonly string[];
    const firstSegment = segmentList[0] as string | undefined;
    const secondSegment = segmentList[1] as string | undefined;

    const isRootIndex = !firstSegment || firstSegment === 'index';
    const isTabsRoute = firstSegment === '(tabs)';
    const isSetupRoute =
      firstSegment === '(auth)' &&
      (secondSegment === 'profile-setup' ||
        secondSegment === 'security-setup' ||
        secondSegment === 'first-account' ||
        secondSegment === 'success');

    const isPublicLoginOrWelcome =
      firstSegment === '(auth)' &&
      (secondSegment === 'welcome' ||
        secondSegment === 'sign-in' ||
        secondSegment === 'sign-up' ||
        secondSegment === 'verify-email');

    // 1. Unauthenticated users
    if (!isAuthenticated) {
      if (isTabsRoute || isSetupRoute || isRootIndex) {
        isNavigatingRef.current = true;
        AuthStorage.hasCompletedOnboarding()
          .then((hasOnboarded) => {
            if (hasOnboarded) {
              router.replace('/(auth)/welcome');
            } else {
              router.replace('/(auth)/onboarding');
            }
          })
          .catch((err) => {
            logger.error('Error reading onboarding status', err);
            router.replace('/(auth)/welcome');
          })
          .finally(() => {
            isNavigatingRef.current = false;
          });
      }
      return;
    }

    // 2. Authenticated users on landing/public auth routes -> route to required screen
    if (isRootIndex || isPublicLoginOrWelcome) {
      navigatePostAuth();
      return;
    }

    // 3. Authenticated users trying to access (tabs) before completing setup
    if (isTabsRoute) {
      if (!activeProfileId) {
        isNavigatingRef.current = true;
        router.replace('/(auth)/profile-setup');
        isNavigatingRef.current = false;
        return;
      }

      // Verify pockets exist for this profile
      accountsApi
        .getAccounts()
        .then(async (accounts) => {
          if (accounts && accounts.length === 0) {
            const step = await AuthStorage.getProfileSetupStep(activeProfileId);
            if (step === 'security') {
              router.replace({
                pathname: '/(auth)/security-setup',
                params: { profileId: activeProfileId },
              });
            } else {
              router.replace({
                pathname: '/(auth)/first-account',
                params: { profileId: activeProfileId },
              });
            }
          }
        })
        .catch((err) => {
          logger.error('Failed to verify accounts count on tabs guard', err);
        });
    }
  }, [isAuthenticated, activeProfileId, isLoading, segments, navigatePostAuth]);

  return (
    <AuthRouteContext.Provider value={{ navigatePostAuth, isRouting }}>
      {children}
    </AuthRouteContext.Provider>
  );
}

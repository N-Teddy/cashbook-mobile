import { useFonts } from 'expo-font';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Button, EmptyState, Screen, SheetStage } from '@/components/ui';
import { OfflineBar, OfflineRoom, SyncLine, ToastHost } from '@/feedback';
import { I18nProvider, useI18n } from '@/i18n';
import { keepCrash } from '@/lib/crash';
// Registers the on-device copy of the last answers (offline reading).
import '@/lib/offline';
import { useSession } from '@/session';
import { ThemeProvider, useTheme } from '@/theme';
import { FONT_ASSETS } from '@/theme/font-assets';

// Keep the native splash up until fonts are ready, so text never flashes in the system font.
SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { colors } = useTheme();
  const { status } = useSession();
  // Exactly one group is reachable per session status; expo-router redirects away from the rest.
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Protected guard={status === 'ready'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'setup'}>
        <Stack.Screen name="(setup)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'locked'}>
        <Stack.Screen name="(locked)" />
      </Stack.Protected>
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="kit" />
      </Stack.Protected>
    </Stack>
  );
}

function CrashScreen({ retry }: { retry: () => void }) {
  const { t } = useI18n();
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="warn"
          title={t('errors.unknown')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={retry} />}
        />
      </View>
    </Screen>
  );
}

/** A screen failed while drawing. expo-router shows this in place of the whole layout, so it brings its own providers. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => keepCrash(error, 'screen', false), [error]);
  return (
    <I18nProvider>
      <ThemeProvider>
        <CrashScreen retry={retry} />
      </ThemeProvider>
    </I18nProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <I18nProvider>
        <ThemeProvider>
          <OfflineRoom>
            <SheetStage>
              <RootStack />
            </SheetStage>
            <ToastHost />
          </OfflineRoom>
          <SyncLine />
          <OfflineBar />
        </ThemeProvider>
      </I18nProvider>
    </GestureHandlerRootView>
  );
}

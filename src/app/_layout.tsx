import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SheetStage } from '@/components/ui';
import { OfflineBar, OfflineRoom, ToastHost } from '@/feedback';
import { I18nProvider } from '@/i18n';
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
          <OfflineBar />
        </ThemeProvider>
      </I18nProvider>
    </GestureHandlerRootView>
  );
}

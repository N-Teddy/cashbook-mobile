import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { I18nProvider } from '@/i18n';
import { ThemeProvider, useTheme } from '@/theme';
import { FONT_ASSETS } from '@/theme/font-assets';

// Keep the native splash up until fonts are ready, so text never flashes in the system font.
SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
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
    <I18nProvider>
      <ThemeProvider>
        <RootStack />
      </ThemeProvider>
    </I18nProvider>
  );
}

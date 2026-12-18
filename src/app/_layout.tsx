import { Stack } from 'expo-router';
import { I18nProvider } from '@/i18n';
import { ThemeProvider, useTheme } from '@/theme';

function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
  );
}

export default function RootLayout() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <RootStack />
      </ThemeProvider>
    </I18nProvider>
  );
}

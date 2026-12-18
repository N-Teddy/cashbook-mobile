import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

// Welcome is where signed-out users land; it forwards to the intro or "Sign in again" when needed.
export const unstable_settings = { initialRouteName: 'welcome' };

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
  );
}

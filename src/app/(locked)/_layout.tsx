import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

// The PIN screen; PIN reset screens are pushed on top of it.
export const unstable_settings = { initialRouteName: 'unlock' };

export default function LockedLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
  );
}

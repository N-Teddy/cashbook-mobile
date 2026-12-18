import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

// The profile picker (or "Finish setting up") is the entry; setup steps are pushed on top.
export const unstable_settings = { initialRouteName: 'profiles' };

export default function SetupLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
  );
}

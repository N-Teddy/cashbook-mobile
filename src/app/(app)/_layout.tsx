import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

// Tabs at the root; tools and modules not built yet open on top of them.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function GroupLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
  );
}

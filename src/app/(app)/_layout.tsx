import { Stack } from 'expo-router';
import { View } from 'react-native';
import { GuideHost } from '@/features/help/guide';
import { useAway } from '@/features/settings/away';
import { useTheme } from '@/theme';

// Tabs at the root; tools and modules not built yet open on top of them.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function GroupLayout() {
  const { colors } = useTheme();
  useAway();
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
      <GuideHost />
    </View>
  );
}

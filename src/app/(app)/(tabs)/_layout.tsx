import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '@/features/home/tab-bar';
import { useTheme } from '@/theme';

/** Bottom navigation: Home, Ledger, Account, People (the + is drawn by the tab bar itself). */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="ledger" />
      <Tabs.Screen name="accounts" />
      <Tabs.Screen name="people" />
    </Tabs>
  );
}

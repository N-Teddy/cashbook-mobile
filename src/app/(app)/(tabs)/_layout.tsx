import { View } from 'react-native';
import { Drawer } from '@/features/home/drawer';
import { PagerTabs } from '@/features/home/pager-tabs';
import { useTheme } from '@/theme';

/**
 * Bottom navigation: Home, Ledger, Account, People (the + is drawn by the tab bar itself).
 * Tabs slide sideways like a pager; the personal menu sits over everything, tab bar included.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PagerTabs screenOptions={{}}>
        <PagerTabs.Screen name="index" />
        <PagerTabs.Screen name="ledger" />
        <PagerTabs.Screen name="accounts" />
        <PagerTabs.Screen name="people" />
      </PagerTabs>
      <Drawer />
    </View>
  );
}

import { View } from 'react-native';
import { Drawer, MenuPage } from '@/features/home/drawer';
import { PagerTabs } from '@/features/home/pager-tabs';
import { useTheme } from '@/theme';

/**
 * Bottom navigation: Home, Ledger, Account, People (the + is drawn by the tab bar itself).
 * Tabs slide sideways like a pager; the personal menu lies under the page, which slides off it.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Drawer />
      <MenuPage>
        <PagerTabs screenOptions={{}}>
          <PagerTabs.Screen name="index" />
          <PagerTabs.Screen name="ledger" />
          <PagerTabs.Screen name="accounts" />
          <PagerTabs.Screen name="people" />
        </PagerTabs>
      </MenuPage>
    </View>
  );
}

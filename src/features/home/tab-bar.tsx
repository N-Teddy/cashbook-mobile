import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/icon';
import { AppText } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { useTheme } from '@/theme';
import { QuickAdd } from './quick-add';

const TABS: Record<string, { icon: IconName; label: TKey }> = {
  index: { icon: 'home', label: 'nav.home' },
  ledger: { icon: 'ledger', label: 'nav.ledger' },
  accounts: { icon: 'wallet', label: 'nav.account' },
  people: { icon: 'people', label: 'nav.people' },
};

/** Bottom navigation (design nav): Home, Ledger, the amber +, Account, People. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);

  const tab = (index: number) => {
    const route = state.routes[index];
    const meta = TABS[route.name];
    if (!meta) return null;
    const focused = state.index === index;
    const color = focused ? colors.green : colors.muted;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={t(meta.label)}
        onPress={() => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        }}
        style={{ flex: 1, alignItems: 'center', gap: 4, paddingTop: 2 }}
      >
        <Icon name={meta.icon} color={color} size={23} />
        <AppText
          variant="small"
          style={{ color, fontSize: 12, fontWeight: focused ? '800' : '600' }}
          numberOfLines={1}
        >
          {t(meta.label)}
        </AppText>
        <View
          style={{
            width: 5,
            height: 5,
            borderRadius: 3,
            backgroundColor: focused ? color : 'transparent',
          }}
        />
      </Pressable>
    );
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.bg,
        paddingTop: 11,
        paddingHorizontal: 10,
        paddingBottom: insets.bottom + 6,
        borderTopWidth: 1,
        borderColor: colors.line,
      }}
    >
      {tab(0)}
      {tab(1)}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('nav.add')}
          onPress={() => setAdding(true)}
          style={({ pressed }) => ({
            width: 60,
            height: 60,
            borderRadius: 30,
            marginTop: -34,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.compose,
            borderWidth: 6,
            borderColor: colors.bg,
            boxSizing: 'content-box',
            transform: [{ scale: pressed ? 0.95 : 1 }],
            shadowColor: '#502803',
            shadowOpacity: 0.18,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 8 },
            elevation: 6,
          })}
        >
          <Icon name="plus" color="#163d31" size={29} />
        </Pressable>
      </View>
      {tab(2)}
      {tab(3)}
      <QuickAdd visible={adding} onClose={() => setAdding(false)} />
    </View>
  );
}

import type {
  NavigationHelpers,
  ParamListBase,
  TabNavigationState,
} from 'expo-router/react-navigation';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Icon, type IconName } from '@/components/icon';
import { AppText, sink } from '@/components/ui';
import { guideSpot } from '@/features/help/guide';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';
import { onLoanWanted, QuickAdd } from './quick-add';
import { pagerPosition, settlePager } from './tab-swipe';

/** Events the tab bar sends; a screen can prevent the switch. */
export type TabEvents = { tabPress: { data: undefined; canPreventDefault: true } };

const TABS: Record<string, { icon: IconName; label: TKey }> = {
  index: { icon: 'home', label: 'nav.home' },
  ledger: { icon: 'ledger', label: 'nav.ledger' },
  accounts: { icon: 'wallet', label: 'nav.account' },
  people: { icon: 'people', label: 'nav.people' },
};

/** The dip: the button's centre below the bar's top edge, the dip's radius, and its shoulders'. */
const DIP = { y: 2, r: 39, shoulder: 26 };
const BUTTON = 60;
/** How far the button stands above the bar; the bar's box includes it, so all of it takes touches. */
const RISE = BUTTON / 2 - DIP.y;

/**
 * The bar's outline: a round bowl under the + that flows into the top edge through wide shoulders,
 * each one an arc touching both the edge and the bowl.
 */
function barPath(width: number) {
  const { y, r, shoulder: s } = DIP;
  const c = width / 2;
  const out = Math.sqrt((r + s) ** 2 - (s - y) ** 2); // from the middle to where a shoulder starts
  const x = (out * r) / (r + s); // where it meets the bowl
  const down = y + ((s - y) * r) / (r + s);
  return `M0 0H${c - out}A${s} ${s} 0 0 1 ${c - x} ${down}A${r} ${r} 0 0 0 ${c + x} ${down}A${s} ${s} 0 0 1 ${c + out} 0H${width}V400H0Z`;
}

/** Pen stroke under the current tab's name; it draws in and out with the swipe between tabs. */
function Underline({ index }: { index: number }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(index - pagerPosition.value));
    return { opacity: near, transform: [{ scaleX: near }] };
  });
  return (
    <Animated.View style={[{ marginTop: -5 }, style]}>
      <Svg width={24} height={6}>
        <Path
          d="M2 4Q10 1 22 2.6"
          stroke={colors.amber}
          strokeWidth={2.4}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}

/** Bottom navigation (design nav): Home, Ledger, the amber +, Account, People. */
export function TabBar({
  state,
  navigation,
}: {
  state: TabNavigationState<ParamListBase>;
  navigation: NavigationHelpers<ParamListBase, TabEvents>;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [adding, setAdding] = useState(false);
  useEffect(() => onLoanWanted(() => setAdding(true)), []);

  // A tap on a tab glides the pager there; after a swipe it is already in place.
  useEffect(() => {
    settlePager(state.index);
  }, [state.index]);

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
          if (focused || event.defaultPrevented) return;
          feel('tap');
          navigation.navigate(route.name);
        }}
        style={({ pressed }) => ({
          flex: 1,
          alignItems: 'center',
          gap: 4,
          ...sink(pressed, 0.93), // a fade read as a tab that is switched off
        })}
      >
        <Icon name={meta.icon} color={color} size={23} strokeWidth={focused ? 2.3 : undefined} />
        <AppText
          variant="small"
          style={{ color, fontSize: 12, fontWeight: focused ? '800' : '600' }}
          numberOfLines={1}
        >
          {t(meta.label)}
        </AppText>
        <Underline index={index} />
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingTop: RISE + 11,
        paddingHorizontal: 10,
        paddingBottom: insets.bottom + 6,
      }}
    >
      {/* The page shows through the dip around the button. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: RISE }]}>
        <Svg width={width} height="100%">
          <Path d={barPath(width)} fill={colors.paper} stroke="#17392f" strokeOpacity={0.12} />
        </Svg>
      </View>
      {tab(0)}
      {tab(1)}
      <View
        pointerEvents="box-none"
        style={{ flex: 1, alignItems: 'center', marginTop: -RISE - 11 }}
      >
        <View {...guideSpot('record')}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('nav.add')}
            onPress={() => {
              feel('tap');
              setAdding(true);
            }}
            style={({ pressed }) => ({
              width: BUTTON,
              height: BUTTON,
              borderRadius: BUTTON / 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.compose,
              ...sink(pressed, 0.93),
              boxShadow: '0 8px 16px #50280326',
            })}
          >
            <Icon name="plus" color="#163d31" size={29} strokeWidth={2.3} />
          </Pressable>
        </View>
      </View>
      {tab(2)}
      {tab(3)}
      <QuickAdd visible={adding} onClose={() => setAdding(false)} />
    </View>
  );
}

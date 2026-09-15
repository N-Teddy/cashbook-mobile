import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette } from '@/constants/theme';
import DashboardScreen from '../app/(tabs)/index';
import LedgerScreen from '../app/(tabs)/ledger';
import PeopleScreen from '../app/(tabs)/people';
import PocketsScreen from '../app/(tabs)/pockets';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface TabItem {
  key: string;
  label: string;
  activeIcon: IconName;
  inactiveIcon: IconName;
}

const TABS: readonly TabItem[] = [
  { key: 'home', label: 'Home', activeIcon: 'home', inactiveIcon: 'home-outline' },
  { key: 'ledger', label: 'Ledger', activeIcon: 'receipt', inactiveIcon: 'receipt-outline' },
  { key: 'pockets', label: 'Pockets', activeIcon: 'folder', inactiveIcon: 'folder-outline' },
  { key: 'people', label: 'People', activeIcon: 'people', inactiveIcon: 'people-outline' },
] as const;

export default function AppTabPager() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isUserScrollingRef = useRef(false);

  const handleSelectTab = useCallback(
    (index: number) => {
      setActiveIndex(index);
      scrollRef.current?.scrollTo({ x: index * width, animated: true });
    },
    [width],
  );

  // Handle Android back button: if on another tab, return to Home (tab 0)
  useEffect(() => {
    const backAction = () => {
      if (activeIndex !== 0) {
        handleSelectTab(0);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [activeIndex, handleSelectTab]);

  const handleScrollEnd = useCallback(
    (xOffset: number) => {
      if (width <= 0) return;
      const newIndex = Math.round(xOffset / width);
      if (newIndex >= 0 && newIndex < TABS.length && newIndex !== activeIndex) {
        setActiveIndex(newIndex);
      }
      isUserScrollingRef.current = false;
    },
    [width, activeIndex],
  );

  return (
    <View style={styles.container}>
      {/* 1:1 Interactive Horizontal Pager */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        directionalLockEnabled
        onScrollBeginDrag={() => {
          isUserScrollingRef.current = true;
        }}
        onMomentumScrollEnd={(e) => {
          handleScrollEnd(e.nativeEvent.contentOffset.x);
        }}
        style={styles.pager}
      >
        <View style={{ width, flex: 1 }}>
          <DashboardScreen />
        </View>
        <View style={{ width, flex: 1 }}>
          <LedgerScreen />
        </View>
        <View style={{ width, flex: 1 }}>
          <PocketsScreen />
        </View>
        <View style={{ width, flex: 1 }}>
          <PeopleScreen />
        </View>
      </ScrollView>

      {/* Docked Bottom Tab Bar sitting flush at the bottom */}
      <View
        style={[
          styles.bottomTabBar,
          {
            paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 8),
          },
        ]}
      >
        {TABS.map((tab, index) => {
          const isActive = activeIndex === index;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabButton}
              onPress={() => handleSelectTab(index)}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${tab.label} tab`}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.inactiveIcon}
                size={23}
                color={isActive ? Palette.forestGreen : Palette.textSecondary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? Palette.forestGreen : Palette.textSecondary },
                  isActive && styles.tabLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  pager: {
    flex: 1,
  },
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Palette.white,
    borderTopWidth: StyleSheet.hairlineWidth || 1,
    borderTopColor: Palette.cardBorder,
    paddingTop: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
    letterSpacing: -0.1,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});

import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface DiscoveryItem {
  id: string;
  title: string;
  subtitle: string;
  iconName: IconName;
  iconColor: string;
  bgColor: string;
  onPress: () => void;
}

interface DrawerDiscoverySectionProps {
  onOpenCollections: () => void;
  onOpenPlaces: () => void;
  onOpenTemplates: () => void;
  onOpenMoreDiscovery: () => void;
}

export function DrawerDiscoverySection({
  onOpenCollections,
  onOpenPlaces,
  onOpenTemplates,
  onOpenMoreDiscovery,
}: DrawerDiscoverySectionProps) {
  const items: DiscoveryItem[] = [
    {
      id: 'collections',
      title: 'Collections & Projects',
      subtitle: 'Vacations, weddings, home projects',
      iconName: 'folder-open-outline',
      iconColor: '#0284C7',
      bgColor: '#E0F2FE',
      onPress: onOpenCollections,
    },
    {
      id: 'places',
      title: 'Places & Locations',
      subtitle: 'Track spending by physical location',
      iconName: 'location-outline',
      iconColor: '#16A34A',
      bgColor: '#DCFCE7',
      onPress: onOpenPlaces,
    },
    {
      id: 'templates',
      title: 'Quick Templates',
      subtitle: 'One-tap recurring log presets',
      iconName: 'flash-outline',
      iconColor: '#D97706',
      bgColor: '#FEF3C7',
      onPress: onOpenTemplates,
    },
    {
      id: 'more',
      title: 'More Discovery',
      subtitle: 'Shared funds, tags & spending reports',
      iconName: 'grid-outline',
      iconColor: Palette.forestGreen,
      bgColor: Palette.forestGreenLight,
      onPress: onOpenMoreDiscovery,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.sectionHeader}>DISCOVERY</Text>

      <View style={styles.listContainer}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <React.Fragment key={item.id}>
              <TouchableOpacity
                style={styles.rowItem}
                onPress={item.onPress}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={item.title}
              >
                <View style={[styles.iconCircle, { backgroundColor: item.bgColor }]}>
                  <Ionicons name={item.iconName} size={18} color={item.iconColor} />
                </View>

                <View style={styles.textContainer}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                </View>

                <Ionicons name="chevron-forward" size={16} color={Palette.textSecondary} />
              </TouchableOpacity>

              {!isLast ? <View style={styles.divider} /> : null}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.two,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: Palette.textSecondary,
    letterSpacing: 0.9,
    marginBottom: Spacing.one + 2,
    paddingHorizontal: 4,
  },
  listContainer: {
    backgroundColor: 'transparent',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  itemSubtitle: {
    fontSize: 11,
    color: Palette.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth || 1,
    backgroundColor: 'rgba(235, 224, 214, 0.7)',
    marginLeft: 50,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';

const PEOPLE_TABS = [
  { key: 'all', label: 'All People' },
  { key: 'owes_me', label: 'Owes Me' },
  { key: 'i_owe', label: 'I Owe' },
] as const;

type PeopleTabKey = (typeof PEOPLE_TABS)[number]['key'];

export default function PeopleScreen() {
  const [activeFilter, setActiveFilter] = useState<PeopleTabKey>('all');

  return (
    <ScreenWrapper
      title="People"
      subtitle="Track financial relationships, debts, lending, and gifts"
      contentContainerStyle={styles.content}
    >
      <View style={styles.tabBarRow}>
        {PEOPLE_TABS.map((tab) => {
          const isActive = activeFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => setActiveFilter(tab.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.debtOverviewCard}>
        <View style={styles.debtColumn}>
          <Text style={styles.debtLabel}>THEY OWE YOU</Text>
          <Text style={[styles.debtAmount, { color: Palette.success }]}>0 XAF</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.debtColumn}>
          <Text style={styles.debtLabel}>YOU OWE THEM</Text>
          <Text style={[styles.debtAmount, { color: Palette.danger }]}>0 XAF</Text>
        </View>
      </View>

      <View style={styles.emptyCard}>
        <Ionicons name="people-outline" size={36} color={Palette.forestGreen} />
        <Text style={styles.emptyTitle}>No Contacts Yet</Text>
        <Text style={styles.emptySubtitle}>
          When you record a loan, borrow money, or give a gift to someone, their record will appear
          here.
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: Spacing.two,
    paddingBottom: 90,
  },
  tabBarRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  tabButtonTextActive: {
    color: Palette.white,
  },
  debtOverviewCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  debtColumn: {
    flex: 1,
    alignItems: 'center',
  },
  debtLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  debtAmount: {
    fontSize: 18,
    fontWeight: '800',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: Palette.cardBorder,
  },
  emptyCard: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    padding: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

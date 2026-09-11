import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';

interface FeatureCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  badge?: string;
}

function FeatureCard({ icon, title, description, badge }: FeatureCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={24} color={Palette.forestGreen} />
        </View>
        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardDescription}>{description}</Text>
    </View>
  );
}

export default function ExploreScreen() {
  return (
    <ScreenWrapper
      title="Explore"
      subtitle="Discover powerful tools and insights designed for your pockets"
      contentContainerStyle={styles.content}
    >
      <View style={styles.heroBanner}>
        <View style={styles.heroIconWrapper}>
          <Ionicons name="sparkles" size={28} color={Palette.amber} />
        </View>
        <View style={styles.heroTextWrapper}>
          <Text style={styles.heroTitle}>Cashbook Intelligence</Text>
          <Text style={styles.heroSubtitle}>
            Track cash flow, organize savings goals, and understand where your money goes.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionHeader}>Upcoming Features</Text>

      <View style={styles.cardList}>
        <FeatureCard
          icon="pie-chart-outline"
          title="Visual Analytics"
          description="Interactive graphs showing your daily expenses, monthly cash flow, and savings rate."
          badge="Coming Soon"
        />
        <FeatureCard
          icon="pricetags-outline"
          title="Smart Budgets"
          description="Set spending limits for categories like Food, Fuel, and Bills to keep your cash on track."
          badge="Coming Soon"
        />
        <FeatureCard
          icon="document-text-outline"
          title="Export Reports"
          description="Generate clean PDF summaries and CSV spreadsheets for tax time or personal records."
          badge="In Progress"
        />
        <FeatureCard
          icon="shield-checkmark-outline"
          title="Bank-Grade Security"
          description="Biometric authentication and encrypted local storage ensure your financial data stays private."
          badge="Active"
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: Spacing.two,
  },
  heroBanner: {
    backgroundColor: Palette.forestGreen,
    borderRadius: 18,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.four,
    shadowColor: Palette.forestGreenDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  heroIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.forestGreenDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.three,
  },
  heroTextWrapper: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Palette.white,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Palette.amberLight,
    lineHeight: 18,
    opacity: 0.9,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.three,
  },
  cardList: {
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    padding: Spacing.four,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: Palette.amberLight,
    borderWidth: 1,
    borderColor: Palette.amber,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.amberDark,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
  },
  cardDescription: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 19,
  },
});

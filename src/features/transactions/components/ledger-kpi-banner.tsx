import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

export type LedgerPeriod = 'this_month' | 'last_month' | 'all_time';

interface LedgerKpiBannerProps {
  totalInflow: number;
  totalOutflow: number;
  currency: string;
  period: LedgerPeriod;
  onPeriodChange: (period: LedgerPeriod) => void;
}

export function LedgerKpiBanner({
  totalInflow,
  totalOutflow,
  currency,
  period,
  onPeriodChange,
}: LedgerKpiBannerProps) {
  const netFlow = totalInflow - totalOutflow;
  const isNetPositive = netFlow >= 0;

  return (
    <View style={styles.card}>
      {/* Top row: Net Flow KPI */}
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kpiLabel}>NET CASH FLOW</Text>
          <Text
            style={[
              styles.netAmount,
              { color: isNetPositive ? Palette.forestGreenDark : '#DC2626' },
            ]}
          >
            {isNetPositive ? '+' : ''}
            {netFlow.toLocaleString()} <Text style={styles.currencySub}>{currency}</Text>
          </Text>
        </View>

        {/* Period Selector Pills */}
        <View style={styles.periodSwitcher}>
          <TouchableOpacity
            style={[styles.periodBtn, period === 'this_month' && styles.periodBtnActive]}
            onPress={() => onPeriodChange('this_month')}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.periodBtnText, period === 'this_month' && styles.periodBtnTextActive]}
            >
              This Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodBtn, period === 'all_time' && styles.periodBtnActive]}
            onPress={() => onPeriodChange('all_time')}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.periodBtnText, period === 'all_time' && styles.periodBtnTextActive]}
            >
              All Time
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Bottom row: Inflow vs Outflow */}
      <View style={styles.breakdownRow}>
        {/* Inflow */}
        <View style={styles.breakdownItem}>
          <View style={styles.subIconBadgeIn}>
            <Ionicons name="arrow-down" size={12} color="#16A34A" />
          </View>
          <View>
            <Text style={styles.subLabel}>TOTAL INFLOW</Text>
            <Text style={styles.inflowAmount}>
              +{totalInflow.toLocaleString()} {currency}
            </Text>
          </View>
        </View>

        <View style={styles.verticalDivider} />

        {/* Outflow */}
        <View style={styles.breakdownItem}>
          <View style={styles.subIconBadgeOut}>
            <Ionicons name="arrow-up" size={12} color="#DC2626" />
          </View>
          <View>
            <Text style={styles.subLabel}>TOTAL OUTFLOW</Text>
            <Text style={styles.outflowAmount}>
              -{totalOutflow.toLocaleString()} {currency}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Palette.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  netAmount: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  currencySub: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  periodSwitcher: {
    flexDirection: 'row',
    backgroundColor: Palette.warmCream,
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  periodBtnActive: {
    backgroundColor: Palette.forestGreen,
  },
  periodBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  periodBtnTextActive: {
    color: Palette.white,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.warmCream,
    marginVertical: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalDivider: {
    width: 1,
    height: 32,
    backgroundColor: Palette.cardBorder,
    marginHorizontal: 12,
  },
  subIconBadgeIn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subIconBadgeOut: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.textMuted,
    letterSpacing: 0.6,
  },
  inflowAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16A34A',
    marginTop: 1,
  },
  outflowAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
    marginTop: 1,
  },
});

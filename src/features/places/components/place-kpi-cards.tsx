import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Palette } from '@/constants/theme';
import type { PlaceSummary } from '@/features/places/types/places.types';

interface PlaceKpiCardsProps {
  summary: PlaceSummary | null | undefined;
  currency: string;
}

export function PlaceKpiCards({ summary, currency }: PlaceKpiCardsProps) {
  const totalExpense = summary?.totalExpense ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const netAmount = summary?.netAmount ?? totalIncome - totalExpense;
  const txCount = summary?.transactionCount ?? 0;

  return (
    <View style={styles.container}>
      {/* Row 1: Total Spent vs Inflows */}
      <View style={styles.row}>
        {/* Total Outflow / Spent */}
        <View style={styles.kpiCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="arrow-up" size={14} color="#DC2626" />
            </View>
            <Text style={styles.kpiLabel}>TOTAL SPENT</Text>
          </View>
          <Text style={[styles.kpiAmount, { color: '#DC2626' }]}>
            {totalExpense.toLocaleString()} <Text style={styles.currencySub}>{currency}</Text>
          </Text>
        </View>

        {/* Total Inflow / Recovered */}
        <View style={styles.kpiCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="arrow-down" size={14} color="#16A34A" />
            </View>
            <Text style={styles.kpiLabel}>TOTAL INFLOW</Text>
          </View>
          <Text style={[styles.kpiAmount, { color: '#16A34A' }]}>
            {totalIncome.toLocaleString()} <Text style={styles.currencySub}>{currency}</Text>
          </Text>
        </View>
      </View>

      {/* Row 2: Net Flow & Transactions */}
      <View style={styles.row}>
        {/* Net Flow */}
        <View style={styles.kpiCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: Palette.forestGreenLight }]}>
              <Ionicons name="wallet-outline" size={14} color={Palette.forestGreen} />
            </View>
            <Text style={styles.kpiLabel}>NET FLOW</Text>
          </View>
          <Text
            style={[styles.kpiAmount, { color: netAmount >= 0 ? Palette.forestGreen : '#DC2626' }]}
          >
            {netAmount > 0 ? '+' : ''}
            {netAmount.toLocaleString()} <Text style={styles.currencySub}>{currency}</Text>
          </Text>
        </View>

        {/* Total Transactions */}
        <View style={styles.kpiCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: Palette.amberLight }]}>
              <Ionicons name="receipt-outline" size={14} color={Palette.amberDark} />
            </View>
            <Text style={styles.kpiLabel}>RECORDED ENTRIES</Text>
          </View>
          <Text style={styles.kpiAmount}>
            {txCount} <Text style={styles.currencySub}>{txCount === 1 ? 'entry' : 'entries'}</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: Palette.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  kpiLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: Palette.textMuted,
    letterSpacing: 0.7,
  },
  kpiAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: Palette.forestGreenDark,
    letterSpacing: -0.3,
  },
  currencySub: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
});

import { useState } from 'react';
import { View } from 'react-native';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { PERIODS, type Period, periodRange, useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { useI18n } from '@/i18n';
import { ClearChip } from './ui';

const KINDS = ['all', 'expense', 'income'] as const;
type Kind = (typeof KINDS)[number];
const ALL = 'all';
type Filters = { period: Period; kind: Kind; accountId: string };
const NONE: Filters = { period: 'all', kind: 'all', accountId: ALL };

/**
 * The period, type and account that narrow a place's or a collection's history (design
 * plHistoryFilter / coFilter): their query, the chip saying what is chosen, and the sheet.
 */
export function useHistoryFilter() {
  const { t } = useI18n();
  const { accounts } = useAccounts(true);
  const [filters, setFilters] = useState(NONE);
  const [pending, setPending] = useState<Filters | null>(null);
  const nameOf = (id: string) => accounts?.find((a) => a.id === id)?.name ?? '';
  const chosen = [
    filters.period === 'all' ? '' : t(`accounts.periods.${filters.period}`),
    filters.kind === 'all' ? '' : t(`places.${filters.kind}`),
    filters.accountId === ALL ? '' : nameOf(filters.accountId),
  ].filter(Boolean);
  const group = (title: string, first?: boolean) => (
    <AppText variant="label" style={{ marginTop: first ? 0 : 22, marginBottom: 10 }}>
      {title}
    </AppText>
  );

  return {
    query: {
      ...(filters.kind === 'all' ? {} : { type: filters.kind }),
      ...(filters.accountId === ALL ? {} : { accountId: filters.accountId }),
      ...periodRange(filters.period),
    },
    open: () => setPending(filters),
    chip: chosen.length ? (
      <ClearChip text={chosen.join(' · ')} onPress={() => setFilters(NONE)} />
    ) : null,
    sheet: (
      <BottomSheet
        visible={!!pending}
        onClose={() => setPending(null)}
        title={t('places.filterHistory')}
      >
        {pending ? (
          <>
            {group(t('accounts.periodTitle'), true)}
            <Chips
              items={PERIODS}
              value={pending.period}
              label={(k) => t(`accounts.periods.${k}`)}
              onChange={(period) => setPending({ ...pending, period })}
            />
            {group(t('places.kind'))}
            <Chips
              items={KINDS}
              value={pending.kind}
              label={(k) => t(k === 'all' ? 'places.allKinds' : `places.${k}`)}
              onChange={(kind) => setPending({ ...pending, kind })}
            />
            {group(t('accounts.account'))}
            <Chips
              items={[ALL, ...(accounts ?? []).map((a) => a.id)]}
              value={pending.accountId}
              label={(k) => (k === ALL ? t('accounts.all') : nameOf(k))}
              onChange={(accountId) => setPending({ ...pending, accountId })}
            />
            <View style={{ marginTop: 24, gap: 4 }}>
              <Button
                label={t('places.applyFilters')}
                onPress={() => {
                  setFilters(pending);
                  setPending(null);
                }}
              />
              <Button kind="link" label={t('places.reset')} onPress={() => setPending(NONE)} />
            </View>
          </>
        ) : null}
      </BottomSheet>
    ),
  };
}

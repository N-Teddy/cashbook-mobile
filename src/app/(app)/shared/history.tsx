import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SearchField } from '@/components/ui';
import { Chips } from '@/features/accounts/ui';
import { FundLine } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import {
  type EntryKind,
  fitsLabels,
  markOf,
  matchText,
  useSharedFund,
  whoOf,
} from '@/features/shared';
import { SharedEntries } from '@/features/shared/ui';
import { useLedgerFilter } from '@/features/transactions';
import { FilterPill } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

const KINDS = ['all', 'contribution', 'withdrawal', 'refund'] as const;

/** Every entry of a shared fund, searchable and by kind (design sfHistory). */
export default function SharedHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | EntryKind>('all');
  const currency = profile?.currency ?? '';
  const list = `shared:${id}`;
  const filter = useLedgerFilter(list);
  const shown =
    fund?.contributions.filter(
      (e) =>
        (kind === 'all' || e.type === kind) &&
        fitsLabels(e, filter) &&
        matchText(
          [whoOf(e)?.name, t(`shared.names.${e.type}`), e.purpose, e.note, e.account?.name],
          query,
        ),
    ) ?? [];

  return (
    <Desk title={t('shared.history')} onBack={() => router.back()}>
      {fund && (
        <>
          <FundLine
            fund={{ ...markOf(fund), name: fund.name }}
            amount={formatMoney(fund.currentBalance, currency, lang, { hidden })}
            currency={currency}
          />
          <View style={{ marginTop: 14 }}>
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder={t('shared.historySearch')}
            />
          </View>
          <View style={{ marginTop: 12 }}>
            <Chips
              items={KINDS}
              value={kind}
              label={(k) => (k === 'all' ? t('shared.all') : t(`shared.names.${k}`))}
              onChange={setKind}
            />
          </View>
          <FilterPill list={list} />
          <SharedEntries
            entries={shown}
            days
            hidden={hidden}
            onPress={(e) => router.push({ pathname: '/shared/item', params: { id, entry: e.id } })}
          />
        </>
      )}
    </Desk>
  );
}

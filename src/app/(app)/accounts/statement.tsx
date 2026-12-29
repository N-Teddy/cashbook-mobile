import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, BottomSheet, Button, EmptyState, ListOutline } from '@/components/ui';
import { entryType, PERIODS, type Period, periodRange, useAccount } from '@/features/accounts';
import { ChoiceBox, Identity } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Amount, Panel, RoundButton, SectionLine, TransactionDays } from '@/features/home/ui';
import { filterQuery, useLedgerFilter, useTransactions } from '@/features/transactions';
import { FilterPill } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

const TYPES = ['all', 'income', 'expense', 'transfer', 'adjustment'] as const;
type Filter = (typeof TYPES)[number];

/** Statement (design aHistory / aFilters): every entry of one account, newest first. */
export default function Statement() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { account } = useAccount(id);
  const [type, setType] = useState<Filter>('all');
  const [period, setPeriod] = useState<Period>('all');
  const [picking, setPicking] = useState(false);
  const labels = filterQuery(useLedgerFilter(id));
  const query = {
    accountId: id,
    ...(type === 'all' ? {} : { type }),
    ...periodRange(period),
    ...labels,
  };
  const { items, hasMore, loading, failed, more, reload } = useTransactions(query);
  const narrowed = type !== 'all' || period !== 'all' || Object.keys(labels).length > 0;
  const reset = () => {
    setType('all');
    setPeriod('all');
  };

  return (
    <Desk
      title={t('accounts.statementTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton
          icon="sliders"
          label={t('accounts.filtersTitle')}
          onPress={() => setPicking(true)}
        />
      }
    >
      {account ? (
        <Panel
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginTop: 6,
            paddingVertical: 15,
            paddingHorizontal: 13,
            borderRadius: 19,
          }}
        >
          <Identity account={account} />
          <View style={{ maxWidth: '45%' }}>
            <Amount
              text={formatMoney(Number(account.currentBalance ?? 0), account.currency, lang, {
                hidden,
              })}
              currency={account.currency}
              size={17}
              unit={10}
              color={colors.ink}
            />
          </View>
        </Panel>
      ) : null}
      <FilterPill list={id} />
      <SectionLine
        title={period === 'all' ? t('people.allEntries') : t(`accounts.periods.${period}`)}
        link={type === 'all' ? undefined : `${t(`accounts.types.${type}`)} ×`}
        onLink={() => setType('all')}
      />
      {!items && !failed ? <ListOutline onRetry={reload} /> : null}
      {!items && failed ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      ) : null}
      {items?.length ? (
        <TransactionDays
          items={items}
          hidden={hidden}
          more={hasMore}
          query={query}
          via={(tx) => entryType(tx, t)}
          trail
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : items && narrowed ? (
        <EmptyState
          art="slip"
          title={t('labels.filter.noMatchTitle')}
          text={t('accounts.noStatement')}
        />
      ) : items ? (
        <EmptyState art="slip" title={t('tx.emptyTitle')} text={t('accounts.noEntriesText')} />
      ) : null}
      {hasMore ? (
        loading ? (
          // The next page lands where these rows are.
          <ListOutline top={0} />
        ) : (
          <Button kind="secondary" label={t('accounts.loadMore')} onPress={more} />
        )
      ) : null}

      <BottomSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('accounts.filtersTitle')}
      >
        <AppText variant="bodyStrong" style={{ fontSize: 14, marginBottom: 10 }}>
          {t('accounts.typeTitle')}
        </AppText>
        <ChoiceBox
          items={TYPES}
          value={type}
          label={(k) => t(`accounts.types.${k}`)}
          onChange={setType}
        />
        <AppText variant="bodyStrong" style={{ fontSize: 14, marginTop: 20, marginBottom: 10 }}>
          {t('accounts.date')}
        </AppText>
        <ChoiceBox
          items={PERIODS}
          value={period}
          label={(k) => t(`accounts.periods.${k}`)}
          onChange={setPeriod}
        />
        <View style={{ marginTop: 24, gap: 6 }}>
          <Button label={t('labels.filter.show')} onPress={() => setPicking(false)} />
          <Button
            kind="link"
            label={t('accounts.clearFilters')}
            onPress={() => {
              reset();
              setPicking(false);
            }}
          />
        </View>
      </BottomSheet>
    </Desk>
  );
}

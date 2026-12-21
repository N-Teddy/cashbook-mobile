import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { useAccounts } from '@/features/accounts';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { Line } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { goalOf, isClosed, markOf, membersOf, useSharedFund } from '@/features/shared';
import { Roster, Rules, TargetHero } from '@/features/shared/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Fund information (design sfInfo). */
export default function SharedFundInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const { accounts } = useAccounts(true);
  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const members = fund ? membersOf(fund) : [];
  return (
    <Desk title={t('shared.info')} onBack={() => router.back()}>
      {fund && (
        <>
          <View style={{ marginTop: 6 }}>
            <TargetHero
              fund={{ ...markOf(fund), name: fund.name }}
              sub={fund.description || t('shared.sharedFund')}
              goal={goalOf(fund) ? formatMoney(goalOf(fund), currency, lang) : null}
            />
          </View>
          {members.length ? (
            <Roster
              people={members}
              onPress={() => router.push({ pathname: '/shared/people', params: { id } })}
            />
          ) : null}
          <Rules
            refunds={fund.isRefundable}
            withdrawals={fund.allowWithdrawals}
            account={accounts?.find((a) => a.id === fund.defaultAccountId)}
          />
          <Panel style={{ paddingHorizontal: 16, borderRadius: 22, marginTop: 12 }}>
            <Line
              first
              label={t('shared.status')}
              value={t(isClosed(fund) ? 'shared.closed' : 'shared.open')}
            />
            <Line label={t('shared.collectedSoFar')} value={money(fund.totalCollected)} />
            <Line label={t('shared.available')} value={money(fund.currentBalance)} />
          </Panel>
        </>
      )}
    </Desk>
  );
}

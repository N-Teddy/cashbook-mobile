import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { InfoLine } from '@/features/accounts/ui';
import { FundMark } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { goalOf, markOf, useSharedFund } from '@/features/shared';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Fund information (design sfInfo). */
export default function SharedFundInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const { accounts } = useAccounts(true);
  const yesNo = (v: boolean) => t(v ? 'shared.allowed' : 'shared.off');
  return (
    <Desk title={t('shared.info')} onBack={() => router.back()}>
      {fund && (
        <>
          <View style={{ alignItems: 'center', gap: 9, marginTop: 14 }}>
            <FundMark fund={markOf(fund)} size={60} />
            <AppText variant="heading" center style={{ fontSize: 21 }}>
              {fund.name}
            </AppText>
          </View>
          <Panel style={{ paddingHorizontal: 18, marginTop: 12 }}>
            {fund.description ? (
              <InfoLine first label={t('shared.description')} value={fund.description} />
            ) : null}
            <InfoLine
              first={!fund.description}
              label={t('shared.target')}
              value={
                goalOf(fund)
                  ? formatMoney(goalOf(fund), profile?.currency ?? '', lang)
                  : t('shared.none')
              }
            />
            <InfoLine
              label={t('shared.receivingAccount')}
              value={
                accounts?.find((a) => a.id === fund.defaultAccountId)?.name ?? t('shared.none')
              }
            />
            <InfoLine label={t('shared.refundsRule')} value={yesNo(fund.isRefundable)} />
            <InfoLine label={t('shared.withdrawalsRule')} value={yesNo(fund.allowWithdrawals)} />
          </Panel>
        </>
      )}
    </Desk>
  );
}

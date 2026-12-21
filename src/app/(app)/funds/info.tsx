import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { DefaultBadge } from '@/features/accounts/ui';
import { balanceOf, goalOf, useFund } from '@/features/funds';
import { FundDisc, useCountText } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { Line } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { AccountHero } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';

/** Fund information (design fInfo). */
export default function FundInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund, parts } = useFund(id);
  const count = useCountText();
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const none = t('funds.none');
  return (
    <Desk
      title={t('funds.info')}
      onBack={() => router.back()}
      float
      footer={
        fund && !fund.archivedAt ? (
          <Button
            label={t('funds.edit')}
            onPress={() => router.push({ pathname: '/funds/form', params: { id } })}
          />
        ) : undefined
      }
    >
      {fund && (
        <>
          <View style={{ marginTop: 6, marginBottom: 18 }}>
            <AccountHero
              mark={<FundDisc fund={fund} size={60} />}
              title={fund.name}
              subtitle={t(`funds.types.${fund.type}`)}
              trailing={fund.isDefault ? <DefaultBadge onHero /> : null}
            />
          </View>
          <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
            <Line first label={t('funds.type')} value={t(`funds.types.${fund.type}`)} />
            <Line label={t('accounts.balance')} value={money(balanceOf(fund))} />
            <Line label={t('funds.heldIn')} value={count(parts?.length ?? 0)} />
            <Line
              label={t('funds.defaultFund')}
              value={t(fund.isDefault ? 'accounts.yes' : 'accounts.no')}
            />
            <Line
              label={t('funds.target')}
              value={
                goalOf(fund)
                  ? [
                      money(goalOf(fund)),
                      fund.goalDate ? formatDate(fund.goalDate, lang, 'medium') : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  : none
              }
            />
            <Line label={t('accounts.notes')} value={fund.notes || none} />
          </Panel>
        </>
      )}
    </Desk>
  );
}

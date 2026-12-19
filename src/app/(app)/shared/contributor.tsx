import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, SectionLine } from '@/features/home/ui';
import { Line } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { isClosed, membersOf, useSharedFund } from '@/features/shared';
import { SharedEntries, useSharedText, WhoAvatar } from '@/features/shared/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** One contributor's totals and entries (design sfContributor / sfRefundContributor). */
export default function SharedContributor() {
  const { id, who, refund } = useLocalSearchParams<{ id: string; who: string; refund?: '1' }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const text = useSharedText();
  const member = fund && membersOf(fund).find((m) => m.key === who);
  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const canRefund =
    !!fund &&
    !!member &&
    !refund &&
    fund.isRefundable &&
    !isClosed(fund) &&
    !fund.archivedAt &&
    member.left > 0 &&
    fund.currentBalance > 0;

  return (
    <Desk
      title={t(refund ? 'shared.contributorBalance' : 'shared.contributorTitle')}
      onBack={() => router.back()}
      footer={
        refund ? (
          <Button label={t('shared.backToRefund')} onPress={() => router.back()} />
        ) : canRefund ? (
          <Button
            label={t('shared.refundContributor')}
            onPress={() =>
              router.push({ pathname: '/shared/entry', params: { id, kind: 'refund', who } })
            }
          />
        ) : undefined
      }
    >
      {fund && member ? (
        <>
          <View style={{ alignItems: 'center', paddingTop: 14, paddingBottom: 16 }}>
            <WhoAvatar who={member} size={81} />
            <AppText variant="heading" center style={{ fontSize: 23, marginTop: 12 }}>
              {member.name}
            </AppText>
            <AppText variant="small" center style={{ marginTop: 4 }}>
              {`${text.contributions(member.count)} · ${fund.name}`}
            </AppText>
          </View>
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            <Line first label={t('shared.contributed')} value={money(member.paid)} />
            <Line label={t('shared.alreadyRefunded')} value={money(member.returned)} />
            {fund.isRefundable ? (
              <Line label={t('shared.refundableBalance')} value={money(member.left)} />
            ) : null}
          </Panel>
          <SectionLine title={t('shared.activity')} />
          <SharedEntries
            entries={member.entries}
            currency={currency}
            hidden={hidden}
            onPress={(e) => router.push({ pathname: '/shared/item', params: { id, entry: e.id } })}
          />
        </>
      ) : null}
    </Desk>
  );
}

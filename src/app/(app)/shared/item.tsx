import { router, useLocalSearchParams } from 'expo-router';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { amountOf, useSharedFund, whoOf } from '@/features/shared';
import { SharedReceipt } from '@/features/shared/ui';
import { useI18n } from '@/i18n';

/** One entry of a shared fund (design sfEntry / sfWithdrawalEntry / sfRefundEntry). */
export default function SharedEntryDetails() {
  const { id, entry } = useLocalSearchParams<{ id: string; entry: string }>();
  const { t } = useI18n();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const e = fund?.contributions.find((c) => c.id === entry);
  return (
    <Desk title={t(`shared.details.${e?.type ?? 'contribution'}`)} onBack={() => router.back()}>
      {fund && e ? (
        <SharedReceipt
          mode="details"
          kind={e.type}
          fundName={fund.name}
          amount={amountOf(e)}
          currency={e.currency || (profile?.currency ?? '')}
          who={whoOf(e)?.name}
          handoff={e.handoff}
          purpose={e.purpose}
          accountName={e.account?.name}
          date={e.createdAt}
          note={e.note}
        />
      ) : null}
    </Desk>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { Button, DashedLine, ListOutline } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { FundLine } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { LabelFields, NO_LABELS } from '@/features/labels/fields';
import { useActiveProfile } from '@/features/profiles';
import {
  amountOf,
  isClosed,
  labelsBody,
  labelsOf,
  markOf,
  useSharedFund,
  whoOf,
} from '@/features/shared';
import { SharedReceipt } from '@/features/shared/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** One entry of a shared fund (design sfEntry / sfWithdrawalEntry / sfRefundEntry) and its labels. */
export default function SharedEntryDetails() {
  const { id, entry } = useLocalSearchParams<{ id: string; entry: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { fund, reload } = useSharedFund(id);
  const { submit, busy } = useSubmit();
  const [labels, setLabels] = useState(NO_LABELS);
  const [editing, setEditing] = useState(false);
  const stop = useCallback(() => setEditing(false), []);
  useStepBack(editing, stop);
  const e = fund?.contributions.find((c) => c.id === entry);
  const title = t(`shared.details.${e?.type ?? 'contribution'}`);
  if (!fund || !e)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );
  const currency = e.currency || (profile?.currency ?? '');
  // Only money that was spent has a category (design purposeType).
  const spent = e.type === 'withdrawal' && !e.handoff;

  if (editing)
    return (
      <Desk
        title={t('tx.editDetails')}
        onBack={stop}
        float
        link={{ label: t('common.cancel'), onPress: stop }}
        footer={
          <Button
            label={t('tx.saveChanges')}
            loading={busy}
            onPress={async () => {
              const r = await submit(() =>
                api.patch('/shared-funds/{id}/contributions/{cid}', {
                  params: { id, cid: e.id },
                  body: labelsBody(labels),
                }),
              );
              if (!r.ok) return;
              await reload();
              setEditing(false);
            }}
          />
        }
      >
        <FundLine
          fund={{ ...markOf(fund), name: e.purpose || whoOf(e)?.name || fund.name }}
          sub={formatDate(e.createdAt, lang, 'medium')}
          amount={formatMoney(amountOf(e), currency, lang)}
          currency={currency}
        />
        <LabelFields entry="expense" uncategorized={!spent} value={labels} onChange={setLabels} />
      </Desk>
    );

  return (
    <Desk title={title} onBack={() => router.back()}>
      <SharedReceipt
        mode="details"
        kind={e.type}
        fund={fund}
        amount={amountOf(e)}
        currency={currency}
        who={whoOf(e)}
        handoff={e.handoff}
        purpose={e.purpose}
        accountName={e.account?.name}
        date={e.createdAt}
        labels={labelsOf(e)}
        note={e.note}
      >
        {fund.archivedAt || isClosed(fund) ? null : (
          <View style={{ paddingVertical: 4 }}>
            <DashedLine color={colors.line} />
            <Button
              kind="link"
              icon="edit"
              label={t('tx.editDetails')}
              onPress={() => {
                setLabels(labelsOf(e));
                setEditing(true);
              }}
            />
          </View>
        )}
      </SharedReceipt>
    </Desk>
  );
}

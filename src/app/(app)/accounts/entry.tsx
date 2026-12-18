import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Transaction } from '@/api';
import { AppText, Button } from '@/components/ui';
import { ConfirmSheet, InfoLine } from '@/features/accounts/ui';
import { txLook } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';

/** One entry of a statement (design aRecord / aReverse). Transfers can be reversed. */
export default function Entry() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const [tx, setTx] = useState<Transaction>();
  const [asking, setAsking] = useState(false);
  const { submit, busy } = useSubmit();

  useEffect(() => {
    api
      .get('/transactions/{id}', { params: { id } })
      .then((r) => setTx(r.data))
      .catch(report);
  }, [id]);

  const look = tx && txLook(tx, t);
  // Either half of a transfer pair; the API reverses both legs together.
  const reversible =
    tx &&
    !tx.isReversed &&
    !tx.reversesTransactionId &&
    (tx.type === 'transfer' || !!tx.linkedTransactionId);

  const reverse = async () => {
    const r = await submit(() =>
      api.post('/transactions/{id}/reverse', { params: { id }, body: {} }),
    );
    if (r.ok) router.back();
  };

  return (
    <Desk
      title={t('accounts.entry')}
      onBack={() => router.back()}
      footer={
        reversible ? (
          <Button
            kind="secondary"
            icon="restore"
            label={t('accounts.reverse')}
            onPress={() => setAsking(true)}
          />
        ) : undefined
      }
    >
      {tx && look && (
        <>
          <View style={{ alignItems: 'center', marginTop: 18, gap: 10 }}>
            <Token icon={look.icon} tint={look.tint} size={64} iconSize={30} round />
            <AppText variant="bodyStrong" center>
              {look.title}
            </AppText>
            <AppText
              variant="display"
              tone={look.sign > 0 ? 'credit' : 'ink'}
              style={{ fontSize: 34, lineHeight: 42, fontVariant: ['tabular-nums'] }}
            >
              {formatMoney(Math.abs(Number(tx.amount)) * (look.sign || 1), tx.currency, lang, {
                signed: look.sign !== 0,
              })}
            </AppText>
            {tx.isReversed && (
              <AppText variant="label" tone="warn">
                {t('accounts.reversed')}
              </AppText>
            )}
          </View>
          <Panel style={{ paddingHorizontal: 18, marginTop: 22 }}>
            <InfoLine
              first
              label={t('accounts.type')}
              value={
                tx.type === 'income' ||
                tx.type === 'expense' ||
                tx.type === 'transfer' ||
                tx.type === 'adjustment'
                  ? t(`accounts.types.${tx.type}`)
                  : tx.type
              }
            />
            <InfoLine label={t('accounts.account')} value={tx.account?.name ?? '—'} />
            <InfoLine label={t('accounts.date')} value={formatDate(tx.date, lang, 'full')} />
            {tx.description ? <InfoLine label={t('accounts.note')} value={tx.description} /> : null}
          </Panel>
        </>
      )}
      <ConfirmSheet
        visible={asking}
        onClose={() => setAsking(false)}
        busy={busy}
        title={t('accounts.confirm.reverseTitle')}
        text={t('accounts.confirm.reverseText')}
        action={t('accounts.reverse')}
        onConfirm={reverse}
      />
    </Desk>
  );
}

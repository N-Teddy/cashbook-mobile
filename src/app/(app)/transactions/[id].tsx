import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Transaction } from '@/api';
import { AppText, Button, DashedLine, ListOutline, Notice } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { noteOf, txLook, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { DetailInput, LabelFields, LabelLines, NO_LABELS } from '@/features/labels/fields';
import { LabelMark } from '@/features/labels/ui';
import { Line, PersonConfirm } from '@/features/people/ui';
import { canEdit, canReverse, entryKind } from '@/features/transactions';
import { Receipt } from '@/features/transactions/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toIsoDate } from '@/lib/format';
import { useTheme } from '@/theme';

/**
 * One entry (design txDetails) and its details editor (txEdit). The amount never changes here:
 * a wrong entry is reversed (design aReverse) and recorded again.
 */
export default function TransactionDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const [tx, setTx] = useState<Transaction>();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  const [labels, setLabels] = useState(NO_LABELS);
  const [asking, setAsking] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const { submit, busy } = useSubmit();
  const stopEditing = useCallback(() => setEditing(false), []);
  useStepBack(editing, stopEditing);

  useEffect(() => {
    api
      .get('/transactions/{id}', { params: { id } })
      .then((r) => setTx(r.data))
      .catch(report);
  }, [id]);

  if (!tx)
    return (
      <Desk title={t('tx.details')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const look = txLook(tx, t);
  const written = noteOf(tx);
  // Either half of a transfer: the API reverses both legs together.
  const pair = tx.type === 'transfer' || !!tx.linkedTransactionId;
  const title = look.title || t('tx.entry');
  const amount = formatMoney(Math.abs(Number(tx.amount)) * (look.sign || 1), tx.currency, lang, {
    hidden,
    signed: look.sign !== 0,
  });

  const save = async () => {
    const description = note.trim();
    const r = await submit(() =>
      api.patch('/transactions/{id}/metadata', {
        params: { id },
        // An empty slug clears the category; the tag list replaces the old one.
        body: {
          description,
          categorySlug: labels.category?.slug ?? '',
          tagSlugs: labels.tags.map((x) => x.slug),
          // null takes the place off.
          placeId: labels.place?.id ?? null,
          collectionId: labels.collection?.id ?? null,
        } as never,
      }),
    );
    if (!r.ok) return;
    setTx(r.data);
    setEditing(false);
  };
  const reverse = async () => {
    const r = await submit(() =>
      api.post('/transactions/{id}/reverse', { params: { id }, body: {} }),
    );
    if (r.ok) router.back();
  };
  // A saved entry keeps its amount, account and date: undo it and open a copy to put right.
  // Category and tags are not carried: the form takes them only from its pickers.
  const correct = async () => {
    const r = await submit(
      () => api.post('/transactions/{id}/reverse', { params: { id }, body: {} }),
      { quiet: true },
    );
    if (!r.ok || !tx) return;
    const written = noteOf(tx);
    router.replace({
      pathname: '/transactions/record',
      params: {
        kind: tx.type,
        amount: String(Number(tx.amount)),
        day: toIsoDate(new Date(tx.date)),
        ...(written ? { note: written } : {}),
        ...(tx.accountId ? { accountId: tx.accountId } : {}),
        ...(tx.collectionId ? { collectionId: tx.collectionId } : {}),
        ...(tx.place ? { placeId: tx.place.id } : {}),
      },
    });
  };

  if (editing)
    return (
      <Desk
        title={t('tx.editDetails')}
        onBack={stopEditing}
        float
        footer={<Button label={t('tx.saveChanges')} loading={busy} onPress={save} />}
        link={{ label: t('common.cancel'), onPress: stopEditing }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 15,
            paddingHorizontal: 13,
            marginBottom: 4,
            borderRadius: 19,
            backgroundColor: colors.paper,
          }}
        >
          {tx.category ? (
            <LabelMark item={tx.category} size={42} iconSize={20} />
          ) : (
            <Token icon={look.icon} tint={look.tint} size={42} round />
          )}
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
              {title}
            </AppText>
            <AppText variant="small" style={{ fontSize: 12.5, marginTop: 2 }}>
              {formatDate(tx.date, lang, 'medium')}
            </AppText>
          </View>
          <AppText
            variant="bodyStrong"
            numberOfLines={1}
            style={{ fontSize: 13, maxWidth: '45%', fontVariant: ['tabular-nums'] }}
          >
            {amount}
          </AppText>
        </View>
        <LabelFields entry={entryKind(tx.type)} value={labels} onChange={setLabels}>
          <DetailInput
            icon="edit"
            label={t('accounts.note')}
            value={note}
            onChangeText={setNote}
            placeholder={t('tx.notePlaceholder')}
            maxLength={100}
          />
        </LabelFields>
        <Notice text={t('tx.amountStays')} />
      </Desk>
    );

  const action = (icon: 'edit' | 'list' | 'restore', label: string, onPress: () => void) => (
    <View style={{ paddingVertical: 3 }}>
      <DashedLine color={colors.line} />
      <Button kind="link" icon={icon} label={label} onPress={onPress} />
    </View>
  );
  return (
    <Desk
      title={t('tx.details')}
      onBack={() => router.back()}
      footer={
        canReverse(tx) ? (
          <Button
            kind="secondary"
            icon="restore"
            label={t(pair ? 'accounts.reverse' : 'tx.reverse')}
            onPress={() => setAsking(true)}
          />
        ) : undefined
      }
    >
      <Receipt
        icon={look.icon}
        tint={look.tint}
        mark={tx.category ? <LabelMark item={tx.category} size={68} iconSize={28} /> : undefined}
        title={title}
        amount={amount}
        positive={look.sign > 0}
        note={tx.isReversed ? t('accounts.reversed') : undefined}
      />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <Line first label={t('accounts.account')} value={tx.account?.name ?? '—'} />
        <Line label={t('accounts.date')} value={formatDate(tx.date, lang, 'full')} />
        {written && written !== title ? <Line label={t('accounts.note')} value={written} /> : null}
        <LabelLines
          value={{
            category: tx.category,
            tags: tx.tags ?? [],
            place: tx.place ?? null,
            collection: tx.collection ?? null,
          }}
          onOpen={(kind, key) =>
            kind === 'place'
              ? router.push({ pathname: '/places/[id]', params: { id: key } })
              : kind === 'collection'
                ? router.push({ pathname: '/collections/[id]', params: { id: key } })
                : router.push({ pathname: '/labels/[slug]', params: { slug: key, kind } })
          }
        />
        {canEdit(tx)
          ? action('edit', t('tx.editDetails'), () => {
              setNote(written);
              setLabels({
                category: tx.category,
                tags: tx.tags ?? [],
                place: tx.place ?? null,
                collection: tx.collection ?? null,
              });
              setEditing(true);
            })
          : null}
        {canReverse(tx) && !pair && (tx.type === 'income' || tx.type === 'expense')
          ? action('restore', t('tx.correct'), () => setCorrecting(true))
          : null}
        {['expense', 'income', 'gift', 'transfer'].includes(tx.type) && !tx.isReversed
          ? action('list', t('templates.saveAs'), () =>
              router.push({ pathname: '/templates/form', params: { from: tx.id } }),
            )
          : null}
      </Panel>
      <PersonConfirm
        icon="swap"
        tint="gold"
        visible={asking}
        onClose={() => setAsking(false)}
        busy={busy}
        title={t(pair ? 'accounts.confirm.reverseTitle' : 'tx.reverseTitle')}
        text={t(pair ? 'accounts.confirm.reverseText' : 'tx.reverseText')}
        action={t(pair ? 'accounts.reverse' : 'tx.reverse')}
        onConfirm={reverse}
      />
      <PersonConfirm
        icon="edit"
        tint="gold"
        visible={correcting}
        onClose={() => setCorrecting(false)}
        busy={busy}
        title={t('tx.correctTitle')}
        text={t('tx.correctText')}
        action={t('tx.correctAction')}
        onConfirm={correct}
      />
    </Desk>
  );
}

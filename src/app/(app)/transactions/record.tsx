import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { type Account, api, type Transaction } from '@/api';
import { SpotArt } from '@/art';
import {
  Button,
  EmptyState,
  Notice,
  PickerSheet,
  Screen,
  SelectField,
  TextField,
} from '@/components/ui';
import { lookOf, recentDays, useAccounts, useStepBack } from '@/features/accounts';
import { isOpen, useFocusCollection } from '@/features/collections';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { LabelFields, LabelLines, NO_LABELS } from '@/features/labels/fields';
import { LabelMark } from '@/features/labels/ui';
import { AmountCard, Line } from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { entryKind } from '@/features/transactions';
import { Receipt } from '@/features/transactions/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';

type Step = 'form' | 'review' | 'saved';

/**
 * Record an income or an expense (design txIncome / txExpense, "Choose account", txReview,
 * txSaved). Opened from the + sheet, or from an account with that account chosen.
 */
export default function RecordTransaction() {
  const params = useLocalSearchParams<{
    kind?: string;
    accountId?: string;
    placeId?: string;
    collectionId?: string;
  }>();
  const kind = entryKind(params.kind);
  const incoming = kind === 'income';
  const { t, lang } = useI18n();
  const { accounts } = useAccounts();
  const { profile } = useActiveProfile();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState(params.accountId);
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [labels, setLabels] = useState(NO_LABELS);
  // Focus Mode: its collection is on the entry once; removing it keeps it off (design inherit).
  const { focus } = useFocusCollection();
  const focusApplied = useRef(false);
  useEffect(() => {
    if (!focus || focusApplied.current || !isOpen(focus) || params.collectionId) return;
    focusApplied.current = true;
    setLabels((l) => (l.collection ? l : { ...l, collection: focus }));
  }, [focus, params.collectionId]);
  // Opened from a collection's "Add transaction": that collection is chosen.
  useEffect(() => {
    if (!params.collectionId) return;
    api
      .get('/collections/{id}', { params: { id: params.collectionId } })
      .then((r) => setLabels((l) => ({ ...l, collection: r.data })), report);
  }, [params.collectionId]);
  // Opened from a place's "Add transaction": that place is chosen.
  useEffect(() => {
    if (!params.placeId) return;
    api
      .get('/places/{id}', { params: { id: params.placeId } })
      .then((r) => setLabels((l) => ({ ...l, place: r.data })), report);
  }, [params.placeId]);
  const [pick, setPick] = useState<'account' | 'day' | null>(null);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<Transaction>();
  const days = useMemo(() => recentDays(), []);
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);

  useEffect(() => {
    if (!accounts?.length || accounts.some((a) => a.id === accountId)) return;
    setAccountId((accounts.find((a) => a.isDefault) ?? accounts[0]).id);
  }, [accounts, accountId]);

  const account = accounts?.find((a) => a.id === accountId);
  const currency = account?.currency ?? profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const value = toAmount(amount || '0');
  const money = (v: number) => formatMoney(v, currency, lang);
  const label = t(incoming ? 'quickAdd.income' : 'quickAdd.expense');
  const title = t(incoming ? 'tx.recordIncome' : 'tx.recordExpense');
  const reviewLabel = t(incoming ? 'tx.reviewIncome' : 'tx.reviewExpense');
  const dayLabel = (d: string) =>
    d === days[0]
      ? t('accounts.today')
      : d === days[1]
        ? t('accounts.yesterday')
        : formatDate(d, lang, 'full');

  if (accounts && !accounts.length)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <EmptyState
          icon="wallet"
          title={t('tx.noAccountTitle')}
          text={t('tx.noAccountText')}
          action={
            <Button
              label={t('accounts.add')}
              icon="plus"
              onPress={() => router.replace('/accounts/new')}
            />
          }
        />
      </Desk>
    );

  const check = () => {
    if (value <= 0) return setError(t('tx.errors.amount'));
    setError(undefined);
    setStep('review');
  };

  const save = async () => {
    if (!account) return;
    const r = await submit(
      () =>
        api.post('/transactions', {
          body: {
            type: kind,
            amount: value,
            currency,
            // Today keeps the time of day so entries stay in the order they were made.
            date: day === days[0] ? new Date().toISOString() : day,
            accountId: account.id,
            ...(note.trim() ? { description: note.trim() } : {}),
            ...(labels.category ? { categorySlug: labels.category.slug } : {}),
            ...(labels.tags.length ? { tagSlugs: labels.tags.map((x) => x.slug) } : {}),
            ...(labels.place ? { placeId: labels.place.id } : {}),
            ...(labels.collection ? { collectionId: labels.collection.id } : {}),
          },
        }),
      { quiet: true },
    );
    if (r.ok) {
      setSaved(r.data);
      setStep('saved');
    }
  };

  const done = step === 'saved';
  const summary = (
    <>
      <Receipt
        art={done ? <SpotArt name="check" size="done" /> : undefined}
        icon={incoming ? 'incoming' : 'outgoing'}
        tint="mint"
        mark={
          labels.category ? <LabelMark item={labels.category} size={60} iconSize={27} /> : undefined
        }
        title={
          done
            ? t(incoming ? 'tx.incomeSaved' : 'tx.expenseSaved')
            : note.trim() || labels.category?.name || label
        }
        amount={money(incoming ? value : -value)}
      />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <Line first label={t('accounts.account')} value={account?.name ?? '—'} />
        <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
        <LabelLines value={labels} />
      </Panel>
    </>
  );

  if (done)
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t('tx.viewDetails')}
              onPress={() =>
                saved &&
                router.replace({ pathname: '/transactions/[id]', params: { id: saved.id } })
              }
            />
            <Button kind="link" label={t('nav.home')} onPress={() => router.dismissTo('/')} />
          </View>
        }
      >
        {summary}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={reviewLabel}
        onBack={toForm}
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t(incoming ? 'tx.saveIncome' : 'tx.saveExpense')}
              loading={busy}
              onPress={save}
            />
            <Button
              kind="link"
              label={t(incoming ? 'tx.editIncome' : 'tx.editExpense')}
              onPress={toForm}
            />
          </View>
        }
      >
        {summary}
      </Desk>
    );

  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      footer={<Button label={reviewLabel} disabled={!account} onPress={check} />}
    >
      <AmountCard
        label={t('people.amountIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, decimals));
          setError(undefined);
        }}
      />
      <SelectField
        label={t(incoming ? 'tx.receiveIn' : 'tx.payFrom')}
        value={account?.name ?? t('accounts.choose')}
        leading={account ? <Token {...lookOf(account)} size={36} iconSize={20} /> : undefined}
        onPress={(accounts?.length ?? 0) > 1 ? () => setPick('account') : undefined}
      />
      <LabelFields entry={kind} value={labels} onChange={setLabels} focus={focus} />
      <SelectField
        label={t('accounts.date')}
        value={dayLabel(day)}
        onPress={() => setPick('day')}
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.note') })}
        value={note}
        onChangeText={setNote}
        placeholder={t('tx.notePlaceholder')}
        maxLength={100}
      />
      {error ? <Notice kind="error" icon="warn" text={error} /> : null}

      <PickerSheet<Account>
        visible={pick === 'account'}
        onClose={() => setPick(null)}
        title={t('tx.chooseAccount')}
        items={accounts ?? []}
        keyOf={(a) => a.id}
        labelOf={(a) => a.name}
        subtitleOf={(a) => money(Number(a.currentBalance ?? 0))}
        leadingOf={(a) => <Token {...lookOf(a)} size={36} iconSize={20} />}
        selected={accountId}
        onPick={(a) => setAccountId(a.id)}
      />
      <PickerSheet<string>
        visible={pick === 'day'}
        onClose={() => setPick(null)}
        title={t('accounts.date')}
        items={days}
        keyOf={(d) => d}
        labelOf={dayLabel}
        selected={day}
        onPick={setDay}
      />
    </Desk>
  );
}

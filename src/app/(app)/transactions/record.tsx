import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Transaction } from '@/api';
import { StageArt } from '@/art';
import { Button, EmptyState, Notice, Screen } from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountPicker, MoneySlip, SlipAccount } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import {
  DateRow,
  DetailInput,
  LabelFields,
  LabelLines,
  useEntryLabels,
} from '@/features/labels/fields';
import { LabelMark } from '@/features/labels/ui';
import { Line } from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { entryKind } from '@/features/transactions';
import { Receipt } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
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
  const { hidden } = useHomePrefs();
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState(params.accountId);
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const { labels, setLabels, focus } = useEntryLabels(params);
  const [picking, setPicking] = useState(false);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<Transaction>();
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
  const today = toIsoDate(new Date());
  // What the user types is always shown; balances follow "hide balances".
  const balance = Number(account?.currentBalance ?? 0);
  const held = (v: number) => formatMoney(v, currency, lang, { hidden });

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
    if (!incoming && value > balance)
      return setError(t('tx.errors.low', { name: account?.name ?? '', amount: held(balance) }));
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
            date: day === today ? new Date().toISOString() : day,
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
  const mark = (size: number) =>
    labels.category ? (
      <LabelMark item={labels.category} size={size} iconSize={27} />
    ) : (
      <Token
        icon={incoming ? 'incoming' : 'outgoing'}
        tint="mint"
        size={size}
        iconSize={30}
        round
      />
    );
  const summary = (
    <>
      <Receipt
        art={
          done ? (
            <StageArt size={80} glyph={incoming ? 'in' : 'out'}>
              {mark(80)}
            </StageArt>
          ) : undefined
        }
        mark={mark(68)}
        title={
          done
            ? t(incoming ? 'tx.incomeSaved' : 'tx.expenseSaved')
            : note.trim() || labels.category?.name || label
        }
        amount={money(value)}
      />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <Line first label={t('accounts.account')} value={account?.name ?? '—'} />
        <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
        {done && note.trim() ? <Line label={t('accounts.note')} value={note.trim()} /> : null}
        <LabelLines value={labels} />
      </Panel>
    </>
  );
  const open = saved && {
    pathname: '/transactions/[id]' as const,
    params: { id: saved.id },
  };

  if (done)
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('tx.viewDetails')} onPress={() => open && router.replace(open)} />
            <Button
              kind="link"
              icon="list"
              label={t('templates.saveAs')}
              onPress={() =>
                saved && router.push({ pathname: '/templates/form', params: { from: saved.id } })
              }
            />
            {params.collectionId || params.placeId ? (
              <Button
                kind="link"
                label={t(params.collectionId ? 'tx.backToCollection' : 'tx.backToPlace')}
                onPress={() => router.back()}
              />
            ) : (
              <Button kind="link" label={t('nav.home')} onPress={() => router.dismissTo('/')} />
            )}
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
        float
        footer={
          <Button
            label={t(incoming ? 'tx.saveIncome' : 'tx.saveExpense')}
            loading={busy}
            onPress={save}
          />
        }
        link={{ label: t(incoming ? 'tx.editIncome' : 'tx.editExpense'), onPress: toForm }}
      >
        {summary}
      </Desk>
    );

  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      right={
        <Button kind="link" label={t('tx.useTemplate')} onPress={() => router.push('/templates')} />
      }
      float
      footer={<Button label={reviewLabel} disabled={!account} onPress={check} />}
    >
      <MoneySlip
        flow={incoming ? 'in' : 'out'}
        label={t(incoming ? 'tx.moneyIn' : 'tx.moneyOut')}
        currency={currency}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, decimals));
          setError(undefined);
        }}
      >
        <SlipAccount
          account={account}
          label={t(incoming ? 'tx.receiveIn' : 'tx.payFrom')}
          balance={held(balance)}
          onPress={(accounts?.length ?? 0) > 1 ? () => setPicking(true) : undefined}
        />
      </MoneySlip>
      {error ? <Notice kind="error" icon="warn" text={error} /> : null}
      <LabelFields entry={kind} value={labels} onChange={setLabels} focus={focus}>
        <DateRow value={day} onChange={setDay} />
        <DetailInput
          icon="edit"
          label={t('accounts.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t('tx.notePlaceholder')}
          maxLength={100}
        />
      </LabelFields>
      <AccountPicker
        visible={picking}
        title={t('tx.chooseAccount')}
        accounts={accounts ?? []}
        selected={accountId}
        locked={
          incoming
            ? undefined
            : (a) => (Number(a.currentBalance ?? 0) <= 0 ? t('people.noMoneyIn') : null)
        }
        onPick={(a) => {
          setAccountId(a.id);
          setError(undefined);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </Desk>
  );
}

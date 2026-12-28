import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Transaction } from '@/api';
import { StageArt } from '@/art';
import { Button, EmptyState, Notice, Screen } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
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
import { Line, useDiscard } from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { entryKind } from '@/features/transactions';
import { Receipt } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toEntryDate, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';

type Step = 'form' | 'saved';

/**
 * Record an income or an expense (design txIncome / txExpense, "Choose account", txSaved). Opened
 * from the + sheet, or from an account with that account chosen. The form saves at once: the
 * receipt that follows shows what was recorded, and the design's review page was one tap too many
 * for the entry people make several times a day.
 */
export default function RecordTransaction() {
  const params = useLocalSearchParams<{
    kind?: string;
    accountId?: string;
    placeId?: string;
    collectionId?: string;
    /** From "Correct entry": what the reversed entry held. */
    amount?: string;
    note?: string;
    day?: string;
  }>();
  const kind = entryKind(params.kind);
  const incoming = kind === 'income';
  const { t, lang } = useI18n();
  const { accounts, failed, reload } = useAccounts();
  const { profile } = useActiveProfile();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const { hidden } = useHomePrefs();
  const [amount, setAmount] = useState(params.amount ?? '');
  const [accountId, setAccountId] = useState(params.accountId);
  const [day, setDay] = useState(params.day ?? toIsoDate(new Date()));
  const [note, setNote] = useState(params.note ?? '');
  const { labels, setLabels, focus } = useEntryLabels(params);
  const [picking, setPicking] = useState(false);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<Transaction>();
  // A stray Back must not throw away what was typed.
  const discard = useDiscard(step === 'form' && (!!amount || !!note.trim()));

  useEffect(() => {
    if (!accounts?.length || accounts.some((a) => a.id === accountId)) return;
    setAccountId((accounts.find((a) => a.isDefault) ?? accounts[0]).id);
  }, [accounts, accountId]);

  const account = accounts?.find((a) => a.id === accountId);
  const currency = account?.currency ?? profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const value = toAmount(amount || '0');
  const money = (v: number) => formatMoney(v, currency, lang);
  const title = t(incoming ? 'tx.recordIncome' : 'tx.recordExpense');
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

  // Nothing loaded and nothing to choose from: say so, instead of a form that cannot be sent.
  if (!accounts && failed)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
        />
      </Desk>
    );

  const save = async () => {
    if (!account) return;
    if (value <= 0) return setError(t('tx.errors.amount'));
    if (!incoming && value > balance)
      return setError(t('tx.errors.low', { name: account.name, amount: held(balance) }));
    setError(undefined);
    const r = await submit(
      () =>
        api.post('/transactions', {
          body: {
            type: kind,
            amount: value,
            currency,
            date: toEntryDate(day),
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
  if (step === 'saved')
    return (
      <Screen
        footer={
          <View style={{ gap: 8 }}>
            {/* Back to where the entry was started from: Home, an account, a collection, a place. */}
            <Button label={t('common.done')} onPress={() => router.back()} />
            <Button
              kind="secondary"
              icon="plus"
              label={t('tx.addAnother')}
              onPress={() => {
                // A fresh entry: not the amount, note and day a correction came with.
                const { amount: _a, note: _n, day: _d, ...start } = params;
                router.replace({ pathname: '/transactions/record', params: start });
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                columnGap: 22,
              }}
            >
              <Button
                kind="link"
                label={t('tx.viewDetails')}
                onPress={() =>
                  saved &&
                  router.replace({ pathname: '/transactions/[id]', params: { id: saved.id } })
                }
              />
              <Button
                kind="link"
                icon="list"
                label={t('templates.saveAs')}
                onPress={() =>
                  saved && router.push({ pathname: '/templates/form', params: { from: saved.id } })
                }
              />
            </View>
          </View>
        }
      >
        <Receipt
          art={
            <StageArt size={80} glyph={incoming ? 'in' : 'out'}>
              {mark(80)}
            </StageArt>
          }
          mark={mark(68)}
          title={t(incoming ? 'tx.incomeSaved' : 'tx.expenseSaved')}
          amount={money(value)}
        />
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <Line first label={t('accounts.account')} value={account?.name ?? '—'} />
          <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
          {note.trim() ? <Line label={t('accounts.note')} value={note.trim()} /> : null}
          <LabelLines value={labels} />
        </Panel>
      </Screen>
    );

  return (
    <Desk
      title={title}
      onBack={discard.back}
      right={
        <Button kind="link" label={t('tx.useTemplate')} onPress={() => router.push('/templates')} />
      }
      float
      footer={
        <Button
          label={t(incoming ? 'tx.saveIncome' : 'tx.saveExpense')}
          loading={busy}
          busyLabel={t('common.recording')}
          disabled={!account}
          onPress={save}
        />
      }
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
      {discard.sheet}
    </Desk>
  );
}

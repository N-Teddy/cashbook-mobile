import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { type Account, api } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  Heading,
  Notice,
  PickerSheet,
  Screen,
  SelectField,
  TextField,
} from '@/components/ui';
import { lookOf, useAccounts, useStepBack } from '@/features/accounts';
import { InfoLine } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { loadCurrencies, useLoad } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/** The last 30 days, today first, for the date picker. */
function recentDays(now = new Date()) {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    return toIsoDate(d);
  });
}

/** Transfer between two accounts (design aTransfer / aSource / aDestination / aReview / aSent / aLow / aOnly). */
export default function Transfer() {
  const { from: fromParam, amount: amountParam } = useLocalSearchParams<{
    from?: string;
    amount?: string;
  }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { accounts } = useAccounts();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [fromId, setFromId] = useState(fromParam);
  const [toId, setToId] = useState<string>();
  const [amount, setAmount] = useState(amountParam ?? '');
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [fee, setFee] = useState('');
  const [feeDraft, setFeeDraft] = useState('');
  const [pick, setPick] = useState<'from' | 'to' | 'day' | 'fee' | null>(null);
  const [step, setStep] = useState<'form' | 'review' | 'sent'>('form');
  const days = useMemo(() => recentDays(), []);
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);

  // Defaults once the list arrives: the given or default account, then the first other one.
  useEffect(() => {
    if (!accounts?.length) return;
    const from = fromId ?? (accounts.find((a) => a.isDefault) ?? accounts[0]).id;
    setFromId(from);
    setToId((cur) => cur ?? accounts.find((a) => a.id !== from)?.id);
  }, [accounts, fromId]);

  const from = accounts?.find((a) => a.id === fromId);
  const to = accounts?.find((a) => a.id === toId);
  const currency = from?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const value = toAmount(amount || '0');
  const feeValue = toAmount(fee || '0');
  const out = value + feeValue;
  const available = Number(from?.currentBalance ?? 0);
  const free = available - Number(from?.allocatedBalance ?? 0);
  const low = out > available;
  // Allowed, but the money was promised to a fund (design aReserved).
  const reserved = !low && value > 0 && out > free;
  const money = (v: number) => formatMoney(v, currency, lang);
  const dayLabel = (d: string) =>
    d === days[0]
      ? t('accounts.today')
      : d === days[1]
        ? t('accounts.yesterday')
        : formatDate(d, lang, 'full');

  if (accounts && accounts.length < 2)
    return (
      <Desk title={t('accounts.transfer')} onBack={() => router.back()}>
        <EmptyState
          icon="swap"
          title={t('accounts.onlyTitle')}
          text={t('accounts.onlyText')}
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

  const record = async () => {
    if (!from || !to) return;
    const r = await submit(
      () =>
        api.post('/accounts/transfer', {
          body: {
            fromAccountId: from.id,
            toAccountId: to.id,
            amount: value,
            ...(feeValue > 0 ? { fee: feeValue } : {}),
            ...(day === days[0] ? {} : { date: day }),
            ...(note.trim() ? { description: note.trim() } : {}),
          },
        }),
      { quiet: true },
    );
    if (r.ok) setStep('sent');
  };

  if (step === 'sent' && from && to)
    return (
      <Screen footer={<Button label={t('common.done')} onPress={() => router.back()} />}>
        <View style={{ alignItems: 'center', marginTop: 60, marginBottom: 6 }}>
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
        </View>
        <Heading
          center
          title={t('accounts.sentTitle')}
          lead={t('accounts.sentText', { amount: money(value), from: from.name, to: to.name })}
        />
      </Screen>
    );

  if (step === 'review' && from && to)
    return (
      <Desk
        title={t('accounts.review')}
        onBack={toForm}
        footer={<Button label={t('accounts.record')} loading={busy} onPress={record} />}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            marginTop: 18,
          }}
        >
          <Stamp account={from} />
          <Icon name="arrow" color={colors.muted} size={24} />
          <Stamp account={to} />
        </View>
        <AppText variant="display" center style={{ fontSize: 34, lineHeight: 44, marginTop: 18 }}>
          {money(value)}
        </AppText>
        <Panel style={{ paddingHorizontal: 18, marginTop: 18 }}>
          <InfoLine first label={t('accounts.from')} value={from.name} />
          <InfoLine label={t('accounts.to')} value={to.name} />
          <InfoLine label={t('accounts.date')} value={dayLabel(day)} />
          {feeValue > 0 ? <InfoLine label={t('accounts.fee')} value={money(feeValue)} /> : null}
          {feeValue > 0 ? (
            <InfoLine label={t('accounts.totalOut', { name: from.name })} value={money(out)} />
          ) : null}
          {note.trim() ? <InfoLine label={t('accounts.note')} value={note.trim()} /> : null}
        </Panel>
        <AppText variant="label" style={{ marginTop: 22, marginBottom: 4 }}>
          {t('accounts.after')}
        </AppText>
        <Panel style={{ paddingHorizontal: 18 }}>
          <InfoLine first label={from.name} value={money(available - out)} />
          <InfoLine label={to.name} value={money(Number(to.currentBalance ?? 0) + value)} />
        </Panel>
        <View style={{ marginTop: 16 }}>
          <Notice text={t('accounts.reviewNotice')} />
        </View>
      </Desk>
    );

  const leading = (a?: Account) =>
    a ? <Token {...lookOf(a)} size={34} iconSize={18} /> : undefined;
  return (
    <Desk
      title={t('accounts.transfer')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t('accounts.review')}
          disabled={!from || !to || value <= 0 || low}
          onPress={() => setStep('review')}
        />
      }
    >
      <SelectField
        label={t('accounts.from')}
        value={from?.name ?? t('accounts.choose')}
        leading={leading(from)}
        onPress={() => setPick('from')}
      />
      <SelectField
        label={t('accounts.to')}
        value={to?.name ?? t('accounts.choose')}
        leading={leading(to)}
        onPress={() => setPick('to')}
      />
      <TextField
        label={`${t('accounts.amount')} · ${currency}`}
        value={amount}
        onChangeText={(v) => setAmount(sanitizeAmount(v, decimals))}
        placeholder="0"
        keyboardType="decimal-pad"
        error={
          low && from
            ? t('accounts.lowText', { name: from.name, amount: money(available) })
            : undefined
        }
      />
      {!low && from ? (
        <AppText variant="small" style={{ marginTop: 8 }}>
          {t('accounts.available', { amount: money(available) })}
        </AppText>
      ) : null}
      {reserved && from ? (
        <View style={{ marginTop: 10 }}>
          <Notice
            icon="coin"
            text={t('accounts.reservedText', {
              amount: money(Number(from.allocatedBalance ?? 0)),
              name: from.name,
            })}
          />
        </View>
      ) : null}
      <SelectField
        label={t('accounts.fee')}
        value={feeValue > 0 ? money(feeValue) : t('accounts.addFee')}
        onPress={() => {
          setFeeDraft(fee);
          setPick('fee');
        }}
      />
      <SelectField
        label={t('accounts.date')}
        value={dayLabel(day)}
        onPress={() => setPick('day')}
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.note') })}
        value={note}
        onChangeText={setNote}
        maxLength={500}
      />

      <PickerSheet<Account>
        visible={pick === 'from' || pick === 'to'}
        onClose={() => setPick(null)}
        title={t(pick === 'to' ? 'accounts.to' : 'accounts.from')}
        items={(accounts ?? []).filter((a) => a.id !== (pick === 'to' ? fromId : toId))}
        keyOf={(a) => a.id}
        labelOf={(a) => a.name}
        subtitleOf={(a) => money(Number(a.currentBalance ?? 0))}
        leadingOf={leading}
        selected={pick === 'to' ? toId : fromId}
        onPick={(a) => (pick === 'to' ? setToId(a.id) : setFromId(a.id))}
      />
      <BottomSheet visible={pick === 'fee'} onClose={() => setPick(null)} title={t('accounts.fee')}>
        <TextField
          label={`${t('accounts.amount')} · ${currency}`}
          value={feeDraft}
          onChangeText={(v) => setFeeDraft(sanitizeAmount(v, decimals))}
          placeholder="0"
          keyboardType="decimal-pad"
          autoFocus
        />
        <AppText variant="small" style={{ marginTop: 8, marginBottom: 20 }}>
          {t('accounts.feeHint', { name: from?.name ?? '' })}
        </AppText>
        <View style={{ gap: 10 }}>
          <Button
            label={t('accounts.applyFee')}
            disabled={!toAmount(feeDraft || '0')}
            onPress={() => {
              setFee(feeDraft);
              setPick(null);
            }}
          />
          {fee ? (
            <Button
              kind="secondary"
              label={t('accounts.removeFee')}
              onPress={() => {
                setFee('');
                setPick(null);
              }}
            />
          ) : null}
        </View>
      </BottomSheet>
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

/** Account token with its name under it (design aPair stamps). */
function Stamp({ account }: { account: Account }) {
  return (
    <View style={{ alignItems: 'center', gap: 6, width: 110 }}>
      <Token {...lookOf(account)} size={54} iconSize={26} />
      <AppText variant="label" center numberOfLines={1}>
        {account.name}
      </AppText>
    </View>
  );
}

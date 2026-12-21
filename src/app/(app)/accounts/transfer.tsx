import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api } from '@/api';
import { SpotArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, DaySheet, Input, Notice, sink } from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountDisc, AccountPicker, Outcome } from '@/features/accounts/ui';
import { freeIn } from '@/features/funds';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Amount, Panel, SectionLine, STITCH } from '@/features/home/ui';
import { DetailInput, DetailRow } from '@/features/labels/fields';
import { AmountCard, Line, PersonConfirm } from '@/features/people/ui';
import { loadCurrencies, useLoad } from '@/features/profiles';
import { DashedLine, HeroPanel } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { groupDigits, sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/**
 * Transfer between two accounts (design aTransfer / aSource / aDestination / aFee / aLow / aReserved /
 * aReview / aSent / aOnly).
 */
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
  const { hidden } = useHomePrefs();
  const [fromId, setFromId] = useState(fromParam);
  const [toId, setToId] = useState<string>();
  const [amount, setAmount] = useState(amountParam ?? '');
  const [day, setDay] = useState(() => toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [fee, setFee] = useState('');
  const [feeDraft, setFeeDraft] = useState('');
  const [pick, setPick] = useState<'from' | 'to' | 'day' | 'fee' | 'reserved' | null>(null);
  // Balances the API returned, for the last page.
  const [after, setAfter] = useState<[string, number][]>([]);
  const [error, setError] = useState<string>();
  const [step, setStep] = useState<'form' | 'review' | 'sent'>('form');
  const today = toIsoDate(new Date());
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
  const free = from ? freeIn(from) : 0;
  const low = out > available;
  // What the user types is always shown; balances follow "hide balances".
  const money = (v: number) => formatMoney(v, currency, lang);
  const held = (v: number) => formatMoney(v, currency, lang, { hidden });
  const typed = groupDigits(amount);
  const change = (go: () => void) => {
    go();
    setError(undefined);
  };

  if (accounts && accounts.length < 2)
    return (
      <Desk title={t('accounts.transfer')} onBack={() => router.back()}>
        <PersonConfirm
          visible
          icon="swap"
          tint="gold"
          title={t('accounts.addAnother')}
          text={t('accounts.onlyText')}
          action={t('accounts.add')}
          onConfirm={() => router.replace('/accounts/new')}
          onClose={() => router.back()}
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
            ...(day === today ? {} : { date: day }),
            ...(note.trim() ? { description: note.trim() } : {}),
          },
        }),
      { quiet: true },
    );
    if (!r.ok) return;
    setAfter([
      [r.data.fromAccount.name, r.data.fromAccount.newBalance],
      [r.data.toAccount.name, r.data.toAccount.newBalance],
    ]);
    setStep('sent');
  };

  if (step === 'sent' && from && to)
    return (
      <Outcome
        id={from.id}
        art={<SpotArt name="swap" size="done" />}
        title={t('accounts.sentTitle')}
        text={t('accounts.sentText', { amount: money(value), from: from.name, to: to.name })}
      >
        {after.map(([name, balance], i) => (
          <Line key={name} first={!i} label={name} value={held(balance)} />
        ))}
      </Outcome>
    );

  if (step === 'review' && from && to)
    return (
      <Desk
        title={t('accounts.review')}
        onBack={toForm}
        float
        footer={<Button label={t('accounts.record')} loading={busy} onPress={record} />}
      >
        <Route from={from} to={to} />
        <View style={{ alignItems: 'center', marginBottom: 22 }}>
          <Amount text={money(value)} currency={currency} size={31} unit={15} color={colors.ink} />
          <AppText variant="small" style={{ marginTop: 4 }}>
            {formatDate(day, lang, 'medium')}
          </AppText>
        </View>
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <Line first label={t('accounts.from')} value={from.name} />
          <Line label={t('accounts.to')} value={to.name} />
          <Line label={t('accounts.fee')} value={money(feeValue)} />
          <Line label={t('accounts.totalOut')} value={money(out)} />
          {note.trim() ? <Line label={t('accounts.note')} value={note.trim()} /> : null}
        </Panel>
        <SectionLine title={t('accounts.after')} />
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <Line first label={from.name} value={held(available - out)} />
          <Line label={to.name} value={held(Number(to.currentBalance ?? 0) + value)} />
        </Panel>
        <Notice text={t('accounts.reviewNotice')} />
      </Desk>
    );

  const side = (a: Account | undefined, end: 'from' | 'to') => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t(`accounts.${end}`)}: ${a?.name ?? t('accounts.choose')}`}
      onPress={() => setPick(end)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 67,
        paddingVertical: 12,
        ...sink(pressed),
      })}
    >
      <DashedLine color="#ffffff3d" />
      {a ? <AccountDisc account={a} size={42} sun={end === 'to'} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText
          style={{
            color: '#bcd6a7',
            fontSize: 10.5,
            lineHeight: 14,
            fontWeight: '700',
            letterSpacing: 0.6,
            textTransform: 'uppercase',
          }}
        >
          {t(`accounts.${end}`)}
        </AppText>
        <AppText
          variant="bodyStrong"
          numberOfLines={1}
          style={{ color: '#fff7dc', fontSize: 15, marginTop: 1 }}
        >
          {a?.name ?? t('accounts.choose')}
        </AppText>
        {a ? (
          <AppText style={{ color: '#bcd6a7', fontSize: 11.5, lineHeight: 16, fontWeight: '600' }}>
            {held(Number(a.currentBalance ?? 0))}
          </AppText>
        ) : null}
      </View>
      <Icon name="down" color="#bcd6a7" size={16} />
    </Pressable>
  );
  // Money already set aside in funds cannot be transferred either.
  const locked = (a: Account) =>
    Number(a.currentBalance ?? 0) <= 0
      ? t('people.noMoneyIn')
      : freeIn(a) <= 0
        ? t('accounts.lockedReserved')
        : null;
  return (
    <Desk
      title={t('accounts.transfer')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('accounts.review')}
          disabled={!from || !to || low}
          onPress={() => {
            if (value <= 0) return setError(t('tx.errors.amount'));
            if (out > free) return setPick('reserved');
            setStep('review');
          }}
        />
      }
    >
      <View style={{ marginTop: 8 }}>
        <HeroPanel
          round={24}
          stitch={STITCH}
          style={{ paddingTop: 17, paddingHorizontal: 19, paddingBottom: 6 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colors.flow.both,
              }}
            >
              <Icon name="swap" color="#ffffff" size={12} strokeWidth={3} />
            </View>
            <AppText variant="label" style={{ flex: 1, color: '#e0eee1', fontSize: 13 }}>
              {t('accounts.between')}
            </AppText>
            <AppText variant="label" style={{ color: '#bcd6a7', fontSize: 13, letterSpacing: 0.5 }}>
              {currency}
            </AppText>
          </View>
          <Input
            accessibilityLabel={t('accounts.amount')}
            value={typed}
            onChangeText={(v) =>
              change(() => setAmount(sanitizeAmount(v.replace(/,/g, ''), decimals)))
            }
            placeholder="0"
            placeholderTextColor="#fff7dc70"
            selectionColor="#ffca62"
            keyboardType="decimal-pad"
            selectTextOnFocus
            style={{
              marginTop: 4,
              marginBottom: 11,
              paddingVertical: 2,
              color: '#fff7dc',
              // Shrinks with the digits like the design's --valueSize.
              fontSize: Math.max(26, Math.min(44, Math.floor(500 / Math.max(1, typed.length)))),
              fontWeight: '800',
              letterSpacing: -1.6,
              fontVariant: ['tabular-nums'],
            }}
          />
          <View>
            {side(from, 'from')}
            {side(to, 'to')}
            <View
              pointerEvents="none"
              style={{ position: 'absolute', left: 20, top: 56, bottom: 56 }}
            >
              <DashedLine vertical color="#ffffff80" />
            </View>
          </View>
        </HeroPanel>
      </View>
      {low ? (
        <Notice kind="error" text={t('accounts.lowText', { amount: held(available) })} />
      ) : error ? (
        <Notice kind="error" text={error} />
      ) : null}
      <Panel
        style={{
          marginTop: 14,
          marginBottom: 4,
          paddingVertical: 2,
          paddingHorizontal: 14,
          borderRadius: 22,
        }}
      >
        <DetailRow
          first
          icon="calendar"
          tail="down"
          label={
            day === today
              ? `${t('accounts.today')} · ${formatDate(day, lang, 'medium')}`
              : formatDate(day, lang, 'medium')
          }
          onPress={() => setPick('day')}
        />
        <DetailInput
          icon="edit"
          label={t('accounts.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t('tx.notePlaceholder')}
          maxLength={500}
        />
        <DetailRow
          icon="coin"
          label={t('accounts.fee')}
          caption={feeValue > 0 ? money(feeValue) : t('accounts.addFee')}
          onPress={() => {
            setFeeDraft(fee);
            setPick('fee');
          }}
        />
      </Panel>

      {(['from', 'to'] as const).map((end) => (
        <AccountPicker
          key={end}
          visible={pick === end}
          title={t(end === 'from' ? 'accounts.fromTitle' : 'accounts.toTitle')}
          accounts={(accounts ?? []).filter((a) => a.id !== (end === 'to' ? fromId : toId))}
          selected={end === 'to' ? toId : fromId}
          locked={end === 'from' ? locked : undefined}
          onPick={(a) =>
            change(() => {
              if (end === 'to') setToId(a.id);
              else setFromId(a.id);
              setPick(null);
            })
          }
          onClose={() => setPick(null)}
        />
      ))}
      <BottomSheet visible={pick === 'fee'} onClose={() => setPick(null)} title={t('accounts.fee')}>
        <AmountCard
          label={`${t('accounts.feeLabel')} · ${currency}`}
          value={feeDraft}
          onChange={(v) => setFeeDraft(sanitizeAmount(v, decimals))}
        />
        <AppText style={{ marginTop: 14, marginBottom: 20 }}>{t('accounts.feeHint')}</AppText>
        <View style={{ gap: 6 }}>
          <Button
            label={t('accounts.applyFee')}
            onPress={() => {
              setFee(feeDraft);
              setPick(null);
            }}
          />
          <Button
            kind="link"
            label={t('accounts.removeFee')}
            onPress={() => {
              setFee('');
              setPick(null);
            }}
          />
        </View>
      </BottomSheet>
      <DaySheet
        visible={pick === 'day'}
        title={t('accounts.date')}
        value={day}
        onPick={setDay}
        onClose={() => setPick(null)}
      />
      <PersonConfirm
        visible={pick === 'reserved'}
        icon="shield"
        tint="gold"
        title={t('accounts.reservedTitle')}
        text={t('accounts.reservedText', { amount: held(free) })}
        action={t('accounts.editTransfer')}
        onConfirm={() => setPick(null)}
        onClose={() => setPick(null)}
      />
    </Desk>
  );
}

/** The two accounts with a coin on its way between them (design .acRoute). */
function Route({ from, to }: { from: Account; to: Account }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        width: 252,
        alignSelf: 'center',
        marginTop: 24,
        marginBottom: 16,
      }}
    >
      <AccountDisc account={from} size={64} />
      <View style={{ flex: 1, height: 20, justifyContent: 'center' }}>
        <View style={{ height: 1.4 }}>
          <DashedLine color={colors.hero.stitch} />
        </View>
        <View
          style={{
            position: 'absolute',
            right: 1,
            top: 6,
            width: 8,
            height: 8,
            borderColor: '#5f9778',
            borderTopWidth: 2,
            borderRightWidth: 2,
            transform: [{ rotate: '45deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: '50%',
            marginLeft: -10,
            top: 0,
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: '#ffca62',
            backgroundColor: '#f4a83f',
            boxShadow: '0 2px 0 #c37227',
          }}
        />
      </View>
      <AccountDisc account={to} size={64} sun />
    </View>
  );
}

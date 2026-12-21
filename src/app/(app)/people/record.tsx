import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  Notice,
  PickerSheet,
  rowTint,
  Screen,
  SelectField,
  TextField,
} from '@/components/ui';
import { lookOf, recentDays, useAccounts, useStepBack } from '@/features/accounts';
import { freeIn, useFundShares } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import {
  directionOf,
  excessOf,
  isIncoming,
  type Kind,
  netAfter,
  type Overpayment,
  usePerson,
} from '@/features/people';
import {
  AmountCard,
  DIRECTION_KEY,
  Identity,
  Line,
  PersonAvatar,
  PersonOption,
  Toggle2,
} from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

type Step = 'form' | 'review' | 'saved';

/**
 * Lend, borrow, repayment, gift or write-off with one person
 * (design pLend / pBorrow / pRepay / pGift / pWrite, pAccounts / pLimited / pLow / pMissing, pExcess,
 * pReview / pConfirm, pSuccess).
 */
export default function RecordEntry() {
  const { id, kind } = useLocalSearchParams<{ id: string; kind: Kind }>();
  const { t, lang } = useI18n();
  const { person } = usePerson(id);
  const { accounts } = useAccounts();
  const { profile } = useActiveProfile();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [received, setReceived] = useState(false);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState<string>();
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [overpayment, setOverpayment] = useState<Overpayment>();
  const [fundId, setFundId] = useState<string>();
  const { funds, shares } = useFundShares();
  const [pick, setPick] = useState<'account' | 'fund' | 'day' | 'excess' | null>(null);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string>();
  // Balance before saving, so the success screen can show the new one.
  const [startNet, setStartNet] = useState<number>();
  const days = useMemo(() => recentDays(), []);
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);

  const net = startNet ?? person?.netBalance ?? 0;
  const write = kind === 'write';
  const incoming = isIncoming(kind, net, received);

  // Repayments and write-offs start at the full balance (design: value = |net|).
  useEffect(() => {
    if (person && startNet === undefined) {
      setStartNet(person.netBalance ?? 0);
      if (kind === 'repay' || kind === 'write') setAmount(String(Math.abs(person.netBalance ?? 0)));
    }
  }, [person, kind, startNet]);
  useEffect(() => {
    if (!accounts?.length || accountId) return;
    setAccountId((accounts.find((a) => a.isDefault) ?? accounts[0]).id);
  }, [accounts, accountId]);

  const account = accounts?.find((a) => a.id === accountId);
  const currency = (write ? profile?.currency : account?.currency) ?? profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const value = toAmount(amount || '0');
  const balanceOf = (a?: Account) => Number(a?.currentBalance ?? 0);
  const excess = excessOf(net, kind, value);
  const after = netAfter(net, kind, value, overpayment);
  const money = (v: number) => formatMoney(Math.abs(v), currency, lang);
  const netLabel = (n: number) =>
    n ? `${t(DIRECTION_KEY[directionOf(n)])} · ${money(n)}` : t('people.settled');
  const dayLabel = (d: string) =>
    d === days[0]
      ? t('accounts.today')
      : d === days[1]
        ? t('accounts.yesterday')
        : formatDate(d, lang, 'full');
  const first = person?.name.split(' ')[0] ?? '';
  const title =
    kind === 'repay'
      ? t(incoming ? 'people.repaidInTitle' : 'people.repaidOutTitle')
      : t(`people.kinds.${kind}`);
  const low = (a?: Account) => !write && !incoming && value > balanceOf(a);
  // Funds only matter once the profile has some (design fundField / fundPicker).
  const useFund = !write && !!funds?.length;
  const fund = funds?.find((f) => f.id === fundId);
  const heldBy = (fid?: string) =>
    fid ? (shares?.[fid]?.[accountId ?? ''] ?? 0) : account ? freeIn(account) : 0;
  const fundLow = (fid?: string) => useFund && !incoming && !!shares && value > heldBy(fid);

  if (!person)
    return (
      <Desk title={title} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  // Every money action but a write-off needs an account to move money through.
  if (accounts && !accounts.length && !write)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <EmptyState
          icon="wallet"
          title={t('people.noAccountTitle')}
          text={t('people.noAccountText')}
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

  const lowText = t(
    accounts && accounts.length > 1 ? 'people.errors.lowMany' : 'people.errors.lowOne',
    {
      amount: money(balanceOf(account)),
    },
  );
  const check = () => {
    setError(undefined);
    if (value <= 0) return setError(t('people.errors.amount'));
    if (write && value > Math.abs(net)) return setError(t('people.errors.writeMax'));
    if (write && !note.trim()) return setError(t('people.errors.reason'));
    if (low(account)) return setError(lowText);
    if (fundLow(fundId)) return setError(t('people.fundLow', { amount: money(heldBy(fundId)) }));
    if (excess > 0) return setPick('excess');
    setStep('review');
  };

  const save = async () => {
    const date = day === days[0] ? {} : { date: day };
    const notes = note.trim() ? { notes: note.trim() } : {};
    const params = { id };
    const base = {
      accountId: accountId as string,
      amount: value,
      ...date,
      ...notes,
      ...(useFund && fundId ? { fundId } : {}),
    };
    const r = await submit(
      () =>
        kind === 'lend'
          ? api.post('/people/{id}/lend', { params, body: base })
          : kind === 'borrow'
            ? api.post('/people/{id}/borrow', { params, body: base })
            : kind === 'gift'
              ? api.post('/people/{id}/gift', {
                  params,
                  body: { ...base, direction: received ? 'RECEIVED' : 'GIVEN' },
                })
              : kind === 'repay'
                ? api.post('/people/{id}/repay', {
                    params,
                    body: {
                      ...base,
                      direction: net > 0 ? 'RECEIVED' : 'PAID',
                      ...(excess > 0 && overpayment ? { overpayment } : {}),
                    },
                  })
                : api.post('/people/{id}/write-off', {
                    params,
                    body: { amount: value, notes: note.trim(), ...date },
                  }),
      { quiet: true, inline: ['ERR_PERSON_NO_ACTIVE_ACCOUNT'] },
    );
    if (r.ok) return setStep('saved');
    if (errorCode(r.error) === 'ERR_PERSON_NO_ACTIVE_ACCOUNT') {
      setStep('form');
      setError(t('people.errors.missing'));
    }
  };

  function entryName() {
    if (kind === 'gift') return t(received ? 'people.entry.giftIn' : 'people.entry.giftOut');
    if (kind === 'write') return t('people.entry.writeOff');
    if (kind === 'repay') return t(incoming ? 'people.entry.repaidIn' : 'people.entry.repaidOut');
    return t(kind === 'lend' ? 'people.entry.lent' : 'people.entry.borrowed');
  }
  const details = (done: boolean) => (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      <Line first label={t('people.entryLabel')} value={entryName()} />
      {!write && account ? (
        <Line label={t(incoming ? 'people.receivedIn' : 'people.paidFrom')} value={account.name} />
      ) : null}
      {useFund && fund ? <Line label={t('people.fund')} value={fund.name} /> : null}
      <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
      {note.trim() ? (
        <Line label={t(write ? 'people.reason' : 'accounts.note')} value={note.trim()} />
      ) : null}
      {!done && excess > 0 && overpayment ? (
        <Line
          label={t(overpayment === 'gift' ? 'people.includesGift' : 'people.newLoan')}
          value={money(excess)}
        />
      ) : null}
      <Line
        label={t(done ? 'people.currentBalance' : 'people.afterEntry')}
        value={netLabel(after)}
      />
    </Panel>
  );
  const receipt = (done: boolean) => (
    <View style={{ alignItems: 'center', paddingTop: 21, paddingBottom: 18 }}>
      {done ? (
        <View style={{ marginTop: 27, marginBottom: 22 }}>
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
        </View>
      ) : (
        <PersonAvatar person={person} size={81} />
      )}
      <AppText variant="heading" center style={{ fontSize: 23, marginTop: done ? 0 : 12 }}>
        {done ? t('people.savedTitle') : person.name}
      </AppText>
      <AppText
        variant="display"
        center
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ fontSize: 34, lineHeight: 44, marginTop: 16 }}
      >
        {money(value)}
      </AppText>
      <AppText center style={{ marginTop: 6 }}>
        {write
          ? t('people.noMoneyMoved')
          : t(incoming ? 'people.fromName' : 'people.toName', { name: person.name })}
      </AppText>
    </View>
  );

  if (step === 'saved')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('people.backTo', { name: first })} onPress={() => router.back()} />
            <Button
              kind="link"
              label={t('people.allPeople')}
              onPress={() => router.dismissTo('/people')}
            />
          </View>
        }
      >
        {receipt(true)}
        {details(true)}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t(write ? 'people.reviewWriteOff' : 'people.review')}
        onBack={toForm}
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t(write ? 'people.confirmWriteOff' : 'people.saveEntry')}
              loading={busy}
              onPress={save}
            />
            <Button kind="link" label={t('people.editEntry')} onPress={toForm} />
          </View>
        }
      >
        {receipt(false)}
        {details(false)}
        {write ? (
          <AppText style={{ marginTop: 14, fontSize: 15 }}>{t('people.writeOffNote')}</AppText>
        ) : null}
      </Desk>
    );

  const many = (accounts?.length ?? 0) > 1;
  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      footer={
        <Button
          label={t(write ? 'people.reviewWriteOff' : 'people.review')}
          disabled={!write && !account}
          onPress={check}
        />
      }
    >
      <View style={{ marginTop: 8, marginBottom: 12, flexDirection: 'row' }}>
        <Identity person={person} />
      </View>
      {kind === 'gift' ? (
        <Toggle2
          items={['gave', 'received'] as const}
          value={received ? 'received' : 'gave'}
          label={(k) => t(k === 'gave' ? 'people.iGave' : 'people.iReceived')}
          onChange={(k) => setReceived(k === 'received')}
        />
      ) : null}
      {kind === 'repay' || write ? (
        <Line first label={t(DIRECTION_KEY[directionOf(net)])} value={money(net)} />
      ) : null}
      <AmountCard
        label={t('people.amountIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, decimals));
          setOverpayment(undefined);
          setError(undefined);
        }}
        link={
          kind === 'repay' || write ? (
            <Button
              kind="link"
              label={t('people.useFull')}
              onPress={() => setAmount(String(Math.abs(net)))}
            />
          ) : undefined
        }
      />
      {!write ? (
        <SelectField
          label={t(incoming ? 'people.toAccount' : 'people.fromAccount')}
          value={account?.name ?? t('accounts.choose')}
          suffix={account ? money(balanceOf(account)) : undefined}
          leading={account ? <Token {...lookOf(account)} size={36} iconSize={20} /> : undefined}
          onPress={many ? () => setPick('account') : undefined}
        />
      ) : null}
      {useFund ? (
        <SelectField
          label={t('accounts.optional', {
            label: t(incoming ? 'people.allocateTo' : 'people.moneySource'),
          })}
          value={fund?.name ?? t('people.unallocated')}
          suffix={shares ? money(heldBy(fundId)) : undefined}
          leading={
            fund ? (
              <FundMark fund={fund} size={36} />
            ) : (
              <Token icon="coin" tint="stone" size={36} iconSize={20} />
            )
          }
          onPress={() => setPick('fund')}
        />
      ) : null}
      {error ? <Notice kind="error" icon="warn" text={error} /> : null}
      <SelectField
        label={t('accounts.date')}
        value={dayLabel(day)}
        onPress={() => setPick('day')}
      />
      <TextField
        label={write ? t('people.reason') : t('accounts.optional', { label: t('accounts.note') })}
        value={note}
        onChangeText={setNote}
        placeholder={t(write ? 'people.reasonPlaceholder' : 'people.notePlaceholder')}
        maxLength={500}
      />
      {!error ? (
        <Notice
          icon="ledger"
          text={
            kind === 'gift'
              ? t('people.giftNeutral', { name: first })
              : write
                ? t('people.writeNeutral')
                : excess > 0
                  ? t('people.excessNext')
                  : t('people.afterLine', { balance: netLabel(after) })
          }
        />
      ) : null}

      <BottomSheet visible={pick === 'account'} onClose={() => setPick(null)}>
        <AppText variant="heading" style={{ fontSize: 23 }}>
          {t(incoming ? 'people.receivingAccount' : 'people.payFrom')}
        </AppText>
        <AppText variant="small" style={{ fontSize: 14, marginTop: 5, marginBottom: 16 }}>
          {t(incoming ? 'people.amountFrom' : 'people.amountTo', {
            amount: money(value),
            name: first,
          })}
        </AppText>
        <Panel style={{ paddingHorizontal: 12, borderRadius: 22 }}>
          {(accounts ?? []).map((a, i) => {
            const blocked = low(a);
            const on = !blocked && a.id === accountId;
            return (
              <Choice
                key={a.id}
                first={i === 0}
                mark={<Token {...lookOf(a)} size={36} iconSize={20} />}
                title={a.name}
                sub={t(`accountTypes.${a.type}`)}
                amount={money(balanceOf(a))}
                blocked={blocked}
                on={on}
                onPress={() => {
                  setAccountId(a.id);
                  setFundId(undefined);
                  setError(undefined);
                  setPick(null);
                }}
              />
            );
          })}
        </Panel>
      </BottomSheet>
      <BottomSheet visible={pick === 'fund'} onClose={() => setPick(null)}>
        <AppText variant="heading" style={{ fontSize: 23 }}>
          {t(incoming ? 'people.allocateTo' : 'people.chooseSource')}
        </AppText>
        <AppText variant="small" style={{ fontSize: 14, marginTop: 5, marginBottom: 16 }}>
          {`${account?.name ?? ''} · ${money(value)}`}
        </AppText>
        <Panel style={{ paddingHorizontal: 12, borderRadius: 22 }}>
          {[undefined, ...(funds ?? [])].map((f, i) => {
            const blocked = fundLow(f?.id);
            return (
              <Choice
                key={f?.id ?? 'none'}
                first={i === 0}
                mark={
                  f ? (
                    <FundMark fund={f} size={36} />
                  ) : (
                    <Token icon="coin" tint="stone" size={36} iconSize={20} />
                  )
                }
                title={f?.name ?? t('people.unallocated')}
                amount={shares ? money(heldBy(f?.id)) : ''}
                blocked={blocked}
                on={!blocked && f?.id === fundId}
                onPress={() => {
                  setFundId(f?.id);
                  setError(undefined);
                  setPick(null);
                }}
              />
            );
          })}
        </Panel>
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
      <BottomSheet visible={pick === 'excess'} onClose={() => setPick(null)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {t('people.extraTitle', { amount: money(excess) })}
        </AppText>
        <AppText style={{ marginBottom: 10 }}>
          {t('people.extraText', { amount: money(net) })}
        </AppText>
        <PersonOption
          first
          icon="gift"
          tint="lilac"
          label={t('people.asGift')}
          desc={t('people.asGiftDesc')}
          onPress={() => {
            setOverpayment('gift');
            setPick(null);
            setStep('review');
          }}
        />
        <PersonOption
          icon="swap"
          tint="mint"
          label={t('people.asLoan')}
          desc={t(incoming ? 'people.asLoanOwe' : 'people.asLoanOwed', { name: first })}
          onPress={() => {
            setOverpayment('new_debt');
            setPick(null);
            setStep('review');
          }}
        />
      </BottomSheet>
    </Desk>
  );
}

/** One radio row of the account and fund sheets (design pAccountRow). */
function Choice({
  first,
  mark,
  title,
  sub,
  amount,
  blocked,
  on,
  onPress,
}: {
  first: boolean;
  mark: ReactNode;
  title: string;
  sub?: string;
  amount: string;
  blocked: boolean;
  on: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on, disabled: blocked }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        minHeight: 70,
        paddingVertical: 11,
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
        opacity: blocked ? 0.55 : 1,
        ...rowTint(pressed),
      })}
    >
      {mark}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 14 }} numberOfLines={1}>
          {title}
        </AppText>
        {sub ? (
          <AppText variant="small" style={{ fontSize: 12 }}>
            {sub}
          </AppText>
        ) : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <AppText variant="label" style={{ fontSize: 13 }}>
          {amount}
        </AppText>
        {blocked ? (
          <AppText variant="small" tone="debit" style={{ fontSize: 11, fontWeight: '600' }}>
            {t('people.insufficient')}
          </AppText>
        ) : null}
      </View>
      {blocked ? (
        <Icon name="lock" color={colors.muted} size={17} />
      ) : (
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: on ? colors.green : '#b6c6bd',
            backgroundColor: on ? colors.green : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {on ? <Icon name="check" color={colors.bg} size={13} /> : null}
        </View>
      )}
    </Pressable>
  );
}

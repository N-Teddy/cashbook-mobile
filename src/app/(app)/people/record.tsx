import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api } from '@/api';
import { StageArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  DaySheet,
  EmptyState,
  ListOutline,
  Notice,
  rowTint,
  Screen,
  SearchField,
  SelectField,
  SheetScroll,
  Title,
} from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountStamp } from '@/features/accounts/ui';
import { isOpen, useFocusCollection } from '@/features/collections';
import { freeIn, useFundShares } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { reopenLoan } from '@/features/home/quick-add';
import { Amount, Panel, RoundButton, Token } from '@/features/home/ui';
import {
  DetailInput,
  DetailRow,
  LabelFields,
  LabelLines,
  NO_LABELS,
} from '@/features/labels/fields';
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
  useDiscard,
} from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { DashedLine } from '@/features/profiles/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toEntryDate, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

type Step = 'form' | 'review' | 'saved';

/**
 * Lend, borrow, repayment, gift or write-off with one person
 * (design pLend / pBorrow / pRepay / pGift / pWrite, pAccounts / pLimited / pLow / pMissing, pExcess,
 * pReview / pConfirm, pSuccess).
 */
export default function RecordEntry() {
  const { id, kind, from } = useLocalSearchParams<{ id: string; kind: Kind; from?: 'quick' }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { person } = usePerson(id);
  const { accounts } = useAccounts();
  const { profile } = useActiveProfile();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [received, setReceived] = useState(false);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState<string>();
  const [day, setDay] = useState(() => toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [labels, setLabels] = useState(NO_LABELS);
  const [unlabelled, setUnlabelled] = useState(false);
  const { hidden } = useHomePrefs();
  const { focus } = useFocusCollection();
  const focusApplied = useRef(false);
  const [overpayment, setOverpayment] = useState<Overpayment>();
  const [fundId, setFundId] = useState<string>();
  const { funds, shares } = useFundShares();
  const [pick, setPick] = useState<'account' | 'fund' | 'day' | 'excess' | null>(null);
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string>();
  // Balance before saving, so the success screen can show the new one.
  const [startNet, setStartNet] = useState<number>();
  const [query, setQuery] = useState('');
  const today = toIsoDate(new Date());
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);
  // A stray Back must not throw away what was typed.
  const dirty = step === 'form' && (!!amount || !!note.trim());
  // Started from the + sheet (design pWhoForm / pWhoDone): Back returns to its list of people,
  // whichever screens led here, and the saved entry ends where the + was tapped.
  const quick = from === 'quick';
  const leave = useCallback(() => {
    if (!quick) return router.back();
    router.dismissAll();
    reopenLoan(kind === 'borrow' ? 'borrow' : 'lend');
  }, [quick, kind]);
  const discard = useDiscard(dirty, leave);
  useStepBack(quick && step === 'form' && !dirty, leave);
  const done = useCallback(() => router.dismissAll(), []);
  useStepBack(quick && step === 'saved', done);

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

  // Only gifts join the collection in Focus Mode by themselves (design coField, inherit).
  useEffect(() => {
    if (kind !== 'gift' || !focus || focusApplied.current || !isOpen(focus)) return;
    focusApplied.current = true;
    setLabels((l) => (l.collection ? l : { ...l, collection: focus }));
  }, [focus, kind]);

  const account = accounts?.find((a) => a.id === accountId);
  const currency = (write ? profile?.currency : account?.currency) ?? profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const value = toAmount(amount || '0');
  const balanceOf = (a?: Account) => Number(a?.currentBalance ?? 0);
  const excess = excessOf(net, kind, value);
  const after = netAfter(net, kind, value, overpayment);
  // What the user types is always shown; balances follow "hide balances".
  const money = (v: number) => formatMoney(Math.abs(v), currency, lang);
  const held = (v: number) => formatMoney(Math.abs(v), currency, lang, { hidden });
  const netLabel = (n: number) =>
    n ? `${t(DIRECTION_KEY[directionOf(n)])} · ${held(n)}` : t('people.settled');
  const first = person?.name.split(' ')[0] ?? '';
  const title =
    kind === 'repay'
      ? t(incoming ? 'people.repaidInTitle' : 'people.repaidOutTitle')
      : t(`people.kinds.${kind}`);
  const empty = (a?: Account) => !write && !incoming && balanceOf(a) <= 0;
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
        <ListOutline />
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
      amount: held(balanceOf(account)),
    },
  );
  const check = () => {
    setError(undefined);
    if (value <= 0) return setError(t('people.errors.amount'));
    if (write && value > Math.abs(net)) return setError(t('people.errors.writeMax'));
    if (write && !note.trim()) return setError(t('people.errors.reason'));
    if (low(account)) return setError(lowText);
    if (fundLow(fundId)) return setError(t('people.fundLow', { amount: held(heldBy(fundId)) }));
    if (excess > 0) return setPick('excess');
    setStep('review');
  };

  const save = async () => {
    const date = day === today ? {} : { date: toEntryDate(day) };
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
    if (r.ok) {
      const { category, tags, place, collection } = labels;
      if (category || tags.length || place || collection) {
        // The money is already recorded: labels that fail to save must not bring the form back.
        const labelled = await submit(
          () =>
            api.patch('/transactions/{id}/metadata', {
              params: { id: r.data.id },
              body: {
                categorySlug: category?.slug,
                tagSlugs: tags.map((x) => x.slug),
                placeId: place?.id,
                collectionId: collection?.id,
              },
            }),
          { quiet: true },
        );
        setUnlabelled(!labelled.ok);
      }
      return setStep('saved');
    }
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
      {unlabelled ? null : <LabelLines value={labels} />}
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
    <View style={{ alignItems: 'center', paddingTop: done ? 26 : 21, paddingBottom: 18 }}>
      {done ? (
        <StageArt size={92} glyph={write ? 'check' : incoming ? 'in' : 'out'}>
          <PersonAvatar person={person} size={92} />
        </StageArt>
      ) : (
        <PersonAvatar person={person} size={81} />
      )}
      <View style={{ marginTop: done ? 4 : 12, marginBottom: 14 }}>
        <Title
          center
          text={done ? t('people.savedTitle') : person.name}
          style={{ fontSize: 23, lineHeight: 30, letterSpacing: -0.8 }}
        />
      </View>
      <Amount text={money(value)} currency={currency} size={34} unit={18} color={colors.ink} />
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
            {quick ? (
              <>
                <Button label={t('common.done')} onPress={done} />
                <Button
                  kind="link"
                  label={t('quickAdd.viewPerson', { name: first })}
                  onPress={() => {
                    router.dismissAll();
                    router.push({ pathname: '/people/[id]', params: { id } });
                  }}
                />
              </>
            ) : (
              <>
                <Button label={t('people.backTo', { name: first })} onPress={() => router.back()} />
                <Button
                  kind="link"
                  label={t('people.allPeople')}
                  onPress={() => router.dismissTo('/people')}
                />
              </>
            )}
          </View>
        }
      >
        {receipt(true)}
        {details(true)}
        {unlabelled ? <Notice kind="error" text={t('people.labelsNotSaved')} /> : null}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t(write ? 'people.reviewWriteOff' : 'people.review')}
        onBack={toForm}
        float
        footer={
          <Button
            label={t(write ? 'people.confirmWriteOff' : 'people.saveEntry')}
            loading={busy}
            busyLabel={t('common.recording')}
            onPress={save}
          />
        }
        link={{ label: t('people.editEntry'), onPress: toForm }}
      >
        {receipt(false)}
        {details(false)}
        {write ? (
          <AppText style={{ marginTop: 14, fontSize: 15 }}>{t('people.writeOffNote')}</AppText>
        ) : null}
      </Desk>
    );

  const count = accounts?.length ?? 0;
  const long = count > 5;
  const q = query.trim().toLocaleLowerCase();
  const found = (accounts ?? []).filter((a) =>
    `${a.name} ${t(`accountTypes.${a.type}`)}`.toLocaleLowerCase().includes(q),
  );
  const accountRows = found.length ? (
    <Panel style={{ paddingHorizontal: 12, borderRadius: 22 }}>
      {found.map((a, i) => (
        <Choice
          key={a.id}
          first={i === 0}
          mark={<AccountStamp account={a} />}
          title={a.name}
          sub={t(empty(a) ? 'people.noMoneyIn' : `accountTypes.${a.type}`)}
          amount={held(balanceOf(a))}
          blocked={low(a) || empty(a)}
          short={!empty(a)}
          on={a.id === accountId}
          onPress={() => {
            setAccountId(a.id);
            setFundId(undefined);
            setError(undefined);
            setPick(null);
          }}
        />
      ))}
    </Panel>
  ) : (
    <EmptyState art="lens" title={t('people.noAccounts')} text={t('people.noAccountsText')} />
  );

  return (
    <Desk
      title={title}
      onBack={discard.back}
      help={write ? 'writeoff' : undefined}
      float
      footer={
        <Button
          label={t(write ? 'people.reviewWriteOff' : 'people.review')}
          disabled={!write && !account}
          onPress={check}
        />
      }
    >
      {discard.sheet}
      <View style={{ marginTop: 8, marginBottom: 12, flexDirection: 'row' }}>
        <Identity person={person} />
      </View>
      {kind === 'gift' ? (
        <Toggle2
          items={['gave', 'received'] as const}
          value={received ? 'received' : 'gave'}
          label={(k) => t(k === 'gave' ? 'people.iGave' : 'people.iReceived')}
          onChange={(k) => {
            setReceived(k === 'received');
            // Income and spending have their own categories.
            setLabels({ ...labels, category: null });
          }}
        />
      ) : null}
      {kind === 'repay' || write ? (
        <Line first label={t(DIRECTION_KEY[directionOf(net)])} value={held(net)} />
      ) : null}
      <AmountCard
        // Repayments and write-offs open with the balance filled in: only an empty amount asks for typing.
        autoFocus={kind !== 'repay' && !write}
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
          suffix={account ? held(balanceOf(account)) : undefined}
          leading={account ? <AccountStamp account={account} /> : undefined}
          down
          onPress={count > 1 ? () => setPick('account') : undefined}
        />
      ) : null}
      {!write && funds ? (
        <SelectField
          label={t('accounts.optional', {
            label: t(incoming ? 'people.allocateTo' : 'people.moneySource'),
          })}
          value={fund?.name ?? t('people.unallocated')}
          suffix={useFund ? (shares ? held(heldBy(fundId)) : undefined) : t('people.noFund')}
          down
          locked={!useFund}
          leading={
            fund ? (
              <FundMark fund={fund} size={36} />
            ) : (
              <Token icon="coin" tint="stone" size={36} iconSize={20} />
            )
          }
          onPress={useFund ? () => setPick('fund') : undefined}
        />
      ) : null}
      <LabelFields
        entry={received ? 'income' : 'expense'}
        uncategorized={kind !== 'gift'}
        value={labels}
        onChange={setLabels}
        focus={kind === 'gift' ? focus : undefined}
      >
        <DetailRow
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
          label={t(write ? 'people.reason' : 'accounts.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t(write ? 'people.reasonPlaceholder' : 'people.notePlaceholder')}
          maxLength={500}
        />
      </LabelFields>
      {error ? (
        <Notice kind="error" icon="warn" text={error} />
      ) : (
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
      )}

      <BottomSheet
        visible={pick === 'account'}
        fill={long}
        onClose={() => {
          setPick(null);
          setQuery('');
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <View style={{ flex: 1 }}>
            <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 23 }}>
              {t(incoming ? 'people.receivingAccount' : 'people.payFrom')}
            </AppText>
            <AppText variant="small" style={{ fontSize: 14, marginTop: 4 }}>
              {t(incoming ? 'people.amountFrom' : 'people.amountTo', {
                amount: money(value),
                name: first,
              })}
            </AppText>
          </View>
          <RoundButton icon="close" label={t('common.close')} onPress={() => setPick(null)} />
        </View>
        {long ? (
          <>
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder={t('people.searchAccounts')}
            />
            <SheetScroll
              style={{ flex: 1, marginTop: 14 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {accountRows}
            </SheetScroll>
          </>
        ) : (
          accountRows
        )}
      </BottomSheet>
      <BottomSheet visible={pick === 'fund'} onClose={() => setPick(null)}>
        <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 23 }}>
          {t(incoming ? 'people.allocateTo' : 'people.chooseSource')}
        </AppText>
        <AppText variant="small" style={{ fontSize: 14, marginTop: 5, marginBottom: 16 }}>
          {`${account?.name ?? ''} · ${money(value)}`}
        </AppText>
        <Panel style={{ paddingHorizontal: 12, borderRadius: 22 }}>
          {[undefined, ...(funds ?? [])].map((f, i) => {
            const none = !incoming && !!shares && heldBy(f?.id) <= 0;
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
                sub={none ? t('people.noMoneyInNamed', { name: account?.name ?? '' }) : undefined}
                amount={shares ? held(heldBy(f?.id)) : ''}
                blocked={none || fundLow(f?.id)}
                short={!none}
                on={f?.id === fundId}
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
      <DaySheet
        visible={pick === 'day'}
        title={t('people.entryDate')}
        value={day}
        onPick={setDay}
        onClose={() => setPick(null)}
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
  short,
  on: chosen,
  onPress,
}: {
  first: boolean;
  mark: ReactNode;
  title: string;
  sub?: string;
  amount: string;
  blocked: boolean;
  /** Blocked for lack of money: say so under the amount (an empty one says it under its name). */
  short: boolean;
  on: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const on = chosen && !blocked;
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
        opacity: blocked ? 0.55 : 1,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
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
        {blocked && short ? (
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

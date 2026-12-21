import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api, type Fund, type Person } from '@/api';
import type { Glyph } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  Button,
  ChoiceField,
  EmptyState,
  Notice,
  PickerSheet,
  Screen,
  sink,
  Toggle,
} from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountPicker, AccountStamp } from '@/features/accounts/ui';
import { balanceOf, freeIn, lookOf, type Move, moveOf, useFund, useFunds } from '@/features/funds';
import { type SplitRow, spread } from '@/features/funds/split';
import { SplitPage } from '@/features/funds/split-page';
import { setMoneyTab } from '@/features/funds/tab';
import { FundDisc, FundMark, FundScene } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { DateRow, DetailInput, LabelFields, LabelLines, NO_LABELS } from '@/features/labels/fields';
import { usePeople } from '@/features/people';
import { AmountCard, Line, PersonAvatar } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { AccountHero } from '@/features/profiles/ui';
import { Receipt } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { currencyDecimals, formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/**
 * Money in, out of or within a fund (design fAllocate / fDeposit / fSpend / fTransfer / fShift /
 * fRelease, their pickers, reviews and done screens). ?id= is the fund (the default one when
 * missing), ?kind= the movement, ?to= the destination fund of a transfer, ?home= where "View
 * fund" goes at the end.
 */
export default function MoveMoney() {
  const params = useLocalSearchParams<{ id?: string; kind?: string; to?: string; home?: string }>();
  const { t } = useI18n();
  const { funds } = useFunds();
  const kind = moveOf(params.kind);

  // The + sheet's "Fund deposit" opens without a fund: the default one is used.
  useEffect(() => {
    if (!params.id && funds?.length)
      router.setParams({ id: (funds.find((f) => f.isDefault) ?? funds[0]).id });
  }, [params.id, funds]);

  if (params.id && funds)
    return (
      <MoveForm
        key={params.id}
        id={params.id}
        kind={kind}
        funds={funds}
        to={params.to}
        home={params.home ?? params.id}
      />
    );
  if (funds && !funds.length)
    return (
      <Desk title={t(`funds.moves.${kind}.title`)} onBack={() => router.back()}>
        <EmptyState
          art="envelopes"
          title={t('funds.noFundTitle')}
          text={t('funds.noFundText')}
          action={
            <Button label={t('funds.create')} onPress={() => router.replace('/funds/form')} />
          }
        />
      </Desk>
    );
  return (
    <Desk title={t(`funds.moves.${kind}.title`)} onBack={() => router.back()}>
      {null}
    </Desk>
  );
}

type Pick = 'from' | 'to' | 'fund' | 'other' | 'person' | null;
/** The coin on the done scene: money in, out, or moved. */
const GLYPH = {
  allocate: 'in',
  deposit: 'in',
  spend: 'out',
  release: 'out',
  transfer: 'swap',
  shift: 'swap',
} as const satisfies Record<Move, Glyph>;

function MoveForm({
  id,
  kind,
  funds,
  to,
  home,
}: {
  id: string;
  kind: Move;
  funds: Fund[];
  to?: string;
  home: string;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { accounts } = useAccounts();
  const { fund, parts } = useFund(id);
  const { people } = usePeople();
  const { submit, busy } = useSubmit();
  const deposit = kind === 'deposit';
  const spend = kind === 'spend';
  const external = deposit || spend;
  const [amount, setAmount] = useState('');
  const [fromId, setFromId] = useState<string>();
  const [toAccountId, setToAccountId] = useState<string>();
  const [otherId, setOtherId] = useState(to);
  // A transfer takes from the fund's accounts automatically until one is chosen (design auto()).
  const [manual, setManual] = useState(false);
  const [cross, setCross] = useState(kind === 'shift');
  const [person, setPerson] = useState<Person>();
  const [labels, setLabels] = useState(NO_LABELS);
  const today = toIsoDate(new Date());
  const [day, setDay] = useState(today);
  const [note, setNote] = useState('');
  const [pick, setPick] = useState<Pick>(null);
  const [step, setStep] = useState<'form' | 'split' | 'review' | 'done'>('form');
  const [split, setSplit] = useState<SplitRow[]>();
  const [error, setError] = useState<string>();
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review' || step === 'split', toForm);

  const heldIn = (a: Account) => parts?.find((p) => p.accountId === a.id)?.allocatedAmount ?? 0;
  const availableIn = (a: Account) =>
    deposit
      ? Number(a.currentBalance ?? 0)
      : kind === 'allocate'
        ? freeIn(a)
        : // Money leaving the account (an expense, a move to another account) must be there too.
          spend || cross
          ? Math.min(heldIn(a), Number(a.currentBalance ?? 0))
          : heldIn(a);
  const auto = kind === 'transfer' && !cross && !manual;

  // First choices once the lists arrive: the account that can give the most, then another one.
  useEffect(() => {
    if (!accounts?.length || !parts || fromId) return;
    const best = deposit
      ? (accounts.find((a) => a.isDefault) ?? accounts[0])
      : [...accounts].sort((x, y) => availableIn(y) - availableIn(x))[0];
    setFromId(best.id);
    setToAccountId(accounts.find((a) => a.id !== best.id)?.id);
  });
  useEffect(() => {
    if (kind === 'transfer' && !otherId) setOtherId(funds.find((f) => f.id !== id)?.id);
  }, [kind, otherId, funds, id]);

  if (!fund || !accounts || !parts)
    return (
      <Desk title={t(`funds.moves.${kind}.title`)} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const from = accounts.find((a) => a.id === fromId);
  const toAccount = accounts.find((a) => a.id === toAccountId);
  const other = funds.find((f) => f.id === otherId);
  const currency = from?.currency ?? profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const value = toAmount(amount || '0');
  const balance = balanceOf(fund);
  const max = auto || split ? balance : from ? availableIn(from) : 0;
  const payers = accounts.filter((a) => availableIn(a) > 0);
  const freeTotal = accounts.reduce((s, a) => s + Math.max(0, freeIn(a)), 0);
  const title = t(`funds.moves.${kind}.title`);
  const mismatch = cross && from && toAccount && from.currency !== toAccount.currency;
  const noFree = kind === 'allocate' && freeTotal <= 0;

  const check = () => {
    if (value <= 0) return setError(t('funds.errors.amount'));
    if (!deposit && value > balance && kind !== 'allocate')
      return setError(t('funds.errors.low', { amount: money(balance) }));
    if (!deposit && value > max)
      return setError(
        t(
          !spend
            ? 'funds.errors.over'
            : payers.length > 1
              ? 'funds.errors.limitedSplit'
              : 'funds.errors.limited',
          { amount: money(max) },
        ),
      );
    if (mismatch) return setError(t('funds.errors.mismatch'));
    setError(undefined);
    setStep('review');
  };

  // Today keeps the time of day so entries stay in the order they were made.
  const date = day === today ? new Date().toISOString() : day;
  const description =
    note.trim() ||
    t(`funds.moves.${kind}.entry`, {
      name: fund.name,
      other: other?.name ?? '',
      account: toAccount?.name ?? '',
    });
  const apply = async () => {
    if (!from && !auto) return;
    const base = { amount: value, date, description };
    const accountId = from?.id ?? '';
    const r = await submit(
      () => {
        switch (kind) {
          case 'allocate':
          case 'release':
            return api.post(`/funds/{id}/${kind}`, {
              params: { id },
              body: { ...base, accountId },
            });
          case 'deposit':
          case 'spend':
            return api.post(deposit ? '/funds/{id}/deposit' : '/funds/{id}/withdraw', {
              params: { id },
              body: {
                ...base,
                accountId: split?.[0].accountId ?? accountId,
                ...(split
                  ? {
                      splits: split.map((r) => ({
                        accountId: r.accountId,
                        amount: toAmount(r.amount),
                      })),
                    }
                  : {}),
                ...(person ? { personId: person.id } : {}),
                ...(labels.category ? { categorySlug: labels.category.slug } : {}),
                ...(labels.tags.length ? { tagSlugs: labels.tags.map((x) => x.slug) } : {}),
                ...(labels.place ? { placeId: labels.place.id } : {}),
                ...(labels.collection ? { collectionId: labels.collection.id } : {}),
              },
            });
          default:
            return auto
              ? api.post('/funds/{id}/transfer', {
                  params: { id },
                  body: { targetFundId: otherId ?? '', amount: value, date, notes: description },
                })
              : api.post('/funds/transfer', {
                  body: {
                    ...base,
                    fromFundId: id,
                    toFundId: kind === 'shift' ? id : (otherId ?? ''),
                    fromAccountId: accountId,
                    toAccountId: cross ? (toAccount?.id ?? '') : accountId,
                  },
                });
        }
      },
      { quiet: true },
    );
    if (r.ok) setStep('done');
  };

  // The fund is not reloaded after saving, so the done screen adds the change itself.
  const after =
    balance +
    (spend || kind === 'release' || kind === 'transfer' ? -value : kind === 'shift' ? 0 : value);
  const accountName = auto ? t('funds.automatic') : (from?.name ?? '—');
  const lines = (
    <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
      {kind === 'allocate' ? (
        <Line first label={t('accounts.from')} value={t('funds.unallocatedMoney')} />
      ) : null}
      {kind === 'transfer' && other ? (
        <Line first label={t('funds.toFund')} value={other.name} />
      ) : null}
      {kind === 'release' ? (
        <Line first label={t('accounts.to')} value={t('funds.unallocatedMoney')} />
      ) : null}
      {split ? (
        split.map((r, i) => (
          <Line
            key={r.accountId}
            first={!i}
            label={accounts.find((a) => a.id === r.accountId)?.name ?? ''}
            value={money(toAmount(r.amount))}
          />
        ))
      ) : (
        <Line
          first={external || kind === 'shift'}
          label={t(cross ? 'funds.fromAccount' : 'accounts.account')}
          value={accountName}
        />
      )}
      {cross && toAccount ? <Line label={t('funds.toAccount')} value={toAccount.name} /> : null}
      {external && person ? (
        <Line label={t(deposit ? 'funds.receivedFrom' : 'funds.paidTo')} value={person.name} />
      ) : null}
      <LabelLines value={labels} />
      <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
      {note.trim() ? <Line label={t('accounts.note')} value={note.trim()} /> : null}
      <Line
        label={t(step === 'done' ? 'funds.balance' : 'funds.balanceAfter')}
        value={money(after)}
      />
    </Panel>
  );

  if (step === 'done')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t('funds.viewFund')}
              onPress={() => router.dismissTo({ pathname: '/funds/[id]', params: { id: home } })}
            />
            <Button
              kind="link"
              label={t('funds.allFunds')}
              onPress={() => {
                setMoneyTab('funds');
                router.dismissTo('/accounts');
              }}
            />
          </View>
        }
      >
        <Receipt
          art={<FundScene fund={fund} glyph={GLYPH[kind]} />}
          title={t(`funds.moves.${kind}.done`)}
          amount={money(value)}
          sub={fund.name}
        />
        {lines}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t(`funds.moves.${kind}.review`)}
        onBack={toForm}
        float
        footer={<Button label={t(`funds.moves.${kind}.action`)} loading={busy} onPress={apply} />}
      >
        <Receipt
          tint={lookOf(fund).tint}
          mark={<FundMark fund={fund} size={68} />}
          title={fund.name}
          amount={money(value)}
          sub={title}
        />
        {lines}
        <Notice
          text={
            external
              ? t(deposit ? 'funds.notice.deposit' : 'funds.notice.spend') +
                (person ? ` ${t('funds.notice.person', { name: person.name })}` : '')
              : t(cross ? 'funds.notice.cross' : 'funds.notice.same')
          }
        />
      </Desk>
    );

  if (step === 'split')
    return (
      <SplitPage
        fund={fund}
        total={value}
        currency={currency}
        accounts={accounts}
        availableIn={availableIn}
        start={
          split ??
          spread(
            value,
            accounts.map((a) => ({ id: a.id, available: availableIn(a) })),
            fromId,
          )
        }
        onApply={(rows) => {
          setSplit(rows);
          setError(undefined);
          toForm();
        }}
        onSingle={() => {
          setSplit(undefined);
          toForm();
        }}
        onBack={toForm}
      />
    );
  const toSplit = () => {
    if (value <= 0) return setError(t('funds.errors.amount'));
    if (value > balance) return setError(t('funds.errors.low', { amount: money(balance) }));
    setStep('split');
  };

  const hint = (a: Account) =>
    deposit
      ? t('funds.accountBalance', { amount: money(Number(a.currentBalance ?? 0)) })
      : kind === 'allocate'
        ? t('funds.unallocatedIn', { amount: money(Math.max(0, availableIn(a))) })
        : t('funds.inFund', { amount: money(availableIn(a)), name: fund.name });
  const own = (
    <>
      <DateRow first={!external} value={day} onChange={setDay} />
      <DetailInput
        icon="edit"
        label={t('accounts.note')}
        value={note}
        onChangeText={setNote}
        placeholder={t('funds.notePlaceholder')}
        maxLength={100}
      />
    </>
  );

  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      float
      footer={<Button label={t(`funds.moves.${kind}.review`)} disabled={noFree} onPress={check} />}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityHint={t('funds.changeFund')}
        disabled={funds.length < 2}
        onPress={() => setPick('fund')}
        style={({ pressed }) => ({ marginTop: 6, marginBottom: 12, ...sink(pressed) })}
      >
        <AccountHero
          mark={<FundDisc fund={fund} size={60} />}
          title={fund.name}
          subtitle={t('funds.inFundShort', { amount: money(balance) })}
          trailing={
            funds.length > 1 ? <Icon name="next" color={colors.hero.sub} size={17} /> : null
          }
        />
      </Pressable>
      <AmountCard
        label={t('people.amountIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, currencyDecimals(currency)));
          // The parts were for the former amount.
          setSplit(undefined);
          setError(undefined);
        }}
        link={
          !deposit && !split && max > 0 ? (
            <Button
              kind="link"
              label={t('funds.useAll', { amount: money(max) })}
              onPress={() => {
                setAmount(String(max));
                setError(undefined);
              }}
            />
          ) : undefined
        }
      />
      {error || noFree ? (
        <Notice kind="error" icon="warn" text={error ?? t('funds.errors.noFree')} />
      ) : null}
      {kind === 'transfer' ? (
        <>
          <ChoiceField
            label={t('funds.toFund')}
            name={other?.name ?? t('accounts.choose')}
            sub={other && money(balanceOf(other))}
            leading={other ? <FundMark fund={other} size={35} square /> : undefined}
            onPress={() => setPick('other')}
          />
          <Pressable
            accessible={false}
            onPress={() => setCross(!cross)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 20,
            }}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
                {t('funds.changeAccount')}
              </AppText>
              <AppText variant="small" style={{ marginTop: 3 }}>
                {t(cross ? 'funds.changeAccountOn' : 'funds.changeAccountOff')}
              </AppText>
            </View>
            <Toggle label={t('funds.changeAccount')} value={cross} onChange={setCross} />
          </Pressable>
        </>
      ) : null}
      {auto ? (
        <ChoiceField
          label={t('funds.sourceAccounts')}
          name={t('funds.automatic')}
          sub={t('funds.automaticHint')}
          leading={<Icon name="shared" color={colors.ink} size={24} />}
          onPress={() => setPick('from')}
        />
      ) : split ? (
        <ChoiceField
          label={t('tx.payFrom')}
          name={t('funds.split.title')}
          sub={t('accounts.countMany', { count: split.length })}
          leading={<Icon name="shared" color={colors.ink} size={24} />}
          onPress={() => setStep('split')}
        />
      ) : (
        <ChoiceField
          label={t(
            deposit
              ? 'tx.receiveIn'
              : spend
                ? 'tx.payFrom'
                : cross
                  ? 'funds.fromAccount'
                  : 'accounts.account',
          )}
          name={from?.name ?? t('accounts.choose')}
          sub={from && hint(from)}
          leading={from && <AccountStamp account={from} size={35} />}
          onPress={() => setPick('from')}
        />
      )}
      {spend && !split && payers.length > 1 ? (
        <View style={{ marginTop: 12 }}>
          <Button kind="link" label={t('funds.split.offer')} onPress={toSplit} />
        </View>
      ) : null}
      {kind === 'transfer' && !auto && !cross ? (
        <View style={{ marginTop: 12 }}>
          <Button kind="link" label={t('funds.useAuto')} onPress={() => setManual(false)} />
        </View>
      ) : null}
      {cross ? (
        <ChoiceField
          label={t('funds.toAccount')}
          name={toAccount?.name ?? t('accounts.choose')}
          sub={
            toAccount &&
            t('funds.accountBalance', { amount: money(Number(toAccount.currentBalance ?? 0)) })
          }
          leading={toAccount && <AccountStamp account={toAccount} size={35} />}
          onPress={() => setPick('to')}
        />
      ) : null}
      {kind === 'release' ? <Notice text={t('funds.releaseNotice')} /> : null}
      {kind === 'allocate' ? <Notice text={t('funds.sameTotal')} /> : null}
      {external ? (
        <>
          <ChoiceField
            label={t('accounts.optional', {
              label: t(deposit ? 'funds.receivedFrom' : 'funds.paidTo'),
            })}
            name={person?.name ?? t('funds.selectPerson')}
            leading={
              person ? (
                <PersonAvatar person={person} size={35} />
              ) : (
                <Icon name="user" color={colors.ink} size={22} />
              )
            }
            onPress={() => setPick('person')}
          />
          <LabelFields entry={deposit ? 'income' : 'expense'} value={labels} onChange={setLabels}>
            {own}
          </LabelFields>
        </>
      ) : (
        <Panel
          style={{ marginTop: 14, paddingVertical: 2, paddingHorizontal: 14, borderRadius: 22 }}
        >
          {own}
        </Panel>
      )}

      <AccountPicker
        visible={pick === 'from'}
        onClose={() => setPick(null)}
        title={t(
          deposit
            ? 'tx.receiveIn'
            : kind === 'allocate'
              ? 'funds.unallocatedMoney'
              : spend
                ? 'tx.payFrom'
                : 'funds.fromAccount',
        )}
        accounts={accounts}
        amountOf={(a) => Math.max(0, availableIn(a))}
        subOf={
          deposit ? undefined : () => (kind === 'allocate' ? t('funds.unallocated') : fund.name)
        }
        locked={(a) =>
          deposit || availableIn(a) > 0
            ? null
            : kind === 'allocate'
              ? t('funds.noneFree')
              : t('funds.split.none', { name: fund.name })
        }
        selected={auto ? undefined : fromId}
        onPick={(a) => {
          setFromId(a.id);
          setManual(true);
          if (a.id === toAccountId) setToAccountId(accounts.find((x) => x.id !== a.id)?.id);
          setError(undefined);
          setPick(null);
        }}
      />
      <AccountPicker
        visible={pick === 'to'}
        onClose={() => setPick(null)}
        title={t('funds.toAccount')}
        accounts={accounts.filter((a) => a.id !== fromId)}
        selected={toAccountId}
        onPick={(a) => {
          setToAccountId(a.id);
          setError(undefined);
          setPick(null);
        }}
      />
      <PickerSheet<Fund>
        visible={pick === 'fund' || pick === 'other'}
        onClose={() => setPick(null)}
        title={t(pick === 'other' ? 'funds.toFund' : 'funds.changeFund')}
        items={pick === 'fund' ? funds : funds.filter((f) => f.id !== id)}
        keyOf={(f) => f.id}
        labelOf={(f) => f.name}
        subtitleOf={(f) => t(`funds.types.${f.type}`)}
        amountOf={(f) => money(balanceOf(f))}
        leadingOf={(f) => <FundMark fund={f} size={40} />}
        selected={pick === 'fund' ? id : otherId}
        onPick={(f) => {
          if (pick === 'other') setOtherId(f.id);
          else router.setParams({ id: f.id, to: undefined, home: undefined });
        }}
      />
      <PickerSheet<Person>
        visible={pick === 'person'}
        onClose={() => setPick(null)}
        title={t(deposit ? 'funds.receivedFrom' : 'funds.paidTo')}
        items={people ?? []}
        keyOf={(p) => p.id}
        labelOf={(p) => p.name}
        subtitleOf={(p) => p.relationship || p.phone || t('people.personal')}
        leadingOf={(p) => <PersonAvatar person={p} size={40} />}
        selected={person?.id}
        onPick={(p) => setPerson(p.id === person?.id ? undefined : p)}
      />
    </Desk>
  );
}

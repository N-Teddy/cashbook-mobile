import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { type Account, api, type Fund, type Person } from '@/api';
import { Icon } from '@/components/icon';
import {
  Button,
  EmptyState,
  ListRow,
  Notice,
  PickerSheet,
  Screen,
  SelectField,
  TextField,
  Toggle,
} from '@/components/ui';
import { lookOf, recentDays, useAccounts, useStepBack } from '@/features/accounts';
import { balanceOf, freeIn, type Move, moveOf, useFund, useFunds } from '@/features/funds';
import { FundLine, FundMark } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { LabelFields, LabelLines, NO_LABELS } from '@/features/labels/fields';
import { usePeople } from '@/features/people';
import { AmountCard, Line, PersonAvatar } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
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
          icon="coin"
          title={t('funds.noFundTitle')}
          text={t('funds.noFundText')}
          action={
            <Button label={t('funds.create')} onPress={() => router.replace('/funds/form')} />
          }
        />
      </Desk>
    );
  return null;
}

type Pick = 'from' | 'to' | 'fund' | 'person' | 'day' | null;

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
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [pick, setPick] = useState<Pick>(null);
  const [step, setStep] = useState<'form' | 'review' | 'done'>('form');
  const [error, setError] = useState<string>();
  const days = useMemo(() => recentDays(), []);
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);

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

  if (!fund || !accounts || !parts) return null;

  const from = accounts.find((a) => a.id === fromId);
  const toAccount = accounts.find((a) => a.id === toAccountId);
  const other = funds.find((f) => f.id === otherId);
  const currency = from?.currency ?? profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const value = toAmount(amount || '0');
  const balance = balanceOf(fund);
  const max = auto ? balance : from ? availableIn(from) : 0;
  const freeTotal = accounts.reduce((s, a) => s + Math.max(0, freeIn(a)), 0);
  const title = t(`funds.moves.${kind}.title`);
  const dayLabel = (d: string) =>
    d === days[0]
      ? t('accounts.today')
      : d === days[1]
        ? t('accounts.yesterday')
        : formatDate(d, lang, 'full');
  const mismatch = cross && from && toAccount && from.currency !== toAccount.currency;
  const noFree = kind === 'allocate' && freeTotal <= 0;

  const check = () => {
    if (value <= 0) return setError(t('funds.errors.amount'));
    if (!deposit && value > balance && kind !== 'allocate')
      return setError(t('funds.errors.low', { amount: money(balance) }));
    if (!deposit && value > max)
      return setError(
        t(spend ? 'funds.errors.limited' : 'funds.errors.over', { amount: money(max) }),
      );
    if (mismatch) return setError(t('funds.errors.mismatch'));
    setError(undefined);
    setStep('review');
  };

  // Today keeps the time of day so entries stay in the order they were made.
  const date = day === days[0] ? new Date().toISOString() : day;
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
                accountId,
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
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {kind === 'allocate' ? (
        <Line first label={t('accounts.from')} value={t('funds.unallocatedMoney')} />
      ) : null}
      {kind === 'transfer' && other ? (
        <Line first label={t('funds.toFund')} value={other.name} />
      ) : null}
      {kind === 'release' ? (
        <Line first label={t('accounts.to')} value={t('funds.unallocatedMoney')} />
      ) : null}
      <Line
        first={external || kind === 'shift'}
        label={t(cross ? 'funds.fromAccount' : 'accounts.account')}
        value={accountName}
      />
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
              onPress={() => router.dismissTo('/accounts')}
            />
          </View>
        }
      >
        <Receipt
          done
          icon="check"
          tint="mint"
          title={t(`funds.moves.${kind}.done`)}
          amount={money(value)}
          note={fund.name}
        />
        {lines}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t(`funds.moves.${kind}.review`)}
        onBack={toForm}
        footer={<Button label={t(`funds.moves.${kind}.action`)} loading={busy} onPress={apply} />}
      >
        <Receipt
          icon="coin"
          tint="gold"
          mark={<FundMark fund={fund} size={62} />}
          title={fund.name}
          amount={money(value)}
        />
        {lines}
        <View style={{ marginTop: 16 }}>
          <Notice
            text={
              external
                ? t(deposit ? 'funds.notice.deposit' : 'funds.notice.spend') +
                  (person ? ` ${t('funds.notice.person', { name: person.name })}` : '')
                : t(cross ? 'funds.notice.cross' : 'funds.notice.same')
            }
          />
        </View>
      </Desk>
    );

  const account = (a?: Account) =>
    a ? <Token {...lookOf(a)} size={35} iconSize={19} /> : undefined;
  const hint = (a: Account) =>
    deposit
      ? t('funds.accountBalance', { amount: money(Number(a.currentBalance ?? 0)) })
      : kind === 'allocate'
        ? t('funds.unallocatedIn', { amount: money(availableIn(a)) })
        : t('funds.inFund', { amount: money(availableIn(a)), name: fund.name });
  const fromChoices = accounts.filter((a) => deposit || availableIn(a) > 0);

  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      footer={<Button label={t(`funds.moves.${kind}.review`)} disabled={noFree} onPress={check} />}
    >
      <FundLine fund={fund} sub={t('funds.inFundShort', { amount: money(balance) })} />
      <AmountCard
        label={t('people.amountIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, currencyDecimals(currency)));
          setError(undefined);
        }}
        link={
          !deposit && max > 0 ? (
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
          <SelectField
            label={t('funds.toFund')}
            value={other?.name ?? t('accounts.choose')}
            leading={other ? <FundMark fund={other} size={35} /> : undefined}
            onPress={() => setPick('fund')}
          />
          <View style={{ marginTop: 14 }}>
            <ListRow
              title={t('funds.changeAccount')}
              subtitle={t(cross ? 'funds.changeAccountOn' : 'funds.changeAccountOff')}
              trailing={
                <Toggle label={t('funds.changeAccount')} value={cross} onChange={setCross} />
              }
              onPress={() => setCross(!cross)}
            />
          </View>
        </>
      ) : null}
      <SelectField
        label={t(
          auto
            ? 'funds.sourceAccounts'
            : deposit
              ? 'tx.receiveIn'
              : spend
                ? 'tx.payFrom'
                : cross
                  ? 'funds.fromAccount'
                  : 'accounts.account',
        )}
        value={auto ? t('funds.automatic') : (from?.name ?? t('accounts.choose'))}
        suffix={auto ? undefined : from ? money(availableIn(from)) : undefined}
        leading={auto ? <Icon name="shared" color={colors.ink} size={21} /> : account(from)}
        onPress={() => setPick('from')}
      />
      {auto ? (
        <Notice text={t('funds.automaticHint')} />
      ) : kind === 'transfer' ? (
        <Button kind="link" label={t('funds.useAuto')} onPress={() => setManual(false)} />
      ) : null}
      {cross ? (
        <SelectField
          label={t('funds.toAccount')}
          value={toAccount?.name ?? t('accounts.choose')}
          leading={account(toAccount)}
          onPress={() => setPick('to')}
        />
      ) : null}
      {kind === 'release' ? (
        <View style={{ marginTop: 14 }}>
          <Notice text={t('funds.releaseNotice')} />
        </View>
      ) : null}
      {kind === 'allocate' ? (
        <View style={{ marginTop: 14 }}>
          <Notice text={t('funds.sameTotal')} />
        </View>
      ) : null}
      {external ? (
        <>
          <SelectField
            label={t('accounts.optional', {
              label: t(deposit ? 'funds.receivedFrom' : 'funds.paidTo'),
            })}
            value={person?.name ?? t('funds.selectPerson')}
            leading={
              person ? (
                <PersonAvatar person={person} size={35} />
              ) : (
                <Icon name="user" color={colors.ink} size={21} />
              )
            }
            onPress={() => setPick('person')}
          />
          <LabelFields entry={deposit ? 'income' : 'expense'} value={labels} onChange={setLabels} />
        </>
      ) : null}
      <SelectField
        label={t('accounts.date')}
        value={dayLabel(day)}
        onPress={() => setPick('day')}
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.note') })}
        value={note}
        onChangeText={setNote}
        placeholder={t('funds.notePlaceholder')}
        maxLength={100}
      />

      <PickerSheet<Account>
        visible={pick === 'from' || pick === 'to'}
        onClose={() => setPick(null)}
        title={t(
          pick === 'to'
            ? 'funds.toAccount'
            : deposit
              ? 'tx.receiveIn'
              : kind === 'allocate'
                ? 'funds.unallocatedMoney'
                : spend
                  ? 'tx.payFrom'
                  : 'funds.fromAccount',
        )}
        items={pick === 'to' ? accounts.filter((a) => a.id !== fromId) : fromChoices}
        keyOf={(a) => a.id}
        labelOf={(a) => a.name}
        subtitleOf={(a) =>
          pick === 'to'
            ? t('funds.accountBalance', { amount: money(Number(a.currentBalance ?? 0)) })
            : hint(a)
        }
        leadingOf={account}
        selected={pick === 'to' ? toAccountId : auto ? undefined : fromId}
        onPick={(a) => {
          if (pick === 'to') setToAccountId(a.id);
          else {
            setFromId(a.id);
            setManual(true);
            if (a.id === toAccountId) setToAccountId(accounts.find((x) => x.id !== a.id)?.id);
          }
          setError(undefined);
        }}
      />
      <PickerSheet<Fund>
        visible={pick === 'fund'}
        onClose={() => setPick(null)}
        title={t('funds.toFund')}
        items={funds.filter((f) => f.id !== id)}
        keyOf={(f) => f.id}
        labelOf={(f) => f.name}
        subtitleOf={(f) => money(balanceOf(f))}
        leadingOf={(f) => <FundMark fund={f} size={36} />}
        selected={otherId}
        onPick={(f) => setOtherId(f.id)}
      />
      <PickerSheet<Person>
        visible={pick === 'person'}
        onClose={() => setPick(null)}
        title={t(deposit ? 'funds.receivedFrom' : 'funds.paidTo')}
        items={people ?? []}
        keyOf={(p) => p.id}
        labelOf={(p) => p.name}
        subtitleOf={(p) => p.relationship ?? p.phone ?? ''}
        leadingOf={(p) => <PersonAvatar person={p} size={36} />}
        selected={person?.id}
        onPick={(p) => setPerson(p.id === person?.id ? undefined : p)}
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

import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ChoiceField,
  ListOutline,
  Notice,
  Screen,
  SearchField,
  TextField,
} from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountPicker, AccountStamp } from '@/features/accounts/ui';
import { FundLine } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { DetailInput, LabelFields, NO_LABELS } from '@/features/labels/fields';
import { Segment } from '@/features/labels/ui';
import { usePeople } from '@/features/people';
import { AmountCard, Line, PersonAvatar, PersonOption } from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import {
  type EntryKind,
  labelsBody,
  markOf,
  matchText,
  membersOf,
  useSharedFund,
  type Who,
  whoBody,
} from '@/features/shared';
import { SharedReceipt, useSharedText, WhoRow } from '@/features/shared/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

type Step = 'form' | 'review' | 'done';

/**
 * Add a contribution, withdraw, or refund a contributor (design sfContribution / sfWithdraw /
 * sfWithdrawHandoff / sfRefundAmount / sfRefundPartial / sfRefundLimit, the person and account
 * pickers, sfGuest, and their Review and Done screens).
 */
export default function SharedEntry() {
  const {
    id,
    kind,
    who: whoKey,
  } = useLocalSearchParams<{ id: string; kind: EntryKind; who?: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const { accounts } = useAccounts();
  const { people } = usePeople();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const text = useSharedText();
  const [step, setStep] = useState<Step>('form');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState<string>();
  const [who, setWho] = useState<Who | null>(null);
  const [handoff, setHandoff] = useState(false);
  const [purpose, setPurpose] = useState('');
  const [note, setNote] = useState('');
  const [labels, setLabels] = useState(NO_LABELS);
  const [error, setError] = useState<string>();
  const [sheet, setSheet] = useState<'person' | 'account' | 'guest' | null>(null);
  const [query, setQuery] = useState('');
  const [guest, setGuest] = useState('');
  const [guestError, setGuestError] = useState(false);
  const [before, setBefore] = useState<{ balance: number; left: number }>();
  const toForm = useCallback(() => setStep('form'), []);
  useStepBack(step === 'review', toForm);

  const members = useMemo(() => (fund ? membersOf(fund) : []), [fund]);
  const refund = kind === 'refund';
  const out = kind === 'withdrawal';
  const member = members.find((m) => m.key === (refund ? whoKey : who?.key));

  // Refunds start with the contributor and their full refundable amount (design sf:start:Refund).
  useEffect(() => {
    if (!fund || !refund || who) return;
    const m = membersOf(fund).find((x) => x.key === whoKey);
    if (!m) return;
    setWho(m);
    setAmount(String(Math.min(m.left, fund.currentBalance)));
  }, [fund, refund, who, whoKey]);
  useEffect(() => {
    if (!fund || !accounts?.length || accountId) return;
    const preferred = accounts.find((a) => a.id === fund.defaultAccountId);
    setAccountId((preferred ?? accounts.find((a) => a.isDefault) ?? accounts[0]).id);
  }, [fund, accounts, accountId]);

  if (!fund)
    return (
      <Desk title={t(`shared.kinds.${kind}`)} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const currency = profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const money = (v: number) => formatMoney(v, currency, lang);
  const value = toAmount(amount || '0');
  const balance = before?.balance ?? fund.currentBalance;
  const left = before?.left ?? member?.left ?? 0;
  const account = accounts?.find((a) => a.id === accountId);
  const after = balance + (kind === 'contribution' ? value : -value);

  const check = () => {
    setError(undefined);
    if (value <= 0) return setError(t('shared.errors.amount'));
    if (refund && value > left)
      return setError(t('shared.errors.refundable', { amount: money(left) }));
    if (kind !== 'contribution' && value > fund.currentBalance)
      return setError(t('shared.errors.available', { amount: money(fund.currentBalance) }));
    if (kind === 'contribution' && !who) return setError(t('shared.errors.contributor'));
    if (out && handoff && !who) return setError(t('shared.errors.recipient'));
    if (out && !purpose.trim() && !who) return setError(t('shared.errors.purpose'));
    setStep('review');
  };

  const save = async () => {
    const common = {
      amount: value,
      ...labelsBody(labels),
      ...(accountId ? { accountId } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    };
    const r = await submit(
      () =>
        kind === 'contribution'
          ? api.post('/shared-funds/{id}/contributions', {
              params: { id },
              body: { ...common, currency, ...whoBody(who as Who) },
            })
          : out
            ? api.post('/shared-funds/{id}/withdrawals', {
                params: { id },
                body: {
                  ...common,
                  currency,
                  handoff,
                  ...(purpose.trim() ? { purpose: purpose.trim() } : {}),
                  ...(who ? whoBody(who) : {}),
                },
              })
            : api.post('/shared-funds/{id}/refunds', {
                params: { id },
                body: { ...common, ...whoBody(who as Who) },
              }),
      { quiet: true },
    );
    if (!r.ok) return;
    setBefore({ balance: fund.currentBalance, left: member?.left ?? 0 });
    setStep('done');
  };

  const receipt = (mode: 'review' | 'done') => (
    <SharedReceipt
      mode={mode}
      kind={kind}
      fund={fund}
      amount={value}
      currency={currency}
      who={who}
      handoff={handoff}
      purpose={out ? purpose.trim() : null}
      accountName={account?.name}
      date={new Date().toISOString()}
      labels={labels}
      note={note.trim()}
    >
      {refund ? <Line label={t('shared.stillRefundable')} value={money(left - value)} /> : null}
      <Line label={t('shared.balanceAfter')} value={money(after)} />
    </SharedReceipt>
  );

  if (step === 'done')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('shared.backToFund')} onPress={() => router.back()} />
            <Button
              kind="link"
              label={t('shared.viewHistory')}
              onPress={() => router.replace({ pathname: '/shared/history', params: { id } })}
            />
          </View>
        }
      >
        {receipt('done')}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t(`shared.review.${kind}`)}
        onBack={toForm}
        float
        link={{ label: t(`shared.edit.${kind}`), onPress: toForm }}
        footer={
          <Button
            label={t(`shared.record.${kind}`)}
            loading={busy}
            busyLabel={t('common.recording')}
            onPress={save}
          />
        }
      >
        {receipt('review')}
      </Desk>
    );

  // Contributors first, then the rest of the people book (design personList directory).
  const directory: Who[] = [
    ...members,
    ...(people ?? [])
      .filter((p) => !members.some((m) => m.personId === p.id))
      .map((p) => ({
        key: `c:${p.id}`,
        name: p.name,
        image: p.image,
        avatar: p.avatar,
        temporary: false,
        personId: p.id,
      })),
  ].filter((p) => matchText([p.name], query));
  const subOf = (p: Who) => {
    const m = members.find((x) => x.key === p.key);
    const relation = people?.find((x) => x.id === p.personId)?.relationship;
    return [
      p.temporary ? t('shared.guest') : null,
      m ? text.contributions(m.count) : relation || t('shared.contact'),
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const pick = (p: Who) => {
    setWho(p);
    setError(undefined);
    setSheet(null);
    setQuery('');
  };
  const useGuest = () => {
    const name = guest.trim();
    if (!name) return setGuestError(true);
    // A typed name that matches someone already listed is that person.
    const known = [...members, ...directory].find(
      (p) => p.name.toLowerCase() === name.toLowerCase(),
    );
    pick(
      known ?? {
        key: `t:${name.toLowerCase()}`,
        name,
        image: null,
        temporary: true,
        tempContributorName: name,
      },
    );
    setGuest('');
  };

  const full = refund ? Math.min(left, fund.currentBalance) : fund.currentBalance;
  const accountLabel = t(
    kind === 'contribution'
      ? 'shared.receivingAccount'
      : out
        ? 'shared.withdrawFrom'
        : 'shared.refundFrom',
  );

  return (
    <Desk
      title={t(`shared.kinds.${kind}`)}
      onBack={() => router.back()}
      float
      footer={<Button label={t(`shared.review.${kind}`)} disabled={!account} onPress={check} />}
    >
      {refund && member ? (
        <>
          <FundLine
            fund={{ ...markOf(fund), name: member.name }}
            mark={<PersonAvatar person={member} size={45} />}
            sub={`${text.contributions(member.count)} · ${fund.name}`}
            onPress={() =>
              router.push({
                pathname: '/shared/contributor',
                params: { id, who: member.key, refund: '1' },
              })
            }
          />
          <Panel style={{ paddingHorizontal: 16, borderRadius: 22, marginTop: 10 }}>
            <Line first label={t('shared.refundableBalance')} value={money(left)} />
            <Line label={t('shared.availableInFund')} value={money(fund.currentBalance)} />
          </Panel>
        </>
      ) : (
        <FundLine
          fund={{ ...markOf(fund), name: fund.name }}
          sub={t('shared.availableAmount', { amount: money(fund.currentBalance) })}
        />
      )}
      <View style={{ height: 8 }} />
      {out ? (
        <View style={{ marginTop: 6, marginBottom: 8 }}>
          <Segment
            items={['spend', 'handoff'] as const}
            value={handoff ? 'handoff' : 'spend'}
            label={(k) => t(k === 'spend' ? 'shared.forSpending' : 'shared.toBeneficiary')}
            onChange={(k) => {
              setHandoff(k === 'handoff');
              // Money given to someone was not spent: it has no category.
              if (k === 'handoff') setLabels({ ...labels, category: null });
            }}
          />
        </View>
      ) : null}
      <AmountCard
        label={t(refund ? 'shared.amountToRefund' : 'people.amountIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, decimals));
          setError(undefined);
        }}
        link={
          kind === 'contribution' || full <= 0 ? undefined : (
            <Button
              kind="link"
              label={t('funds.useAll', { amount: money(full) })}
              onPress={() => {
                setAmount(String(full));
                setError(undefined);
              }}
            />
          )
        }
      />
      {refund ? (
        <AppText variant="small" style={{ marginTop: 6 }}>
          {t('shared.partialHint')}
        </AppText>
      ) : null}
      {out ? (
        <TextField
          label={t('shared.purpose')}
          value={purpose}
          onChangeText={setPurpose}
          placeholder={t(handoff ? 'shared.purposeGive' : 'shared.purposeSpend')}
          maxLength={200}
        />
      ) : null}
      {refund ? null : (
        <ChoiceField
          label={
            kind === 'contribution'
              ? t('shared.contributor')
              : handoff
                ? t('shared.beneficiary')
                : t('accounts.optional', { label: t('shared.givenTo') })
          }
          name={who?.name ?? t('shared.choosePerson')}
          sub={who ? subOf(who) : undefined}
          leading={
            who ? (
              <PersonAvatar person={who} size={35} />
            ) : (
              <Icon name="user" color={colors.ink} size={21} />
            )
          }
          onPress={() => setSheet('person')}
        />
      )}
      <ChoiceField
        label={accountLabel}
        name={account?.name ?? t('accounts.choose')}
        sub={account && t(`accountTypes.${account.type}`)}
        leading={account && <AccountStamp account={account} size={35} />}
        onPress={() => setSheet('account')}
      />
      <LabelFields
        entry={kind === 'contribution' ? 'income' : 'expense'}
        uncategorized={!out || handoff}
        value={labels}
        onChange={setLabels}
      >
        <DetailInput
          icon="edit"
          label={t('accounts.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t('shared.notePlaceholder')}
          maxLength={500}
        />
      </LabelFields>
      {out && who ? (
        <AppText variant="small" style={{ marginTop: 8 }}>
          {t('shared.noDebt')}
        </AppText>
      ) : null}
      {error ? <Notice kind="error" icon="warn" text={error} /> : null}

      <AccountPicker
        visible={sheet === 'account'}
        title={accountLabel}
        accounts={accounts ?? []}
        selected={accountId}
        onPick={(a) => {
          setAccountId(a.id);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />

      <BottomSheet
        visible={sheet === 'person'}
        onClose={() => setSheet(null)}
        title={t(out ? 'shared.givenTo' : 'shared.chooseContributor')}
      >
        <SearchField value={query} onChangeText={setQuery} placeholder={t('shared.searchPeople')} />
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22, marginTop: 12 }}>
          <PersonOption
            first
            icon="addFriend"
            tint="sky"
            label={t('shared.newName')}
            desc={t('shared.newNameDesc')}
            onPress={() => setSheet('guest')}
          />
        </Panel>
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22, marginTop: 12 }}>
          {directory.slice(0, 40).map((p, i) => (
            <WhoRow
              key={p.key}
              first={!i}
              who={p}
              sub={subOf(p)}
              chosen={who?.key === p.key}
              onPress={() => pick(p)}
            />
          ))}
          {!directory.length ? (
            <AppText variant="small" center style={{ paddingVertical: 18 }}>
              {t('shared.noMatchesText')}
            </AppText>
          ) : null}
        </Panel>
        {out ? (
          <Button
            kind="link"
            label={t('shared.skipRecipient')}
            onPress={() => {
              setWho(null);
              setSheet(null);
            }}
          />
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'guest'}
        onClose={() => setSheet('person')}
        title={t('shared.newName')}
      >
        <TextField
          label={t('shared.fullName')}
          value={guest}
          onChangeText={(v) => {
            setGuest(v);
            setGuestError(false);
          }}
          placeholder={t('shared.fullNamePlaceholder')}
          maxLength={100}
          autoFocus
          error={guestError ? t('shared.errors.guest') : undefined}
        />
        <AppText variant="small" style={{ marginTop: 8 }}>
          {t('shared.newNameNote')}
        </AppText>
        <View style={{ marginTop: 18 }}>
          <Button label={t('shared.useName')} onPress={useGuest} />
        </View>
      </BottomSheet>
    </Desk>
  );
}

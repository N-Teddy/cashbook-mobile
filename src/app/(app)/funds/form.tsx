import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api, type Fund, type FundType } from '@/api';
import { FundArt, isFundArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ChoiceField,
  Notice,
  PickerSheet,
  Screen,
  sink,
  TextField,
  Toggle,
} from '@/components/ui';
import { TINTS, useAccounts, useStepBack } from '@/features/accounts';
import { AccountPicker, AccountStamp, IconChoice, Swatch } from '@/features/accounts/ui';
import {
  balanceOf,
  FUND_ICONS,
  FUND_TYPES,
  freeIn,
  goalOf,
  kindLook,
  lookOf,
  useFund,
  useFunds,
} from '@/features/funds';
import { setMoneyTab } from '@/features/funds/tab';
import { TargetForm } from '@/features/funds/target';
import { FundDisc, FundMark, FundScene, Preview } from '@/features/funds/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { AmountCard, Line, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { AccountHero } from '@/features/profiles/ui';
import { Receipt } from '@/features/transactions/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { currencyDecimals, formatDate, formatMoney, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

const STEPS = [
  'funds.steps.type',
  'funds.steps.details',
  'funds.steps.money',
  'funds.steps.review',
] as const satisfies readonly TKey[];

/** New fund, or Edit fund with ?id= (design fType / fNew / fStyle / fTarget / fStart / fInitial / fSource / fCreateReview / fCreated / fEdit). */
export default function FundForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return id ? <EditLoader id={id} /> : <Editor />;
}

function EditLoader({ id }: { id: string }) {
  const { t } = useI18n();
  const { fund } = useFund(id);
  if (fund) return <Editor fund={fund} />;
  return (
    <Desk title={t('funds.editTitle')} onBack={() => router.back()}>
      {null}
    </Desk>
  );
}

type Step = 'type' | 'edit' | 'target' | 'start' | 'initial' | 'review' | 'done';
/** Where the starting money comes from: money no fund holds, or another fund. */
type Source = { fund: Fund | null };

function Editor({ fund }: { fund?: Fund }) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { funds } = useFunds();
  const { accounts } = useAccounts();
  const { submit, busy, fieldError } = useSubmit();
  const [step, setStep] = useState<Step>(fund ? 'edit' : 'type');
  const [type, setType] = useState<FundType>(fund?.type ?? 'personal');
  const [typed, setTyped] = useState(!!fund);
  const [name, setName] = useState(fund?.name ?? '');
  const [notes, setNotes] = useState(fund?.notes ?? '');
  const [color, setColor] = useState(fund?.color ?? null);
  const [icon, setIcon] = useState(fund?.icon ?? null);
  const [goal, setGoal] = useState(fund ? goalOf(fund) : 0);
  const [goalDate, setGoalDate] = useState(fund?.goalDate ?? null);
  const [makeDefault, setMakeDefault] = useState(false);
  const [styling, setStyling] = useState(false);
  const [unnamed, setUnnamed] = useState(false);
  const [source, setSource] = useState<Source | null>(null);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState<string>();
  const [held, setHeld] = useState<Record<string, number>>();
  const [error, setError] = useState<string>();
  const [pick, setPick] = useState<'fund' | 'account' | null>(null);
  const [createdId, setCreatedId] = useState('');

  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const first = !fund && funds?.length === 0;
  const draft = { type, icon, color, name: name.trim() || t('funds.unnamed') };
  const look = lookOf(draft);
  const sourceFund = source?.fund ?? null;
  const availableIn = (a: Account) => (sourceFund ? (held?.[a.id] ?? 0) : Math.max(0, freeIn(a)));
  const account = accounts?.find((a) => a.id === accountId);
  const max = account ? availableIn(account) : 0;
  const value = source ? toAmount(amount || '0') : 0;

  // Money of another fund: which accounts hold it.
  const sourceId = sourceFund?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `submit` is new on every render.
  useEffect(() => {
    if (!sourceId) return;
    let live = true;
    setHeld(undefined);
    submit(() => api.get('/funds/{id}/breakdown', { params: { id: sourceId } }), {
      quiet: true,
    }).then((r) => {
      if (live && r.ok)
        setHeld(
          Object.fromEntries(
            r.data.accountBreakdown.map((p) => [p.accountId, p.allocatedAmount] as const),
          ),
        );
    });
    return () => {
      live = false;
    };
  }, [sourceId]);
  // The account that can give the most is proposed first.
  useEffect(() => {
    if (!source || accountId || !accounts?.length || (sourceFund && !held)) return;
    setAccountId([...accounts].sort((x, y) => availableIn(y) - availableIn(x))[0].id);
  });

  const before: Record<Step, Step | null> = {
    type: typed ? 'edit' : null,
    edit: fund ? null : 'type',
    target: 'edit',
    start: 'edit',
    initial: 'start',
    review: source ? 'initial' : 'start',
    done: null,
  };
  const prev = before[step];
  const stepBack = useCallback(() => {
    if (prev) setStep(prev);
  }, [prev]);
  useStepBack(!!prev, stepBack);
  const back = prev ? stepBack : () => router.back();
  const head = (title: TKey, n: 1 | 2 | 3 | 4) =>
    fund ? undefined : <FlowHead title={t(title)} steps={STEPS} n={n} onBack={back} />;

  const from = (next: Source) => {
    setSource(next);
    setAccountId(undefined);
    setError(undefined);
    setStep('initial');
  };
  const leave = (to: 'fund' | 'all') => {
    setMoneyTab('funds');
    router.dismissTo('/accounts');
    if (to === 'fund') router.push({ pathname: '/funds/[id]', params: { id: createdId } });
  };

  if (step === 'type')
    return (
      <Desk title={t('funds.type')} onBack={back} heading={head('funds.typeTitle', 1)}>
        <AppText style={{ marginTop: fund ? 6 : -8, marginBottom: 18 }}>
          {t('funds.typeLead')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
          {FUND_TYPES.map((k, i) => {
            const art = kindLook(k).icon;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                onPress={() => {
                  setType(k);
                  setTyped(true);
                  setStep('edit');
                }}
                style={({ pressed }) => ({
                  flexBasis: '47%',
                  flexGrow: 1,
                  alignItems: 'center',
                  gap: 7,
                  backgroundColor: pressed ? colors.pressedBg : colors.paper,
                  borderRadius: 22,
                  paddingTop: 16,
                  paddingBottom: 11,
                  paddingHorizontal: 9,
                  boxShadow: '0 2px 10px #27473206, 0 0 0 1px #183c350b',
                  ...sink(pressed),
                })}
              >
                <View
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    // Two columns: the second one is on the warm stage.
                    backgroundColor: i % 2 ? colors.stage.sun : colors.stage.mint,
                  }}
                >
                  {isFundArt(art) ? <FundArt name={art} size={60} /> : null}
                </View>
                <AppText variant="bodyStrong" center style={{ fontSize: 15 }}>
                  {t(`funds.types.${k}`)}
                </AppText>
                <AppText variant="small" center style={{ minHeight: 40 }}>
                  {t(`funds.typeHints.${k}`)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Desk>
    );

  if (step === 'target')
    return (
      <TargetForm
        fund={draft}
        goal={goal}
        date={goalDate}
        currency={currency}
        onBack={back}
        onSave={(v, d) => {
          setGoal(v);
          setGoalDate(d);
          setStep('edit');
        }}
        onRemove={
          goal
            ? () => {
                setGoal(0);
                setGoalDate(null);
                setStep('edit');
              }
            : undefined
        }
      />
    );

  if (step === 'start') {
    const others = funds?.filter((f) => balanceOf(f) > 0) ?? [];
    const free = accounts?.reduce((n, a) => n + Math.max(0, freeIn(a)), 0) ?? 0;
    return (
      <Desk title={t('funds.type')} onBack={back} heading={head('funds.startTitle', 3)}>
        <AppText style={{ marginTop: -8, marginBottom: 18 }}>
          {t('funds.startLead', { name: draft.name })}
        </AppText>
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <PersonOption
            first
            icon="coin"
            tint="gold"
            label={t('funds.allocateExisting')}
            desc={t(free > 0 ? 'funds.allocateExistingOne' : 'funds.nothingFree')}
            locked={free <= 0}
            onPress={() => from({ fund: null })}
          />
          <PersonOption
            icon="swap"
            tint="sky"
            label={t('funds.moveFromOther')}
            desc={t(others.length ? 'funds.moveFromOtherSame' : 'funds.nothingInOthers')}
            locked={!others.length}
            onPress={() => setPick('fund')}
          />
          <PersonOption
            icon="plus"
            tint="mint"
            label={t('funds.startZero')}
            desc={t('funds.startZeroDesc')}
            onPress={() => {
              setSource(null);
              setStep('review');
            }}
          />
        </Panel>
        <PickerSheet<Fund>
          visible={pick === 'fund'}
          onClose={() => setPick(null)}
          title={t('funds.fromFund')}
          items={others}
          keyOf={(f) => f.id}
          labelOf={(f) => f.name}
          subtitleOf={(f) => t(`funds.types.${f.type}`)}
          amountOf={(f) => money(balanceOf(f))}
          leadingOf={(f) => <FundMark fund={f} size={40} />}
          onPick={(f) => from({ fund: f })}
        />
      </Desk>
    );
  }

  if (step === 'initial')
    return (
      <Desk
        title={t('funds.type')}
        onBack={back}
        heading={head('funds.startTitle', 3)}
        float
        footer={
          <Button
            label={t('funds.reviewFund')}
            onPress={() => {
              if (value <= 0) return setError(t('funds.errors.amount'));
              if (value > max) return setError(t('funds.errors.over', { amount: money(max) }));
              setStep('review');
            }}
          />
        }
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setStep('edit')}
          style={({ pressed }) => ({ marginBottom: 12, ...sink(pressed) })}
        >
          <AccountHero
            mark={<FundDisc fund={draft} size={60} />}
            title={draft.name}
            subtitle={t('funds.newFund')}
            trailing={<Icon name="next" color={colors.hero.sub} size={17} />}
          />
        </Pressable>
        <AmountCard
          label={t('people.amountIn', { currency })}
          value={amount}
          onChange={(v) => {
            setAmount(sanitizeAmount(v, currencyDecimals(currency)));
            setError(undefined);
          }}
          link={
            max > 0 ? (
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
        {error ? <Notice kind="error" icon="warn" text={error} /> : null}
        {sourceFund ? (
          <ChoiceField
            label={t('funds.fromFund')}
            name={sourceFund.name}
            sub={t('funds.inFundShort', { amount: money(balanceOf(sourceFund)) })}
            leading={<FundMark fund={sourceFund} size={35} square />}
            onPress={() => setStep('start')}
          />
        ) : null}
        <ChoiceField
          label={t('accounts.account')}
          name={account?.name ?? t('accounts.choose')}
          sub={
            account &&
            (sourceFund
              ? t('funds.inFund', { amount: money(max), name: sourceFund.name })
              : t('funds.unallocatedIn', { amount: money(max) }))
          }
          leading={account && <AccountStamp account={account} size={35} />}
          onPress={() => setPick('account')}
        />
        <Notice text={t('funds.sameTotal')} />
        <AccountPicker
          visible={pick === 'account'}
          title={t('funds.startAccount')}
          accounts={accounts ?? []}
          selected={accountId}
          amountOf={availableIn}
          subOf={() => sourceFund?.name ?? t('funds.unallocated')}
          locked={(a) =>
            availableIn(a) > 0
              ? null
              : sourceFund
                ? t('funds.split.none', { name: sourceFund.name })
                : t('funds.noneFree')
          }
          onPick={(a) => {
            setAccountId(a.id);
            setError(undefined);
            setPick(null);
          }}
          onClose={() => setPick(null)}
        />
      </Desk>
    );

  const common = {
    name: name.trim(),
    type,
    notes: notes.trim(),
    ...(icon ? { icon } : {}),
    ...(color ? { color } : {}),
    ...(makeDefault ? { isDefault: true } : {}),
  };
  const lines = (last: TKey) => (
    <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
      <Line first label={t('funds.steps.type')} value={t(`funds.types.${type}`)} />
      {source ? (
        <>
          <Line
            label={t('accounts.from')}
            value={sourceFund?.name ?? t('funds.unallocatedMoney')}
          />
          <Line label={t('accounts.account')} value={account?.name ?? ''} />
        </>
      ) : null}
      {goal ? (
        <Line
          label={t('funds.target')}
          value={[money(goal), goalDate ? formatDate(goalDate, lang, 'medium') : null]
            .filter(Boolean)
            .join(' · ')}
        />
      ) : null}
      <Line label={t('accounts.date')} value={formatDate(new Date(), lang, 'medium')} />
      <Line label={t(last)} value={money(value)} />
    </Panel>
  );

  if (step === 'done')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('funds.viewFund')} onPress={() => leave('fund')} />
            <Button kind="link" label={t('funds.allFunds')} onPress={() => leave('all')} />
          </View>
        }
      >
        <Receipt
          art={<FundScene fund={draft} glyph="check" />}
          title={t('funds.created')}
          amount={money(value)}
          sub={draft.name}
        />
        {lines('funds.balance')}
      </Screen>
    );

  if (step === 'review')
    return (
      <Desk
        title={t('funds.type')}
        onBack={back}
        heading={head('funds.reviewTitle', 4)}
        float
        footer={
          <Button
            label={t('funds.create')}
            loading={busy}
            onPress={async () => {
              const r = await submit(
                () =>
                  api.post('/funds', {
                    body: {
                      ...common,
                      ...(goal ? { goalAmount: goal, ...(goalDate ? { goalDate } : {}) } : {}),
                      ...(value > 0 && account
                        ? {
                            initialAmount: value,
                            sourceAccountId: account.id,
                            ...(sourceFund ? { sourceFundId: sourceFund.id } : {}),
                          }
                        : {}),
                    },
                  }),
                { quiet: true },
              );
              if (!r.ok) return;
              setCreatedId(r.data.id);
              setStep('done');
            }}
          />
        }
      >
        <Receipt
          tint={look.tint}
          mark={<FundMark fund={draft} size={68} />}
          title={draft.name}
          amount={money(value)}
          sub={t('funds.startingMoney')}
        />
        {lines('funds.balanceAfter')}
        {source ? <Notice text={t('funds.notice.same')} /> : null}
      </Desk>
    );

  const save = async () => {
    if (!name.trim()) return setUnnamed(true);
    if (!fund) return setStep('start');
    const r = await submit(
      () =>
        api.patch('/funds/{id}', {
          params: { id: fund.id },
          // null removes a target that was set before.
          body: { ...common, goalAmount: goal || null, goalDate: goal ? goalDate : null },
        }),
      { inline: ['ERR_VALIDATION'] },
    );
    if (r.ok) router.back();
  };

  const kindArt = kindLook(type).icon;
  return (
    <Desk
      title={t('funds.editTitle')}
      onBack={back}
      heading={head('funds.newTitle', 2)}
      float
      footer={
        <Button
          label={t(fund ? 'accounts.save' : 'common.continue')}
          loading={busy}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('funds.appearance')}
        onPress={() => setStyling(true)}
        style={({ pressed }) => ({ marginTop: fund ? 6 : 0, ...sink(pressed) })}
      >
        <AccountHero
          mark={<FundDisc fund={draft} size={60} />}
          title={draft.name}
          subtitle={t('funds.appearanceHint')}
          trailing={<Icon name="palette" color={colors.hero.sub} size={20} />}
        />
      </Pressable>
      <TextField
        label={t('funds.name')}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setUnnamed(false);
        }}
        placeholder={t('funds.namePlaceholder')}
        maxLength={70}
        error={unnamed ? t('funds.errors.name') : fieldError('name')}
      />
      <ChoiceField
        label={t('funds.type')}
        name={t(`funds.types.${type}`)}
        leading={isFundArt(kindArt) ? <FundArt name={kindArt} size={36} /> : undefined}
        onPress={() => setStep('type')}
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.notes') })}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('funds.notesPlaceholder')}
        maxLength={500}
        multiline
        error={fieldError('notes')}
      />
      <ChoiceField
        label={t('accounts.optional', { label: t('funds.target') })}
        name={goal ? money(goal) : t('funds.setTarget')}
        sub={goal && goalDate ? formatDate(goalDate, lang, 'medium') : undefined}
        leading={<Icon name="grow" color={colors.ink} size={21} />}
        onPress={() => setStep('target')}
      />
      {first ? (
        <Notice text={t('funds.firstDefault')} />
      ) : fund?.isDefault ? null : (
        <Pressable
          accessible={false}
          onPress={() => setMakeDefault(!makeDefault)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 22,
          }}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
              {t('accounts.makeDefault')}
            </AppText>
            <AppText variant="small" style={{ marginTop: 3 }}>
              {t('funds.defaultHint')}
            </AppText>
          </View>
          <Toggle label={t('accounts.makeDefault')} value={makeDefault} onChange={setMakeDefault} />
        </Pressable>
      )}

      <BottomSheet
        visible={styling}
        onClose={() => setStyling(false)}
        title={t('funds.appearanceTitle')}
      >
        <Preview fund={draft} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {TINTS.map((tint) => (
            <Swatch key={tint} tint={tint} on={look.tint === tint} onPress={() => setColor(tint)} />
          ))}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            columnGap: 10,
            rowGap: 12,
            marginVertical: 25,
          }}
        >
          {FUND_ICONS.map((n) => (
            <IconChoice
              key={n}
              name={n}
              picture={isFundArt(n) ? <FundArt name={n} size={34} /> : undefined}
              on={look.icon === n}
              onPress={() => setIcon(n)}
            />
          ))}
        </View>
        <Button label={t('common.done')} onPress={() => setStyling(false)} />
      </BottomSheet>
    </Desk>
  );
}

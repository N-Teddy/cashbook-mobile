import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ChoiceField,
  Notice,
  Screen,
  sink,
  TextField,
  Title,
  Toggle,
} from '@/components/ui';
import { useAccounts, useStepBack } from '@/features/accounts';
import { AccountPicker, AccountStamp } from '@/features/accounts/ui';
import { setMoneyTab } from '@/features/funds/tab';
import { FundDisc, FundMark, FundScene } from '@/features/funds/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { Line } from '@/features/people/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { AccountHero } from '@/features/profiles/ui';
import { SHARED_LOOKS } from '@/features/shared';
import { Rules, TargetHero } from '@/features/shared/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { formatMoney, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

const STEPS = [
  'shared.steps.details',
  'shared.steps.rules',
  'shared.steps.review',
] as const satisfies readonly TKey[];

type Step = 'details' | 'rules' | 'review' | 'created';

/** New shared fund (design sfCreate / sfStyle / sfRules / sfCreateAccount / sfCreateReview / sfCreated). */
export default function SharedFundForm() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { accounts } = useAccounts();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [step, setStep] = useState<Step>('details');
  const [look, setLook] = useState(SHARED_LOOKS[3]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState('');
  const [accountId, setAccountId] = useState<string>();
  const [refunds, setRefunds] = useState(true);
  const [withdrawals, setWithdrawals] = useState(true);
  const [sheet, setSheet] = useState<'look' | 'account' | null>(null);
  const [unnamed, setUnnamed] = useState(false);
  const [createdId, setCreatedId] = useState<string>();
  const toDetails = useCallback(() => setStep('details'), []);
  const toRules = useCallback(() => setStep('rules'), []);
  useStepBack(step === 'rules', toDetails);
  useStepBack(step === 'review', toRules);

  useEffect(() => {
    if (!accounts?.length || accountId) return;
    setAccountId((accounts.find((a) => a.isDefault) ?? accounts[0]).id);
  }, [accounts, accountId]);

  // A shared fund records which account receives the money: none yet, so add one first.
  useEffect(() => {
    if (accounts && !accounts.length) router.replace('/accounts/new');
  }, [accounts]);

  const currency = profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const target = toAmount(goal || '0');
  const account = accounts?.find((a) => a.id === accountId);
  const draft = { type: 'custom' as const, ...look, name: name.trim() || t('funds.unnamed') };
  const head = (title: TKey, n: 1 | 2 | 3, onBack: () => void) => (
    <FlowHead title={t(title)} steps={STEPS} n={n} onBack={onBack} />
  );
  const goalText = target ? formatMoney(target, currency, lang) : null;
  const rules = <Rules refunds={refunds} withdrawals={withdrawals} account={account} />;
  const leave = (to: 'fund' | 'all') => {
    setMoneyTab('shared');
    router.dismissTo('/accounts');
    if (to === 'fund') router.push({ pathname: '/shared/[id]', params: { id: createdId ?? '' } });
  };

  if (step === 'created')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('shared.viewFund')} onPress={() => leave('fund')} />
            <Button kind="link" label={t('shared.allFunds')} onPress={() => leave('all')} />
          </View>
        }
      >
        <View style={{ alignItems: 'center', paddingTop: 34, paddingBottom: 18 }}>
          <FundScene fund={draft} glyph="check" />
          <Title text={t('shared.createdTitle')} center style={{ marginTop: 14 }} />
          <AppText center style={{ marginTop: 8 }}>
            {t('shared.createdText', { name: name.trim() })}
          </AppText>
        </View>
        {goalText ? (
          <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
            <Line first label={t('shared.target')} value={goalText} />
          </Panel>
        ) : null}
        {rules}
      </Screen>
    );

  if (step === 'review') {
    const create = async () => {
      const r = await submit(
        () =>
          api.post('/shared-funds', {
            body: {
              name: name.trim(),
              icon: look.icon,
              color: look.color,
              isRefundable: refunds,
              allowWithdrawals: withdrawals,
              ...(description.trim() ? { description: description.trim() } : {}),
              ...(target ? { targetAmount: target } : {}),
              ...(accountId ? { defaultAccountId: accountId } : {}),
            },
          }),
        { quiet: true },
      );
      if (!r.ok) return;
      setCreatedId(r.data.id);
      setStep('created');
    };
    return (
      <Desk
        title={t('shared.reviewTitle')}
        onBack={toRules}
        heading={head('shared.reviewHead', 3, toRules)}
        float
        link={{ label: t('shared.editDetails'), onPress: toDetails }}
        footer={<Button label={t('shared.openFund')} loading={busy} onPress={create} />}
      >
        <TargetHero
          fund={draft}
          sub={description.trim() || t('shared.sharedFund')}
          goal={goalText}
        />
        {rules}
        <Notice text={t('shared.refundLock')} />
      </Desk>
    );
  }

  if (step === 'rules')
    return (
      <Desk
        title={t('shared.rulesTitle')}
        onBack={toDetails}
        heading={head('shared.rulesHead', 2, toDetails)}
        float
        footer={<Button label={t('shared.reviewTitle')} onPress={() => setStep('review')} />}
      >
        <ChoiceField
          label={t('shared.defaultAccount')}
          name={account?.name ?? t('accounts.choose')}
          sub={t('shared.defaultAccountHint')}
          leading={account && <AccountStamp account={account} size={35} />}
          onPress={() => setSheet('account')}
        />
        <Rule
          title={t('shared.allowRefunds')}
          text={t('shared.allowRefundsDesc')}
          value={refunds}
          onChange={setRefunds}
        />
        <Notice text={t('shared.refundLock')} />
        <Rule
          title={t('shared.allowWithdrawals')}
          text={t('shared.allowWithdrawalsDesc')}
          value={withdrawals}
          onChange={setWithdrawals}
        />
        <AccountPicker
          visible={sheet === 'account'}
          title={t('shared.receivingAccount')}
          accounts={accounts ?? []}
          selected={accountId}
          onPick={(a) => {
            setAccountId(a.id);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      </Desk>
    );

  return (
    <Desk
      title={t('shared.create')}
      onBack={() => router.back()}
      heading={head('shared.newTitle', 1, () => router.back())}
      float
      footer={
        <Button
          label={t('common.continue')}
          onPress={() => (name.trim() ? setStep('rules') : setUnnamed(true))}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('shared.appearance')}
        onPress={() => setSheet('look')}
        style={({ pressed }) => sink(pressed)}
      >
        <AccountHero
          mark={<FundDisc fund={draft} size={60} />}
          title={draft.name}
          subtitle={t('shared.appearanceHint')}
          trailing={<Icon name="palette" color={colors.hero.sub} size={20} />}
        />
      </Pressable>
      <TextField
        label={t('shared.name')}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setUnnamed(false);
        }}
        placeholder={t('shared.namePlaceholder')}
        maxLength={100}
        error={unnamed ? t('shared.errors.name') : undefined}
      />
      <TextField
        label={t('accounts.optional', { label: t('shared.description') })}
        value={description}
        onChangeText={setDescription}
        placeholder={t('shared.descriptionPlaceholder')}
        maxLength={500}
      />
      <TextField
        label={t('accounts.optional', { label: t('shared.targetIn', { currency }) })}
        value={goal}
        onChangeText={(v) => setGoal(sanitizeAmount(v, decimals))}
        placeholder={t('shared.noTarget')}
        keyboardType="decimal-pad"
      />

      <BottomSheet
        visible={sheet === 'look'}
        onClose={() => setSheet(null)}
        title={t('shared.appearanceTitle')}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 14 }}>
          {SHARED_LOOKS.map((l) => {
            const on = l.icon === look.icon;
            return (
              <Pressable
                key={l.icon}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={l.icon}
                onPress={() => {
                  setLook(l);
                  setSheet(null);
                }}
                style={({ pressed }) => ({
                  padding: 4,
                  borderRadius: 18,
                  borderWidth: 2,
                  borderColor: on ? colors.amber : 'transparent',
                  ...sink(pressed),
                })}
              >
                <FundMark fund={{ type: 'custom', ...l }} size={41} square />
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </Desk>
  );
}

/** One rule with its switch (design .switchRow). */
function Rule({
  title,
  text,
  value,
  onChange,
}: {
  title: string;
  text: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Pressable
      accessible={false}
      onPress={() => onChange(!value)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22 }}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
          {title}
        </AppText>
        <AppText variant="small" style={{ marginTop: 3 }}>
          {text}
        </AppText>
      </View>
      <Toggle label={title} value={value} onChange={onChange} />
    </Pressable>
  );
}

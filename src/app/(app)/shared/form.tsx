import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ListRow,
  Notice,
  PickerSheet,
  Screen,
  SelectField,
  TextField,
  Toggle,
} from '@/components/ui';
import { lookOf as accountLook, useAccounts, useStepBack } from '@/features/accounts';
import { InfoLine } from '@/features/accounts/ui';
import { FundMark } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { SHARED_LOOKS } from '@/features/shared';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { radius, useTheme } from '@/theme';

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
  const draft = { ...look, name: name.trim() || t('shared.appearance') };
  const yesNo = (v: boolean) => t(v ? 'shared.allowed' : 'shared.off');

  const summary = (
    <Panel style={{ paddingHorizontal: 18, marginTop: 12 }}>
      {description.trim() ? (
        <InfoLine first label={t('shared.description')} value={description.trim()} />
      ) : null}
      <InfoLine
        first={!description.trim()}
        label={t('shared.target')}
        value={target ? formatMoney(target, currency, lang) : t('shared.none')}
      />
      <InfoLine label={t('shared.receivingAccount')} value={account?.name ?? ''} />
      <InfoLine label={t('shared.refundsRule')} value={yesNo(refunds)} />
      <InfoLine label={t('shared.withdrawalsRule')} value={yesNo(withdrawals)} />
    </Panel>
  );

  if (step === 'created')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t('shared.viewFund')}
              onPress={() =>
                router.replace({ pathname: '/shared/[id]', params: { id: createdId ?? '' } })
              }
            />
            <Button kind="link" label={t('shared.allFunds')} onPress={() => router.back()} />
          </View>
        }
      >
        <View style={{ alignItems: 'center', paddingTop: 48, paddingBottom: 14 }}>
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
          <AppText variant="heading" center style={{ fontSize: 23, marginTop: 22 }}>
            {t('shared.createdTitle')}
          </AppText>
          <AppText center style={{ marginTop: 6 }}>
            {t('shared.createdText', { name: name.trim() })}
          </AppText>
        </View>
        {summary}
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
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('shared.openFund')} loading={busy} onPress={create} />
            <Button kind="link" label={t('shared.editDetails')} onPress={toDetails} />
          </View>
        }
      >
        <View style={{ alignItems: 'center', gap: 9, marginTop: 14 }}>
          <FundMark fund={{ type: 'custom', ...look }} size={60} />
          <AppText variant="heading" center style={{ fontSize: 21 }}>
            {name.trim()}
          </AppText>
        </View>
        {summary}
      </Desk>
    );
  }

  if (step === 'rules')
    return (
      <Desk
        title={t('shared.rulesTitle')}
        onBack={toDetails}
        footer={<Button label={t('shared.reviewTitle')} onPress={() => setStep('review')} />}
      >
        <SelectField
          label={t('shared.defaultAccount')}
          value={account?.name ?? t('accounts.choose')}
          leading={
            account ? <Token {...accountLook(account)} size={36} iconSize={20} /> : undefined
          }
          onPress={() => setSheet('account')}
        />
        <AppText variant="small" style={{ marginTop: 6 }}>
          {t('shared.defaultAccountHint')}
        </AppText>
        <View style={{ marginTop: 18 }}>
          <ListRow
            title={t('shared.allowRefunds')}
            subtitle={t('shared.allowRefundsDesc')}
            trailing={
              <Toggle label={t('shared.allowRefunds')} value={refunds} onChange={setRefunds} />
            }
            onPress={() => setRefunds(!refunds)}
          />
        </View>
        <Notice text={t('shared.refundLock')} />
        <View style={{ marginTop: 10 }}>
          <ListRow
            title={t('shared.allowWithdrawals')}
            subtitle={t('shared.allowWithdrawalsDesc')}
            trailing={
              <Toggle
                label={t('shared.allowWithdrawals')}
                value={withdrawals}
                onChange={setWithdrawals}
              />
            }
            onPress={() => setWithdrawals(!withdrawals)}
          />
        </View>
        <PickerSheet
          visible={sheet === 'account'}
          onClose={() => setSheet(null)}
          title={t('shared.receivingAccount')}
          items={accounts ?? []}
          keyOf={(a) => a.id}
          labelOf={(a) => a.name}
          subtitleOf={(a) => t(`accountTypes.${a.type}`)}
          leadingOf={(a) => <Token {...accountLook(a)} size={36} iconSize={20} />}
          selected={accountId}
          onPick={(a) => setAccountId(a.id)}
        />
      </Desk>
    );

  return (
    <Desk
      title={t('shared.newTitle')}
      onBack={() => router.back()}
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
        style={({ pressed }) => ({
          marginTop: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 13,
          padding: 12,
          borderRadius: radius.row,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <FundMark fund={{ type: 'custom', ...look }} size={46} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {draft.name}
          </AppText>
          <AppText variant="small">{t('shared.appearanceHint')}</AppText>
        </View>
        <Icon name="palette" color={colors.muted} size={21} />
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
      {unnamed ? (
        <View style={{ marginTop: 12 }}>
          <Notice kind="error" icon="warn" text={t('shared.errors.name')} />
        </View>
      ) : null}

      <BottomSheet
        visible={sheet === 'look'}
        onClose={() => setSheet(null)}
        title={t('shared.appearanceTitle')}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 6 }}>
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
                style={{
                  padding: 6,
                  borderRadius: 22,
                  borderWidth: 2,
                  borderColor: on ? colors.green : 'transparent',
                }}
              >
                <FundMark fund={{ type: 'custom', ...l }} size={64} />
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </Desk>
  );
}

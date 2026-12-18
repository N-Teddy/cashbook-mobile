import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AppText, Button, Heading, Screen, TextField } from '@/components/ui';
import { useAccount, useStepBack } from '@/features/accounts';
import { Identity, InfoLine } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { loadCurrencies, useLoad } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/** Reconcile balance (design aReconcile / aLess / aMore / aMatch / aAdjusted). */
export default function Reconcile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { account } = useAccount(id);
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [actual, setActual] = useState('');
  const [step, setStep] = useState<'enter' | 'compare' | 'done'>('enter');
  const toEnter = useCallback(() => setStep('enter'), []);
  useStepBack(step === 'compare', toEnter);

  if (!account)
    return (
      <Desk title={t('accounts.reconcile')} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const decimals = currencies?.find((c) => c.code === account.currency)?.decimals ?? 2;
  const recorded = Number(account.currentBalance ?? 0);
  const real = toAmount(actual || '0');
  const delta = real - recorded;
  const money = (v: number) => formatMoney(v, account.currency, lang);

  const adjust = async () => {
    const r = await submit(
      () => api.post('/accounts/{id}/reconcile', { params: { id }, body: { actualBalance: real } }),
      { quiet: true },
    );
    if (r.ok) setStep('done');
  };

  if (step === 'done' || (step === 'compare' && delta === 0))
    return (
      <Screen footer={<Button label={t('common.done')} onPress={() => router.back()} />}>
        <View style={{ alignItems: 'center', marginTop: 60, marginBottom: 6 }}>
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
        </View>
        <Heading
          center
          title={t(delta === 0 ? 'accounts.matchTitle' : 'accounts.adjustedTitle')}
          lead={
            delta === 0
              ? t('accounts.matchText', { name: account.name })
              : t('accounts.adjustedText', { name: account.name, amount: money(real) })
          }
        />
      </Screen>
    );

  if (step === 'compare') {
    const down = delta < 0;
    const tone = down ? colors.tints.rose : colors.tints.mint;
    return (
      <Desk
        title={t('accounts.reconcile')}
        onBack={toEnter}
        footer={<Button label={t('accounts.adjust')} loading={busy} onPress={adjust} />}
      >
        <AppText variant="bodyStrong" style={{ marginTop: 10 }}>
          {t(down ? 'accounts.less' : 'accounts.more')}
        </AppText>
        <View style={{ marginTop: 16, borderRadius: 22, padding: 20, backgroundColor: tone.bg }}>
          <AppText variant="label" style={{ color: tone.fg }}>
            {t(down ? 'accounts.decrease' : 'accounts.increase')}
          </AppText>
          <AppText
            variant="display"
            style={{ color: tone.fg, fontSize: 32, lineHeight: 42, marginTop: 4 }}
          >
            {money(Math.abs(delta))}
          </AppText>
        </View>
        <Panel style={{ paddingHorizontal: 18, marginTop: 16 }}>
          <InfoLine first label={t('accounts.recorded')} value={money(recorded)} />
          <InfoLine label={t('accounts.actual')} value={money(real)} />
        </Panel>
      </Desk>
    );
  }

  return (
    <Desk
      title={t('accounts.reconcile')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t('accounts.compare')}
          disabled={!actual}
          onPress={() => setStep('compare')}
        />
      }
    >
      <Panel style={{ padding: 14, marginTop: 10 }}>
        <Identity account={account} />
      </Panel>
      <Panel style={{ paddingHorizontal: 18, marginTop: 12 }}>
        <InfoLine first label={t('accounts.recorded')} value={money(recorded)} />
      </Panel>
      <TextField
        label={`${t('accounts.actual')} · ${account.currency}`}
        hint={t('accounts.actualHint')}
        value={actual}
        onChangeText={(v) => setActual(sanitizeAmount(v, decimals))}
        placeholder="0"
        keyboardType="decimal-pad"
        autoFocus
      />
    </Desk>
  );
}

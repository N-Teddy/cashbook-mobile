import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import type { AccountType } from '@/api';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, Heading, Screen, sink, TextField, TopBar } from '@/components/ui';
import { finishSetup, loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { AccountHero, Steps } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { toAmount } from '@/lib/format';
import { groupDigits, sanitizeAmount, ungroupDigits } from '@/lib/money';
import { useTheme } from '@/theme';

/** First account (design "account" / kind0–6), or one more (`more`, design "another"): type card, name, starting balance, phone or bank. */
export default function AccountDetails() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { type, more } = useLocalSearchParams<{ type: AccountType; more?: string }>();
  const { profile } = useActiveProfile();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy, fieldError } = useSubmit();
  const [name, setName] = useState(t(`accountNames.${type}`));
  const [balance, setBalance] = useState('');
  const [extra, setExtra] = useState('');

  const currency = profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals;

  const create = async () => {
    const r = await submit(
      () =>
        api.post('/accounts', {
          body: {
            name: name.trim(),
            type,
            currency,
            isDefault: !more,
            initialBalance: toAmount(balance || '0'),
            ...(type === 'momo' && extra.trim() ? { accountNumber: extra.trim() } : {}),
            ...(type === 'bank' && extra.trim() ? { institutionName: extra.trim() } : {}),
          },
        }),
      { inline: ['ERR_VALIDATION'] },
    );
    if (!r.ok) return;
    if (more) return finishSetup();
    router.replace({
      pathname: '/ready',
      params: { type, account: r.data.name, balance: balance || '0', currency },
    });
  };

  return (
    <Screen
      footer={
        <Button
          label={t(more ? 'accounts.add' : 'setup.createAccount')}
          loading={busy}
          disabled={!name.trim() || !profile}
          onPress={create}
        />
      }
    >
      <TopBar back right={more ? undefined : <Steps n={3} part={0.75} />} />
      <Heading
        title={t('setup.detailsTitle')}
        lead={t(more ? 'setup.moreDetailsLead' : 'setup.detailsLead', {
          name: profile?.name ?? '',
        })}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => ({ marginTop: 31, ...sink(pressed) })}
      >
        <AccountHero
          type={type}
          title={t(`accountTypes.${type}`)}
          subtitle={profile ? `${profile.name} · ${currency}` : ' '}
          trailing={<Icon name="down" color={colors.hero.sub} size={18} />}
        />
      </Pressable>
      <TextField
        label={t('setup.accountName')}
        value={name}
        onChangeText={setName}
        maxLength={60}
        error={fieldError('name')}
      />
      <TextField
        label={t('setup.startingBalance')}
        value={groupDigits(balance, lang)}
        onChangeText={(v) => setBalance(sanitizeAmount(ungroupDigits(v, lang), decimals ?? 2))}
        placeholder="0"
        keyboardType="decimal-pad"
        right={
          <AppText variant="label" tone="muted">
            {currency}
          </AppText>
        }
      />
      <AppText variant="small" style={{ marginTop: 9 }}>
        {fieldError('initialBalance') ?? t('setup.startingBalanceHint')}
      </AppText>
      {type === 'momo' && (
        <TextField
          label={t('setup.phoneOptional')}
          value={extra}
          onChangeText={setExtra}
          keyboardType="phone-pad"
          autoComplete="tel"
          error={fieldError('accountNumber')}
        />
      )}
      {type === 'bank' && (
        <TextField
          label={t('setup.bankOptional')}
          placeholder={t('setup.bankPlaceholder')}
          value={extra}
          onChangeText={setExtra}
          error={fieldError('institutionName')}
        />
      )}
    </Screen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { AccountType } from '@/api';
import { api } from '@/api';
import { AccountArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, Button, Heading, Screen, TextField, TopBar } from '@/components/ui';
import { artFor, loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { Steps } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { radius, useTheme } from '@/theme';

/** First account (design "account" / kind0–6): type row, name, starting balance, phone or bank. */
export default function AccountDetails() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { type } = useLocalSearchParams<{ type: AccountType }>();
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
            isDefault: true,
            initialBalance: toAmount(balance || '0'),
            ...(type === 'momo' && extra.trim() ? { accountNumber: extra.trim() } : {}),
            ...(type === 'bank' && extra.trim() ? { institutionName: extra.trim() } : {}),
          },
        }),
      { inline: ['ERR_VALIDATION'] },
    );
    if (r.ok)
      router.replace({
        pathname: '/ready',
        params: { account: r.data.name, balance: balance || '0', currency },
      });
  };

  return (
    <Screen
      footer={
        <Button
          label={t('setup.createAccount')}
          loading={busy}
          disabled={!name.trim() || !profile}
          onPress={create}
        />
      }
    >
      <TopBar back right={<Steps n={3} />} />
      <Heading
        title={t('setup.detailsTitle')}
        lead={t('setup.detailsLead', { name: profile?.name ?? '' })}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => ({
          marginTop: 22,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          padding: 12,
          borderRadius: radius.row,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <AccountArt name={artFor(type)} size={50} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">{t(`accountTypes.${type}`)}</AppText>
          <AppText variant="small">{profile ? `${profile.name} · ${currency}` : ' '}</AppText>
        </View>
        <Icon name="down" color={colors.muted} size={18} />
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
        value={balance}
        onChangeText={(v) => setBalance(sanitizeAmount(v, decimals ?? 2))}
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

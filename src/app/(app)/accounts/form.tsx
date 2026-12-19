import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type AccountType, api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, ListRow, Notice, TextField, Toggle } from '@/components/ui';
import {
  ACCOUNT_ICONS,
  lookOf,
  providerKey,
  TINTS,
  useAccount,
  useAccounts,
} from '@/features/accounts';
import { IconChoice, Swatch } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Token } from '@/features/home/ui';
import { loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { radius, useTheme } from '@/theme';

/** New account (?type=) or Edit account (?id=) (design aEdit / aPersonalize / aNewDefault). */
export default function AccountForm() {
  const { id, type: newType } = useLocalSearchParams<{ id?: string; type?: AccountType }>();
  return id ? <EditLoader id={id} /> : <Editor type={newType ?? 'cash'} />;
}

function EditLoader({ id }: { id: string }) {
  const { account } = useAccount(id);
  return account ? <Editor type={account.type} account={account} /> : null;
}

function Editor({
  type,
  account,
}: {
  type: AccountType;
  account?: NonNullable<ReturnType<typeof useAccount>['account']>;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { accounts } = useAccounts();
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy, fieldError } = useSubmit();
  const [name, setName] = useState(account?.name ?? t(`accountNames.${type}`));
  const [balance, setBalance] = useState('');
  const [provider, setProvider] = useState(account?.institutionName ?? '');
  const [number, setNumber] = useState(account?.accountNumber ?? '');
  const [notes, setNotes] = useState(account?.notes ?? '');
  const [makeDefault, setMakeDefault] = useState(false);
  const [color, setColor] = useState(account?.color ?? null);
  const [icon, setIcon] = useState(account?.icon ?? null);
  const [styling, setStyling] = useState(false);

  const currency = account?.currency ?? profile?.currency ?? '';
  const decimals = currencies?.find((c) => c.code === currency)?.decimals ?? 2;
  const first = !account && accounts?.length === 0;
  const look = lookOf({ type, icon, color });

  // The first account is always the default; the API enforces it too.
  useEffect(() => {
    if (first) setMakeDefault(true);
  }, [first]);

  const save = async () => {
    const common = {
      name: name.trim(),
      institutionName: provider.trim(),
      accountNumber: number.trim(),
      notes: notes.trim(),
      ...(icon ? { icon } : {}),
      ...(color ? { color } : {}),
      ...(makeDefault ? { isDefault: true } : {}),
    };
    const r = account
      ? await submit(
          () => api.patch('/accounts/{id}', { params: { id: account.id }, body: common }),
          { inline: ['ERR_VALIDATION'] },
        )
      : await submit(
          () =>
            api.post('/accounts', {
              body: { ...common, type, currency, initialBalance: toAmount(balance || '0') },
            }),
          { inline: ['ERR_VALIDATION'], quiet: true },
        );
    if (!r.ok) return;
    if (account) router.back();
    else {
      router.dismissAll();
      router.push({ pathname: '/accounts/created', params: { id: r.data.id } });
    }
  };

  return (
    <Desk
      title={t(account ? 'accounts.editTitle' : 'accounts.newTitle')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t(account ? 'accounts.save' : 'accounts.create')}
          loading={busy}
          disabled={!name.trim() || !currency}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('accounts.appearance')}
        onPress={() => setStyling(true)}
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
        <Token icon={look.icon} tint={look.tint} size={46} iconSize={23} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">{t(`accountTypes.${type}`)}</AppText>
          <AppText variant="small">{t('accounts.appearanceHint')}</AppText>
        </View>
        <Icon name="palette" color={colors.muted} size={21} />
      </Pressable>
      <TextField
        label={t('accounts.name')}
        value={name}
        onChangeText={setName}
        maxLength={100}
        error={fieldError('name')}
      />
      {!account && (
        <>
          <TextField
            label={`${t('accounts.opening')} · ${currency}`}
            value={balance}
            onChangeText={(v) => setBalance(sanitizeAmount(v, decimals))}
            placeholder="0"
            keyboardType="decimal-pad"
            error={fieldError('initialBalance')}
          />
          <AppText variant="small" style={{ marginTop: 8 }}>
            {t('accounts.openingHint')}
          </AppText>
        </>
      )}
      <TextField
        label={t('accounts.optional', { label: t(providerKey(type)) })}
        value={provider}
        onChangeText={setProvider}
        maxLength={100}
        error={fieldError('institutionName')}
      />
      {type !== 'cash' && (
        <TextField
          label={t('accounts.reference')}
          hint={t('accounts.referenceHint')}
          value={number}
          onChangeText={(v) => setNumber(v.replace(/\D/g, '').slice(-4))}
          keyboardType="number-pad"
          placeholder="1234"
          error={fieldError('accountNumber')}
        />
      )}
      <TextField
        label={t('accounts.optional', { label: t('accounts.notes') })}
        value={notes}
        onChangeText={setNotes}
        maxLength={500}
        multiline
        error={fieldError('notes')}
      />
      <View style={{ marginTop: 22 }}>
        {first ? (
          <Notice text={t('accounts.firstDefault')} icon="star" />
        ) : account?.isDefault ? (
          <Notice text={t('accounts.isDefault')} icon="star" />
        ) : (
          <ListRow
            title={t('accounts.makeDefault')}
            subtitle={t('accounts.confirm.defaultText')}
            trailing={
              <Toggle
                label={t('accounts.makeDefault')}
                value={makeDefault}
                onChange={setMakeDefault}
              />
            }
            onPress={() => setMakeDefault(!makeDefault)}
          />
        )}
      </View>

      <BottomSheet
        visible={styling}
        onClose={() => setStyling(false)}
        title={t('accounts.appearance')}
      >
        <AppText variant="label" style={{ marginBottom: 12 }}>
          {t('accounts.colour')}
        </AppText>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {TINTS.map((tint) => (
            <Swatch key={tint} tint={tint} on={look.tint === tint} onPress={() => setColor(tint)} />
          ))}
        </View>
        <AppText variant="label" style={{ marginTop: 24, marginBottom: 12 }}>
          {t('accounts.icon')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {ACCOUNT_ICONS.map((name) => (
            <IconChoice
              key={name}
              name={name}
              tint={look.tint}
              on={look.icon === name}
              onPress={() => setIcon(name)}
            />
          ))}
        </View>
        <View style={{ marginTop: 24 }}>
          <Button label={t('common.done')} onPress={() => setStyling(false)} />
        </View>
      </BottomSheet>
    </Desk>
  );
}

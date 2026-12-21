import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type AccountType, api } from '@/api';
import { AccountArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, Notice, sink, TextField, Toggle } from '@/components/ui';
import {
  ACCOUNT_ICONS,
  ADD_STEPS,
  lookOf,
  providerKey,
  TINTS,
  useAccount,
  useAccounts,
} from '@/features/accounts';
import { AccountDisc, AccountStamp, IconChoice, Swatch } from '@/features/accounts/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { PersonConfirm } from '@/features/people/ui';
import { ACCOUNT_KINDS, loadCurrencies, useActiveProfile, useLoad } from '@/features/profiles';
import { AccountHero, Ring } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { toAmount } from '@/lib/format';
import { groupDigits, sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/** New account (?type=) or Edit account (?id=) (design aEdit / aPersonalize / aNewDefault). */
export default function AccountForm() {
  const { id, type: newType } = useLocalSearchParams<{ id?: string; type?: AccountType }>();
  return id ? <EditLoader id={id} /> : <Editor type={newType ?? 'cash'} />;
}

function EditLoader({ id }: { id: string }) {
  const { account } = useAccount(id);
  return account ? <Editor type={account.type} account={account} /> : null;
}

/** The six account types are pictures, the other icons are drawn as they are. */
const pictureOf = (icon: string) => {
  const art = ACCOUNT_KINDS.find((k) => k.art === icon)?.art;
  return art && <AccountArt name={art} size={38} />;
};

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
  const [asking, setAsking] = useState(false);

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
    setAsking(false);
    if (!r.ok) return;
    if (account) router.back();
    else {
      router.dismissAll();
      router.push({ pathname: '/accounts/created', params: { id: r.data.id } });
    }
  };

  const back = () => router.back();
  return (
    <Desk
      title={t('accounts.editTitle')}
      onBack={back}
      heading={
        account ? undefined : (
          <FlowHead title={t('accounts.newTitle')} steps={ADD_STEPS} n={2} onBack={back} />
        )
      }
      float
      footer={
        <Button
          label={t(account ? 'accounts.save' : 'accounts.create')}
          loading={busy}
          disabled={!name.trim() || !currency}
          onPress={() => (makeDefault && !first ? setAsking(true) : save())}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('accounts.appearance')}
        onPress={() => setStyling(true)}
        style={({ pressed }) => ({ marginTop: account ? 10 : 0, ...sink(pressed) })}
      >
        <AccountHero
          type={type}
          mark={<AccountDisc account={{ type, icon, color }} size={60} />}
          title={name.trim() || t(`accountTypes.${type}`)}
          subtitle={t(`accountTypes.${type}`)}
          trailing={<Icon name="palette" color={colors.hero.sub} size={20} />}
        />
      </Pressable>
      <TextField
        label={t('accounts.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('accounts.namePlaceholder')}
        maxLength={100}
        error={fieldError('name')}
      />
      {!account && (
        <TextField
          label={`${t('accounts.opening')} · ${currency}`}
          value={groupDigits(balance)}
          onChangeText={(v) => setBalance(sanitizeAmount(v.replace(/,/g, ''), decimals))}
          placeholder="0"
          keyboardType="decimal-pad"
          error={fieldError('initialBalance')}
        />
      )}
      {type !== 'cash' || account?.institutionName ? (
        <TextField
          label={t('accounts.optional', { label: t(providerKey(type)) })}
          value={provider}
          onChangeText={setProvider}
          placeholder={t('accounts.providerPlaceholder')}
          maxLength={100}
          error={fieldError('institutionName')}
        />
      ) : null}
      {type !== 'cash' && (
        <TextField
          label={t('accounts.optional', { label: t('accounts.reference') })}
          hint={t('accounts.referenceHint')}
          value={number}
          onChangeText={(v) => setNumber(v.replace(/\D/g, '').slice(-4))}
          keyboardType="number-pad"
          placeholder="1234"
          error={fieldError('accountNumber')}
        />
      )}
      {first ? (
        <Notice text={t('accounts.firstDefault')} />
      ) : account?.isDefault ? (
        <Notice text={t('accounts.isDefault')} />
      ) : (
        <Pressable
          accessible={false}
          onPress={() => setMakeDefault(!makeDefault)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 22,
            marginBottom: 2,
          }}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
              {t('accounts.makeDefault')}
            </AppText>
            <AppText variant="small" style={{ marginTop: 3 }}>
              {t('accounts.makeDefaultHint')}
            </AppText>
          </View>
          <Toggle label={t('accounts.makeDefault')} value={makeDefault} onChange={setMakeDefault} />
        </Pressable>
      )}
      <TextField
        label={t('accounts.optional', { label: t('accounts.notes') })}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('tx.notePlaceholder')}
        maxLength={500}
        multiline
        error={fieldError('notes')}
      />

      <PersonConfirm
        visible={asking}
        icon="star"
        tint="gold"
        title={t('accounts.confirm.newDefaultTitle', { name: name.trim() })}
        text={t('accounts.confirm.newDefaultText')}
        action={t('accounts.confirm.newDefaultAction')}
        busy={busy}
        onConfirm={save}
        onClose={() => setAsking(false)}
      />
      <BottomSheet
        visible={styling}
        onClose={() => setStyling(false)}
        title={t('accounts.appearance')}
      >
        <View style={{ alignItems: 'center', gap: 20, marginTop: 20, marginBottom: 30 }}>
          <Ring color={colors.hero.stitch} gap={5}>
            <AccountStamp account={{ type, icon, color }} size={84} />
          </Ring>
          <AppText variant="heading" center numberOfLines={1} style={{ fontSize: 20 }}>
            {name.trim() || t(`accountTypes.${type}`)}
          </AppText>
        </View>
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
          {ACCOUNT_ICONS.map((x) => (
            <IconChoice
              key={x}
              name={x}
              picture={pictureOf(x)}
              on={look.icon === x}
              onPress={() => setIcon(x)}
            />
          ))}
        </View>
        <Button label={t('common.done')} onPress={() => setStyling(false)} />
      </BottomSheet>
    </Desk>
  );
}

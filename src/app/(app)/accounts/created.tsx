import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Heading, Screen } from '@/components/ui';
import { lookOf, useAccount } from '@/features/accounts';
import { InfoLine } from '@/features/accounts/ui';
import { Panel, Token } from '@/features/home/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Account created (design aCreated): summary, then the account or the list. */
export default function Created() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { account } = useAccount(id);
  if (!account) return <Screen>{null}</Screen>;
  const look = lookOf(account);
  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          <Button
            label={t('accounts.view')}
            onPress={() => router.replace({ pathname: '/accounts/[id]', params: { id } })}
          />
          <Button
            kind="secondary"
            label={t('accounts.allAccounts')}
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <View style={{ alignItems: 'center', marginTop: 50, marginBottom: 6 }}>
        <Token icon={look.icon} tint={look.tint} size={84} iconSize={40} round />
      </View>
      <Heading
        center
        title={t('accounts.createdTitle')}
        lead={t('accounts.createdText', { name: account.name })}
      />
      <Panel style={{ paddingHorizontal: 18, marginTop: 26 }}>
        <InfoLine first label={t('accounts.type')} value={t(`accountTypes.${account.type}`)} />
        <InfoLine
          label={t('accounts.opening')}
          value={formatMoney(Number(account.currentBalance ?? 0), account.currency, lang)}
        />
        <InfoLine
          label={t('accounts.default')}
          value={t(account.isDefault ? 'accounts.yes' : 'accounts.no')}
        />
      </Panel>
    </Screen>
  );
}

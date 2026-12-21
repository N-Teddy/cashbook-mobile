import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui';
import { kindLine, useAccount } from '@/features/accounts';
import { AccountDisc, DefaultBadge } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { Line } from '@/features/people/ui';
import { AccountHero } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';

/** Account information (design aInfo). */
export default function AccountInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { account } = useAccount(id);
  return (
    <Desk
      title={t('accounts.info')}
      onBack={() => router.back()}
      float
      footer={
        account && !account.archivedAt ? (
          <Button
            label={t('accounts.edit')}
            onPress={() => router.push({ pathname: '/accounts/form', params: { id } })}
          />
        ) : undefined
      }
    >
      {account && (
        <>
          <View style={{ marginTop: 10, marginBottom: 22 }}>
            <AccountHero
              type={account.type}
              mark={<AccountDisc account={account} size={60} />}
              title={account.name}
              subtitle={kindLine(account, t)}
              trailing={account.isDefault ? <DefaultBadge onHero /> : null}
            />
          </View>
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            <Line first label={t('accounts.type')} value={t(`accountTypes.${account.type}`)} />
            <Line label={t('accounts.currency')} value={account.currency} />
            <Line
              label={t('accounts.status')}
              value={t(
                account.archivedAt
                  ? 'accounts.archivedStatus'
                  : account.isDefault
                    ? 'accounts.default'
                    : 'accounts.active',
              )}
            />
            {account.institutionName ? (
              <Line label={t('accounts.providerLabel')} value={account.institutionName} />
            ) : null}
            {account.accountNumber ? (
              <Line
                label={t('accounts.reference')}
                value={`•••• ${account.accountNumber.slice(-4)}`}
              />
            ) : null}
            <Line label={t('accounts.notes')} value={account.notes || t('accounts.none')} />
          </Panel>
        </>
      )}
    </Desk>
  );
}

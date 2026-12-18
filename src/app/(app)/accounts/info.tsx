import { router, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/ui';
import { useAccount } from '@/features/accounts';
import { Identity, InfoLine } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { useI18n } from '@/i18n';

/** Account information (design aInfo). */
export default function AccountInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { account } = useAccount(id);
  const none = t('accounts.notSet');
  return (
    <Desk
      title={t('accounts.info')}
      onBack={() => router.back()}
      footer={
        account ? (
          <Button
            kind="secondary"
            icon="edit"
            label={t('accounts.edit')}
            onPress={() => router.push({ pathname: '/accounts/form', params: { id } })}
          />
        ) : undefined
      }
    >
      {account && (
        <>
          <Panel style={{ padding: 14, marginTop: 10 }}>
            <Identity account={account} />
          </Panel>
          <Panel style={{ paddingHorizontal: 18, marginTop: 12 }}>
            <InfoLine first label={t('accounts.type')} value={t(`accountTypes.${account.type}`)} />
            <InfoLine label={t('accounts.currency')} value={account.currency} />
            <InfoLine
              label={t('accounts.status')}
              value={t(account.archivedAt ? 'accounts.archivedStatus' : 'accounts.active')}
            />
            <InfoLine
              label={t('accounts.default')}
              value={t(account.isDefault ? 'accounts.yes' : 'accounts.no')}
            />
            <InfoLine label={t('accounts.providerLabel')} value={account.institutionName || none} />
            {account.type !== 'cash' && (
              <InfoLine
                label={t('accounts.reference')}
                value={account.accountNumber ? `•••• ${account.accountNumber}` : none}
              />
            )}
            <InfoLine label={t('accounts.notes')} value={account.notes || none} />
          </Panel>
        </>
      )}
    </Desk>
  );
}

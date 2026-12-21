import { router } from 'expo-router';
import { AppText } from '@/components/ui';
import { ADD_STEPS } from '@/features/accounts';
import { Desk, FlowHead } from '@/features/home/desk';
import { AccountKinds } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';

/** Add account, step 1 (design aType): where the money is kept. */
export default function ChooseType() {
  const { t } = useI18n();
  const back = () => router.back();
  return (
    <Desk
      title={t('accounts.add')}
      onBack={back}
      heading={<FlowHead title={t('accounts.addTitle')} steps={ADD_STEPS} n={1} onBack={back} />}
    >
      <AppText style={{ marginBottom: 16 }}>{t('accounts.chooseLead')}</AppText>
      <AccountKinds
        onPick={(type) => router.push({ pathname: '/accounts/form', params: { type } })}
      />
    </Desk>
  );
}

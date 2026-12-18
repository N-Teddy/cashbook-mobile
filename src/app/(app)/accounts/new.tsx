import { router } from 'expo-router';
import { AccountArt } from '@/art';
import { AppText, ListRow } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { useI18n } from '@/i18n';

/** Add account, step 1 (design aType): where the money is kept. */
export default function ChooseType() {
  const { t } = useI18n();
  return (
    <Desk title={t('accounts.add')} onBack={() => router.back()}>
      <AppText style={{ marginBottom: 14 }}>{t('accounts.chooseLead')}</AppText>
      {ACCOUNT_KINDS.map((k) => (
        <ListRow
          key={k.type}
          title={t(`accountTypes.${k.type}`)}
          subtitle={t(`accounts.kindHint.${k.type}`)}
          leading={<AccountArt name={k.art} size={46} />}
          onPress={() => router.push({ pathname: '/accounts/form', params: { type: k.type } })}
        />
      ))}
    </Desk>
  );
}

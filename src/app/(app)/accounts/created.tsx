import { useLocalSearchParams } from 'expo-router';
import { AccountArt, SpotArt, StandArt } from '@/art';
import { ListOutline, Screen } from '@/components/ui';
import { lookOf, useAccount } from '@/features/accounts';
import { Outcome } from '@/features/accounts/ui';
import { Line } from '@/features/people/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Account created (design aCreated): summary, then the account or the list. */
export default function Created() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { account } = useAccount(id);
  if (!account)
    return (
      <Screen>
        <ListOutline />
      </Screen>
    );
  const art = ACCOUNT_KINDS.find((k) => k.art === lookOf(account).icon)?.art;
  return (
    <Outcome
      id={id}
      art={
        art ? (
          <StandArt>
            <AccountArt name={art} size={108} />
          </StandArt>
        ) : (
          <SpotArt name="jar" size="done" />
        )
      }
      title={t('accounts.createdTitle')}
      text={t('accounts.createdText', { name: account.name })}
    >
      <Line first label={t('accounts.type')} value={t(`accountTypes.${account.type}`)} />
      <Line
        label={t('accounts.opening')}
        value={formatMoney(Number(account.currentBalance ?? 0), account.currency, lang)}
      />
      <Line
        label={t('accounts.default')}
        value={t(account.isDefault ? 'accounts.yes' : 'accounts.no')}
      />
    </Outcome>
  );
}

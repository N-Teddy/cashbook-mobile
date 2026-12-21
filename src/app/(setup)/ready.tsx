import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import type { AccountType } from '@/api';
import { SpotArt } from '@/art';
import { AppText, Button, Heading, Screen } from '@/components/ui';
import { finishSetup, useActiveProfile } from '@/features/profiles';
import { AccountHero, DashedLine } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatMoney, toAmount } from '@/lib/format';
import { fontFamily, useTheme } from '@/theme';

/** Setup done (design "ready"): the new account, then Home or one more account. */
export default function Ready() {
  const { t, lang } = useI18n();
  const { hero } = useTheme().colors;
  const { type, account, balance, currency } = useLocalSearchParams<{
    type: AccountType;
    account: string;
    balance: string;
    currency: string;
  }>();
  const { profile } = useActiveProfile();
  const kind = t(`accountTypes.${type}`);

  return (
    <Screen
      footer={
        <>
          <Button label={t('setup.goHome')} onPress={finishSetup} />
          <Button
            kind="link"
            label={t('setup.addAnother')}
            onPress={() => router.push({ pathname: '/account-type', params: { more: '1' } })}
          />
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <SpotArt name="book" size="center" />
        <Heading center title={t('setup.readyTitle')} lead={t('setup.readyLead')} />
        <View style={{ marginTop: 26 }}>
          <AccountHero
            type={type}
            title={account}
            subtitle={profile ? `${profile.name} · ${kind}` : kind}
          >
            <View
              style={{
                marginTop: 13,
                paddingTop: 12,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 12,
              }}
            >
              <DashedLine color={hero.stitch} />
              <AppText variant="small" style={{ color: hero.sub, fontSize: 14 }}>
                {t('setup.startingBalance')}
              </AppText>
              <AppText
                variant="heading"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  flexShrink: 1,
                  color: hero.amount,
                  fontSize: 21,
                  fontFamily: fontFamily(800),
                }}
              >
                {formatMoney(toAmount(balance), currency, lang)}
              </AppText>
            </View>
          </AccountHero>
        </View>
      </View>
    </Screen>
  );
}

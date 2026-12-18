import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { AppText, Badge, Button, Heading, Screen } from '@/components/ui';
import { resetDraft, useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney, toAmount } from '@/lib/format';
import { setNeedsAccount } from '@/session';
import { useTheme } from '@/theme';

/** Setup done (design "ready"): summary, then Home. */
export default function Ready() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { account, balance, currency } = useLocalSearchParams<{
    account: string;
    balance: string;
    currency: string;
  }>();
  const { profile } = useActiveProfile();

  const rows: [string, string][] = [
    [t('setup.summaryProfile'), profile?.name ?? ''],
    [t('setup.summaryAccount'), account],
    [t('setup.startingBalance'), formatMoney(toAmount(balance), currency, lang)],
  ];

  return (
    <Screen
      footer={
        <Button
          label={t('setup.goHome')}
          onPress={() => {
            resetDraft();
            // Leaving setup: the guard swaps the setup group for Home.
            setNeedsAccount(false);
          }}
        />
      }
    >
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Badge icon="check" center large />
        <Heading center title={t('setup.readyTitle')} lead={t('setup.readyLead')} />
        <View
          style={{
            marginTop: 30,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: colors.paper,
            paddingHorizontal: 18,
          }}
        >
          {rows.map(([label, value], i) => (
            <View
              key={label}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: 12,
                paddingVertical: 15,
                borderTopWidth: i ? 1 : 0,
                borderColor: colors.line,
              }}
            >
              <AppText>{label}</AppText>
              <AppText variant="bodyStrong" style={{ flexShrink: 1 }} numberOfLines={1}>
                {value}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

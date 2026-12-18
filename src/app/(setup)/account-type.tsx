import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AccountArt } from '@/art';
import { AppText, Heading, Screen, TopBar } from '@/components/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { Steps } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';

/** Setup step 3 (design "type"): a grid of the seven account kinds. */
export default function AccountType() {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Screen>
      <TopBar back right={<Steps n={3} />} />
      <Heading title={t('setup.typeTitle')} lead={t('setup.typeLead')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
        {ACCOUNT_KINDS.map(({ type, art }) => (
          <Pressable
            key={type}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/account', params: { type } })}
            style={({ pressed }) => ({
              width: '48%',
              flexGrow: 1,
              minHeight: 128,
              padding: 14,
              gap: 8,
              borderRadius: radius.row,
              borderWidth: 1,
              borderColor: pressed ? colors.pressedBorder : colors.line,
              backgroundColor: pressed ? colors.pressedBg : colors.paper,
              justifyContent: 'space-between',
            })}
          >
            <AccountArt name={art} size={62} />
            <AppText variant="bodyStrong">{t(`accountTypes.${type}`)}</AppText>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

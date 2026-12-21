import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AccountArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, Heading, Screen, TopBar } from '@/components/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { DashedLine, Steps } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Setup step 3 (design "type"), or one more account from the last screen (`more`, design "add"). */
export default function AccountType() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { more } = useLocalSearchParams<{ more?: string }>();
  return (
    <Screen>
      <TopBar back right={more ? undefined : <Steps n={3} part={0.35} />} />
      <Heading
        title={t(more ? 'setup.moreTitle' : 'setup.typeTitle')}
        lead={t(more ? 'setup.moreLead' : 'setup.typeLead')}
      />
      <View
        style={{
          marginTop: 26,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 22,
          backgroundColor: colors.paper,
          overflow: 'hidden',
        }}
      >
        {ACCOUNT_KINDS.map(({ type, art }, i) => (
          <Pressable
            key={type}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/account', params: { type, more } })}
            style={({ pressed }) => ({
              minHeight: 70,
              paddingVertical: 9,
              paddingLeft: 11,
              paddingRight: 15,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 13,
              backgroundColor: pressed ? colors.pressedBg : 'transparent',
            })}
          >
            {i > 0 && <DashedLine color={colors.line} />}
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: i % 2 ? colors.stage.sun : colors.stage.mint,
              }}
            >
              <AccountArt name={art} size={42} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong">{t(`accountTypes.${type}`)}</AppText>
              <AppText variant="small">{t(`accounts.kindHint.${type}`)}</AppText>
            </View>
            <Icon name="next" color={colors.placeholder} size={17} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

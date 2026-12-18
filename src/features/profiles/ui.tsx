import type { ReactNode } from 'react';
import { Image, View } from 'react-native';
import type { Profile } from '@/api';
import { AppText, Heading, PinDots, PinPad, Screen, Tile, TopBar } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** "Step 2 of 3" with a progress bar (design .steps), on the right of the setup top bars. */
export function Steps({ n }: { n: 1 | 2 | 3 }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
      <AppText variant="label" tone="muted">
        {t('setup.step', { n })}
      </AppText>
      <View style={{ width: 76, height: 5, borderRadius: 8, backgroundColor: colors.line }}>
        <View
          style={{
            width: (76 * n) / 3,
            height: 5,
            borderRadius: 8,
            backgroundColor: colors.credit,
          }}
        />
      </View>
    </View>
  );
}

/** Profile photo, or the design's home tile (a warm bag tile for non-default profiles). */
export function Avatar({ profile, size = 50 }: { profile?: Profile | null; size?: number }) {
  if (profile?.avatarUrl)
    return (
      <Image
        source={{ uri: profile.avatarUrl }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  const other = !!profile && !profile.isDefault;
  return (
    <Tile icon={other ? 'bag' : 'home'} shade={other ? 'tileWarm' : 'tile'} size={size} round />
  );
}

/**
 * PIN screen shell (design pin()): top bar, centred heading over the dots, one line below them
 * (error or "Use 6 digits"), the keypad and a footer link.
 */
export function PinScreen({
  back,
  right,
  top,
  title,
  lead,
  value,
  length,
  error,
  below,
  onChange,
  onBiometric,
  footer,
}: {
  back?: boolean | (() => void);
  right?: ReactNode;
  top?: ReactNode;
  title: string;
  lead: ReactNode;
  value: string;
  length: number;
  error?: boolean;
  below?: ReactNode;
  onChange: (v: string) => void;
  onBiometric?: () => void;
  footer: ReactNode;
}) {
  return (
    <Screen footer={footer}>
      <TopBar back={back} right={right} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 }}>
        {top}
        <Heading title={title} lead={lead} center />
        <View style={{ marginTop: 14 }}>
          <PinDots length={length} filled={error ? length : value.length} error={error} />
        </View>
        <View style={{ minHeight: 26, alignItems: 'center' }}>{below}</View>
      </View>
      <PinPad value={value} length={length} onChange={onChange} onBiometric={onBiometric} />
    </Screen>
  );
}

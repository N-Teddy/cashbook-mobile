import { type ReactNode, useState } from 'react';
import {
  Image,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { AccountType, Profile } from '@/api';
import { AccountArt, FaceArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, DashedLine, Heading, PinDots, PinPad, Screen, TopBar } from '@/components/ui';
import { type TKey, useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';
import { ACCOUNT_KINDS, artFor } from './index';

export { DashedLine };

const PHASES = ['setup.phaseProfile', 'setup.phaseSecurity', 'setup.phaseAccount'] as const;

type Phases = readonly TKey[];

/**
 * Setup progress (design .steps): the phase's name and one segment per phase. `part` is how far
 * into the phase the screen is, so the bar is never full before the end.
 */
export function Steps({
  n,
  part = 0.5,
  phases = PHASES,
}: {
  n: 1 | 2 | 3 | 4;
  part?: number;
  phases?: Phases;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const phase = t(phases[n - 1]);
  return (
    <View
      accessible
      accessibilityLabel={t('setup.step', { n, of: phases.length, phase })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}
    >
      <AppText variant="label" tone="muted" style={{ fontSize: 13 }}>
        {phase}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {phases.map((key, i) => (
          <View
            key={key}
            style={{
              width: 30,
              height: 5,
              borderRadius: 8,
              overflow: 'hidden',
              backgroundColor: colors.line,
            }}
          >
            <View
              style={{
                width: 30 * (i + 1 < n ? 1 : i + 1 === n ? part : 0),
                height: 5,
                backgroundColor: colors.step,
              }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

/** Dashed ring around a round mark; like a CSS outline it takes no room (design outline: dashed). */
export function Ring({
  color,
  gap = 3,
  children,
}: {
  color: string;
  gap?: number;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        margin: -(gap + 1.4),
        padding: gap,
        borderRadius: 999,
        borderWidth: 1.4,
        borderStyle: 'dashed',
        borderColor: color,
      }}
    >
      {children}
    </View>
  );
}

/** Green stitched card on a darker edge (design .acctHero, .toolHome). */
export function HeroPanel({
  round = radius.row,
  stitch,
  style,
  children,
}: {
  round?: number;
  stitch?: string;
  /** Around the content. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { hero } = useTheme().colors;
  // A panel can grow (the fund breakdown), and a % sized Svg keeps its first height.
  const [size, setSize] = useState<{ width: number; height: number }>();
  return (
    // The darker strip showing under the card is the design's solid 4px shadow.
    <View style={{ borderRadius: round, paddingBottom: 4, backgroundColor: hero.edge }}>
      <View
        onLayout={(e) => setSize(e.nativeEvent.layout)}
        style={{ borderRadius: round, overflow: 'hidden' }}
      >
        {/* No padding on this parent: an absolute child's 100% leaves the padding out. */}
        <Svg
          style={StyleSheet.absoluteFill}
          width={size?.width ?? '100%'}
          height={size?.height ?? '100%'}
        >
          <Defs>
            <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={hero.from} />
              <Stop offset="1" stopColor={hero.to} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#hero)" />
        </Svg>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 6,
            bottom: 6,
            left: 6,
            right: 6,
            borderWidth: 1.4,
            borderStyle: 'dashed',
            borderColor: stitch ?? hero.stitch,
            borderRadius: round - 5,
          }}
        />
        <View style={style}>{children}</View>
      </View>
    </View>
  );
}

/** The green account card of setup (design .acctHero): picture, two lines, and what follows them. */
export function AccountHero({
  type,
  mark,
  title,
  subtitle,
  trailing,
  children,
}: {
  type?: AccountType;
  /** Drawn in place of the type's picture: an account that chose its own icon. */
  mark?: ReactNode;
  title: string;
  subtitle: string;
  trailing?: ReactNode;
  children?: ReactNode;
}) {
  const { hero } = useTheme().colors;
  return (
    <HeroPanel
      style={{
        minHeight: 85,
        justifyContent: 'center',
        paddingTop: children ? 17 : 12,
        paddingBottom: 12,
        paddingLeft: 16,
        paddingRight: 20,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {mark ?? (
          <View style={{ borderRadius: 30, backgroundColor: hero.stage }}>
            <AccountArt name={artFor(type ?? 'cash')} size={60} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ color: hero.fg, fontSize: 17 }}>
            {title}
          </AppText>
          <AppText
            variant="small"
            numberOfLines={1}
            style={{ color: hero.sub, fontSize: 14, marginTop: 2 }}
          >
            {subtitle}
          </AppText>
        </View>
        {trailing}
      </View>
      {children}
    </HeroPanel>
  );
}

/** One figure at the foot of an AccountHero, under a stitched line (design .acctHero.ready > div). */
export function HeroFigure({
  label,
  value,
  chip,
}: {
  label: string;
  value: string;
  /** Words in place of an amount, in a stitched pill (design .tpAsk). */
  chip?: boolean;
}) {
  const { hero } = useTheme().colors;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 10,
        marginTop: 18,
        paddingTop: 12,
        paddingBottom: 9,
      }}
    >
      <DashedLine color="#ffffff3d" />
      <AppText variant="small" style={{ color: hero.sub, fontSize: 13 }}>
        {label}
      </AppText>
      {chip ? (
        <View
          style={{
            marginVertical: -1,
            paddingVertical: 3,
            paddingHorizontal: 10,
            borderRadius: 12,
            borderWidth: 1.4,
            borderStyle: 'dashed',
            borderColor: '#ffdf8699',
          }}
        >
          <AppText variant="label" style={{ color: '#ffdf86', fontSize: 13 }}>
            {value}
          </AppText>
        </View>
      ) : (
        <AppText
          variant="bodyStrong"
          style={{ color: '#ffd98a', fontSize: 20, fontVariant: ['tabular-nums'] }}
        >
          {value}
        </AppText>
      )}
    </View>
  );
}

/** Where the money is kept, one row per account type (design .kinds). */
export function AccountKinds({ onPick }: { onPick: (type: AccountType) => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View
      style={{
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
          onPress={() => onPick(type)}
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
  );
}

/** Country flag at the design's 27px (.flag). */
export function Flag({ emoji }: { emoji: string }) {
  return <AppText style={{ fontSize: 27, lineHeight: 33 }}>{emoji}</AppText>;
}

/** Profile photo, or the design's face: a house for the default profile, a stall for the others. */
export function Avatar({ profile, size = 50 }: { profile?: Profile | null; size?: number }) {
  if (profile?.avatarUrl)
    return (
      <Image
        source={{ uri: profile.avatarUrl }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  return <FaceArt name={profile && !profile.isDefault ? 'shop' : 'home'} size={size} />;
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
  /** Above the title; brings its own bottom margin (design: 20 under an avatar). */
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
  // A short phone (16:9, iPhone SE): without the picture and with lower keys the pad fits, no scrolling to reach "0".
  const short = useWindowDimensions().height < 760;
  return (
    <Screen footer={footer}>
      <TopBar back={back} right={right} />
      {/* Centred in the room above the keypad: on a tall phone the gap is shared, not left as one hole. */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {short ? null : top}
        <Heading title={title} lead={lead} center />
        <PinDots length={length} filled={error ? length : value.length} error={error} />
        <View style={{ minHeight: 26, alignItems: 'center' }}>{below}</View>
      </View>
      <PinPad
        compact={short}
        value={value}
        length={length}
        onChange={onChange}
        onBiometric={onBiometric}
      />
    </Screen>
  );
}

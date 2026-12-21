import type { ReactNode } from 'react';
import { Image, type ImageStyle, type StyleProp, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '@/theme';
import { type AccountArtName, accountXml } from './accounts';
import { type FaceName, faceXml, stackXml, totalXml } from './home';
import { portraitXml, sparkXml } from './people';
import { sceneXml } from './scenes';
import { cornerXml, type Glyph, type SpotName, spotXml, wreathXml } from './spots';

export type { AccountArtName, SpotName };

/** Onboarding illustration: 0 wallet, 1 village, 2 growth. Drawn at 360x310 and scaled to `width`. */
export function SceneArt({ scene, width }: { scene: 0 | 1 | 2; width: number }) {
  return <SvgXml xml={sceneXml(scene)} width={width} height={(width * 310) / 360} />;
}

const SPOT_SIZE = {
  start: { width: 172, style: { marginTop: -22, marginBottom: 20, marginLeft: -16 } },
  center: { width: 262, style: { alignSelf: 'center', marginBottom: 26 } },
  done: { width: 226, style: { alignSelf: 'center', marginBottom: 20 } },
  blank: { width: 190, style: { alignSelf: 'center' } },
  tiny: { width: 124, style: { alignSelf: 'center', marginTop: -14, marginBottom: 12 } },
} as const;

/** Illustration above a title (design .spot): at the start, large and centred, over an outcome, over an empty list, or tiny over a PIN pad. */
export function SpotArt({
  name,
  sun,
  size = 'start',
}: {
  name: SpotName;
  sun?: boolean;
  size?: keyof typeof SPOT_SIZE;
}) {
  const { stage } = useTheme().colors;
  const { width, style } = SPOT_SIZE[size];
  return (
    <SvgXml
      xml={spotXml(name, sun ? stage.sun : stage.mint, stage.ground)}
      width={width}
      height={(width * 170) / 200}
      style={style}
    />
  );
}

/**
 * A round mark (`size` across) standing on the empty scene (design .ppStage, .stageMark); the coin in
 * the corner says what happened to the money.
 */
export function StageArt({
  size,
  glyph,
  children,
}: {
  size: number;
  glyph?: Glyph;
  children: ReactNode;
}) {
  const { stage, bg } = useTheme().colors;
  return (
    <View style={{ width: 206, height: 175, alignSelf: 'center', marginTop: -8, marginBottom: 2 }}>
      <SvgXml xml={spotXml(null, stage.mint, stage.ground, glyph)} width={206} height={175} />
      <View
        style={{
          position: 'absolute',
          left: 103 - size / 2 - 4,
          top: 175 * 0.49 - size / 2 - 4,
          borderWidth: 4,
          borderColor: bg,
          borderRadius: size,
        }}
      >
        {children}
      </View>
    </View>
  );
}

/** An account's picture standing on the empty scene, once it is created (design aCreated). */
export function AccountSpot({ name }: { name: AccountArtName }) {
  const { stage } = useTheme().colors;
  return (
    <View style={{ width: 226, height: 192, alignSelf: 'center', marginBottom: 20 }}>
      <SvgXml xml={spotXml(null, stage.mint, stage.ground)} width={226} height={192} />
      <View style={{ position: 'absolute', left: 59, top: 43 }}>
        <AccountArt name={name} size={108} />
      </View>
    </View>
  );
}

/** An illustrated person (design avatar(): 0–6). */
export function PortraitArt({ face, size }: { face: number; size: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
      <SvgXml xml={portraitXml(face)} width={size} height={size} />
    </View>
  );
}

/** Two small stars (design spark()). */
export function SparkArt() {
  return <SvgXml xml={sparkXml} width={33} height={40} />;
}

/** Frame around the 86px profile photo of the setup form (design .wreath), centred behind it. */
export function WreathArt() {
  const { stage } = useTheme().colors;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: -16, alignSelf: 'center' }}>
      <SvgXml xml={wreathXml(stage.ground)} width={240} height={120} />
    </View>
  );
}

/** Scene in the top right corner of form screens (design .corner), behind the content. */
export function CornerArt() {
  const { stage } = useTheme().colors;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0 }}>
      <SvgXml xml={cornerXml(stage.sun)} width={200} height={180} />
    </View>
  );
}

/** Profile avatar (design .face): a house for the personal profile, a market stall for the others. */
export function FaceArt({ name, size }: { name: FaceName; size: number }) {
  const { stage } = useTheme().colors;
  return (
    <SvgXml
      xml={faceXml(name, name === 'shop' ? stage.sun : stage.mint, stage.ground)}
      width={size}
      height={size}
    />
  );
}

/** Coins and a sprig at the right edge of the balance card (design .totalArt). */
export function TotalArt() {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 30, right: -4 }}>
      <SvgXml xml={totalXml} width={72} height={88} />
    </View>
  );
}

/** Coin stack at the right of the Accounts balance card (design stackArt). */
export function StackArt() {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 38, right: 16 }}>
      <SvgXml xml={stackXml} width={54} height={66} />
    </View>
  );
}

const FUND_ART = {
  business: require('../../assets/images/funds/business.png'),
  custom: require('../../assets/images/funds/custom.png'),
  empty: require('../../assets/images/funds/empty.png'),
  personal: require('../../assets/images/funds/personal.png'),
  project: require('../../assets/images/funds/project.png'),
  restricted: require('../../assets/images/funds/restricted.png'),
  travel: require('../../assets/images/funds/travel.png'),
};
export type FundArtName = keyof typeof FUND_ART;

/** Account type picture (design .accountArt: 68px in lists, 58px inside rows). */
export function AccountArt({ name, size = 58 }: { name: AccountArtName; size?: number }) {
  return <SvgXml xml={accountXml(name)} width={size} height={size} />;
}

export function FundArt({
  name,
  size = 58,
  style,
}: {
  name: FundArtName;
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={FUND_ART[name]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}

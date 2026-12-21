import { Image, type ImageStyle, type StyleProp, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '@/theme';
import { sceneXml } from './scenes';
import { cornerXml, type SpotName, spotXml } from './spots';

/** Onboarding illustration: 0 wallet, 1 village, 2 growth. Drawn at 360x310 and scaled to `width`. */
export function SceneArt({ scene, width }: { scene: 0 | 1 | 2; width: number }) {
  return <SvgXml xml={sceneXml(scene)} width={width} height={(width * 310) / 360} />;
}

/** Illustration above the title of a sign-in or recovery message (design .spot); large when centred. */
export function SpotArt({
  name,
  sun,
  center,
}: {
  name: SpotName;
  sun?: boolean;
  center?: boolean;
}) {
  const { stage } = useTheme().colors;
  const width = center ? 262 : 172;
  return (
    <SvgXml
      xml={spotXml(name, sun ? stage.sun : stage.mint, stage.ground)}
      width={width}
      height={(width * 170) / 200}
      style={
        center
          ? { alignSelf: 'center', marginBottom: 26 }
          : { marginTop: -22, marginBottom: 20, marginLeft: -16 }
      }
    />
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

const ACCOUNT_ART = {
  bag: require('../../assets/images/accounts/bag.png'),
  bank: require('../../assets/images/accounts/bank.png'),
  card: require('../../assets/images/accounts/card.png'),
  cash: require('../../assets/images/accounts/cash.png'),
  grow: require('../../assets/images/accounts/grow.png'),
  mobile: require('../../assets/images/accounts/mobile.png'),
  wallet: require('../../assets/images/accounts/wallet.png'),
};
const FUND_ART = {
  business: require('../../assets/images/funds/business.png'),
  custom: require('../../assets/images/funds/custom.png'),
  empty: require('../../assets/images/funds/empty.png'),
  personal: require('../../assets/images/funds/personal.png'),
  project: require('../../assets/images/funds/project.png'),
  restricted: require('../../assets/images/funds/restricted.png'),
  travel: require('../../assets/images/funds/travel.png'),
};
export type AccountArtName = keyof typeof ACCOUNT_ART;
export type FundArtName = keyof typeof FUND_ART;

type ArtProps<N> = { name: N; size?: number; style?: StyleProp<ImageStyle> };

/** 3D account illustration (design: 68px in lists, 58px inside rows). */
export function AccountArt({ name, size = 58, style }: ArtProps<AccountArtName>) {
  return (
    <Image
      source={ACCOUNT_ART[name]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}

export function FundArt({ name, size = 58, style }: ArtProps<FundArtName>) {
  return (
    <Image
      source={FUND_ART[name]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}

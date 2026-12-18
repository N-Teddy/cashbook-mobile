import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { IconName } from '../icon';
import { Tile } from './row';

const SPARKLE = 'M0-16Q2-2 12 0Q2 2 0 16Q-2 2-12 0Q-2-2 0-16';

/** Round 85px icon tile with two sparkles (design .badge), above the title of message screens. */
export function Badge({
  icon,
  center,
  large,
}: {
  icon: IconName;
  center?: boolean;
  large?: boolean;
}) {
  const scale = large ? 1.35 : 1;
  return (
    <View
      style={{
        width: 86 * scale,
        alignSelf: center ? 'center' : 'flex-start',
        marginTop: center ? 15 : 9,
        marginBottom: large ? 49 : center ? 32 : 29,
      }}
    >
      <Tile icon={icon} size={85 * scale} round />
      <Svg
        width={33}
        height={40}
        viewBox="0 0 33 40"
        style={{ position: 'absolute', right: large ? -32 : -14, top: large ? -25 : -13 }}
        accessible={false}
      >
        <Path transform="translate(13 23) scale(0.8)" fill="#eea137" d={SPARKLE} />
        <Path transform="translate(27 8) scale(0.38)" fill="#649975" d={SPARKLE} />
      </Svg>
    </View>
  );
}

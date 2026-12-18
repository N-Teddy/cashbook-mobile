import Svg, { Path } from 'react-native-svg';
import { ICON_PATHS, type IconName } from './icon-paths';

export type { IconName };

/** The design's line icon: 24 grid, round caps, stroke 1.85, coloured by `color`. */
export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color: string }) {
  const filled = name === 'play';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={ICON_PATHS[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

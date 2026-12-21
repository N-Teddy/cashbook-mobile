import Svg, { Path } from 'react-native-svg';
import { ICON_PATHS, type IconName } from './icon-paths';

export type { IconName };

/** The design's line icon: 24 grid, round caps, stroke 1.85, coloured by `color`. */
export function Icon({
  name,
  size = 22,
  color,
  fill,
  strokeWidth = 1.85,
}: {
  name: IconName;
  size?: number;
  color: string;
  /** Solid shape, e.g. the default star. */
  fill?: boolean;
  strokeWidth?: number;
}) {
  const filled = fill || name === 'play';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={ICON_PATHS[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

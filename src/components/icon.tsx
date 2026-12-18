import Svg, { Path } from 'react-native-svg';
import { ICON_PATHS, type IconName } from './icon-paths';

export type { IconName };

/** Icons whose inner lines would vanish when filled: the outline to fill, and the lines to cut out. */
const SOLID: Partial<Record<IconName, { body: string; detail: string }>> = {
  ledger: { body: 'M5 3h14v18H5Z', detail: 'M8 7h8M8 11h8M8 15h5' },
  wallet: {
    body: 'M5 6h14v3h1v11H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
    detail: 'M20 13h-4a2 2 0 0 0 0 4h4M3 8a2 2 0 0 0 2 2h15',
  },
};

/** The design's line icon: 24 grid, round caps, stroke 1.85, coloured by `color`. */
export function Icon({
  name,
  size = 22,
  color,
  fill,
  knockout,
}: {
  name: IconName;
  size?: number;
  color: string;
  /** Solid shape, e.g. the active tab (design: aria-current svg { fill: currentColor }). */
  fill?: boolean;
  /** With `fill`: colour of the inner lines cut out of the solid shape (the page behind it). */
  knockout?: string;
}) {
  const solid = fill ? SOLID[name] : undefined;
  if (solid)
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
        <Path
          d={solid.body}
          fill={color}
          stroke={color}
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        <Path
          d={solid.detail}
          fill="none"
          stroke={knockout ?? '#ffffff'}
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  const filled = fill || name === 'play';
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

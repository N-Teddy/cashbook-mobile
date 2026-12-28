import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

/** Dashed rule along the top (or left) of its parent. Drawn: Android ignores a dashed style on a single side. */
export function DashedLine({ color, vertical }: { color: string; vertical?: boolean }) {
  // A % sized Svg keeps its first height when the parent grows, so the height is measured.
  const [height, setHeight] = useState<number>();
  if (vertical)
    return (
      <View
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={{ position: 'absolute', top: 0, bottom: 0, left: 0 }}
      >
        <Svg width={1.4} height={height ?? '100%'}>
          <Line
            x1="0.7"
            x2="0.7"
            y1="0"
            y2="100%"
            stroke={color}
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />
        </Svg>
      </View>
    );
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
      <Svg width="100%" height={1.4}>
        <Line
          x1="0"
          x2="100%"
          y1="0.7"
          y2="0.7"
          stroke={color}
          strokeWidth={1.4}
          strokeDasharray="4 4"
        />
      </Svg>
    </View>
  );
}

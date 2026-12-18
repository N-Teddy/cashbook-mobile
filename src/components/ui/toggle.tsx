import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme';

/** The design's 41x24 switch: grey off, brand green on, white 18px knob. */
export function Toggle({
  value,
  onChange,
  label,
  disabled,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={10}
      onPress={() => onChange(!value)}
      style={{
        width: 41,
        padding: 3,
        borderRadius: 19,
        backgroundColor: value ? colors.green : colors.toggleOff,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: value ? colors.bg : '#ffffff',
          alignSelf: value ? 'flex-end' : 'flex-start',
        }}
      />
    </Pressable>
  );
}

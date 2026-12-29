import { Pressable, View } from 'react-native';
import { Icon, type IconName } from '@/components/icon';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';
import { AppText } from './text';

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
      onPress={() => {
        feel('tap');
        onChange(!value);
      }}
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

/** A setting with its switch on the right, the whole row a target (design .switchRow, .tpToggle). */
export function ToggleRow({
  title,
  text,
  icon,
  card,
  value,
  onChange,
}: {
  title: string;
  text?: string;
  icon?: IconName;
  /** On a white card. */
  card?: boolean;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible={false}
      onPress={() => {
        feel('tap');
        onChange(!value);
      }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        ...(card
          ? { marginTop: 18, padding: 14, borderRadius: 18, backgroundColor: colors.paper }
          : null),
      }}
    >
      {icon ? <Icon name={icon} color={colors.ink} size={22} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
          {title}
        </AppText>
        {text ? (
          <AppText variant="small" style={{ fontSize: 12.5, marginTop: 2 }}>
            {text}
          </AppText>
        ) : null}
      </View>
      <Toggle label={title} value={value} onChange={onChange} />
    </Pressable>
  );
}

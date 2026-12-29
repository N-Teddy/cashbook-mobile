import { BottomSheetTextInput, useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { type ComponentProps, forwardRef, type ReactNode, useState } from 'react';
import { Pressable, TextInput, type TextInputProps, View } from 'react-native';
import { useI18n } from '@/i18n';
import { radius, space, textStyle, useTheme, weighted } from '@/theme';
import { Icon, type IconName } from '../icon';
import { fade } from './press';
import { AppText } from './text';

type Props = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
  icon?: IconName;
  right?: ReactNode;
  /** Adds the eye toggle and hides the text. */
  password?: boolean;
  /** A few lines of text (design textarea.box). */
  tall?: boolean;
  /** Drawn as wrong; the reason is said elsewhere. */
  invalid?: boolean;
};

/** Text input that, inside a bottom sheet, lifts the sheet above the keyboard. */
export const Input = forwardRef<TextInput, TextInputProps>(function Input({ style, ...rest }, ref) {
  const props = { ...rest, style: weighted(style) };
  const inSheet = useBottomSheetInternal(true) !== null;
  if (!inSheet) return <TextInput ref={ref} {...props} />;
  type SheetInput = ComponentProps<typeof BottomSheetTextInput>;
  return <BottomSheetTextInput {...(props as SheetInput)} ref={ref as SheetInput['ref']} />;
});

/** Label + 57px box + hint or error, as in the design's forms. */
export const TextField = forwardRef<TextInput, Props>(function TextField(
  { label, hint, error, icon, right, password, tall, invalid, style, onFocus, onBlur, ...input },
  ref,
) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const border = error || invalid ? colors.warn : focused ? colors.green : colors.fieldLine;
  return (
    <View style={{ marginTop: space.fieldGap }}>
      {label && <AppText variant="label">{label}</AppText>}
      <View
        style={{
          marginTop: label ? 9 : 0,
          height: tall ? 132 : 57,
          borderRadius: radius.field,
          borderWidth: focused || error ? 1.5 : 1,
          borderColor: border,
          backgroundColor: colors.paper,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 11,
        }}
      >
        {icon && <Icon name={icon} color={colors.muted} size={20} />}
        <Input
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={password && hidden}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            textStyle('body'),
            { flex: 1, color: colors.fieldText, height: '100%', paddingVertical: 0 },
            tall && { paddingVertical: 14, textAlignVertical: 'top' },
            style,
          ]}
          multiline={tall}
          {...input}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(hidden ? 'common.showPassword' : 'common.hidePassword')}
            hitSlop={10}
            onPress={() => setHidden(!hidden)}
            style={({ pressed }) => fade(pressed)}
          >
            <Icon name="eye" color={colors.muted} size={20} />
          </Pressable>
        )}
        {right}
      </View>
      {(error || hint) && (
        <AppText variant="small" tone={error ? 'warn' : 'muted'} style={{ marginTop: 9 }}>
          {error || hint}
        </AppText>
      )}
    </View>
  );
});

/** Rounded search box used above lists. */
export function SearchField(props: TextInputProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        height: 50,
        borderRadius: radius.field,
        borderWidth: 1,
        borderColor: colors.fieldLine,
        backgroundColor: colors.paper,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        paddingHorizontal: 15,
      }}
    >
      <Icon name="search" color={colors.muted} size={20} />
      <Input
        accessibilityRole="search"
        placeholderTextColor={colors.placeholder}
        autoCorrect={false}
        style={[textStyle('body'), { flex: 1, color: colors.fieldText, paddingVertical: 0 }]}
        {...props}
      />
    </View>
  );
}

/**
 * A field-looking button that opens a picker (design field() with data-go): value, then a suffix or chevron (both
 * with `down`).
 * `locked`: there is nothing to choose yet, and the suffix says why.
 */
export function SelectField({
  label,
  value,
  leading,
  suffix,
  down,
  locked,
  onPress,
}: {
  label: string;
  value: string;
  leading?: ReactNode;
  suffix?: string;
  down?: boolean;
  locked?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginTop: space.fieldGap }}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${label}: ${value}`}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => ({
          marginTop: 9,
          height: 57,
          borderRadius: radius.field,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.fieldLine,
          backgroundColor: locked ? `${colors.ink}0a` : pressed ? colors.pressedBg : colors.paper,
          paddingHorizontal: down || locked ? 12 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 11,
        })}
      >
        {locked ? <View style={{ opacity: 0.55 }}>{leading}</View> : leading}
        <AppText
          variant="body"
          style={{ flex: 1, color: locked ? colors.muted : colors.fieldText }}
          numberOfLines={1}
        >
          {value}
        </AppText>
        {suffix ? (
          <AppText variant="label" tone="muted" numberOfLines={1} style={{ maxWidth: '58%' }}>
            {suffix}
          </AppText>
        ) : null}
        {locked ? (
          <Icon name="lock" color={colors.muted} size={16} />
        ) : onPress && (down || !suffix) ? (
          <Icon name="down" color={colors.muted} size={18} />
        ) : null}
      </Pressable>
    </View>
  );
}

/** Label over a boxed row that opens a choice: mark, name, a small line and a chevron (design .field .pOption). */
export function ChoiceField({
  label,
  name,
  sub,
  leading,
  onPress,
}: {
  label: string;
  name: string;
  sub?: string;
  leading?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginTop: 18 }}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[label, name, sub].filter(Boolean).join(', ')}
        onPress={onPress}
        style={({ pressed }) => ({
          marginTop: 8,
          minHeight: 57,
          paddingVertical: 9,
          paddingHorizontal: 13,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.fieldLine,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        })}
      >
        {leading}
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14 }}>
            {name}
          </AppText>
          {sub ? (
            <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, marginTop: 1 }}>
              {sub}
            </AppText>
          ) : null}
        </View>
        <Icon name="next" color={colors.ink} size={17} />
      </Pressable>
    </View>
  );
}

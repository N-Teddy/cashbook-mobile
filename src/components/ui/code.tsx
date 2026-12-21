import { useRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { radius, useTheme } from '@/theme';
import { AppText } from './text';

/** One-time code boxes (design .code): one hidden input drives the cells, so paste and SMS autofill work. */
export function CodeInput({
  value,
  onChange,
  length = 6,
  error,
  label,
  autoFocus = true,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  error?: boolean;
  label: string;
  /** Focus on mount, as on the design's amount and code screens (default true). */
  autoFocus?: boolean;
}) {
  const { colors } = useTheme();
  const input = useRef<TextInput>(null);
  return (
    <Pressable accessible={false} onPress={() => input.current?.focus()} style={{ marginTop: 31 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {[...Array(length).keys()].map((i) => {
          const current = i === value.length;
          return (
            <View
              key={i}
              style={{
                width: 49,
                height: 62,
                borderRadius: radius.code,
                backgroundColor: colors.paper,
                borderWidth: current ? 2 : 1,
                borderColor: error
                  ? colors.code.error
                  : current
                    ? colors.code.current
                    : colors.code.line,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {current ? (
                <View style={{ width: 2, height: 24, backgroundColor: colors.code.caret }} />
              ) : (
                <AppText variant="heading" style={{ fontSize: 25 }}>
                  {value[i] ?? ''}
                </AppText>
              )}
            </View>
          );
        })}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        accessibilityLabel={label}
        caretHidden
        style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
      />
    </Pressable>
  );
}

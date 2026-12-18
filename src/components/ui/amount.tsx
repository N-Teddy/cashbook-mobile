import { TextInput, View } from 'react-native';
import { sanitizeAmount } from '@/lib/money';
import { textStyle, useTheme } from '@/theme';
import { AppText } from './text';

/** Large amount entry with the currency beside it. `value` is a plain decimal string ("1250.5"). */
export function AmountInput({
  value,
  onChange,
  currency,
  decimals = 2,
  label,
  tone = 'ink',
  autoFocus = true,
}: {
  value: string;
  onChange: (v: string) => void;
  currency: string;
  decimals?: number;
  label: string;
  tone?: 'ink' | 'credit' | 'debit';
  /** Focus on mount, as on the design's amount and code screens (default true). */
  autoFocus?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'center',
        gap: 8,
        marginTop: 24,
      }}
    >
      <TextInput
        value={value}
        onChangeText={(v) => onChange(sanitizeAmount(v, decimals))}
        keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
        placeholder="0"
        placeholderTextColor={colors.placeholder}
        accessibilityLabel={label}
        autoFocus={autoFocus}
        style={[
          textStyle('display'),
          {
            fontSize: 44,
            lineHeight: 52,
            color: colors[tone],
            minWidth: 40,
            textAlign: 'center',
            paddingVertical: 0,
          },
        ]}
      />
      <AppText variant="heading" tone="muted">
        {currency}
      </AppText>
    </View>
  );
}

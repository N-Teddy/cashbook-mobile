import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { Palette, Spacing } from '@/constants/theme';

interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  hint?: string;
  prefixIcon?: ReactNode;
  rightAction?: ReactNode;
  containerStyle?: object;
}

export function AppInput({
  label,
  error,
  hint,
  prefixIcon,
  rightAction,
  secureTextEntry,
  containerStyle,
  ...inputProps
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = Boolean(secureTextEntry);
  const effectiveSecureEntry = isPassword && !isPasswordVisible;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputCard,
          isFocused && styles.inputCardFocused,
          Boolean(error) && styles.inputCardError,
        ]}
      >
        {prefixIcon ? <View style={styles.prefixContainer}>{prefixIcon}</View> : null}

        <TextInput
          style={styles.textInput}
          placeholderTextColor={Palette.textMuted}
          secureTextEntry={effectiveSecureEntry}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor={Palette.forestGreen}
          {...inputProps}
        />

        {isPassword ? (
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.rightActionBtn}
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            accessibilityRole="button"
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Palette.textSecondary}
            />
          </TouchableOpacity>
        ) : rightAction ? (
          <View style={styles.rightActionContainer}>{rightAction}</View>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.three,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.forestGreen,
    marginBottom: Spacing.one,
    marginLeft: 2,
  },
  inputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    height: 52,
    paddingHorizontal: Spacing.three,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  inputCardFocused: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.white,
    shadowOpacity: 0.08,
  },
  inputCardError: {
    borderColor: Palette.danger,
  },
  prefixContainer: {
    marginRight: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: Palette.forestGreen,
    paddingVertical: 0,
  },
  rightActionBtn: {
    padding: Spacing.one,
    marginLeft: Spacing.one,
  },
  rightActionContainer: {
    marginLeft: Spacing.one,
  },
  eyeIconText: {
    fontSize: 18,
    opacity: 0.7,
  },
  errorText: {
    fontSize: 12,
    color: Palette.danger,
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
  hintText: {
    fontSize: 12,
    color: Palette.textSecondary,
    marginTop: 4,
    marginLeft: 4,
  },
});

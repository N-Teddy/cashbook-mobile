import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Palette, Spacing } from '@/constants/theme';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import type { Profile } from '@/features/profiles/types/profiles.types';
import { appAlert } from '@/providers/alert-provider';
import { logger } from '@/utils/logger';

interface ProfileUnlockModalProps {
  profile: Profile | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: (profile: Profile) => void;
}

export function ProfileUnlockModal({
  profile,
  visible,
  onClose,
  onSuccess,
}: ProfileUnlockModalProps) {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetState = useCallback(() => {
    setPin('');
    setErrorMsg(null);
    setIsVerifying(false);
  }, []);

  const handleBiometricAuth = useCallback(async () => {
    if (!profile || !visible) return;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) return;

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Unlock ${profile.name}`,
        fallbackLabel: 'Enter PIN',
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        resetState();
        onSuccess(profile);
      }
    } catch (err) {
      logger.warn('Biometric authentication failed or was cancelled', err);
    }
  }, [profile, visible, resetState, onSuccess]);

  // Attempt biometric check upon opening if biometrics is enabled on profile
  useEffect(() => {
    if (visible && profile?.isBiometricEnabled) {
      handleBiometricAuth();
    } else {
      resetState();
    }
  }, [visible, profile, handleBiometricAuth, resetState]);

  const handleDigitPress = async (digit: string) => {
    if (pin.length >= 4 || isVerifying) return;
    setErrorMsg(null);

    const newPin = pin + digit;
    setPin(newPin);

    if (newPin.length === 4 && profile) {
      setIsVerifying(true);
      try {
        const result = await profilesApi.verifyPin(profile.id, { pin: newPin });
        if (result.valid) {
          resetState();
          onSuccess(profile);
        } else {
          setErrorMsg('Incorrect PIN code. Please try again.');
          setPin('');
        }
      } catch (err: unknown) {
        const message =
          err && typeof err === 'object' && 'message' in err
            ? String(err.message)
            : 'Incorrect PIN code.';
        setErrorMsg(message);
        setPin('');
      } finally {
        setIsVerifying(false);
      }
    }
  };

  const handleDelete = () => {
    if (isVerifying) return;
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleForgotPin = async () => {
    if (!profile) return;
    try {
      await profilesApi.forgotPin(profile.id);
      appAlert({
        title: 'PIN Reset Code Sent',
        message: 'A 6-digit recovery OTP has been sent to your account email address.',
        type: 'info',
      });
      onClose();
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Failed to dispatch reset code.';
      appAlert({
        title: 'Reset Request Failed',
        message,
        type: 'error',
      });
    }
  };

  if (!profile) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.shieldBadge}>
            <Ionicons name="lock-closed" size={26} color={Palette.forestGreen} />
          </View>

          <Text style={styles.title}>Unlock {profile.name}</Text>
          <Text style={styles.subtitle}>Enter your 4-digit PIN to access this private space.</Text>

          {/* PIN Dots */}
          <View style={styles.dotsRow}>
            {[0, 1, 2, 3].map((index) => {
              const isFilled = pin.length > index;
              return (
                <View key={index} style={[styles.dotBox, isFilled && styles.dotBoxFilled]}>
                  {isFilled ? <View style={styles.dotIndicator} /> : null}
                </View>
              );
            })}
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {/* Biometric trigger button */}
          {profile.isBiometricEnabled ? (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometricAuth}
              activeOpacity={0.8}
            >
              <Ionicons name="finger-print" size={18} color={Palette.forestGreen} />
              <Text style={styles.biometricText}>Use Fingerprint / Face ID</Text>
            </TouchableOpacity>
          ) : null}

          {/* 3x4 Numeric Keypad */}
          <View style={styles.keypad}>
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              ['cancel', '0', 'backspace'],
            ].map((row) => (
              <View key={`row-${row[0]}`} style={styles.keypadRow}>
                {row.map((key) => {
                  if (key === 'cancel') {
                    return (
                      <TouchableOpacity
                        key={key}
                        style={styles.keyAction}
                        onPress={onClose}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.keyCancelText}>Cancel</Text>
                      </TouchableOpacity>
                    );
                  }
                  if (key === 'backspace') {
                    return (
                      <TouchableOpacity
                        key={key}
                        style={styles.keyAction}
                        onPress={handleDelete}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="backspace-outline" size={22} color={Palette.forestGreen} />
                      </TouchableOpacity>
                    );
                  }
                  return (
                    <TouchableOpacity
                      key={key}
                      style={styles.keyDigit}
                      onPress={() => handleDigitPress(key)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.digitText}>{key}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>

          {/* Forgot PIN trigger */}
          <TouchableOpacity
            style={styles.forgotButton}
            onPress={handleForgotPin}
            activeOpacity={0.7}
          >
            <Text style={styles.forgotText}>Forgot PIN? Send code to email</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 38, 35, 0.65)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: Palette.warmCream,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },
  shieldBadge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: Palette.forestGreenLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.three,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 14,
    marginVertical: Spacing.two,
  },
  dotBox: {
    width: 48,
    height: 52,
    borderRadius: 14,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotBoxFilled: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.forestGreenLight,
  },
  dotIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Palette.forestGreen,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.danger,
    marginTop: 6,
    textAlign: 'center',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.white,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginTop: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  biometricText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  keypad: {
    width: '100%',
    maxWidth: 280,
    marginTop: Spacing.three,
    gap: 10,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  keyDigit: {
    width: 78,
    height: 54,
    borderRadius: 18,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  digitText: {
    fontSize: 22,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  keyAction: {
    width: 78,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.textSecondary,
  },
  forgotButton: {
    marginTop: Spacing.three,
    paddingVertical: 6,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.textSecondary,
    textDecorationLine: 'underline',
  },
});

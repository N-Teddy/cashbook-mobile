import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { OtpInput } from '@/components/ui/otp-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { profilesApi } from '@/features/profiles/api/profiles.api';

export default function SecuritySetupScreen() {
  const params = useLocalSearchParams<{ profileId?: string }>();
  const profileId = params.profileId || '';

  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleNextStep = () => {
    setError(null);
    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }
    setStep('confirm');
  };

  const handleSavePin = async () => {
    setError(null);
    if (confirmPin !== pin) {
      setError('PINs do not match. Please try again.');
      setConfirmPin('');
      return;
    }

    try {
      setIsSaving(true);
      if (profileId) {
        await profilesApi.changePin(profileId, { newPin: pin });
      }
      router.push({
        pathname: '/(auth)/first-account',
        params: { profileId },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save PIN';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    router.push({
      pathname: '/(auth)/first-account',
      params: { profileId },
    });
  };

  const headerRight = (
    <TouchableOpacity
      onPress={handleSkip}
      style={styles.skipButton}
      accessibilityRole="button"
      accessibilityLabel="Skip PIN setup"
    >
      <Text style={styles.skipText}>Skip</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper
      showBackButton={step === 'confirm'}
      onBackPress={() => {
        setStep('create');
        setConfirmPin('');
        setError(null);
      }}
      headerRight={headerRight}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerArea}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={30} color={Palette.forestGreen} />
        </View>

        <Text style={styles.title}>
          {step === 'create' ? 'Set Profile PIN' : 'Confirm Your PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'create'
            ? 'Protect your financial journal from prying eyes on this device.'
            : 'Repeat your 4-digit PIN to confirm.'}
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.pinArea}>
        {step === 'create' ? (
          <OtpInput length={4} value={pin} onChange={setPin} />
        ) : (
          <OtpInput length={4} value={confirmPin} onChange={setConfirmPin} />
        )}

        <AppButton
          title={step === 'create' ? 'Continue' : 'Set PIN & Continue'}
          onPress={step === 'create' ? handleNextStep : handleSavePin}
          variant="primary"
          size="lg"
          disabled={step === 'create' ? pin.length !== 4 : confirmPin.length !== 4}
          loading={isSaving}
          style={styles.actionButton}
        />

        <TouchableOpacity onPress={handleSkip} style={styles.bottomSkipButton} activeOpacity={0.7}>
          <Text style={styles.bottomSkipText}>I'll set this up later</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'flex-start',
    paddingTop: Spacing.one,
    paddingBottom: Spacing.four,
    alignItems: 'center',
  },
  skipButton: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  headerArea: {
    alignItems: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.two,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.amberLight,
    borderWidth: 1.5,
    borderColor: Palette.amber,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  pinArea: {
    width: '100%',
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  actionButton: {
    width: '100%',
    marginTop: Spacing.two,
  },
  bottomSkipButton: {
    paddingVertical: Spacing.two,
    marginTop: Spacing.one,
  },
  bottomSkipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.two + 2,
    marginBottom: Spacing.two,
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
});

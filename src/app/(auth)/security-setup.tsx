import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { OtpInput } from '@/components/ui/otp-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { useSecuritySetupForm } from '@/features/profiles/hooks/use-security-setup-form';

export default function SecuritySetupScreen() {
  const {
    step,
    setStep,
    pin,
    setPin,
    confirmPin,
    setConfirmPin,
    error,
    setError,
    isSaving,
    handleSelectBiometrics,
    handleNextStep,
    handleSavePin,
    handleSkip,
    handleBackPress,
  } = useSecuritySetupForm();

  const headerRight = (
    <TouchableOpacity
      onPress={handleSkip}
      style={styles.skipButton}
      accessibilityRole="button"
      accessibilityLabel="Skip security setup"
    >
      <Text style={styles.skipText}>Skip</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper
      showBackButton={step !== 'choose' || router.canGoBack()}
      onBackPress={handleBackPress}
      headerRight={headerRight}
      contentContainerStyle={styles.content}
    >
      {/* Visual illustration / Header area */}
      <View style={step === 'choose' ? styles.headerArea : styles.compactHeaderArea}>
        <View
          style={step === 'choose' ? styles.illustrationWrapper : styles.compactIllustrationWrapper}
        >
          <Image
            source={require('@/assets/images/security_pin_shield.jpg')}
            style={step === 'choose' ? styles.illustration : styles.compactIllustration}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>
          {step === 'choose'
            ? 'Protect Your Journal'
            : step === 'create_pin'
              ? 'Set Profile PIN'
              : 'Confirm Your PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'choose'
            ? 'Choose how you would like to secure access to your financial journal on this device.'
            : step === 'create_pin'
              ? 'Choose a memorable 4-digit PIN for this profile.'
              : 'Repeat your 4-digit PIN to confirm.'}
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      ) : null}

      {/* Step 1: Choose between Fingerprint and PIN */}
      {step === 'choose' && (
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={[styles.optionCard, styles.optionCardFeatured]}
            onPress={handleSelectBiometrics}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Set up Fingerprint or Biometric authentication"
          >
            <View style={[styles.optionIconBadge, styles.biometricBadge]}>
              <Ionicons name="finger-print" size={28} color={Palette.forestGreen} />
            </View>
            <View style={styles.optionContent}>
              <View style={styles.optionHeaderRow}>
                <Text style={styles.optionTitle}>Fingerprint / Biometrics</Text>
                <View style={styles.tagBadge}>
                  <Text style={styles.tagBadgeText}>Recommended</Text>
                </View>
              </View>
              <Text style={styles.optionDescription}>
                Unlock instantly and securely using your fingerprint or face scan.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Palette.forestGreen} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => {
              setError(null);
              setStep('create_pin');
            }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Set up 4-digit PIN"
          >
            <View style={[styles.optionIconBadge, styles.pinBadge]}>
              <Ionicons name="keypad-outline" size={26} color={Palette.amberDark} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>4-Digit PIN</Text>
              <Text style={styles.optionDescription}>
                Create a private numeric passcode to lock and unlock your profile.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Palette.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSkip}
            style={styles.bottomSkipButton}
            activeOpacity={0.7}
          >
            <Text style={styles.bottomSkipText}>I'll set this up later</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 2 & 3: PIN Input Flow (Elevated so keyboard never hides it) */}
      {step !== 'choose' && (
        <View style={styles.pinArea}>
          {step === 'create_pin' ? (
            <OtpInput length={4} value={pin} onChange={setPin} />
          ) : (
            <OtpInput length={4} value={confirmPin} onChange={setConfirmPin} />
          )}

          <AppButton
            title={step === 'create_pin' ? 'Continue' : 'Set PIN & Continue'}
            onPress={step === 'create_pin' ? handleNextStep : handleSavePin}
            variant="primary"
            size="lg"
            disabled={step === 'create_pin' ? pin.length !== 4 : confirmPin.length !== 4}
            loading={isSaving}
            style={styles.actionButton}
          />

          <TouchableOpacity
            onPress={() => {
              setStep('choose');
              setPin('');
              setConfirmPin('');
              setError(null);
            }}
            style={styles.bottomSkipButton}
            activeOpacity={0.7}
          >
            <Text style={styles.bottomSkipText}>Switch to other security methods</Text>
          </TouchableOpacity>
        </View>
      )}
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
    marginTop: Spacing.one,
    marginBottom: Spacing.three,
  },
  compactHeaderArea: {
    alignItems: 'center',
    marginTop: Spacing.one,
    marginBottom: Spacing.two,
  },
  illustrationWrapper: {
    width: 104,
    height: 104,
    borderRadius: 24,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  illustration: {
    width: 96,
    height: 96,
    borderRadius: 20,
  },
  compactIllustrationWrapper: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    overflow: 'hidden',
  },
  compactIllustration: {
    width: 52,
    height: 52,
    borderRadius: 14,
  },
  title: {
    fontSize: 22,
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
    maxWidth: 320,
  },
  optionsContainer: {
    width: '100%',
    marginTop: Spacing.two,
    gap: Spacing.two,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    paddingVertical: Spacing.two + 4,
    paddingHorizontal: Spacing.two + 2,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  optionCardFeatured: {
    borderColor: Palette.forestGreen,
    backgroundColor: Palette.white,
  },
  optionIconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  biometricBadge: {
    backgroundColor: Palette.forestGreenLight,
  },
  pinBadge: {
    backgroundColor: Palette.amberLight,
  },
  optionContent: {
    flex: 1,
    marginRight: Spacing.one,
  },
  optionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  tagBadge: {
    backgroundColor: Palette.forestGreenLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7DFDA',
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Palette.forestGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  optionDescription: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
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
    alignItems: 'center',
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

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { OtpInput } from '@/components/ui/otp-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { authApi } from '@/features/auth/api/auth.api';
import { useVerifyResetCode } from '@/features/auth/hooks/use-auth-mutations';
import { verifyResetCodeSchema } from '@/features/auth/validation/auth.schemas';

export default function VerifyResetCodeScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const email = params.email || '';

  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const verifyResetCodeMutation = useVerifyResetCode();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = () => {
    const result = verifyResetCodeSchema.safeParse({ email, code });
    if (!result.success) return;

    verifyResetCodeMutation.mutate(
      { email, code },
      {
        onSuccess: (data) => {
          router.replace({
            pathname: '/(auth)/reset-password',
            params: { resetToken: data.resetToken },
          });
        },
        onError: () => {
          setAttemptsRemaining((prev) => Math.max(0, prev - 1));
        },
      },
    );
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      setResendStatus('Dispatching new reset code...');
      await authApi.forgotPassword({ email });
      setCountdown(60);
      setAttemptsRemaining(5);
      setResendStatus('A new 6-digit code has been sent to your email.');
    } catch {
      setResendStatus('Failed to resend reset code. Please try again.');
    }
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('@/assets/images/otp_envelope.jpg')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Verification Code</Text>
        <Text style={styles.subtitle}>Enter the 6-digit verification code sent to</Text>
        <Text style={styles.emailHighlight}>{email || 'your email'}</Text>
      </View>

      {verifyResetCodeMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {verifyResetCodeMutation.error.message || 'Invalid or expired verification code.'}
          </Text>
        </View>
      ) : null}

      {resendStatus ? (
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerText}>{resendStatus}</Text>
        </View>
      ) : null}

      <View style={styles.otpArea}>
        <OtpInput
          length={6}
          value={code}
          onChange={setCode}
          disabled={verifyResetCodeMutation.isPending}
        />

        <Text style={styles.attemptsText}>
          {attemptsRemaining > 0
            ? `${attemptsRemaining} attempts remaining`
            : 'Maximum attempts reached. Please request a new code.'}
        </Text>

        <AppButton
          title="Verify Code"
          onPress={handleVerify}
          variant="primary"
          size="lg"
          disabled={code.length !== 6 || attemptsRemaining === 0}
          loading={verifyResetCodeMutation.isPending}
          style={styles.verifyButton}
        />
      </View>

      <View style={styles.resendArea}>
        {countdown > 0 ? (
          <Text style={styles.countdownText}>
            Resend code in 00:{countdown.toString().padStart(2, '0')}
          </Text>
        ) : (
          <TouchableOpacity onPress={handleResend} activeOpacity={0.8}>
            <Text style={styles.resendPrompt}>
              Didn't receive the code? <Text style={styles.resendLink}>Resend Code</Text>
            </Text>
          </TouchableOpacity>
        )}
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
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  illustrationWrapper: {
    width: 96,
    height: 96,
    borderRadius: 20,
    backgroundColor: Palette.white,
    borderWidth: 1.5,
    borderColor: Palette.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    overflow: 'hidden',
  },
  illustration: {
    width: 88,
    height: 88,
    borderRadius: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.forestGreen,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  emailHighlight: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginTop: 2,
  },
  otpArea: {
    width: '100%',
    alignItems: 'center',
    marginTop: Spacing.one,
  },
  attemptsText: {
    fontSize: 12,
    color: Palette.textMuted,
    marginTop: Spacing.one,
    marginBottom: Spacing.two,
  },
  verifyButton: {
    width: '100%',
  },
  errorBanner: {
    backgroundColor: '#FDECEA',
    borderWidth: 1,
    borderColor: Palette.danger,
    borderRadius: 12,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    width: '100%',
  },
  errorBannerText: {
    fontSize: 13,
    color: Palette.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoBanner: {
    backgroundColor: Palette.forestGreenLight,
    borderWidth: 1,
    borderColor: Palette.forestGreen,
    borderRadius: 12,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    width: '100%',
  },
  infoBannerText: {
    fontSize: 13,
    color: Palette.forestGreen,
    fontWeight: '600',
    textAlign: 'center',
  },
  resendArea: {
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 14,
    color: Palette.textMuted,
    fontWeight: '500',
  },
  resendPrompt: {
    fontSize: 14,
    color: Palette.textSecondary,
  },
  resendLink: {
    fontWeight: '700',
    color: Palette.forestGreen,
    textDecorationLine: 'underline',
  },
});

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton } from '@/components/ui/app-button';
import { OtpInput } from '@/components/ui/otp-input';
import { ScreenWrapper } from '@/components/ui/screen-wrapper';
import { Palette, Spacing } from '@/constants/theme';
import { authApi } from '@/features/auth/api/auth.api';
import { useVerifyEmail } from '@/features/auth/hooks/use-auth-mutations';
import { navigateToPostAuthRoute } from '@/features/auth/utils/auth-routing';
import { verifyEmailSchema } from '@/features/auth/validation/auth.schemas';

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const initialEmail = params.email || '';

  const email = initialEmail;
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const verifyEmailMutation = useVerifyEmail();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = () => {
    const result = verifyEmailSchema.safeParse({ email, code });
    if (!result.success) return;

    verifyEmailMutation.mutate(
      { email, code },
      {
        onSuccess: async (data) => {
          if (!data.hasProfiles) {
            router.replace('/(auth)/profile-setup');
          } else {
            await navigateToPostAuthRoute(data.defaultProfileId);
          }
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
      setResendStatus('Sending code...');
      await authApi.resendOtp({ email });
      setCountdown(60);
      setAttemptsRemaining(5);
      setResendStatus('A new code has been dispatched to your email.');
    } catch {
      setResendStatus('Failed to resend code. Please try again.');
    }
  };

  return (
    <ScreenWrapper showBackButton={true} title="" contentContainerStyle={styles.content}>
      <View style={styles.headerArea}>
        <View style={styles.iconCircle}>
          <Ionicons name="mail-outline" size={32} color={Palette.forestGreen} />
        </View>

        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.subtitle}>We sent a 6-digit verification code to</Text>
        <Text style={styles.emailHighlight}>{email || 'your email'}</Text>
      </View>

      {verifyEmailMutation.isError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            {verifyEmailMutation.error.message || 'Invalid or expired verification code.'}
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
          disabled={verifyEmailMutation.isPending}
        />

        <Text style={styles.attemptsText}>
          {attemptsRemaining > 0
            ? `${attemptsRemaining} attempts remaining`
            : 'Maximum attempts reached. Please request a new code.'}
        </Text>

        <AppButton
          title="Verify & Continue"
          onPress={handleVerify}
          variant="primary"
          size="lg"
          disabled={code.length !== 6 || attemptsRemaining === 0}
          loading={verifyEmailMutation.isPending}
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
              Didn't get the code? <Text style={styles.resendLink}>Resend Code</Text>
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

import * as LocalAuthentication from 'expo-local-authentication';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AuthStorage } from '@/auth/auth-storage';
import { profilesApi } from '@/features/profiles/api/profiles.api';
import { appAlert } from '@/providers/alert-provider';
import { logger } from '@/utils/logger';

export type SecurityStep = 'choose' | 'create_pin' | 'confirm_pin';

export function useSecuritySetupForm() {
  const params = useLocalSearchParams<{ profileId?: string }>();
  const profileId = params.profileId || '';

  const [step, setStep] = useState<SecurityStep>('choose');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSelectBiometrics = async () => {
    setError(null);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        appAlert({
          title: 'Biometrics Not Available',
          message:
            'Your device does not have biometric hardware available. Would you like to create a 4-digit PIN instead?',
          type: 'security',
          buttons: [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Set Up PIN', onPress: () => setStep('create_pin') },
          ],
        });
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        appAlert({
          title: 'No Biometrics Enrolled',
          message:
            'No fingerprint or face data is registered on this device. Please set up a 4-digit PIN or configure biometrics in your phone settings.',
          type: 'security',
          buttons: [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Set Up PIN', onPress: () => setStep('create_pin') },
          ],
        });
        return;
      }

      const authResult = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate with fingerprint to secure Cashbook',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true,
      });

      if (authResult.success) {
        await AuthStorage.setBiometricsEnabled(true, profileId);
        await AuthStorage.setProfileSetupStep(profileId, 'pocket');
        router.push({
          pathname: '/(auth)/first-account',
          params: { profileId },
        });
      } else if (
        authResult.error &&
        authResult.error !== 'user_cancel' &&
        authResult.error !== 'app_cancel'
      ) {
        setError(
          'Biometric authentication could not be completed. Please try again or set up a PIN.',
        );
      }
    } catch (err) {
      logger.error('Failed to setup biometrics', err);
      setError('Failed to setup biometrics. Please choose a 4-digit PIN instead.');
    }
  };

  const handleNextStep = () => {
    setError(null);
    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }
    setStep('confirm_pin');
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
      await AuthStorage.setProfileSetupStep(profileId, 'pocket');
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

  const handleSkip = async () => {
    await AuthStorage.setProfileSetupStep(profileId, 'pocket');
    router.push({
      pathname: '/(auth)/first-account',
      params: { profileId },
    });
  };

  const handleBackPress = () => {
    if (step === 'confirm_pin') {
      setStep('create_pin');
      setConfirmPin('');
      setError(null);
    } else if (step === 'create_pin') {
      setStep('choose');
      setPin('');
      setError(null);
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return {
    profileId,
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
  };
}

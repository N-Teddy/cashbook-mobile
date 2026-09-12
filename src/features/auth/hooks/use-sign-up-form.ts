import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useRegister } from '@/features/auth/hooks/use-auth-mutations';
import { emailSchema, registerSchema } from '@/features/auth/validation/auth.schemas';
import { appAlert } from '@/providers/alert-provider';

export function useSignUpForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const registerMutation = useRegister();

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, email: undefined }));
      return;
    }
    const result = emailSchema.safeParse(text);
    setFormErrors((prev) => ({
      ...prev,
      email: result.success ? undefined : 'Please enter a valid email address',
    }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, password: undefined }));
      return;
    }
    const result = registerSchema.shape.password.safeParse(text);
    setFormErrors((prev) => ({
      ...prev,
      password: result.success ? undefined : result.error.issues[0]?.message,
    }));
    if (confirmPassword) {
      setFormErrors((prev) => ({
        ...prev,
        confirmPassword: confirmPassword === text ? undefined : 'Passwords do not match',
      }));
    }
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    if (!text) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      return;
    }
    setFormErrors((prev) => ({
      ...prev,
      confirmPassword: text === password ? undefined : 'Passwords do not match',
    }));
  };

  const handleSignUp = async () => {
    Keyboard.dismiss();

    if (!agreedToTerms) {
      appAlert({
        title: 'Terms of Service Required',
        message:
          'Please check the box to agree to the Terms of Service and Privacy Policy before creating your account.',
        type: 'warning',
      });
      return;
    }

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setFormErrors((prev) => ({ ...prev, email: 'Email address is required' }));
      appAlert({
        title: 'Email Required',
        message: 'Please enter your email address.',
        type: 'warning',
      });
      return;
    }

    const emailRes = emailSchema.safeParse(cleanEmail);
    if (!emailRes.success) {
      setFormErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }));
      appAlert({
        title: 'Invalid Email',
        message: 'Please enter a valid email address.',
        type: 'warning',
      });
      return;
    }

    if (!password) {
      setFormErrors((prev) => ({ ...prev, password: 'Password is required' }));
      appAlert({
        title: 'Password Required',
        message: 'Please create a password.',
        type: 'warning',
      });
      return;
    }

    const passRes = registerSchema.shape.password.safeParse(password);
    if (!passRes.success) {
      const passMsg = passRes.error.issues[0]?.message || 'Password is required';
      setFormErrors((prev) => ({ ...prev, password: passMsg }));
      appAlert({
        title: 'Password Required',
        message: passMsg,
        type: 'warning',
      });
      return;
    }

    if (!confirmPassword) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: 'Please repeat your password' }));
      appAlert({
        title: 'Confirm Password',
        message: 'Please repeat your password.',
        type: 'warning',
      });
      return;
    }

    if (password !== confirmPassword) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      appAlert({
        title: 'Password Mismatch',
        message: 'The passwords you entered do not match. Please verify.',
        type: 'warning',
      });
      return;
    }

    setFormErrors({});

    registerMutation.mutate(
      { email: cleanEmail, password },
      {
        onSuccess: () => {
          router.push({
            pathname: '/(auth)/verify-email',
            params: { email: cleanEmail },
          });
        },
        onError: (error) => {
          appAlert({
            title: 'Registration Failed',
            message: error.message || 'Unable to create your account. Please check your details.',
            type: 'error',
          });
        },
      },
    );
  };

  return {
    email,
    password,
    confirmPassword,
    agreedToTerms,
    setAgreedToTerms,
    formErrors,
    isPending: registerMutation.isPending,
    isError: registerMutation.isError,
    error: registerMutation.error,
    handleEmailChange,
    handlePasswordChange,
    handleConfirmPasswordChange,
    handleSignUp,
  };
}

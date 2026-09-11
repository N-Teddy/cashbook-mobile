import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { AppError } from '@/api/types/error.types';
import { authApi } from '@/features/auth/api/auth.api';
import type {
  AuthResponsePayload,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  GoogleAuthPayload,
  LinkAccountPayload,
  LoginPayload,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  VerifyResetCodePayload,
  VerifyResetCodeResponse,
} from '@/features/auth/types/auth.types';
import { useAuth } from '@/providers/auth-provider';
import type { MessageResponse } from '@/types/common.types';

export function useRegister() {
  return useMutation<AuthResponsePayload, AppError, RegisterPayload>({
    mutationFn: (payload) => authApi.register(payload),
  });
}

export function useLogin() {
  const { signIn } = useAuth();

  return useMutation<AuthResponsePayload, AppError, LoginPayload>({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: async (data) => {
      if (data.tokens && data.user) {
        await signIn(data.tokens, data.user, data.defaultProfileId);
      }
    },
  });
}

export function useGoogleAuth() {
  const { signIn } = useAuth();

  return useMutation<AuthResponsePayload, AppError, GoogleAuthPayload>({
    mutationFn: (payload) => authApi.googleAuth(payload),
    onSuccess: async (data) => {
      if (data.tokens && data.user) {
        await signIn(data.tokens, data.user, data.defaultProfileId);
      }
    },
  });
}

export function useVerifyEmail() {
  const { signIn } = useAuth();

  return useMutation<AuthResponsePayload, AppError, VerifyEmailPayload>({
    mutationFn: (payload) => authApi.verifyEmail(payload),
    onSuccess: async (data) => {
      if (data.tokens && data.user) {
        await signIn(data.tokens, data.user, data.defaultProfileId);
      }
    },
  });
}

export function useResendOtp() {
  return useMutation<MessageResponse, AppError, ResendOtpPayload>({
    mutationFn: (payload) => authApi.resendOtp(payload),
  });
}

export function useLogout() {
  const { signOut } = useAuth();
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, AppError, void>({
    mutationFn: async () => {
      try {
        return await authApi.logout();
      } catch {
        return { message: 'Logged out locally.' };
      }
    },
    onSettled: async () => {
      await signOut();
      queryClient.clear();
      router.replace('/(auth)/welcome');
    },
  });
}

export function useChangePassword() {
  return useMutation<MessageResponse, AppError, ChangePasswordPayload>({
    mutationFn: (payload) => authApi.changePassword(payload),
  });
}

export function useForgotPassword() {
  return useMutation<MessageResponse, AppError, ForgotPasswordPayload>({
    mutationFn: (payload) => authApi.forgotPassword(payload),
  });
}

export function useVerifyResetCode() {
  return useMutation<VerifyResetCodeResponse, AppError, VerifyResetCodePayload>({
    mutationFn: (payload) => authApi.verifyResetCode(payload),
  });
}

export function useResetPassword() {
  return useMutation<MessageResponse, AppError, ResetPasswordPayload>({
    mutationFn: (payload) => authApi.resetPassword(payload),
  });
}

export function useLinkAccount() {
  const { signIn } = useAuth();

  return useMutation<AuthResponsePayload, AppError, LinkAccountPayload>({
    mutationFn: (payload) => authApi.linkAccount(payload),
    onSuccess: async (data) => {
      if (data.tokens && data.user) {
        await signIn(data.tokens, data.user, data.defaultProfileId);
      }
    },
  });
}

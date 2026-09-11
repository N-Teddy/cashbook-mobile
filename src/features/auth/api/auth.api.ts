import { apiClient } from '@/api/client/api-client';
import type {
  AuthResponsePayload,
  AuthTokens,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  GoogleAuthPayload,
  LinkAccountPayload,
  LoginPayload,
  RefreshTokenPayload,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  VerifyResetCodePayload,
  VerifyResetCodeResponse,
} from '@/features/auth/types/auth.types';
import type { MessageResponse } from '@/types/common.types';

export const authApi = {
  async register(payload: RegisterPayload): Promise<AuthResponsePayload> {
    const response = await apiClient.post<AuthResponsePayload>('/auth/register', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponsePayload> {
    const response = await apiClient.post<AuthResponsePayload>('/auth/login', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async googleAuth(payload: GoogleAuthPayload): Promise<AuthResponsePayload> {
    const response = await apiClient.post<AuthResponsePayload>('/auth/google', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async verifyEmail(payload: VerifyEmailPayload): Promise<AuthResponsePayload> {
    const response = await apiClient.post<AuthResponsePayload>('/auth/verify-email', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async resendOtp(payload: ResendOtpPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>('/auth/resend-otp', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async refreshToken(payload: RefreshTokenPayload): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>('/auth/refresh', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async logout(): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>(
      '/auth/logout',
      {},
      {
        _skipProfileHeader: true,
      },
    );
    return response.data;
  },

  async logoutAll(): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>(
      '/auth/logout-all',
      {},
      {
        _skipProfileHeader: true,
      },
    );
    return response.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>('/auth/change-password', payload, {
      _skipProfileHeader: true,
    });
    return response.data;
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>('/auth/forgot-password', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async verifyResetCode(payload: VerifyResetCodePayload): Promise<VerifyResetCodeResponse> {
    const response = await apiClient.post<VerifyResetCodeResponse>(
      '/auth/verify-reset-code',
      payload,
      {
        _skipProfileHeader: true,
        _skipAuthRefresh: true,
      },
    );
    return response.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<MessageResponse> {
    const response = await apiClient.post<MessageResponse>('/auth/reset-password', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async linkAccount(payload: LinkAccountPayload): Promise<AuthResponsePayload> {
    const response = await apiClient.post<AuthResponsePayload>('/auth/link-account', payload, {
      _skipProfileHeader: true,
      _skipAuthRefresh: true,
    });
    return response.data;
  },

  async getMe(): Promise<AuthResponsePayload> {
    const response = await apiClient.get<AuthResponsePayload>('/auth/me', {
      _skipProfileHeader: true,
    });
    return response.data;
  },
};

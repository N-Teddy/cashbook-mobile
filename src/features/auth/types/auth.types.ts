import type { AuthResponsePayload, AuthTokens, AuthUser } from '@/auth/auth-types';
import type { MessageResponse } from '@/types/common.types';
import type { OtpType } from '@/types/enums';

export type { AuthResponsePayload, AuthTokens, AuthUser };

export interface RegisterPayload {
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface GoogleAuthPayload {
  idToken: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
  type?: OtpType;
}

export interface ResendOtpPayload {
  email: string;
  type?: OtpType;
}

export interface RefreshTokenPayload {
  refreshToken: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}

export interface LinkAccountPayload {
  email: string;
  password: string;
  code: string;
}

export type AuthActionResult = AuthResponsePayload;
export type MessageResult = MessageResponse;

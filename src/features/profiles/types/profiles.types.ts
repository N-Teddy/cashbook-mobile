import type { BaseEntityFields, MessageResponse } from '@/types/common.types';

export interface Profile extends BaseEntityFields {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  country: string;
  currency: string;
  hasPin: boolean;
  isDefault: boolean;
  isLockEnabled?: boolean;
  isBiometricEnabled?: boolean;
  deletedAt?: string | null;
}

export interface CreateProfilePayload {
  name: string;
  country: string;
  currency: string;
  avatarUrl?: string;
  pin?: string;
  isLockEnabled?: boolean;
  isBiometricEnabled?: boolean;
  isDefault?: boolean;
}

export interface UpdateProfilePayload {
  name?: string;
  avatarUrl?: string;
  country?: string;
  currency?: string;
}

export interface VerifyPinPayload {
  pin: string;
}

export interface ChangePinPayload {
  oldPin?: string;
  newPin: string;
}

export interface ResetPinPayload {
  code: string;
  newPin: string;
}

export interface VerifyPinResult {
  valid: boolean;
}

export type DeleteProfileResult = MessageResponse;

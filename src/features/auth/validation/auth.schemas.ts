import { z } from 'zod';
import { OtpType } from '@/types/enums';

export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least 1 lowercase letter')
    .regex(/((?=.*\d)|(?=.*\W+))/, 'Password must contain at least 1 number or special character'),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(1, 'Google ID Token is required'),
});

export const verifyEmailSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  code: z.string().length(6, 'Verification code must be exactly 6 digits'),
  type: z.nativeEnum(OtpType).optional(),
});

export const resendOtpSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  type: z.nativeEnum(OtpType).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters long'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
});

export const verifyResetCodeSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  code: z.string().length(6, 'Verification code must be exactly 6 digits'),
});

export const resetPasswordSchema = z
  .object({
    resetToken: z.string().min(1, 'Reset token is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters long')
      .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least 1 lowercase letter')
      .regex(
        /((?=.*\d)|(?=.*\W+))/,
        'Password must contain at least 1 number or special character',
      ),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const linkAccountSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  code: z.string().length(6, 'Verification code must be exactly 6 digits'),
});

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
export type VerifyEmailSchema = z.infer<typeof verifyEmailSchema>;
export type ResendOtpSchema = z.infer<typeof resendOtpSchema>;
export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type VerifyResetCodeSchema = z.infer<typeof verifyResetCodeSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
export type LinkAccountSchema = z.infer<typeof linkAccountSchema>;

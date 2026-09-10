import { z } from 'zod';

export const createProfileSchema = z.object({
  name: z.string().min(1, 'Profile name is required').max(50),
  country: z
    .string()
    .length(2, 'Country code must be ISO 3166-1 alpha-2 (2 characters)')
    .toUpperCase(),
  currency: z.string().length(3, 'Currency must be ISO 4217 code (3 characters)').toUpperCase(),
  avatarUrl: z.string().url('Invalid avatar URL').optional(),
  pin: z
    .string()
    .regex(/^\d{4,6}$/, 'PIN must be between 4 and 6 numeric digits')
    .optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  country: z.string().length(2).toUpperCase().optional(),
  currency: z.string().length(3).toUpperCase().optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

export const verifyPinSchema = z.object({
  pin: z.string().min(1, 'PIN is required'),
});

export const changePinSchema = z.object({
  oldPin: z.string().optional(),
  newPin: z.string().regex(/^\d{4,6}$/, 'New PIN must be between 4 and 6 numeric digits'),
});

export const resetPinSchema = z.object({
  code: z.string().length(6, 'Verification code must be exactly 6 digits'),
  newPin: z.string().regex(/^\d{4,6}$/, 'New PIN must be between 4 and 6 numeric digits'),
});

export type CreateProfileSchema = z.infer<typeof createProfileSchema>;
export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;
export type VerifyPinSchema = z.infer<typeof verifyPinSchema>;
export type ChangePinSchema = z.infer<typeof changePinSchema>;
export type ResetPinSchema = z.infer<typeof resetPinSchema>;

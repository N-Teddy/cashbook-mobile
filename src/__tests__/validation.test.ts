import { describe, expect, it } from 'vitest';
import {
  createAccountSchema,
  transferFundsSchema,
} from '@/features/accounts/validation/accounts.schemas';
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  verifyResetCodeSchema,
} from '@/features/auth/validation/auth.schemas';
import { createTransactionSchema } from '@/features/transactions/validation/transactions.schemas';
import { AccountType, TransactionType } from '@/types/enums';

describe('Validation Schemas', () => {
  describe('Auth Schemas', () => {
    it('validates successful user registration', () => {
      const valid = registerSchema.safeParse({
        email: 'User@Example.Com',
        password: 'securePassword123!',
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        // lowercases and trims email
        expect(valid.data.email).toBe('user@example.com');
      }
    });

    it('rejects invalid email or empty password in registration', () => {
      const invalidEmail = registerSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      });
      expect(invalidEmail.success).toBe(false);

      const emptyPassword = registerSchema.safeParse({
        email: 'user@example.com',
        password: '',
      });
      expect(emptyPassword.success).toBe(false);
    });

    it('allows any password format chosen by user in registration', () => {
      const simplePassword = registerSchema.safeParse({
        email: 'user@example.com',
        password: 'simplepassword',
      });
      expect(simplePassword.success).toBe(true);

      const numericPassword = registerSchema.safeParse({
        email: 'user@example.com',
        password: '123456',
      });
      expect(numericPassword.success).toBe(true);
    });

    it('validates login schema', () => {
      const valid = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'anyPassword',
      });
      expect(valid.success).toBe(true);

      const missingPassword = loginSchema.safeParse({
        email: 'test@example.com',
        password: '',
      });
      expect(missingPassword.success).toBe(false);
    });

    it('validates 6-digit OTP verification code', () => {
      const valid = verifyEmailSchema.safeParse({
        email: 'test@example.com',
        code: '123456',
      });
      expect(valid.success).toBe(true);

      const shortCode = verifyEmailSchema.safeParse({
        email: 'test@example.com',
        code: '1234',
      });
      expect(shortCode.success).toBe(false);
    });

    it('validates reset OTP verification code', () => {
      const valid = verifyResetCodeSchema.safeParse({
        email: 'user@example.com',
        code: '654321',
      });
      expect(valid.success).toBe(true);

      const invalidCode = verifyResetCodeSchema.safeParse({
        email: 'user@example.com',
        code: '123',
      });
      expect(invalidCode.success).toBe(false);
    });

    it('validates reset password schema with token and matching passwords', () => {
      const valid = resetPasswordSchema.safeParse({
        resetToken: 'valid-reset-token-xyz',
        newPassword: 'BrandNewPassword123!',
        confirmPassword: 'BrandNewPassword123!',
      });
      expect(valid.success).toBe(true);

      const mismatched = resetPasswordSchema.safeParse({
        resetToken: 'valid-reset-token-xyz',
        newPassword: 'BrandNewPassword123!',
        confirmPassword: 'DifferentPassword123!',
      });
      expect(mismatched.success).toBe(false);

      const missingToken = resetPasswordSchema.safeParse({
        resetToken: '',
        newPassword: 'BrandNewPassword123!',
        confirmPassword: 'BrandNewPassword123!',
      });
      expect(missingToken.success).toBe(false);
    });
  });

  describe('Account Schemas', () => {
    it('validates valid account creation payload', () => {
      const valid = createAccountSchema.safeParse({
        name: 'Main Checking Account',
        type: AccountType.BANK,
        currency: 'xaf',
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        expect(valid.data.currency).toBe('XAF');
      }
    });

    it('validates transfer funds schema with refinement against self-transfer', () => {
      const validUUID1 = '123e4567-e89b-42d3-a456-426614174000';
      const validUUID2 = '987fcdeb-51a2-43f1-9876-543210987654';

      const valid = transferFundsSchema.safeParse({
        sourceAccountId: validUUID1,
        targetAccountId: validUUID2,
        amount: 25000,
        date: '2026-09-10',
        fee: 100,
      });
      expect(valid.success).toBe(true);

      // Self transfer should be rejected by refinement
      const selfTransfer = transferFundsSchema.safeParse({
        sourceAccountId: validUUID1,
        targetAccountId: validUUID1,
        amount: 25000,
        date: '2026-09-10',
      });
      expect(selfTransfer.success).toBe(false);
    });
  });

  describe('Transaction Schemas', () => {
    it('validates valid expense transaction creation', () => {
      const validUUID = '123e4567-e89b-42d3-a456-426614174000';
      const valid = createTransactionSchema.safeParse({
        type: TransactionType.EXPENSE,
        amount: 1500,
        currency: 'XAF',
        date: '2026-09-10T12:00:00Z',
        accountId: validUUID,
        description: 'Office stationery',
      });

      expect(valid.success).toBe(true);
      if (valid.success) {
        expect(valid.data.currency).toBe('XAF');
      }
    });

    it('rejects non-positive transaction amount', () => {
      const invalid = createTransactionSchema.safeParse({
        type: TransactionType.EXPENSE,
        amount: 0,
        currency: 'XAF',
        date: '2026-09-10',
        accountId: 'b0000000-0000-0000-0000-000000000001',
      });

      expect(invalid.success).toBe(false);
    });
  });
});

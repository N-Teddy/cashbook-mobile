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
import {
  borrowMoneySchema,
  createPersonSchema,
  lendMoneySchema,
  recordGiftSchema,
  recordRepaymentSchema,
  writeOffDebtSchema,
} from '@/features/people/validation/people.schemas';
import { createTransactionSchema } from '@/features/transactions/validation/transactions.schemas';
import { AccountType, GiftDirection, RepaymentDirection, TransactionType } from '@/types/enums';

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
        fromAccountId: validUUID1,
        toAccountId: validUUID2,
        amount: 25000,
        date: '2026-09-10',
      });
      expect(valid.success).toBe(true);

      // Self transfer should be rejected by refinement
      const selfTransfer = transferFundsSchema.safeParse({
        fromAccountId: validUUID1,
        toAccountId: validUUID1,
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

  describe('People & Debt Schemas', () => {
    const validUUID = '123e4567-e89b-42d3-a456-426614174000';

    it('validates person creation schema', () => {
      const valid = createPersonSchema.safeParse({
        name: 'John Doe',
        relationship: 'Colleague',
        notes: 'Tech partner',
      });
      expect(valid.success).toBe(true);

      const emptyName = createPersonSchema.safeParse({
        name: '',
      });
      expect(emptyName.success).toBe(false);
    });

    it('validates lend money schema', () => {
      const valid = lendMoneySchema.safeParse({
        amount: 5000,
        accountId: validUUID,
        notes: 'Lunch loan',
      });
      expect(valid.success).toBe(true);

      const invalidAmount = lendMoneySchema.safeParse({
        amount: -100,
        accountId: validUUID,
      });
      expect(invalidAmount.success).toBe(false);
    });

    it('validates borrow money schema', () => {
      const valid = borrowMoneySchema.safeParse({
        amount: 10000,
        accountId: validUUID,
      });
      expect(valid.success).toBe(true);
    });

    it('validates repayment schema with direction', () => {
      const valid = recordRepaymentSchema.safeParse({
        amount: 2500,
        accountId: validUUID,
        direction: RepaymentDirection.RECEIVED,
      });
      expect(valid.success).toBe(true);
    });

    it('validates gift schema with direction', () => {
      const valid = recordGiftSchema.safeParse({
        amount: 10000,
        accountId: validUUID,
        direction: GiftDirection.GIVEN,
      });
      expect(valid.success).toBe(true);
    });

    it('validates debt write-off schema with mandatory notes', () => {
      const valid = writeOffDebtSchema.safeParse({
        amount: 5000,
        notes: 'Agreed debt forgiveness',
      });
      expect(valid.success).toBe(true);

      const missingNotes = writeOffDebtSchema.safeParse({
        amount: 5000,
        notes: '',
      });
      expect(missingNotes.success).toBe(false);
    });
  });
});

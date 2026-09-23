import { describe, expect, it } from 'vitest';
import {
  createFundSchema,
  depositFundSchema,
  fundTransferSchema,
  updateFundSchema,
  withdrawFundSchema,
} from '@/features/funds/validation/funds.schemas';
import { FundType } from '@/types/enums';

describe('Funds Validation Schemas', () => {
  describe('createFundSchema', () => {
    it('validates a minimal valid fund creation payload', () => {
      const result = createFundSchema.safeParse({
        name: 'Emergency Savings',
        type: FundType.RESTRICTED,
      });
      expect(result.success).toBe(true);
    });

    it('rejects fund creation with empty name', () => {
      const result = createFundSchema.safeParse({
        name: '',
        type: FundType.PERSONAL,
      });
      expect(result.success).toBe(false);
    });

    it('rejects initialAmount > 0 when sourceAccountId is missing', () => {
      const result = createFundSchema.safeParse({
        name: 'Project Alpha',
        type: FundType.PROJECT,
        initialAmount: 50000,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain('sourceAccountId');
      }
    });

    it('accepts initialAmount > 0 when sourceAccountId is a valid UUID', () => {
      const result = createFundSchema.safeParse({
        name: 'Project Alpha',
        type: FundType.PROJECT,
        initialAmount: 50000,
        sourceAccountId: '123e4567-e89b-12d3-a456-426614174000',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('updateFundSchema', () => {
    it('validates valid updates', () => {
      const result = updateFundSchema.safeParse({
        name: 'Updated Name',
        notes: 'Some notes',
        isDefault: true,
      });
      expect(result.success).toBe(true);
    });
  });

  describe('fundTransferSchema', () => {
    it('validates transfer between two different funds', () => {
      const result = fundTransferSchema.safeParse({
        sourceFundId: '123e4567-e89b-12d3-a456-426614174001',
        targetFundId: '123e4567-e89b-12d3-a456-426614174002',
        amount: 25000,
      });
      expect(result.success).toBe(true);
    });

    it('rejects transfer when source and target funds are identical', () => {
      const id = '123e4567-e89b-12d3-a456-426614174001';
      const result = fundTransferSchema.safeParse({
        sourceFundId: id,
        targetFundId: id,
        amount: 25000,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toMatch(/different/i);
      }
    });

    it('rejects non-positive transfer amount', () => {
      const result = fundTransferSchema.safeParse({
        sourceFundId: '123e4567-e89b-12d3-a456-426614174001',
        targetFundId: '123e4567-e89b-12d3-a456-426614174002',
        amount: 0,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('depositFundSchema', () => {
    it('validates deposit with mandatory account and optional person', () => {
      const result = depositFundSchema.safeParse({
        accountId: '123e4567-e89b-12d3-a456-426614174000',
        amount: 15000,
        personId: '123e4567-e89b-12d3-a456-426614174099',
        categorySlug: 'gifts',
        description: 'Received from brother',
      });
      expect(result.success).toBe(true);
    });

    it('validates deposit without optional person or category', () => {
      const result = depositFundSchema.safeParse({
        accountId: '123e4567-e89b-12d3-a456-426614174000',
        amount: 15000,
      });
      expect(result.success).toBe(true);
    });

    it('rejects deposit missing physical accountId', () => {
      const result = depositFundSchema.safeParse({
        amount: 15000,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('withdrawFundSchema', () => {
    it('validates withdraw with mandatory account', () => {
      const result = withdrawFundSchema.safeParse({
        accountId: '123e4567-e89b-12d3-a456-426614174000',
        amount: 8000,
        description: 'Groceries expense',
      });
      expect(result.success).toBe(true);
    });

    it('rejects withdraw missing physical accountId', () => {
      const result = withdrawFundSchema.safeParse({
        amount: 8000,
      });
      expect(result.success).toBe(false);
    });

    it('rejects withdraw with negative amount', () => {
      const result = withdrawFundSchema.safeParse({
        accountId: '123e4567-e89b-12d3-a456-426614174000',
        amount: -500,
      });
      expect(result.success).toBe(false);
    });
  });
});

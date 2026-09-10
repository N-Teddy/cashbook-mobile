import type { Account } from '@/features/accounts/types/accounts.types';
import type { Fund } from '@/features/funds/types/funds.types';
import type { Transaction } from '@/features/transactions/types/transactions.types';

export interface MonthlySummary {
  income: number;
  expense: number;
  net: number;
}

export interface OutstandingDebts {
  totalIOwe: number;
  totalOwedToMe: number;
  netDebt: number;
}

export interface DashboardSummary {
  cashAvailable: number;
  netWorth: number;
  managedMoney: number;
  monthlySummary: MonthlySummary;
  outstandingDebts: OutstandingDebts;
  accounts: Account[];
  funds: Fund[];
  recentTransactions: Transaction[];
}

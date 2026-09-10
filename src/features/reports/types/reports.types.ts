export interface CategoryBreakdownItem {
  slug: string;
  name: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface AccountBreakdownItem {
  accountId: string;
  name: string;
  income: number;
  expense: number;
}

export interface PlaceBreakdownItem {
  placeId: string;
  name: string;
  amount: number;
  count: number;
}

export interface TagBreakdownItem {
  slug: string;
  amount: number;
  count: number;
}

export interface FinancialReportSummary {
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  transactionCount: number;
}

export interface SummaryReportResult {
  summary: FinancialReportSummary;
  breakdownByCategory: CategoryBreakdownItem[];
  breakdownByAccount: AccountBreakdownItem[];
  breakdownByPlace: PlaceBreakdownItem[];
  breakdownByTag: TagBreakdownItem[];
}

export interface QueryReportsParams {
  startDate?: string;
  endDate?: string;
}

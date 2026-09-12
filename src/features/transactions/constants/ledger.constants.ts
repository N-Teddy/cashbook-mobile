export const FILTER_PILLS = ['All', 'Expenses', 'Income', 'Transfers', 'Debts'] as const;
export type FilterPill = (typeof FILTER_PILLS)[number];

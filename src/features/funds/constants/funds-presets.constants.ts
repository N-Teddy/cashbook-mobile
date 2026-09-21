import type { Ionicons } from '@expo/vector-icons';
import { FundType } from '@/types/enums';

export interface FundTypeOption {
  type: FundType;
  title: string;
  subtitle: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
}

export const FUND_TYPE_OPTIONS: FundTypeOption[] = [
  {
    type: FundType.PERSONAL,
    title: 'Personal Wealth',
    subtitle: 'Daily spending, general income, and unallocated cash',
    iconName: 'wallet-outline',
    color: '#13423D',
  },
  {
    type: FundType.RESTRICTED,
    title: 'Restricted Reserve',
    subtitle: 'School fees, emergency fund, healthcare bills',
    iconName: 'shield-outline',
    color: '#B45309',
  },
  {
    type: FundType.PROJECT,
    title: 'Project Budget',
    subtitle: 'House construction, wedding, equipment purchase',
    iconName: 'hammer-outline',
    color: '#0284C7',
  },
  {
    type: FundType.TRAVEL,
    title: 'Travel Allowance',
    subtitle: 'Vacation, village trips, per diem & logistics',
    iconName: 'airplane-outline',
    color: '#7C3AED',
  },
  {
    type: FundType.BUSINESS,
    title: 'Business & Ventures',
    subtitle: 'Side hustle cashflow, commerce & operating expenses',
    iconName: 'briefcase-outline',
    color: '#0F766E',
  },
  {
    type: FundType.CUSTOM,
    title: 'Custom Purpose',
    subtitle: 'User-defined envelope, piggybank or bucket',
    iconName: 'bookmark-outline',
    color: '#4B5563',
  },
];

export function resolveFundIcon(type?: FundType | string | null): keyof typeof Ionicons.glyphMap {
  const match = FUND_TYPE_OPTIONS.find((opt) => opt.type === type);
  return match?.iconName ?? 'wallet-outline';
}

export function resolveFundColor(type?: FundType | string | null): string {
  const match = FUND_TYPE_OPTIONS.find((opt) => opt.type === type);
  return match?.color ?? '#13423D';
}

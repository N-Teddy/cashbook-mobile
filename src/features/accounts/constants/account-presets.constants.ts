import type { Ionicons } from '@expo/vector-icons';
import { AccountType } from '@/types/enums';

export interface AccountPreset {
  type: AccountType;
  defaultName: string;
  category: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
  subtitle: string;
}

export const ACCOUNT_PRESETS: AccountPreset[] = [
  {
    type: AccountType.CASH,
    defaultName: 'Cash Wallet',
    category: 'Cash',
    iconName: 'cash-outline',
    color: '#13423D',
    subtitle: 'Cash in wallet, pocket or drawer',
  },
  {
    type: AccountType.MOMO,
    defaultName: 'Mobile Money',
    category: 'Mobile',
    iconName: 'phone-portrait-outline',
    color: '#E65100',
    subtitle: 'MTN, Orange, M-Pesa, Wave',
  },
  {
    type: AccountType.BANK,
    defaultName: 'Bank Account',
    category: 'Banking',
    iconName: 'business-outline',
    color: '#1565C0',
    subtitle: 'Checking or current bank account',
  },
  {
    type: AccountType.SAVINGS,
    defaultName: 'Savings Fund',
    category: 'Savings',
    iconName: 'shield-checkmark-outline',
    color: '#6A1B9A',
    subtitle: 'Target savings & emergency fund',
  },
  {
    type: AccountType.WALLET,
    defaultName: 'Digital Wallet',
    category: 'E-Wallet',
    iconName: 'wallet-outline',
    color: '#00838F',
    subtitle: 'PayPal, Revolut, Chipper, Wise',
  },
  {
    type: AccountType.CREDIT_CARD,
    defaultName: 'Credit Card',
    category: 'Card',
    iconName: 'card-outline',
    color: '#C2185B',
    subtitle: 'Visa, Mastercard or credit line',
  },
  {
    type: AccountType.INVESTMENT,
    defaultName: 'Investments',
    category: 'Growth',
    iconName: 'trending-up-outline',
    color: '#D99B5F',
    subtitle: 'Stocks, assets, crypto, treasury',
  },
];

export const PRESETS = ACCOUNT_PRESETS;

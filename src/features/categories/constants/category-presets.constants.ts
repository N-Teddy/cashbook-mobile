import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Palette } from '@/constants/theme';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface CategoryIconPreset {
  id: string;
  icon: IoniconName;
  label: string;
  category: 'daily' | 'lifestyle' | 'home' | 'financial';
}

export const CATEGORY_ICON_PRESETS: CategoryIconPreset[] = [
  // Daily & Essentials
  { id: 'restaurant', icon: 'restaurant-outline', label: 'Food & Dining', category: 'daily' },
  { id: 'cafe', icon: 'cafe-outline', label: 'Coffee & Drinks', category: 'daily' },
  { id: 'cart', icon: 'cart-outline', label: 'Groceries', category: 'daily' },
  { id: 'car', icon: 'car-outline', label: 'Transport & Fuel', category: 'daily' },
  { id: 'bus', icon: 'bus-outline', label: 'Public Transit', category: 'daily' },
  { id: 'medkit', icon: 'medkit-outline', label: 'Health & Medical', category: 'daily' },

  // Home & Bills
  { id: 'home', icon: 'home-outline', label: 'Housing & Rent', category: 'home' },
  { id: 'flash', icon: 'flash-outline', label: 'Utilities & Power', category: 'home' },
  { id: 'water', icon: 'water-outline', label: 'Water & Gas', category: 'home' },
  { id: 'wifi', icon: 'wifi-outline', label: 'Internet & Phone', category: 'home' },
  { id: 'construct', icon: 'construct-outline', label: 'Home Repairs', category: 'home' },
  { id: 'shield', icon: 'shield-checkmark-outline', label: 'Insurance', category: 'home' },

  // Lifestyle & Leisure
  { id: 'bag-handle', icon: 'bag-handle-outline', label: 'Shopping', category: 'lifestyle' },
  { id: 'film', icon: 'film-outline', label: 'Entertainment', category: 'lifestyle' },
  { id: 'barbell', icon: 'barbell-outline', label: 'Fitness & Sports', category: 'lifestyle' },
  { id: 'airplane', icon: 'airplane-outline', label: 'Travel & Vacation', category: 'lifestyle' },
  { id: 'book', icon: 'book-outline', label: 'Education & Books', category: 'lifestyle' },
  { id: 'gift', icon: 'gift-outline', label: 'Gifts & Charity', category: 'lifestyle' },

  // Financial & Tech
  { id: 'wallet', icon: 'wallet-outline', label: 'Salary & Income', category: 'financial' },
  { id: 'trending-up', icon: 'trending-up-outline', label: 'Investments', category: 'financial' },
  { id: 'cash', icon: 'cash-outline', label: 'Savings & Stash', category: 'financial' },
  { id: 'card', icon: 'card-outline', label: 'Debt & Loans', category: 'financial' },
  { id: 'laptop', icon: 'laptop-outline', label: 'Work & Tech', category: 'financial' },
  { id: 'business', icon: 'business-outline', label: 'Business & Office', category: 'financial' },
];

export const CATEGORY_COLOR_SWATCHES: string[] = [
  Palette.forestGreen, // #2D5A43
  '#059669', // Emerald
  '#0284C7', // Sky Blue
  '#2563EB', // Royal Blue
  '#7C3AED', // Violet / Purple
  '#D97706', // Amber
  '#EA580C', // Orange
  '#DC2626', // Crimson / Red
  '#DB2777', // Pink
  '#0D9488', // Teal
  '#854D0E', // Bronze
  '#475569', // Slate
];

/**
 * Maps raw backend icon strings (e.g. from seeders: 'utensils', 'zap', 'shopping-bag')
 * to standard Ionicons glyph names.
 */
export function resolveCategoryIcon(iconName?: string | null): IoniconName {
  if (!iconName) return 'pricetag-outline';

  const normalized = iconName.toLowerCase().replace(/[-_]/g, '');

  switch (normalized) {
    case 'utensils':
    case 'food':
    case 'restaurant':
      return 'restaurant-outline';
    case 'rent':
    case 'housing':
    case 'home':
      return 'home-outline';
    case 'transport':
    case 'transportation':
    case 'car':
      return 'car-outline';
    case 'utilities':
    case 'zap':
    case 'flash':
      return 'flash-outline';
    case 'salary':
    case 'income':
    case 'wallet':
      return 'wallet-outline';
    case 'medical':
    case 'healthcare':
    case 'heartpulse':
    case 'medkit':
      return 'medkit-outline';
    case 'entertainment':
    case 'film':
    case 'movies':
      return 'film-outline';
    case 'shopping':
    case 'shoppingbag':
    case 'bag':
      return 'bag-handle-outline';
    case 'education':
    case 'book':
      return 'book-outline';
    case 'investments':
    case 'trendingup':
      return 'trending-up-outline';
    case 'travel':
    case 'vacation':
    case 'airplane':
      return 'airplane-outline';
    case 'gift':
    case 'gifts':
      return 'gift-outline';
    case 'wifi':
    case 'internet':
      return 'wifi-outline';
    case 'phone':
    case 'call':
      return 'call-outline';
    default: {
      // Check if it's already an Ionicons name
      if (iconName.endsWith('-outline')) {
        return iconName as IoniconName;
      }
      return `${iconName}-outline` as IoniconName;
    }
  }
}

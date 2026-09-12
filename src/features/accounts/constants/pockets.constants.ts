import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type SubTabIconName = ComponentProps<typeof Ionicons>['name'];

export interface SubTabItem {
  key: 'accounts' | 'funds' | 'shared';
  label: string;
  icon: SubTabIconName;
}

export const SUB_TABS: readonly SubTabItem[] = [
  { key: 'accounts', label: 'Accounts', icon: 'card-outline' },
  { key: 'funds', label: 'Funds', icon: 'wallet-outline' },
  { key: 'shared', label: 'Shared', icon: 'people-outline' },
] as const;

export type SubTabKey = (typeof SUB_TABS)[number]['key'];

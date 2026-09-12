import type { ImageSourcePropType } from 'react-native';

export interface SlideItem {
  id: string;
  image: ImageSourcePropType;
  headline: string;
  body: string;
}

export const ONBOARDING_SLIDES: SlideItem[] = [
  {
    id: 'offline',
    image: require('@/assets/images/onboarding_offline.jpg'),
    headline: 'Track Anywhere, Anytime',
    body: 'Log every expense in seconds with zero internet. Always fast, private, and offline-ready.',
  },
  {
    id: 'storage',
    image: require('@/assets/images/onboarding_storage.jpg'),
    headline: 'Storage vs. Purpose',
    body: 'Know where your cash is stored and what it’s for. Keep personal, managed, and shared funds distinct.',
  },
  {
    id: 'debts',
    image: require('@/assets/images/onboarding_debts.jpg'),
    headline: 'Clear Debts & Projects',
    body: 'See who owes who at a glance, and group trip or project spending with automatic totals.',
  },
];

export const SLIDES = ONBOARDING_SLIDES;

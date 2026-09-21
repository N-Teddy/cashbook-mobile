import type { Ionicons } from '@expo/vector-icons';

export interface AvatarPreset {
  id: string;
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  bgColor: string;
  iconColor: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'person',
    iconName: 'person',
    label: 'Personal',
    bgColor: '#EAF2F0',
    iconColor: '#13423D',
  },
  {
    id: 'home',
    iconName: 'home',
    label: 'Family & Home',
    bgColor: '#FDF6EE',
    iconColor: '#D99B5F',
  },
  {
    id: 'wallet',
    iconName: 'wallet',
    label: 'Daily Cash',
    bgColor: '#E0F2FE',
    iconColor: '#0284C7',
  },
  {
    id: 'briefcase',
    iconName: 'briefcase',
    label: 'Work & Projects',
    bgColor: '#F3E8FF',
    iconColor: '#7E22CE',
  },
  {
    id: 'airplane',
    iconName: 'airplane',
    label: 'Travel',
    bgColor: '#ECFDF5',
    iconColor: '#059669',
  },
  {
    id: 'heart',
    iconName: 'heart',
    label: 'Care & Gifts',
    bgColor: '#FFE4E6',
    iconColor: '#E11D48',
  },
  {
    id: 'school',
    iconName: 'school',
    label: 'Education',
    bgColor: '#FEF3C7',
    iconColor: '#D97706',
  },
  {
    id: 'shield-checkmark',
    iconName: 'shield-checkmark',
    label: 'Savings & Vault',
    bgColor: '#DCFCE7',
    iconColor: '#16A34A',
  },
];

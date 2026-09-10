/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  warmCream: '#FFF8F3',
  forestGreen: '#13423D',
  forestGreenDark: '#0A2623',
  forestGreenLight: '#EAF2F0',
  amber: '#F1BD8B',
  amberDark: '#D99B5F',
  amberLight: '#FDF6EE',
  white: '#FFFFFF',
  cardBorder: '#EBE0D6',
  textSecondary: '#667A76',
  textMuted: '#8E9E9B',
  danger: '#D32F2F',
  success: '#2E7D32',
} as const;

export const Colors = {
  light: {
    text: '#13423D',
    background: '#FFF8F3',
    backgroundElement: '#F5ECE4',
    backgroundSelected: '#EAE0D6',
    textSecondary: '#667A76',
    primary: '#13423D',
    primaryPressed: '#0A2623',
    primaryLight: '#EAF2F0',
    accent: '#F1BD8B',
    accentLight: '#FDF6EE',
    card: '#FFFFFF',
    border: '#EBE0D6',
    danger: '#D32F2F',
    success: '#2E7D32',
  },
  dark: {
    text: '#FFF8F3',
    background: '#0B1C1A',
    backgroundElement: '#132B28',
    backgroundSelected: '#1C3D39',
    textSecondary: '#A2B5B1',
    primary: '#F1BD8B',
    primaryPressed: '#D99B5F',
    primaryLight: '#1C3D39',
    accent: '#F1BD8B',
    accentLight: '#1C3D39',
    card: '#132B28',
    border: '#1C3D39',
    danger: '#EF5350',
    success: '#66BB6A',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { type Prefs, readPrefs, writePrefs } from '@/lib/prefs';
import { dark, light, type Palette } from './tokens';

export * from './fonts';
export * from './tokens';

type Ctx = {
  colors: Palette;
  scheme: 'light' | 'dark';
  appearance: Prefs['appearance'];
  setAppearance: (a: Prefs['appearance']) => void;
};

const ThemeContext = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setPref] = useState(() => readPrefs().appearance);
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme = appearance === 'system' ? system : appearance;
  const colors = scheme === 'dark' ? dark : light;

  // Root view colour shows behind screens during transitions and under the keyboard.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {});
  }, [colors.bg]);

  const setAppearance = (a: Prefs['appearance']) => {
    writePrefs({ appearance: a });
    setPref(a);
  };

  return (
    <ThemeContext.Provider value={{ colors, scheme, appearance, setAppearance }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { Profile } from '@/features/profiles/types/profiles.types';

export type DrawerDeckView = 'main' | 'profiles' | 'discovery-more' | 'language';

export interface DrawerContextValue {
  isOpen: boolean;
  activeView: DrawerDeckView;
  pendingUnlockProfile: Profile | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  setActiveView: (view: DrawerDeckView) => void;
  promptUnlock: (profile: Profile) => void;
  clearUnlockPrompt: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<DrawerDeckView>('main');
  const [pendingUnlockProfile, setPendingUnlockProfile] = useState<Profile | null>(null);

  const openDrawer = useCallback(() => {
    setActiveView('main');
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      setActiveView('main');
      setPendingUnlockProfile(null);
    }, 300);
  }, []);

  const toggleDrawer = useCallback(() => {
    setIsOpen((prev) => {
      if (prev) {
        setTimeout(() => {
          setActiveView('main');
          setPendingUnlockProfile(null);
        }, 300);
        return false;
      }
      setActiveView('main');
      return true;
    });
  }, []);

  const promptUnlock = useCallback((profile: Profile) => {
    setPendingUnlockProfile(profile);
  }, []);

  const clearUnlockPrompt = useCallback(() => {
    setPendingUnlockProfile(null);
  }, []);

  return (
    <DrawerContext.Provider
      value={{
        isOpen,
        activeView,
        pendingUnlockProfile,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        setActiveView,
        promptUnlock,
        clearUnlockPrompt,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawer(): DrawerContextValue {
  const context = useContext(DrawerContext);
  if (!context) {
    throw new Error('useDrawer must be used within a DrawerProvider');
  }
  return context;
}

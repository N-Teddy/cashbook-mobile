import NetInfo from '@react-native-community/netinfo';
import { onlineManager, QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { createQueryClient } from '@/config/query.config';

// Sync TanStack Query's onlineManager with React Native NetInfo
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
  });
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // Use state so client instance is preserved across component re-renders
  const [queryClient] = useState(() => createQueryClient());

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

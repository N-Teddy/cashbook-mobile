import React from 'react';
import { AlertProvider } from '@/providers/alert-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { AuthRouteProvider } from '@/providers/auth-route-provider';
import { QueryProvider } from '@/providers/query-provider';

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AlertProvider>
        <AuthProvider>
          <AuthRouteProvider>{children}</AuthRouteProvider>
        </AuthProvider>
      </AlertProvider>
    </QueryProvider>
  );
}

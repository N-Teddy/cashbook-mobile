import React from 'react';
import { AlertProvider } from '@/providers/alert-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { AuthRouteProvider } from '@/providers/auth-route-provider';
import { DrawerProvider } from '@/providers/drawer-provider';
import { QueryProvider } from '@/providers/query-provider';

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AlertProvider>
        <AuthProvider>
          <DrawerProvider>
            <AuthRouteProvider>{children}</AuthRouteProvider>
          </DrawerProvider>
        </AuthProvider>
      </AlertProvider>
    </QueryProvider>
  );
}

import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AuthProvider } from '@/features/auth/AuthContext';
import { queryClient } from '@/lib/query-client';
import { applyUiPreferences, readUiPreferences } from '@/lib/ui-preferences';

/**
 * Provider order matters: the error boundary wraps everything, the query client
 * is available before auth (auth invalidates cached server state on sign-out),
 * and the router is rendered by the caller inside both.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  // The reduce-motion preference is browser-local, so it is applied as soon as
  // the app starts rather than only while the settings screen is mounted.
  useEffect(() => {
    applyUiPreferences(readUiPreferences());
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

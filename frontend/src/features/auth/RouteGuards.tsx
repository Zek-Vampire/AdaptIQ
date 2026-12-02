import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { LoadingScreen } from '@/components/common/Feedback';

import { useAuth } from './AuthContext';

/**
 * Client-side convenience guard.
 *
 * This is NOT a security boundary — every protected operation is authorized by
 * the backend against the authenticated principal (Documents/11_Authentication_Authorization.docx).
 * The guard only avoids rendering screens for a session that is known to be absent.
 */
export function ProtectedRoute() {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoadingScreen label="Restoring session" />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  return <Outlet />;
}

/** Sends already-signed-in learners away from the public auth screens. */
export function PublicOnlyRoute() {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoadingScreen label="Checking session" />;

  // After signing in from a protected route, keep the destination the guard
  // recorded. Signing in flips this route before the page's own navigation
  // runs, so redirecting to the dashboard here would discard the request.
  const from = (location.state as { from?: string } | null)?.from;
  if (user) return <Navigate to={from ?? '/dashboard'} replace />;

  return <Outlet />;
}

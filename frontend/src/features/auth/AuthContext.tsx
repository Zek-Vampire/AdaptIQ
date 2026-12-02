import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { api } from '@/services';
import type { AuthUser } from '@/types/domain';

/**
 * ============================================================================
 * MOCK AUTHENTICATION — DEVELOPMENT SCAFFOLDING ONLY
 * ============================================================================
 * The backend owns real authentication (Documents/11_Authentication_Authorization.docx).
 * This provider exists so protected routes can be previewed before that backend
 * exists. It is NOT secure and must not be described as an authentication
 * implementation:
 *
 *   - the session is a flag in localStorage, readable by any script;
 *   - no credential is verified against anything;
 *   - there is no token, no refresh, no expiry, no CSRF protection;
 *   - clearing site data signs the "user" out.
 *
 * When the FastAPI auth endpoints are available, set VITE_USE_MOCK_API=false:
 * `api.auth.*` then calls the real endpoints, and this provider's contract
 * (sign in, sign out, current user) stays the same. At that point the session
 * storage below must be replaced with the backend's HttpOnly cookie session.
 */

const MOCK_SESSION_STORAGE_KEY = 'adaptiq.mock-session';

export type AuthStatus = 'loading' | 'ready';

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  /** True when the session is the local mock flag, never a verified identity. */
  isMockSession: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: {
    email: string;
    username: string;
    password: string;
    displayName?: string;
    preferredLanguage?: AuthUser['profile']['preferredLanguage'];
  }) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  updateProfile: (input: {
    displayName?: string;
    learningGoal?: string;
    preferredLanguage?: AuthUser['profile']['preferredLanguage'];
    experienceLevel?: AuthUser['profile']['experienceLevel'];
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readMockSession(): boolean {
  try {
    return window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function writeMockSession(userId: string | null): void {
  try {
    if (userId === null) window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
    else window.localStorage.setItem(MOCK_SESSION_STORAGE_KEY, userId);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The in-memory
    // session still works for the current tab.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!readMockSession()) {
        if (!cancelled) setStatus('ready');
        return;
      }

      try {
        const currentUser = await api.auth.currentUser();
        if (!cancelled) setUser(currentUser);
      } catch {
        // A stored session that the API no longer accepts is simply discarded.
        writeMockSession(null);
      } finally {
        if (!cancelled) setStatus('ready');
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const signedIn = await api.auth.login({ email, password });
    writeMockSession(signedIn.id);
    setUser(signedIn);
    setStatus('ready');
    return signedIn;
  }, []);

  const signUp = useCallback(
    async (input: {
      email: string;
      username: string;
      password: string;
      displayName?: string;
      preferredLanguage?: AuthUser['profile']['preferredLanguage'];
    }) => {
      const registered = await api.auth.register(input);
      writeMockSession(registered.id);
      setUser(registered);
      setStatus('ready');
      return registered;
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      writeMockSession(null);
      setUser(null);
      setStatus('ready');
      queryClient.clear();
    }
  }, [queryClient]);

  const updateProfile = useCallback<AuthContextValue['updateProfile']>(
    async (input) => {
      const updated = await api.auth.updateProfile(input);
      setUser(updated);
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: user !== null,
      isMockSession: readMockSession(),
      signIn,
      signUp,
      signOut,
      updateProfile,
    }),
    [user, status, signIn, signUp, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

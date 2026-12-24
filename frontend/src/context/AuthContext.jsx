import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../lib/errors.js';
import { TOKEN_STORAGE_KEY } from '../services/api.js';
import { getCurrentUser, loginRequest, registerRequest } from '../services/auth.service.js';

export const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const { toast } = useToast();
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(() => Boolean(readStoredToken()));
  const [restoreError, setRestoreError] = useState(null);
  const tokenRef = useRef(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const clearSession = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Storage may be unavailable in hardened browser contexts; the in-memory session is still cleared.
    }
    tokenRef.current = null;
    setToken(null);
    setUser(null);
  }, []);

  // Restore a session from the stored token when the app loads. The initial
  // `initializing` value is only true when a token was present at startup.
  useEffect(() => {
    if (!initializing) {
      return undefined;
    }

    let cancelled = false;

    const restoreSession = async () => {
      const storedToken = readStoredToken();

      if (!storedToken) {
        if (!cancelled) {
          setInitializing(false);
        }
        return;
      }

      try {
        const profile = await getCurrentUser();

        if (!cancelled) {
          setUser(profile);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        const status = error.response?.status;
        // Offline requests and gateway/server errors (5xx, e.g. the proxy
        // answering 502 while the API restarts) are transient: keep the stored
        // token and let the operator retry once the server is back.
        const isTransient = !status || status >= 500 || status === 408 || status === 429;

        if (isTransient) {
          setRestoreError(
            getApiErrorMessage(
              error,
              "We couldn't reach the API server. Check your connection and try again.",
            ),
          );
        } else {
          // 401 responses are handled by the global unauthorized listener below.
          clearSession();

          if (status !== 401) {
            toast.error(
              'Could not restore your session',
              getApiErrorMessage(error, 'Please sign in again.'),
            );
          }
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [initializing, clearSession, toast]);

  // Re-run session restoration after a network failure without discarding the token.
  const retrySessionRestore = useCallback(() => {
    setRestoreError(null);
    setInitializing(true);
  }, []);

  // Any authenticated request that comes back 401 ends the local session.
  useEffect(() => {
    const handleUnauthorized = () => {
      if (!tokenRef.current) {
        return;
      }

      clearSession();
      toast.error('Session expired', 'Your session is no longer valid. Please sign in again.');
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearSession, toast]);

  // Keep tabs in step when one of them signs out: the session token is removed
  // from shared storage, so every other open tab drops its session too.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== TOKEN_STORAGE_KEY || event.newValue || !tokenRef.current) {
        return;
      }

      clearSession();
      toast.info('Signed out', 'Your session was closed in another tab.');
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [clearSession, toast]);

  const applySession = useCallback((session) => {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    } catch {
      // The session still works for this tab even if storage is blocked.
    }
    tokenRef.current = session.token;
    setToken(session.token);
    setUser(session.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const session = await loginRequest(credentials);
      applySession(session);
      return session.user;
    },
    [applySession],
  );

  const register = useCallback(
    async (details) => {
      const session = await registerRequest(details);
      applySession(session);
      return session.user;
    },
    [applySession],
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      initializing,
      restoreError,
      retrySessionRestore,
      login,
      register,
      logout: clearSession,
    }),
    [user, token, initializing, restoreError, retrySessionRestore, login, register, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { userApi } from '../api/userApi';
import { authApi, BACKEND_URL } from '../api/authApi';
import type { PropsWithChildren } from 'react';
import type { User } from '../types';
import { getErrorMessage, isApiError } from '../types';
import {
  clearAuthStorage,
  readAuthToken,
  readCachedUser,
  readDemoMode,
  writeCachedUser,
  writeDemoMode,
} from '../utils/authStorage';
import { DEMO_USER } from '../data/demoData';

const IDLE_RESET_DELAY_MS = 8000;

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  verifying: boolean;
  authError: string | null;
  googleSigningIn: boolean;
  googleAuthError: string | null;
  isAuthenticated: boolean;
  demoMode: boolean;
  loginWithGoogle: (signal?: AbortSignal) => Promise<void>;
  loginWithDemo: () => Promise<void>;
  exitDemo: () => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  disconnectGoogle: () => Promise<void>;
  updateUserData: (updatedUser: User) => void;
  loggingOut: boolean;
  logoutError: string | null;
  setLogoutError: (error: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isProtectedPath(pathname: string): boolean {
  return (
    pathname === '/dashboard' ||
    pathname === '/leads' ||
    pathname === '/contact' ||
    pathname === '/settings'
  );
}

function isDemoPath(pathname: string): boolean {
  return pathname === '/demo' || pathname.startsWith('/demo/');
}

function shouldVerifyOnInitialLoad(cachedUser: User | null, pathname: string): boolean {
  if (readDemoMode()) return false;
  if (cachedUser) return true;
  if (isProtectedPath(pathname)) return true;
  if (isDemoPath(pathname) && Boolean(readAuthToken())) return true;
  return false;
}

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [initialState] = useState(() => {
    if (readDemoMode()) {
      return { cachedUser: DEMO_USER, needsVerify: false };
    }
    const cachedUser = readCachedUser();
    const needsVerify = shouldVerifyOnInitialLoad(cachedUser, location.pathname);
    return { cachedUser, needsVerify };
  });

  const [user, setUser] = useState<User | null>(initialState.cachedUser);
  const [verifying, setVerifying] = useState<boolean>(initialState.needsVerify);
  const [authError, setAuthError] = useState<string | null>(null);
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState<boolean>(readDemoMode());

  const mountedRef = useRef(true);
  const verifyInFlightRef = useRef<Promise<void> | null>(null);
  const pathnameRef = useRef(location.pathname);
  const idleResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    pathnameRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset googleSigningIn when page is restored from bfcache or tab becomes visible
  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted && googleSigningIn) {
        setGoogleSigningIn(false);
        setGoogleAuthError(null);
        if (idleResetTimerRef.current) {
          clearTimeout(idleResetTimerRef.current);
          idleResetTimerRef.current = null;
        }
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && googleSigningIn) {
        setGoogleSigningIn(false);
        setGoogleAuthError(null);
        if (idleResetTimerRef.current) {
          clearTimeout(idleResetTimerRef.current);
          idleResetTimerRef.current = null;
        }
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (idleResetTimerRef.current) {
        clearTimeout(idleResetTimerRef.current);
        idleResetTimerRef.current = null;
      }
    };
  }, [googleSigningIn]);

  const verifyCurrentUser = useCallback(async (isInitialVerify = false) => {
    if (isInitialVerify && verifyInFlightRef.current) {
      return verifyInFlightRef.current;
    }

    const run = async () => {
      if (mountedRef.current) setAuthError(null);
      if (demoMode) {
        if (mountedRef.current) {
          setUser(DEMO_USER);
        }
        if (isInitialVerify) {
          verifyInFlightRef.current = null;
          if (mountedRef.current) {
            setVerifying(false);
          }
        }
        return;
      }
      try {
        const data = await authApi.getMe();
        if (data.user) {
          writeCachedUser(data.user);
        } else {
          clearAuthStorage();
        }
        if (mountedRef.current) {
          setUser(data.user || null);
        }
      } catch (error: unknown) {
        if (isApiError(error) && error.status === 401) {
          clearAuthStorage();
          if (mountedRef.current) {
            setUser(null);
            if (isProtectedPath(pathnameRef.current) || isDemoPath(pathnameRef.current)) {
              navigate('/login', { replace: true });
            }
          }
        } else if (mountedRef.current) {
          setAuthError(getErrorMessage(error) || 'Failed to authenticate user');
        }
      } finally {
        if (isInitialVerify) {
          verifyInFlightRef.current = null;
          if (mountedRef.current) {
            setVerifying(false);
          }
        }
      }
    };

    const promise = run();
    if (isInitialVerify) {
      verifyInFlightRef.current = promise;
    }
    return promise;
  }, [navigate]);

  useEffect(() => {
    if (!initialState.needsVerify) return;
    void verifyCurrentUser(true);
  }, [initialState.needsVerify, verifyCurrentUser]);

  const loginWithGoogle = async (signal?: AbortSignal): Promise<void> => {
    if (googleSigningIn) return;
    setGoogleAuthError(null);
    setGoogleSigningIn(true);
    // Exit demo mode before starting real OAuth flow
    setDemoMode(false);
    writeDemoMode(false);
    try {
      const abortController = new AbortController();
      if (signal) {
        signal.addEventListener('abort', () => abortController.abort());
      }
      await fetch(`${BACKEND_URL}/api/health`, {
        method: 'GET',
        signal: abortController.signal,
      }).catch(() => {
        // Ignore health check errors, proceed to OAuth anyway
      });
      if (mountedRef.current && !idleResetTimerRef.current) {
        idleResetTimerRef.current = setTimeout(() => {
          if (mountedRef.current && googleSigningIn) {
            setGoogleSigningIn(false);
            setGoogleAuthError(null);
          }
          idleResetTimerRef.current = null;
        }, IDLE_RESET_DELAY_MS);
      }
      window.location.href = authApi.getGoogleAuthUrl();
    } catch (error: unknown) {
      if (mountedRef.current) {
        setGoogleSigningIn(false);
        setGoogleAuthError(getErrorMessage(error) || 'Could not reach the server. Please try again.');
        if (idleResetTimerRef.current) {
          clearTimeout(idleResetTimerRef.current);
          idleResetTimerRef.current = null;
        }
      }
    }
  };

  const loginWithDemo = async (): Promise<void> => {
    setDemoMode(true);
    writeDemoMode(true);
    writeCachedUser(DEMO_USER);
    setUser(DEMO_USER);
    setVerifying(false);
    navigate('/demo', { replace: true });
  };

  const logout = async (): Promise<void> => {
    const isDemo = Boolean(user?.isDemo);
    setLogoutError(null);
    setLoggingOut(true);
    setDemoMode(false);
    writeDemoMode(false);
    const startTime = Date.now();
    let logoutErrorValue: unknown = null;
    try {
      await authApi.logout();
    } catch (error: unknown) {
      logoutErrorValue = error;
    } finally {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 800 - elapsed);
      setTimeout(() => {
        clearAuthStorage();
        setUser(null);
        setVerifying(false);
        setLoggingOut(false);
        if (logoutErrorValue) {
          setLogoutError(getErrorMessage(logoutErrorValue) || 'Logout failed. Please try again.');
        }
        navigate(isDemo ? '/login' : '/');
      }, remaining);
    }
  };

  const updateUserData = (updatedUser: User): void => {
    writeCachedUser(updatedUser);
    setUser(updatedUser);
  };

  const exitDemo = (): void => {
    setDemoMode(false);
    writeDemoMode(false);
    clearAuthStorage();
    setUser(null);
    navigate('/login', { replace: true });
  };

  const disconnectGoogle = async (): Promise<void> => {
    const data = await userApi.disconnectGoogle();
    writeCachedUser(data.user);
    setUser(data.user);
  };

  const refreshUser = useCallback(async () => {
    await verifyCurrentUser(false);
  }, [verifyCurrentUser]);

  const value: AuthContextValue = {
    user,
    loading: verifying,
    verifying,
    authError,
    googleSigningIn,
    googleAuthError,
    loggingOut,
    logoutError,
    setLogoutError,
    isAuthenticated: Boolean(user),
    demoMode,
    loginWithGoogle,
    loginWithDemo,
    exitDemo,
    logout,
    refreshUser,
    disconnectGoogle,
    updateUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

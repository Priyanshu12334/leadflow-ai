import type { User } from '../types';

export const AUTH_TOKEN_STORAGE_KEY = 'leadflow-token';
export const DEMO_TOKEN_STORAGE_KEY = 'leadflow-demo-token';
export const DEMO_MODE_STORAGE_KEY = 'leadflow-demo-mode';
export const CACHED_USER_STORAGE_KEY = 'leadflow-cached-user';

export function readAuthToken(): string | null {
  try {
    return (
      window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ||
      window.localStorage.getItem(DEMO_TOKEN_STORAGE_KEY) ||
      window.sessionStorage.getItem(DEMO_TOKEN_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function readCachedUser(): User | null {
  try {
    const raw = window.localStorage.getItem(CACHED_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('id' in parsed) ||
      typeof parsed.id !== 'string' ||
      !('email' in parsed) ||
      typeof parsed.email !== 'string'
    ) {
      window.localStorage.removeItem(CACHED_USER_STORAGE_KEY);
      return null;
    }
    const candidate = parsed as User;
    if (candidate.isDemo && !readDemoMode()) {
      window.localStorage.removeItem(CACHED_USER_STORAGE_KEY);
      return null;
    }
    return candidate;
  } catch {
    try {
      window.localStorage.removeItem(CACHED_USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments.
    }
    return null;
  }
}

export function writeCachedUser(user: User): void {
  try {
    window.localStorage.setItem(CACHED_USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export function writeDemoToken(token: string): void {
  try {
    window.localStorage.setItem(DEMO_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors.
  }
}

export function readDemoMode(): boolean {
  try {
    return window.localStorage.getItem(DEMO_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeDemoMode(enabled: boolean): void {
  try {
    if (enabled) {
      window.localStorage.setItem(DEMO_MODE_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(DEMO_MODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors.
  }
}

export function clearAuthStorage(): void {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(DEMO_TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(DEMO_MODE_STORAGE_KEY);
    window.localStorage.removeItem(CACHED_USER_STORAGE_KEY);
    window.sessionStorage.removeItem(DEMO_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

import { axiosClient } from './axiosClient';
import type { UserResponse } from '../types';

// IMPORTANT: OAuth start URL must be absolute (http://localhost:5000/...) so the browser
// navigates directly to the backend, bypassing the Vite /api proxy.
// If a relative /api/auth/google path is used, the Vite proxy intercepts it,
// follows the Google redirect server-side, and the browser ends up on /api/users/me
// instead of http://localhost:5173/dashboard.
export const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let serverAwake = false;
let healthCheckPromise: Promise<void> | null = null;

async function requestHealth(signal?: AbortSignal): Promise<void> {
  await axiosClient.get<{ ok: boolean }>('/api/health', { signal });
  serverAwake = true;
}

export function pingServerHealth(): void {
  if (serverAwake || healthCheckPromise) return;
  healthCheckPromise = requestHealth()
    .catch(() => {
      // Fire-and-forget wake-up ping; errors are handled on explicit user actions.
    })
    .finally(() => {
      healthCheckPromise = null;
    });
}

export async function waitForServerAwake(signal?: AbortSignal): Promise<void> {
  if (serverAwake) return;
  if (healthCheckPromise) {
    await healthCheckPromise;
    if (serverAwake) return;
  }
  await requestHealth(signal);
}

export const authApi = {
  getGoogleAuthUrl: () => {
    return `${BACKEND_URL}/api/auth/google`;
  },

  getMe: async (): Promise<UserResponse> => {
    const response = await axiosClient.get<UserResponse>('/api/auth/me');
    serverAwake = true;
    return response.data;
  },

  loginWithDemo: async (): Promise<string> => {
    const response = await axiosClient.post<{ token: string }>('/api/auth/demo');
    serverAwake = true;
    return response.data.token;
  },

  logout: async (): Promise<void> => {
    const response = await axiosClient.post<void>('/api/auth/logout');
    return response.data;
  },
};

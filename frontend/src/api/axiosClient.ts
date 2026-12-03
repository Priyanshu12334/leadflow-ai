import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '../types';
import { getErrorMessage } from '../types';
import { DEMO_TOKEN_STORAGE_KEY, readAuthToken } from '../utils/authStorage';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_TIMEOUT_MS = 75_000;
const MAX_COLD_START_RETRIES = 3;
const COLD_START_RETRY_DELAY_MS = 5_000;

export { DEMO_TOKEN_STORAGE_KEY };

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
}

function isColdStartOrNetworkError(error: AxiosError): boolean {
  if (axios.isCancel(error)) return false;
  const status = error.response?.status;
  if (!status) return true;
  return status === 502 || status === 503 || status === 504;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((request) => {
  const token = readAuthToken();
  if (token) request.headers.set('Authorization', `Bearer ${token}`);
  return request;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const axiosError = axios.isAxiosError<{ error?: string }>(error)
      ? error
      : undefined;

    if (axiosError?.config && isColdStartOrNetworkError(axiosError)) {
      const config = axiosError.config as RetryableRequestConfig;
      const retryCount = config._retryCount ?? 0;
      const maxRetries = axiosError.code === 'ECONNABORTED' ? 1 : MAX_COLD_START_RETRIES;
      if (retryCount < maxRetries) {
        config._retryCount = retryCount + 1;
        await delay(COLD_START_RETRY_DELAY_MS);
        return axiosClient.request(config);
      }
    }

    const formattedError: ApiError = {
      message:
        axiosError?.response?.data?.error ||
        getErrorMessage(error) ||
        'An unexpected error occurred.',
      status: axiosError?.response?.status,
      data: axiosError?.response?.data,
    };
    return Promise.reject(formattedError);
  }
);

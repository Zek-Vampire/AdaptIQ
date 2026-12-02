import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';

import { env } from '@/lib/env';
import type { ApiErrorBody } from '@/types/api';

/**
 * Centralised HTTP client.
 *
 * All backend access goes through this module: features never call `axios` or
 * `fetch` directly. The base URL comes from `VITE_API_BASE_URL` and includes the
 * `/api/v1` prefix required by Documents/05_API_Contract.docx.
 *
 * Session strategy: `withCredentials` is enabled so the backend can use secure
 * HttpOnly cookies (Documents/11_Authentication_Authorization.docx). If the
 * backend ends up issuing bearer tokens instead, `setAuthTokenProvider` supplies
 * the access token for the Authorization header — tokens are never written to
 * localStorage by this app.
 */

export interface ApiErrorInit {
  status: number;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
}

/** Normalised error thrown by every service call. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string[]>;
  readonly requestId?: string;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors;
    this.requestId = init.requestId;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

type TokenProvider = () => string | null;

let tokenProvider: TokenProvider | null = null;

/**
 * Register the function that supplies an access token, if token auth is used.
 * Returns a disposer so the caller can clean up on unmount.
 */
export function setAuthTokenProvider(provider: TokenProvider | null): () => void {
  tokenProvider = provider;
  return () => {
    if (tokenProvider === provider) tokenProvider = null;
  };
}

function createRequestId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `req-${Date.now().toString(36)}`;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  config.headers.set('X-Request-Id', createRequestId());

  const token = tokenProvider?.();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);

  return config;
});

function normaliseError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const body = error.response?.data as Partial<ApiErrorBody> | undefined;

    if (body && typeof body === 'object' && typeof body.code === 'string') {
      return new ApiError({
        status,
        code: body.code,
        message: typeof body.message === 'string' ? body.message : 'The request could not be completed.',
        fieldErrors: body.field_errors,
        requestId: body.request_id,
      });
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError({
        status,
        code: 'timeout',
        message: 'The request timed out. Please try again.',
      });
    }

    if (!error.response) {
      return new ApiError({
        status: 0,
        code: 'network_error',
        message:
          'Cannot reach the ADAPTIQ API. Check that the backend is running and that VITE_API_BASE_URL is correct.',
      });
    }

    if (status === 401) {
      return new ApiError({
        status,
        code: 'unauthenticated',
        message: 'Your session has expired. Please sign in again.',
      });
    }

    if (status === 403) {
      return new ApiError({ status, code: 'forbidden', message: 'You do not have access to this resource.' });
    }

    if (status === 404) {
      return new ApiError({ status, code: 'not_found', message: 'The requested resource was not found.' });
    }

    if (status === 429) {
      return new ApiError({ status, code: 'rate_limited', message: 'Too many requests. Please wait and try again.' });
    }

    return new ApiError({
      status,
      code: `http_${status}`,
      message: status >= 500 ? 'The server encountered an error. Please try again.' : error.message,
    });
  }

  return new ApiError({
    status: 0,
    code: 'unexpected_error',
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
  });
}

/** Execute a request and return the parsed body. Throws {@link ApiError}. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await httpClient.request<T>(config);
    return response.data;
  } catch (error) {
    throw normaliseError(error);
  }
}

/** Convert an unknown thrown value into an {@link ApiError} for display. */
export function toApiError(error: unknown): ApiError {
  return normaliseError(error);
}

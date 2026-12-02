import { env } from '@/lib/env';

import { httpApi } from './api';
import type { AdaptiqApi } from './api';
import { mockApi } from './mock';

/**
 * The single API surface used by every feature.
 *
 * - `VITE_USE_MOCK_API=true` (default here, because the backend is not part of
 *   this repository yet) serves fixtures from `src/services/mock`.
 * - `VITE_USE_MOCK_API=false` calls the FastAPI backend at `VITE_API_BASE_URL`.
 *
 * Feature code imports `api` and nothing else; swapping implementations is a
 * configuration change, not a refactor.
 */
export const api: AdaptiqApi = env.useMockApi ? mockApi : httpApi;

export const isMockApi = env.useMockApi;

export { ApiError, toApiError } from './api/client';

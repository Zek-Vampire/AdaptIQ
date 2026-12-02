import type { UpdateProfilePayload, LoginPayload, RegisterPayload } from '@/types/api';
import type { AuthUser } from '@/types/domain';

import { request } from './client';

/**
 * Identity endpoints (Documents/05_API_Contract.docx).
 * The backend owns session cookies, hashing, and authorization.
 */
export const authApi = {
  register(payload: RegisterPayload): Promise<AuthUser> {
    return request<AuthUser>({ url: '/auth/register', method: 'POST', data: payload });
  },

  login(payload: LoginPayload): Promise<AuthUser> {
    return request<AuthUser>({ url: '/auth/login', method: 'POST', data: payload });
  },

  logout(): Promise<void> {
    return request<void>({ url: '/auth/logout', method: 'POST' });
  },

  currentUser(): Promise<AuthUser> {
    return request<AuthUser>({ url: '/users/me' });
  },

  updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
    return request<AuthUser>({ url: '/users/me', method: 'PATCH', data: payload });
  },
};

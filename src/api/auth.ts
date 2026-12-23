import { apiFetch } from './client'
import type { AuthResponse, AuthSession, User } from './types'

export interface RegisterInput {
  email: string
  password: string
  fullName: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

/**
 * Hàm gọi thẳng các endpoint của AuthController (be/src/.../controller/AuthController.java).
 */
export const authApi = {
  /** POST /api/auth/register → 201 UserResponse (kèm email xác minh ở phía backend) */
  register: (input: RegisterInput) =>
    apiFetch<User>('/api/auth/register', { method: 'POST', body: input, auth: false }),

  /** POST /api/auth/login → AuthResponse + Set-Cookie refresh_token */
  login: (input: LoginInput) =>
    apiFetch<AuthResponse>('/api/auth/login', { method: 'POST', body: input, auth: false }),

  /** GET /api/auth/me → UserResponse */
  me: () => apiFetch<User>('/api/auth/me'),

  /** GET /api/auth/sessions → SessionResponse[] */
  sessions: () => apiFetch<AuthSession[]>('/api/auth/sessions'),

  /** DELETE /api/auth/sessions/{id} → 204 */
  revokeSession: (sessionId: string) =>
    apiFetch<void>(`/api/auth/sessions/${sessionId}`, { method: 'DELETE' }),

  /** POST /api/auth/change-password → 204 (thu hồi mọi phiên khác) */
  changePassword: (input: ChangePasswordInput) =>
    apiFetch<void>('/api/auth/change-password', { method: 'POST', body: input }),

  /** POST /api/auth/logout → 204 (thu hồi phiên hiện tại, public theo cookie) */
  logout: () => apiFetch<void>('/api/auth/logout', { method: 'POST', auth: false }),

  /** POST /api/auth/logout-all → 204 (thu hồi mọi phiên của user) */
  logoutAll: () => apiFetch<void>('/api/auth/logout-all', { method: 'POST' }),

  /** POST /api/auth/verify-email → MessageResponse */
  verifyEmail: (token: string) =>
    apiFetch<{ message: string }>('/api/auth/verify-email', {
      method: 'POST',
      body: { token },
      auth: false,
    }),

  /** POST /api/auth/forgot-password → MessageResponse */
  forgotPassword: (email: string) =>
    apiFetch<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  /** POST /api/auth/reset-password → MessageResponse */
  resetPassword: (token: string, newPassword: string) =>
    apiFetch<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
      auth: false,
    }),
}

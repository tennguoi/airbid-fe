/**
 * Types khớp 1-1 với DTO của backend (com.example.demo.dto).
 * Access token chỉ được giữ trong memory — không localStorage/cookie.
 */

export type PlatformRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER'
export type UserStatus = 'ACTIVE' | 'LOCKED' | 'DISABLED'

export interface User {
  id: string
  email: string
  fullName: string
  platformRole: PlatformRole
  status: UserStatus
  emailVerifiedAt: string | null
  createdAt: string
}

export interface AuthSession {
  id: string
  userAgent: string
  ipAddress: string | null
  lastUsedAt: string
  createdAt: string
  current: boolean
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

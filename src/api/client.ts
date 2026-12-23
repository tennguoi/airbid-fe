import type { AuthResponse } from './types'

/**
 * API client dùng chung cho toàn app.
 *
 * - Access token: giữ trong memory (biến module), gắn vào header Authorization.
 * - Refresh token: backend đặt trong HttpOnly cookie — mọi request đều
 *   credentials: 'include' và đi qua Vite proxy (same-origin).
 * - Khi nhận 401 trên request cần auth: tự gọi /api/auth/refresh (single-flight)
 *   rồi thử lại đúng một lần.
 * - Lỗi backend theo ApiError {status, code, message, errors?} — được bọc
 *   thành ApiClientError để UI hiển thị banner + lỗi theo trường.
 */

export class ApiClientError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

let accessToken: string | null = null

export function setAccessToken(token: string | null): void {
  accessToken = token
}

export function getAccessToken(): string | null {
  return accessToken
}

async function parseError(res: Response): Promise<ApiClientError> {
  let code = 'REQUEST_FAILED'
  let message = `Yêu cầu thất bại (HTTP ${res.status})`
  let fieldErrors: Record<string, string> = {}
  try {
    const body: unknown = await res.json()
    if (body && typeof body === 'object') {
      const b = body as Record<string, unknown>
      if (typeof b.code === 'string') code = b.code
      if (typeof b.message === 'string') message = b.message
      if (b.errors && typeof b.errors === 'object') {
        fieldErrors = b.errors as Record<string, string>
      }
    }
  } catch {
    // body không phải JSON — giữ thông tin mặc định
  }
  return new ApiClientError(res.status, code, message, fieldErrors)
}

async function rawRequest(
  path: string,
  method: string,
  body: unknown,
  withAuth: boolean,
): Promise<Response> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (withAuth && accessToken) headers.Authorization = `Bearer ${accessToken}`

  return fetch(path, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

let refreshInFlight: Promise<boolean> | null = null

/** Đổi refresh cookie lấy access token mới (có rotate). Trả về true nếu thành công. */
export function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        })
        if (!res.ok) {
          accessToken = null
          return false
        }
        const data = (await res.json()) as AuthResponse
        accessToken = data.accessToken
        return true
      } catch {
        accessToken = null
        return false
      } finally {
        refreshInFlight = null
      }
    })()
  }
  return refreshInFlight
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Gắn Authorization và tự refresh + retry khi 401. Mặc định true. */
  auth?: boolean
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options

  let res = await rawRequest(path, method, body, auth)

  if (res.status === 401 && auth) {
    const refreshed = await refreshSession()
    if (refreshed) {
      res = await rawRequest(path, method, body, auth)
    }
  }

  if (!res.ok) {
    throw await parseError(res)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return (await res.json()) as T
}

import { ApiClientError } from '../api/client'

/**
 * Map mã lỗi nghiệp vụ của backend (AuthService) sang câu tiếng Việt
 * thân thiện với người dùng. Không có trong map → hiển thị message gốc.
 */
const CODE_HINTS: Record<string, string> = {
  AUTH_EMAIL_EXISTS: 'Email này đã được đăng ký. Thử đăng nhập hoặc quên mật khẩu.',
  AUTH_INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.',
  AUTH_REFRESH_INVALID: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
  AUTH_REFRESH_MISSING: 'Chưa đăng nhập hoặc phiên đã hết hạn.',
  AUTH_WRONG_PASSWORD: 'Mật khẩu hiện tại không đúng.',
  AUTH_SAME_PASSWORD: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  AUTH_NO_PASSWORD: 'Tài khoản này đăng nhập bằng Google nên không có mật khẩu.',
  AUTH_ACTION_TOKEN_INVALID: 'Liên kết không hợp lệ, đã hết hạn hoặc đã được sử dụng.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa. Liên hệ bộ phận hỗ trợ.',
  ACCOUNT_DISABLED: 'Tài khoản đã bị vô hiệu hóa.',
  USER_NOT_FOUND: 'Không tìm thấy người dùng.',
  SESSION_NOT_FOUND: 'Phiên đăng nhập không tồn tại hoặc đã bị thu hồi.',
  VALIDATION_ERROR: 'Dữ liệu chưa hợp lệ, kiểm tra lại các trường bên dưới.',
  MALFORMED_REQUEST: 'Dữ liệu gửi đi không đúng định dạng.',
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiClientError) {
    return CODE_HINTS[err.code] ?? err.message
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return 'Có lỗi không mong đợi, vui lòng thử lại.'
}

export function fieldErrorOf(err: unknown, field: string): string | undefined {
  if (err instanceof ApiClientError) {
    return err.fieldErrors[field]
  }
  return undefined
}

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api/auth'
import { Icon } from '../../components/ui/Icon'
import { errorMessage, fieldErrorOf } from '../../lib/errorMessages'
import './auth.css'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const urlToken = params.get('token') ?? ''

  const [token, setToken] = useState(urlToken)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!token.trim()) {
      setError('Thiếu mã đặt lại mật khẩu trong liên kết.')
      return
    }
    if (password.length < 8) {
      setError('Mật khẩu cần ít nhất 8 ký tự.')
      return
    }
    if (password !== confirm) {
      setError('Mật khẩu nhập lại không khớp.')
      return
    }
    setSubmitting(true)
    try {
      await authApi.resetPassword(token.trim(), password)
      setDone(true)
    } catch (err) {
      const fieldNew = fieldErrorOf(err, 'newPassword')
      setError(fieldNew ?? errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <section className="auth">
        <div className="container">
          <div className="auth-wrap">
            <div className="auth-card">
              <div className="auth-success">
                <Icon name="checkCircle" size={44} />
                <h2>Đặt lại mật khẩu thành công</h2>
                <p>
                  Mật khẩu mới đã được thiết lập và mọi phiên đăng nhập cũ đã bị thu hồi. Hãy đăng
                  nhập lại bằng mật khẩu mới.
                </p>
                <Link to="/login" className="btn btn--dark btn--block">
                  Đăng nhập ngay
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="auth">
      <div className="container">
        <div className="auth-wrap">
          <div className="auth-card">
            <span className="auth-tag mono">AIRBID — TÀI KHOẢN</span>
            <h1>Đặt lại mật khẩu</h1>
            <p className="auth-desc">Chọn mật khẩu mới cho tài khoản của bạn.</p>

            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="reset-token">
                  Mã đặt lại (token)
                </label>
                <input
                  id="reset-token"
                  className="input"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Tự động điền từ liên kết trong email"
                  required
                />
                {!urlToken && (
                  <p className="field-hint">
                    Liên kết thiếu token — dán mã từ email đặt lại mật khẩu.
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reset-password">
                  Mật khẩu mới
                </label>
                <input
                  id="reset-password"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reset-confirm">
                  Nhập lại mật khẩu mới
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button type="submit" className="btn btn--dark btn--block btn--lg" disabled={submitting}>
                {submitting ? 'Đang lưu…' : 'Đặt lại mật khẩu'}
              </button>
            </form>

            <p className="auth-alt">
              <Link to="/login">Về trang đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

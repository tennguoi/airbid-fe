import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../../api/auth'
import { errorMessage } from '../../lib/errorMessages'
import './auth.css'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Email chưa hợp lệ.')
      return
    }
    setSubmitting(true)
    try {
      await authApi.forgotPassword(email.trim())
      setSentTo(email.trim())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth">
      <div className="container">
        <div className="auth-wrap">
          <div className="auth-card">
            <span className="auth-tag mono">AIRBID — TÀI KHOẢN</span>
            <h1>Quên mật khẩu</h1>
            <p className="auth-desc">
              Nhập email đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
            </p>

            {sentTo ? (
              <div className="auth-success">
                <div className="auth-banner auth-banner--info" role="status">
                  Nếu email <b>{sentTo}</b> tồn tại, liên kết đặt lại mật khẩu đã được gửi. Kiểm
                  tra cả hộp thư spam.
                </div>
                <p className="auth-dev-note">
                  Bản dev: liên kết đặt lại được in trong console của backend — tìm dòng
                  &quot;[DEV-EMAIL]&quot;.
                </p>
                <Link to="/login" className="btn btn--dark btn--block">
                  Về trang đăng nhập
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div className="auth-banner auth-banner--error" role="alert">
                    {error}
                  </div>
                )}
                <form onSubmit={onSubmit} noValidate>
                  <div className="field">
                    <label className="field-label" htmlFor="forgot-email">
                      Email
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      className="input"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@congty.vn"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn--dark btn--block btn--lg"
                    disabled={submitting}
                  >
                    {submitting ? 'Đang gửi…' : 'Gửi liên kết đặt lại'}
                  </button>
                </form>
              </>
            )}

            <p className="auth-alt">
              Nhớ lại mật khẩu rồi? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { SocialAuthButtons } from '../../components/auth/SocialAuthButtons'
import { errorMessage } from '../../lib/errorMessages'
import './auth.css'

export function LoginPage() {
  const { user, status, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Đã đăng nhập thì không cần trang này nữa
  if (status === 'authenticated' && user) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const loggedInUser = await login(email.trim(), password)
      const defaultDestination =
        loggedInUser.platformRole === 'ADMIN' || loggedInUser.platformRole === 'SUPER_ADMIN'
          ? '/account'
          : '/'
      navigate(from === '/' ? defaultDestination : from, { replace: true })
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
            <h1>Đăng nhập</h1>
            <p className="auth-desc">Truy cập phòng đấu giá và quản lý các lô của bạn.</p>

            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="login-email">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@congty.vn"
                  required
                />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <label className="field-label" htmlFor="login-password">
                    Mật khẩu
                  </label>
                  <Link className="field-link" to="/forgot-password">
                    Quên mật khẩu?
                  </Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button type="submit" className="btn btn--dark btn--block btn--lg" disabled={submitting}>
                {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
              </button>
            </form>

            <SocialAuthButtons />

            <p className="auth-alt">
              Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

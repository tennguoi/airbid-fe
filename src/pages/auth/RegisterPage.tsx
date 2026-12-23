import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { SocialAuthButtons } from '../../components/auth/SocialAuthButtons'
import { Icon } from '../../components/ui/Icon'
import { errorMessage, fieldErrorOf } from '../../lib/errorMessages'
import './auth.css'

export function RegisterPage() {
  const { register } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [duplicateEmail, setDuplicateEmail] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  const validate = (): string | null => {
    if (!fullName.trim()) return 'Vui lòng nhập họ tên.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Email chưa hợp lệ.'
    if (password.length < 8) return 'Mật khẩu cần ít nhất 8 ký tự.'
    if (password !== confirm) return 'Mật khẩu nhập lại không khớp.'
    return null
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setDuplicateEmail(false)

    const invalid = validate()
    if (invalid) {
      setError(invalid)
      return
    }

    setSubmitting(true)
    try {
      await register({ email: email.trim(), password, fullName: fullName.trim() })
      setDone(email.trim())
    } catch (err) {
      const fieldEmail = fieldErrorOf(err, 'email')
      const msg = fieldEmail ?? errorMessage(err)
      setError(msg)
      if (/tồn tại|đã được|already|in use|409/i.test(msg)) {
        setDuplicateEmail(true)
      }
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
                <h2>Kiểm tra email của bạn</h2>
                <p>
                  Chúng tôi đã gửi liên kết xác minh tới <b>{done}</b>. Mở liên kết để kích hoạt
                  tài khoản trước khi đăng nhập.
                </p>
                <p className="auth-dev-note">
                  Bản dev: liên kết xác minh được in trong console của backend — tìm dòng
                  &quot;[DEV-EMAIL]&quot;.
                </p>
                <Link to="/login" className="btn btn--dark btn--block">
                  Đến trang đăng nhập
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
            <h1>Tạo tài khoản</h1>
            <p className="auth-desc">
              Bước đầu để tham gia đấu giá — sau này bạn sẽ tạo tổ chức doanh nghiệp và chờ xác
              minh để được bid.
            </p>

            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <div>{error}</div>
                {duplicateEmail && (
                  <div style={{ marginTop: 8 }}>
                    Email này đã có tài khoản. Bạn có thể{' '}
                    <Link to="/login">đăng nhập</Link> hoặc{' '}
                    <Link to="/forgot-password">khôi phục mật khẩu</Link>.
                  </div>
                )}
              </div>
            )}

            <form onSubmit={onSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="reg-name">
                  Họ và tên
                </label>
                <input
                  id="reg-name"
                  className="input"
                  autoComplete="name"
                  maxLength={255}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  required
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reg-email">
                  Email công ty
                </label>
                <input
                  id="reg-email"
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
                <label className="field-label" htmlFor="reg-password">
                  Mật khẩu
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  maxLength={100}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  required
                />
                <p className="field-hint">8–100 ký tự. Dùng mật khẩu mạnh, chưa dùng ở nơi khác.</p>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reg-confirm">
                  Nhập lại mật khẩu
                </label>
                <input
                  id="reg-confirm"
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
                {submitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
              </button>
            </form>

            <SocialAuthButtons />

            <p className="auth-alt">
              Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

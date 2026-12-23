import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import './auth.css'

/**
 * Đích redirect sau Google OAuth2 (app.auth.frontend-redirect-url).
 * Backend đã đặt refresh cookie — chỉ cần gọi bootstrap để nhận access token.
 */
export function AuthCallbackPage() {
  const [params] = useSearchParams()
  const { bootstrapSession } = useAuth()
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const oauthError = params.get('error')
    if (oauthError) {
      setFailed(true)
      return
    }
    void bootstrapSession().then((ok) => {
      if (ok) {
        navigate('/', { replace: true })
      } else {
        setFailed(true)
      }
    })
  }, [params, bootstrapSession, navigate])

  return (
    <section className="auth">
      <div className="container">
        <div className="auth-wrap">
          <div className="auth-card">
            <span className="auth-tag mono">AIRBID — TÀI KHOẢN</span>
            {failed ? (
              <div className="auth-success">
                <h2>Đăng nhập bằng Google chưa thành công</h2>
                <p>Vui lòng thử lại hoặc đăng nhập bằng email và mật khẩu.</p>
                <Link to="/login" className="btn btn--dark btn--block">
                  Về trang đăng nhập
                </Link>
              </div>
            ) : (
              <div className="auth-center">
                <span className="spinner" role="status" aria-label="Đang xử lý" />
                <p>Đang hoàn tất đăng nhập…</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

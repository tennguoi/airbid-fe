import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api/auth'
import { Icon } from '../../components/ui/Icon'
import { errorMessage } from '../../lib/errorMessages'
import './auth.css'

type VerifyState = 'idle' | 'working' | 'success' | 'error'

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const urlToken = params.get('token') ?? ''

  const [manualToken, setManualToken] = useState('')
  const [state, setState] = useState<VerifyState>(urlToken ? 'working' : 'idle')
  const [error, setError] = useState<string | null>(null)

  const verify = useCallback(async (token: string) => {
    setState('working')
    setError(null)
    try {
      await authApi.verifyEmail(token.trim())
      setState('success')
    } catch (err) {
      setError(errorMessage(err))
      setState('error')
    }
  }, [])

  // Có token trong URL (từ email) → xác minh ngay khi mở trang
  useEffect(() => {
    if (urlToken) {
      void verify(urlToken)
    }
  }, [urlToken, verify])

  return (
    <section className="auth">
      <div className="container">
        <div className="auth-wrap">
          <div className="auth-card">
            <span className="auth-tag mono">AIRBID — TÀI KHOẢN</span>

            {state === 'working' && (
              <div className="auth-center">
                <span className="spinner" role="status" aria-label="Đang xác minh" />
                <p>Đang xác minh email của bạn…</p>
              </div>
            )}

            {state === 'success' && (
              <div className="auth-success">
                <Icon name="checkCircle" size={44} />
                <h2>Email đã được xác minh</h2>
                <p>
                  Tài khoản của bạn đã sẵn sàng. Đăng nhập để bắt đầu khám phá các lô đấu giá.
                </p>
                <Link to="/login" className="btn btn--dark btn--block">
                  Đăng nhập ngay
                </Link>
              </div>
            )}

            {state === 'error' && (
              <div className="auth-success">
                <Icon name="help" size={44} />
                <h2>Xác minh chưa thành công</h2>
                {error && (
                  <div className="auth-banner auth-banner--error" role="alert">
                    {error}
                  </div>
                )}
                <p>Dán lại mã xác minh từ email (nếu còn) hoặc yêu cầu liên kết mới.</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (manualToken.trim()) void verify(manualToken)
                  }}
                >
                  <div className="field">
                    <label className="field-label" htmlFor="verify-token">
                      Mã xác minh
                    </label>
                    <input
                      id="verify-token"
                      className="input"
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      placeholder="Token trong email xác minh"
                    />
                  </div>
                  <button type="submit" className="btn btn--dark btn--block">
                    Xác minh lại
                  </button>
                </form>
                <p className="auth-alt">
                  <Link to="/login">Về trang đăng nhập</Link>
                </p>
              </div>
            )}

            {state === 'idle' && (
              <div className="auth-success">
                <h2>Xác minh email</h2>
                <p>
                  Mở liên kết trong email xác minh của bạn — trang này sẽ tự động xác minh khi
                  liên kết chứa mã token.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (manualToken.trim()) void verify(manualToken)
                  }}
                >
                  <div className="field">
                    <label className="field-label" htmlFor="verify-token-manual">
                      Hoặc dán mã xác minh vào đây
                    </label>
                    <input
                      id="verify-token-manual"
                      className="input"
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      placeholder="Token trong email xác minh"
                    />
                  </div>
                  <button type="submit" className="btn btn--dark btn--block">
                    Xác minh
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

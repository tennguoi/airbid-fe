import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

/** Chặn route cần đăng nhập: guest → /login (ghi nhớ vị trí để quay lại) */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <section className="section">
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <span className="spinner" role="status" aria-label="Đang tải" />
        </div>
      </section>
    )
  }

  if (status === 'guest') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

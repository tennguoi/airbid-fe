import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../../api/auth'
import type { AuthSession } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { OrganizationSection } from '../../components/account/OrganizationSection'
import { VerificationReviewQueue } from '../../components/account/VerificationReviewQueue'
import { Icon } from '../../components/ui/Icon'
import {
  PLATFORM_ROLE_LABEL,
  USER_STATUS_LABEL,
  describeUserAgent,
  formatDateTime,
  formatRelative,
} from '../../lib/format'
import { errorMessage, fieldErrorOf } from '../../lib/errorMessages'
import './account.css'

function ProfileCard() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="account-card">
      <h2>
        <Icon name="userCheck" size={18} /> Hồ sơ
      </h2>
      <dl className="kv">
        <div className="kv-row">
          <dt>Họ tên</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>{user.fullName}</dd>
        </div>
        <div className="kv-row">
          <dt>Email</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>{user.email}</dd>
        </div>
        <div className="kv-row">
          <dt>Vai trò</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>{PLATFORM_ROLE_LABEL[user.platformRole] ?? user.platformRole}</dd>
        </div>
        <div className="kv-row">
          <dt>Trạng thái</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>{USER_STATUS_LABEL[user.status] ?? user.status}</dd>
        </div>
        <div className="kv-row">
          <dt>Email xác minh</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>
            {user.emailVerifiedAt
              ? `Đã xác minh · ${formatDateTime(user.emailVerifiedAt)}`
              : 'Chưa xác minh'}
          </dd>
        </div>
        <div className="kv-row">
          <dt>Ngày tham gia</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd>{formatDateTime(user.createdAt)}</dd>
        </div>
        <div className="kv-row">
          <dt>User ID</dt>
          <span className="kv-dots" aria-hidden="true" />
          <dd className="mono">{user.id}</dd>
        </div>
      </dl>
    </div>
  )
}

function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (newPassword.length < 8) {
      setError('Mật khẩu mới cần ít nhất 8 ký tự.')
      return
    }
    if (newPassword !== confirm) {
      setError('Mật khẩu nhập lại không khớp.')
      return
    }

    setSubmitting(true)
    try {
      await authApi.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirm('')
      setSuccess('Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất khỏi tài khoản.')
    } catch (err) {
      const fieldNew = fieldErrorOf(err, 'newPassword')
      const fieldCurrent = fieldErrorOf(err, 'currentPassword')
      setError(fieldNew ?? fieldCurrent ?? errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="account-card">
      <h2>
        <Icon name="lock" size={18} /> Đổi mật khẩu
      </h2>

      {success && (
        <div className="form-success" role="status">
          <Icon name="checkCircle" size={15} /> {success}
        </div>
      )}
      {error && (
        <div className="form-error" role="alert">
          <Icon name="zap" size={15} /> {error}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="cp-current">
            Mật khẩu hiện tại
          </label>
          <input
            id="cp-current"
            type="password"
            className="input"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="cp-new">
            Mật khẩu mới
          </label>
          <input
            id="cp-new"
            type="password"
            className="input"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự"
            required
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="cp-confirm">
            Nhập lại mật khẩu mới
          </label>
          <input
            id="cp-confirm"
            type="password"
            className="input"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn--dark" disabled={submitting}>
          {submitting ? 'Đang lưu…' : 'Cập nhật mật khẩu'}
        </button>
      </form>
    </div>
  )
}

function SessionsCard() {
  const [sessions, setSessions] = useState<AuthSession[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [revoking, setRevoking] = useState<string | null>(null)

  const loadSessions = useCallback(async () => {
    try {
      setSessions(await authApi.sessions())
      setError(null)
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [])

  useEffect(() => {
    void loadSessions()
  }, [loadSessions])

  const revoke = async (id: string) => {
    setRevoking(id)
    try {
      await authApi.revokeSession(id)
      await loadSessions()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setRevoking(null)
    }
  }

  return (
    <div className="account-card account-card--wide">
      <h2>
        <Icon name="monitor" size={18} /> Phiên đăng nhập
        {sessions && (
          <span className="account-session-count mono">{sessions.length} thiết bị</span>
        )}
      </h2>

      {error && (
        <div className="form-error" role="alert">
          <Icon name="zap" size={15} /> {error}
        </div>
      )}

      {sessions === null && !error && (
        <div className="auth-center">
          <span className="spinner" role="status" aria-label="Đang tải phiên" />
        </div>
      )}

      {sessions && (
        <div className="session-list">
          {sessions.map((session) => (
            <div className="session-row" key={session.id}>
              <div className="session-main">
                <b>
                  {describeUserAgent(session.userAgent)}
                  {session.current && <span className="badge badge--live">Phiên này</span>}
                </b>
                <span>
                  IP {session.ipAddress ?? '—'} · hoạt động {formatRelative(session.lastUsedAt)} ·
                  đăng nhập {formatDateTime(session.createdAt)}
                </span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => void revoke(session.id)}
                disabled={revoking === session.id}
              >
                {revoking === session.id ? 'Đang thu hồi…' : 'Thu hồi'}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="session-note">
        Thu hồi một phiên sẽ đăng xuất thiết bị tương ứng. Access token chỉ sống 15 phút trên từng
        thiết bị và được gia hạn ngầm qua refresh cookie.
      </p>
    </div>
  )
}

export function AccountPage() {
  const { user, logout, logoutAll } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const handleLogoutAll = async () => {
    await logoutAll()
    navigate('/login')
  }

  if (!user) return null

  return (
    <section className="account">
      <div className="container">
        <header className="account-head">
          <span className="eyebrow">Tài khoản</span>
          <h1>{user.fullName}</h1>
          <p>
            {user.email} · thành viên từ {formatDateTime(user.createdAt)}
          </p>
        </header>

        <div className="account-grid">
          <ProfileCard />
          <ChangePasswordCard />
          <SessionsCard />

          {(user.platformRole === 'ADMIN' || user.platformRole === 'SUPER_ADMIN') && (
            <VerificationReviewQueue />
          )}

          <div className="account-card account-card--wide">
            <h2>
              <Icon name="shield" size={18} /> Kết thúc phiên
            </h2>
            <div className="account-footer">
              <p>
                Đăng xuất thiết bị này, hoặc thu hồi toàn bộ phiên trên mọi thiết bị (kể cả phiên
                hiện tại).
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--outline" onClick={() => void handleLogout()}>
                  Đăng xuất
                </button>
                <button
                  type="button"
                  className="btn btn--danger-outline"
                  onClick={() => void handleLogoutAll()}
                >
                  Đăng xuất mọi thiết bị
                </button>
              </div>
            </div>
          </div>
          <OrganizationSection />
        </div>
      </div>
    </section>
  )
}

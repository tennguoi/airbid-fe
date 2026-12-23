import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from './Logo'
import { useAuth } from '../auth/AuthContext'
import './navbar.css'

const LINKS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/how-it-works', label: 'Cách hoạt động' },
  { to: '/for-advertisers', label: 'Cho doanh nghiệp' },
  { to: '/for-stations', label: 'Cho đài phát thanh' },
  { to: '/auctions', label: 'Phiên đấu giá' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, status, logout } = useAuth()
  const navigate = useNavigate()

  // Đóng menu mobile khi chuyển trang
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const authed = status === 'authenticated' && user !== null
  const firstName = user?.fullName.trim().split(/\s+/).slice(-1)[0] ?? ''

  const handleLogout = async () => {
    setOpen(false)
    await logout()
    navigate('/')
  }

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="nav__brand" aria-label="AirBid — về trang chủ">
          <Logo />
        </Link>

        <nav className="nav__links" aria-label="Điều hướng chính">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav__link ${isActive ? 'nav__link--active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav__spacer" />

        {status !== 'loading' && (
          <div className="nav__auth">
            {authed ? (
              <>
                <Link className="btn btn--outline btn--sm" to="/account">
                  {firstName}
                </Link>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => void handleLogout()}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn--ghost btn--sm" to="/login">
                  Đăng nhập
                </Link>
                <Link className="btn btn--dark btn--sm" to="/register">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          className={`nav__burger ${open ? 'nav__burger--open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={open}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {open && (
        <div className="nav__mobile">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `nav__mobile-link ${isActive ? 'nav__mobile-link--active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="nav__mobile-auth">
            {authed ? (
              <>
                <Link className="btn btn--outline btn--md" to="/account">
                  Tài khoản của {firstName}
                </Link>
                <button
                  type="button"
                  className="btn btn--dark btn--md"
                  onClick={() => void handleLogout()}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn--outline btn--md" to="/login">
                  Đăng nhập
                </Link>
                <Link className="btn btn--primary btn--md" to="/register">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

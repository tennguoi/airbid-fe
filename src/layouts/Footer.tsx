import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import './footer.css'

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Khám phá',
    links: [
      { label: 'Trang chủ', to: '/' },
      { label: 'Cách hoạt động', to: '/how-it-works' },
      { label: 'Phiên đấu giá', to: '/auctions' },
    ],
  },
  {
    title: 'Đối tác',
    links: [
      { label: 'Cho doanh nghiệp', to: '/for-advertisers' },
      { label: 'Cho đài phát thanh', to: '/for-stations' },
      { label: 'Đăng ký tổ chức', to: '/for-advertisers' },
    ],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { label: 'Câu hỏi thường gặp', to: '/how-it-works#faq' },
      { label: 'Quy tắc đấu giá', to: '/how-it-works#rules' },
      { label: 'Điều khoản sử dụng', to: '/how-it-works#faq' },
      { label: 'Bảo mật', to: '/how-it-works#faq' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Logo tone="light" />
          <p>
            Sàn đấu giá thời lượng quảng cáo phát thanh — kết nối đài phát thanh và doanh nghiệp,
            minh bạch từ từng bid đến lần phát trên sóng.
          </p>
          <div className="footer__note">
            Portfolio demo — toàn bộ đài, số liệu và giao dịch trên trang là dữ liệu mô phỏng.
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div className="footer__col" key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container footer__bottom">
        <span>© 2026 AirBid — Radio Advertising Bidding Platform.</span>
        <span className="footer__bottom-note">Web: React + Vite · Backend: Spring Boot · Studio: Tauri</span>
      </div>
    </footer>
  )
}

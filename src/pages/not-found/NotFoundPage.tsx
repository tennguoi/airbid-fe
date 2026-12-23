import { ButtonLink } from '../../components/ui/Button'

export function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center' }}>
        <p className="mono" style={{ fontSize: 64, fontWeight: 700, color: 'var(--amber-500)', margin: 0 }}>
          404
        </p>
        <h1 style={{ fontSize: 30, marginTop: 8 }}>Trang không tồn tại</h1>
        <p style={{ marginTop: 12, color: 'var(--muted)' }}>
          Đường dẫn bạn truy cập không có trên AirBid — nhưng khung giờ vàng thì vẫn còn đó.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28 }}>
          <ButtonLink to="/" variant="outline">
            Về trang chủ
          </ButtonLink>
          <ButtonLink to="/auctions" iconEnd="arrowRight">
            Xem phiên đấu giá
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}

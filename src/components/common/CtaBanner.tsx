import { ButtonLink } from '../ui/Button'
import './cta-banner.css'

interface CtaBannerProps {
  title?: string
  description?: string
}

/** Banner CTA dùng cuối mọi trang giới thiệu */
export function CtaBanner({
  title = 'Sẵn sàng giành khung giờ vàng?',
  description = 'Tham gia phiên đấu giá kế tiếp hoặc đưa slot của đài bạn lên sàn — chỉ mất vài phút để bắt đầu.',
}: CtaBannerProps) {
  return (
    <section className="section">
      <div className="container">
        <div className="cta">
          <h2>{title}</h2>
          <p>{description}</p>
          <div className="cta__actions">
            <ButtonLink to="/auctions" variant="dark" size="lg" iconEnd="arrowRight">
              Khám phá phiên đấu giá
            </ButtonLink>
            <ButtonLink to="/for-stations" variant="dark-outline" size="lg">
              Cho đài phát thanh
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

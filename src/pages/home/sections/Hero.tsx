import { Link } from 'react-router-dom'
import { auctions, seedBids } from '../../../data/auctions'
import { ButtonLink } from '../../../components/ui/Button'
import { Icon } from '../../../components/ui/Icon'
import { useCountdown, pad } from '../../../hooks/useCountdown'
import { formatAirDate, formatNumber, formatVnd, POSITION_LABEL } from '../../../lib/format'
import type { Auction } from '../../../types/auction'

/* ------------------------------------------------------------------ */
/* "Vé lô" — thẻ lot đấu giá phong cách catalog đấu giá truyền thống   */
/* ------------------------------------------------------------------ */

function LotTicket({ auction }: { auction: Auction }) {
  const countdown = useCountdown(auction.endsAt)
  const recentBids = [...seedBids].slice(-3).reverse()
  const urgent = !countdown.ended && countdown.totalMs < 15 * 60_000

  const timeLabel = countdown.ended
    ? 'HẾT GIỜ'
    : `${countdown.days > 0 ? `${countdown.days}N ` : ''}${pad(countdown.hours)}:${pad(
        countdown.minutes,
      )}:${pad(countdown.seconds)}`

  return (
    <div className="lot-wrap">
      <article className="lot" aria-label={`Lô đấu giá ${auction.id}`}>
        <span className="lot__stamp" aria-hidden="true">
          AIRBID
        </span>

        <header className="lot__head">
          <span className="lot__no mono">LÔ #{auction.id.replace('AUC-', '')}</span>
          <span className="lot__live">
            <span className="pulse-dot" aria-hidden="true" />
            ĐANG ĐẤU GIÁ
          </span>
        </header>

        <div className="lot__price">
          <span className="lot__price-label">Giá hiện tại</span>
          <strong className="mono">
            {formatNumber(auction.currentPrice)}
            <small> ₫</small>
          </strong>
          <span className="lot__inc">Bước giá +{formatVnd(auction.minIncrement)}</span>
        </div>

        <dl className="lot__facts">
          <div className="lot__row">
            <dt>Đài</dt>
            <span className="lot__dots" aria-hidden="true" />
            <dd>{auction.stationName}</dd>
          </div>
          <div className="lot__row">
            <dt>Chương trình</dt>
            <span className="lot__dots" aria-hidden="true" />
            <dd>{auction.programName}</dd>
          </div>
          <div className="lot__row">
            <dt>Lên sóng</dt>
            <span className="lot__dots" aria-hidden="true" />
            <dd>
              {formatAirDate(auction.airDate)} · {auction.airTime}
            </dd>
          </div>
          <div className="lot__row">
            <dt>Vị trí</dt>
            <span className="lot__dots" aria-hidden="true" />
            <dd>
              {auction.durationSeconds}s · {POSITION_LABEL[auction.position]}
            </dd>
          </div>
          <div className="lot__row">
            <dt>Thính giả</dt>
            <span className="lot__dots" aria-hidden="true" />
            <dd>~{formatNumber(auction.estimatedListeners)}/lần phát</dd>
          </div>
        </dl>

        <div className="lot__ledger">
          <span className="lot__ledger-title">Bid mới nhất</span>
          {recentBids.map((bid) => (
            <div className="lot__ledger-row mono" key={bid.id}>
              <span className="lot__ledger-seq">#{bid.seq}</span>
              <span className="lot__ledger-alias">{bid.alias}</span>
              <span className="lot__ledger-amt">{formatVnd(bid.amount)}</span>
              <span className="lot__ledger-time">{bid.at.slice(11, 19)}</span>
            </div>
          ))}
        </div>

        <footer className="lot__foot">
          <div className="lot__countdown">
            <span className="lot__countdown-label">Kết thúc sau</span>
            <b className={`mono ${urgent ? 'lot__countdown-urgent' : ''}`}>{timeLabel}</b>
          </div>
          <Link to={`/auctions/${auction.id}`} className="lot__cta">
            Vào phòng đấu <Icon name="arrowRight" size={16} />
          </Link>
        </footer>
      </article>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ticker giá — dải chạy như bảng giao dịch                            */
/* ------------------------------------------------------------------ */

function Ticker() {
  const items = auctions.map((a) => ({
    id: a.id,
    name: a.programName,
    price: formatVnd(a.currentPrice),
    status: a.status,
  }))
  // Nhân đôi để loop marquee liền mạch (translateX -50%)
  const doubled = [...items, ...items]

  return (
    <div className="hero__ticker" aria-hidden="true">
      <div className="hero__ticker-track">
        {doubled.map((item, i) => (
          <span className="hero__ticker-item" key={`${item.id}-${i}`}>
            <b className="mono">{item.id}</b>
            <span>{item.name}</span>
            <span className="mono">{item.price}</span>
            {item.status === 'LIVE' && (
              <span className="hero__ticker-state hero__ticker-state--live">▲ đang đấu</span>
            )}
            {item.status === 'SCHEDULED' && <span className="hero__ticker-state">· sắp mở</span>}
            {item.status === 'SETTLED' && (
              <span className="hero__ticker-state hero__ticker-state--sold">● đã bán</span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero() {
  const featured = auctions[0]

  return (
    <section className="hero">
      {/* Dải ngày âm lịch kiểu trang nhất catalog */}
      <div className="hero__strip">
        <div className="container hero__strip-inner">
          <span>Sàn đấu giá thời lượng quảng cáo phát thanh — Kỳ 12/2026</span>
          <span className="hero__strip-live">
            <span className="pulse-dot" aria-hidden="true" /> Giá cập nhật trực tiếp
          </span>
        </div>
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <h1 className="hero__title">
            Mỗi giây lên sóng
            <br />
            là một <em>lô đấu giá</em>
            <br />
            minh bạch.
          </h1>

          <p className="hero__desc">
            AirBid đưa các vị trí quảng cáo còn trống của đài lên sàn thành những lô đấu giá công
            khai — trả giá theo thời gian thực, lịch sử bid không thể chỉnh sửa, và đồng hành đến
            tận lần phát trên sóng.
          </p>

          <div className="hero__cta">
            <ButtonLink to="/auctions" size="lg" iconEnd="arrowRight">
              Đấu giá ngay
            </ButtonLink>
            <ButtonLink to="/for-stations" variant="outline" size="lg">
              Đăng ký đài của bạn
            </ButtonLink>
          </div>

          <ul className="hero__index">
            <li>
              <span className="hero__index-no mono">01</span>
              <div>
                <b>Lead-time 48 giờ</b>
                <span>Mọi phiên kết thúc trước giờ phát ít nhất 48 giờ</span>
              </div>
            </li>
            <li>
              <span className="hero__index-no mono">02</span>
              <div>
                <b>Thanh toán 4 giờ</b>
                <span>Người thắng chốt đơn ngay khi phiên khép lại</span>
              </div>
            </li>
            <li>
              <span className="hero__index-no mono">03</span>
              <div>
                <b>Lịch sử bất biến</b>
                <span>Mọi bid được ghi append-only, không thể sửa hay xóa</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="hero__visual">
          <LotTicket auction={featured} />
        </div>
      </div>

      <Ticker />
    </section>
  )
}

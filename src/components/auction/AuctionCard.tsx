import { Link } from 'react-router-dom'
import type { Auction } from '../../types/auction'
import { Badge } from '../ui/Badge'
import { Countdown } from '../ui/Countdown'
import { Icon } from '../ui/Icon'
import { formatAirDate, formatNumber, formatVnd, POSITION_LABEL } from '../../lib/format'
import './auction-card.css'

const STATUS_LABEL: Record<Auction['status'], string> = {
  LIVE: 'Đang đấu giá',
  SCHEDULED: 'Sắp mở',
  SETTLED: 'Đã chốt',
}

const STATUS_VARIANT = {
  LIVE: 'live',
  SCHEDULED: 'scheduled',
  SETTLED: 'settled',
} as const

export function AuctionCard({ auction }: { auction: Auction }) {
  const ended = auction.status === 'SETTLED'
  const hasBids = auction.bidCount > 0 && auction.currentPrice > auction.startingPrice

  return (
    <article className="acard card">
      <div className="acard__top">
        <Badge variant={STATUS_VARIANT[auction.status]} pulse={auction.status === 'LIVE'}>
          {STATUS_LABEL[auction.status]}
        </Badge>
        <span className="acard__id mono">{auction.id}</span>
      </div>

      <h3 className="acard__title">
        <Link to={`/auctions/${auction.id}`}>{auction.programName}</Link>
      </h3>
      <p className="acard__station">
        <Icon name="radio" size={15} /> {auction.stationName} · {auction.stationCity}
      </p>

      <ul className="acard__meta">
        <li>
          <Icon name="calendar" size={15} /> {formatAirDate(auction.airDate)} · {auction.airTime}
        </li>
        <li>
          <Icon name="mic" size={15} /> {auction.durationSeconds}s · {POSITION_LABEL[auction.position]}
        </li>
        <li>
          <Icon name="users" size={15} /> ~{formatNumber(auction.estimatedListeners)} thính giả
        </li>
      </ul>

      <div className="acard__price">
        <div className="acard__price-main">
          <span>{ended ? 'Giá thắng' : hasBids ? 'Giá hiện tại' : 'Giá khởi điểm'}</span>
          <strong className="mono">{formatVnd(auction.currentPrice)}</strong>
        </div>
        {!ended && hasBids && (
          <span className="acard__start">khởi điểm {formatVnd(auction.startingPrice)}</span>
        )}
      </div>

      <div className="acard__foot">
        {ended ? (
          <span className="acard__winner">
            <Icon name="checkCircle" size={15} /> Người thắng: {auction.leaderAlias}
          </span>
        ) : auction.status === 'SCHEDULED' ? (
          <Countdown endsAt={auction.startsAt} prefix="Mở bid sau" />
        ) : (
          <Countdown endsAt={auction.endsAt} prefix="Kết thúc sau" />
        )}
        <span className="acard__bids">
          {auction.bidCount} bid
          {!ended && auction.leaderAlias && (
            <>
              {' '}
              · dẫn đầu <b>{auction.leaderAlias}</b>
            </>
          )}
        </span>
      </div>

      <Link to={`/auctions/${auction.id}`} className="acard__cta">
        {ended ? 'Xem kết quả' : auction.status === 'SCHEDULED' ? 'Xem chi tiết slot' : 'Vào phòng đấu'}
        <Icon name="arrowRight" size={16} />
      </Link>
    </article>
  )
}

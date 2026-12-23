import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Countdown } from '../../components/ui/Countdown'
import { Icon } from '../../components/ui/Icon'
import { getAuctionById, seedBids } from '../../data/auctions'
import { useCountdown } from '../../hooks/useCountdown'
import {
  formatAirDate,
  formatNumber,
  formatTimeOnly,
  formatVnd,
  POSITION_LABEL,
} from '../../lib/format'
import type { BidRecord } from '../../types/auction'
import './auction-room.css'

/* ------------------------------------------------------------------ */
/* Cấu hình demo — bám theo business rules trong tài liệu thiết kế     */
/* ------------------------------------------------------------------ */

const MY_ALIAS = 'Bidder-9K2C'
const RIVAL_ALIASES = ['Bidder-2C41', 'Bidder-A19B', 'Bidder-54E2', 'Bidder-83D0', 'Bidder-B6F1']

const SNIPING_WINDOW_MS = 2 * 60_000 // BR-AUC-011: 2 phút cuối
const EXTENSION_MS = 2 * 60_000 // gia hạn +2 phút
const MAX_EXTENSIONS = 5 // tối đa 5 lần
const JUMP_THRESHOLD_RATIO = 2 // BR-AUC-010: nhảy giá gấp đôi phải confirm

interface RoomState {
  price: number
  bidCount: number
  leaderAlias: string | null
  endsAtMs: number
  extensions: number
  bids: BidRecord[]
}

interface Notice {
  tone: 'success' | 'warn' | 'error' | 'info'
  text: string
}

let liveBidId = 100
const makeBid = (seq: number, alias: string, amount: number, isYou = false): BidRecord => ({
  id: `live-${liveBidId++}`,
  seq,
  alias,
  amount,
  at: new Date().toISOString(),
  isYou,
})

const pickRival = (currentLeader: string | null): string => {
  const pool = RIVAL_ALIASES.filter((a) => a !== currentLeader)
  return pool[Math.floor(Math.random() * pool.length)]
}

/** Anti-sniping: nếu bid rơi vào 2 phút cuối và chưa vượt cap → gia hạn end_time */
const antiSnipingOf = (room: RoomState): { endsAtMs: number; extensions: number } | null => {
  const remaining = room.endsAtMs - Date.now()
  if (remaining > 0 && remaining < SNIPING_WINDOW_MS && room.extensions < MAX_EXTENSIONS) {
    return { endsAtMs: room.endsAtMs + EXTENSION_MS, extensions: room.extensions + 1 }
  }
  return null
}

const RULE_CHIPS = [
  'Bid đầu ≥ giá khởi điểm',
  'Bid sau ≥ giá hiện tại + bước giá',
  'Không tự nâng giá khi đang dẫn đầu',
  'Anti-sniping +2 phút (tối đa 5 lần)',
  'Bid hợp lệ không thể rút',
]

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function AuctionDetailPage() {
  const { id } = useParams()
  const auction = useMemo(() => getAuctionById(id), [id])

  const initial = useMemo<RoomState>(() => {
    if (!auction) {
      return { price: 0, bidCount: 0, leaderAlias: null, endsAtMs: Date.now(), extensions: 0, bids: [] }
    }
    return {
      price: auction.currentPrice,
      bidCount: auction.bidCount,
      leaderAlias: auction.leaderAlias,
      endsAtMs: new Date(auction.endsAt).getTime(),
      extensions: 0,
      bids: auction.id === 'AUC-2401' ? seedBids : [],
    }
  }, [auction])

  const [room, setRoom] = useState<RoomState>(initial)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [connected, setConnected] = useState(false)
  const [amount, setAmount] = useState('')
  const [pendingJump, setPendingJump] = useState<number | null>(null)

  const roomRef = useRef(room)
  roomRef.current = room

  const countdown = useCountdown(room.endsAtMs)
  const ended = countdown.ended || auction?.status === 'SETTLED'
  const minIncrement = auction?.minIncrement ?? 50_000
  const minNextBid = room.price + minIncrement

  // Reset room khi chuyển giữa các phiên
  useEffect(() => {
    setRoom(initial)
    setNotice(null)
    setAmount('')
    setPendingJump(null)
  }, [initial])

  // Mô phỏng kết nối SSE
  useEffect(() => {
    const t = window.setTimeout(() => setConnected(true), 900)
    return () => window.clearTimeout(t)
  }, [])

  // Tự ẩn notice sau 5s
  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 5_000)
    return () => window.clearTimeout(t)
  }, [notice])

  // Mô phỏng các bid cạnh tranh thời gian thực (SSE demo)
  useEffect(() => {
    if (!auction || auction.status !== 'LIVE') return

    const interval = window.setInterval(() => {
      const cur = roomRef.current
      if (cur.endsAtMs - Date.now() <= 0) return
      if (Math.random() < 0.3) return // thỉnh thoảng phiên "lặng" một nhịp

      const wasMe = cur.leaderAlias === MY_ALIAS
      const rival = pickRival(cur.leaderAlias)
      const step = minIncrement * (1 + Math.floor(Math.random() * 3))
      const bid = makeBid(cur.bidCount + 1, rival, cur.price + step)
      const anti = antiSnipingOf(cur)

      setRoom({
        ...cur,
        price: bid.amount,
        bidCount: cur.bidCount + 1,
        leaderAlias: rival,
        bids: [...cur.bids, bid],
        ...(anti ?? {}),
      })

      if (wasMe) {
        setNotice({ tone: 'error', text: `Bạn vừa bị ${rival} vượt giá bằng ${formatVnd(bid.amount)}. Trả giá tiếp?` })
      } else if (anti) {
        setNotice({
          tone: 'info',
          text: `Anti-sniping: phiên được gia hạn thêm 2 phút (lần ${anti.extensions}/${MAX_EXTENSIONS}).`,
        })
      }
    }, 8_000)

    return () => window.clearInterval(interval)
  }, [auction, minIncrement])

  if (!auction) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty card">
            <h2>Không tìm thấy phiên đấu giá</h2>
            <p>
              Phiên <b className="mono">{id}</b> không tồn tại hoặc đã bị xóa.
            </p>
            <Link to="/auctions" className="btn btn--outline btn--md">
              ← Về danh sách phiên
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const placeBid = (e: FormEvent) => {
    e.preventDefault()
    if (ended) return

    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      setNotice({ tone: 'error', text: 'Vui lòng nhập số tiền hợp lệ.' })
      return
    }
    if (room.leaderAlias === MY_ALIAS) {
      setNotice({ tone: 'error', text: 'Bạn đang dẫn đầu — không thể tự nâng giá của chính mình (BR-AUC-003).' })
      return
    }
    if (value < minNextBid) {
      setNotice({ tone: 'error', text: `Bid phải ít nhất ${formatVnd(minNextBid)} (giá hiện tại + bước giá).` })
      return
    }

    // BR-AUC-010: nhảy giá lớn phải xác nhận lại
    if (value >= room.price * JUMP_THRESHOLD_RATIO && pendingJump !== value) {
      setPendingJump(value)
      setNotice({
        tone: 'warn',
        text: `Bạn định đặt ${formatVnd(value)} — cao hơn ${JUMP_THRESHOLD_RATIO}× giá hiện tại. Bấm "Đặt bid" lần nữa để xác nhận.`,
      })
      return
    }
    setPendingJump(null)

    const bid = makeBid(room.bidCount + 1, MY_ALIAS, value, true)
    const anti = antiSnipingOf(room)

    setRoom({
      ...room,
      price: value,
      bidCount: room.bidCount + 1,
      leaderAlias: MY_ALIAS,
      bids: [...room.bids, bid],
      ...(anti ?? {}),
    })
    setAmount('')

    setNotice(
      anti
        ? { tone: 'warn', text: `Bid ${formatVnd(value)} được chấp nhận — phiên được gia hạn thêm 2 phút.` }
        : { tone: 'success', text: `Bid ${formatVnd(value)} được chấp nhận. Bạn đang dẫn đầu!` },
    )
  }

  const historyDesc = [...room.bids].reverse()

  return (
    <section className="room">
      <div className="container">
        <nav className="room__breadcrumb" aria-label="Breadcrumb">
          <Link to="/auctions">
            <Icon name="arrowRight" size={14} className="room__back-icon" /> Tất cả phiên đấu giá
          </Link>
          <span className="mono">{auction.id}</span>
        </nav>

        {/* ---------- Header ---------- */}
        <header className="room__head">
          <div className="room__title">
            <div className="room__badges">
              {auction.status === 'LIVE' && !ended && (
                <Badge variant="live" pulse>
                  ĐANG ĐẤU GIÁ
                </Badge>
              )}
              {ended && <Badge variant="settled">PHIÊN ĐÃ KẾT THÚC</Badge>}
              <Badge variant="dark">
                <Icon name="zap" size={12} /> Trực tiếp qua SSE
              </Badge>
              <Badge variant="dark">
                <Icon name="refresh" size={12} /> Anti-sniping: {room.extensions}/{MAX_EXTENSIONS} lần gia hạn
              </Badge>
            </div>
            <h1>{auction.programName}</h1>
            <p>
              {auction.stationName} · {auction.stationCity} · ~
              {formatNumber(auction.estimatedListeners)} thính giả/lần phát
            </p>
          </div>

          <dl className="room__meta">
            <div>
              <dt>
                <Icon name="calendar" size={14} /> Giờ phát
              </dt>
              <dd>
                {formatAirDate(auction.airDate)} · {auction.airTime}
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="mic" size={14} /> Thời lượng & vị trí
              </dt>
              <dd>
                {auction.durationSeconds}s · {POSITION_LABEL[auction.position]}
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="gavel" size={14} /> Giá khởi điểm
              </dt>
              <dd className="mono">{formatVnd(auction.startingPrice)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="trendingUp" size={14} /> Bước giá tối thiểu
              </dt>
              <dd className="mono">+{formatVnd(minIncrement)}</dd>
            </div>
          </dl>
        </header>

        <div className="room__grid">
          {/* ---------- Cột trái ---------- */}
          <div className="room__main">
            <div className="card room__rules">
              <h3>
                <Icon name="shield" size={17} /> Luật phiên này
              </h3>
              <div className="room__rules-chips">
                {RULE_CHIPS.map((chip) => (
                  <span className="chip" key={chip}>
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="card room__history">
              <div className="room__history-head">
                <h3>
                  <Icon name="list" size={17} /> Lịch sử trả giá
                  <span className="room__history-count mono">{room.bidCount} bid</span>
                </h3>
                <span className="room__history-note">
                  Append-only · đối thủ ẩn danh · {connected ? 'đã đồng bộ' : 'đang đồng bộ…'}
                </span>
              </div>

              {room.bids.length === 0 ? (
                <p className="room__history-empty">
                  Chưa có bid nào. Bid đầu tiên phải ≥ {formatVnd(auction.startingPrice)}.
                </p>
              ) : (
                <ul>
                  {historyDesc.map((bid) => (
                    <li key={bid.id} className={bid.isYou ? 'is-you' : ''}>
                      <span className="room__seq mono">#{bid.seq}</span>
                      <span className={`room__alias ${bid.alias === room.leaderAlias ? 'is-leader' : ''}`}>
                        {bid.alias}
                        {bid.isYou && <em>(bạn)</em>}
                        {bid.alias === room.leaderAlias && <Icon name="star" size={13} />}
                      </span>
                      <span className="room__amount mono">{formatVnd(bid.amount)}</span>
                      <span className="room__time mono">{formatTimeOnly(bid.at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card room__after">
              <h3>
                <Icon name="clock" size={17} /> Sau khi phiên kết thúc
              </h3>
              <ol className="room__timeline">
                <li>
                  <b>Thanh toán</b>
                  <span>Người thắng hoàn tất trong 4 giờ</span>
                </li>
                <li>
                  <b>Nộp audio</b>
                  <span>Trước giờ phát 30 giờ</span>
                </li>
                <li>
                  <b>Đài duyệt</b>
                  <span>Trước giờ phát 24 giờ</span>
                </li>
                <li>
                  <b>Lên sóng</b>
                  <span>Đúng air_time · báo cáo playback</span>
                </li>
              </ol>
            </div>
          </div>

          {/* ---------- Panel đặt bid ---------- */}
          <aside className="room__panel card">
            <div className="room__connection">
              <span className={`pulse-dot ${connected ? '' : 'room__connection--connecting'}`} />
              {connected ? 'Kênh realtime đã kết nối (demo)' : 'Đang kết nối kênh realtime…'}
            </div>

            {ended ? (
              <div className="room__result">
                <Icon name="checkCircle" size={40} />
                <h3>Phiên đã kết thúc</h3>
                {room.leaderAlias ? (
                  <>
                    <p className="room__result-price mono">{formatVnd(room.price)}</p>
                    <p className="room__result-alias">
                      Người thắng: <b>{room.leaderAlias}</b>
                    </p>
                    <p className="room__result-note">
                      Settlement sẽ tạo kết quả đấu giá và đơn hàng trong cùng transaction. Nếu
                      người thắng không thanh toán trong 4 giờ, second-chance offer sẽ được gửi cho
                      bidder kế tiếp.
                    </p>
                  </>
                ) : (
                  <p className="room__result-note">Phiên kết thúc không có bid hợp lệ nào.</p>
                )}
              </div>
            ) : (
              <>
                <div className="room__price">
                  <span>Giá hiện tại</span>
                  <strong className="mono">{formatVnd(room.price)}</strong>
                  <div className="room__leader">
                    Dẫn đầu: <b>{room.leaderAlias ?? '— chưa có bid —'}</b>
                    {room.leaderAlias === MY_ALIAS && <Badge variant="amber">bạn</Badge>}
                  </div>
                </div>

                <div className="room__countdown">
                  <Countdown endsAt={room.endsAtMs} mode="chips" />
                  <span className="room__min-next">
                    Bid tối thiểu kế tiếp:{' '}
                    <b className="mono">{formatVnd(minNextBid)}</b>
                  </span>
                </div>

                <form onSubmit={placeBid}>
                  <label className="field-label" htmlFor="bid-amount">
                    Giá đấu của bạn (VND)
                  </label>
                  <input
                    id="bid-amount"
                    className="input"
                    type="number"
                    inputMode="numeric"
                    min={minNextBid}
                    step={minIncrement}
                    placeholder={String(minNextBid)}
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value)
                      setPendingJump(null)
                    }}
                  />

                  <div className="room__quick">
                    {[1, 2, 5].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        className="chip room__quick-chip"
                        onClick={() => setAmount(String(room.price + minIncrement * mult))}
                      >
                        +{mult} bước ({formatVnd(room.price + minIncrement * mult)})
                      </button>
                    ))}
                  </div>

                  <Button
                    type="submit"
                    variant={pendingJump ? 'dark' : 'primary'}
                    size="lg"
                    block
                    icon={pendingJump ? 'help' : 'gavel'}
                  >
                    {pendingJump ? 'Xác nhận bid lớn' : 'Đặt bid'}
                  </Button>

                  <p className="room__terms">
                    Mỗi bid là cam kết bất biến và không thể rút. Lệnh bid được gửi kèm
                    Idempotency-Key để chống trùng lặp khi retry.
                  </p>
                </form>
              </>
            )}

            {notice && (
              <div className={`room__notice room__notice--${notice.tone}`} role="status" aria-live="polite">
                <Icon
                  name={
                    notice.tone === 'success'
                      ? 'checkCircle'
                      : notice.tone === 'error'
                        ? 'zap'
                        : notice.tone === 'warn'
                          ? 'refresh'
                          : 'clock'
                  }
                  size={16}
                />
                {notice.text}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  )
}

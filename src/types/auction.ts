/**
 * Domain types dùng chung cho frontend.
 * Khớp với mô hình trong AirBid_Business_Analysis_and_System_Design_v0.2:
 * - Auction status: SCHEDULED -> LIVE -> SETTLED (mục 9.2)
 * - Slot position: FIRST | MIDDLE | LAST (mục 3.4)
 * - Public feed ẩn danh bidder, chỉ hiển thị alias (mục 15.3)
 */

export type AuctionStatus = 'SCHEDULED' | 'LIVE' | 'SETTLED'

export type SlotPosition = 'FIRST' | 'MIDDLE' | 'LAST'

export interface Auction {
  id: string
  stationName: string
  stationCity: string
  programName: string
  /** Ngày phát của slot (air_time) — ISO date, giờ VN */
  airDate: string
  /** Khung giờ phát, ví dụ '07:15' */
  airTime: string
  position: SlotPosition
  durationSeconds: number
  startingPrice: number
  currentPrice: number
  minIncrement: number
  bidCount: number
  /** Alias người dẫn đầu — public feed không lộ danh tính thật */
  leaderAlias: string | null
  /** Thời điểm mở bid nhận giá (ISO datetime +07:00) */
  startsAt: string
  /** Thời điểm kết thúc phiên (ISO datetime +07:00) */
  endsAt: string
  status: AuctionStatus
  estimatedListeners: number
}

/** Một bid trong lịch sử append-only của phiên */
export interface BidRecord {
  id: string
  /** bid_seq tăng đơn điệu theo Auction (BR-AUC-013) */
  seq: number
  alias: string
  amount: number
  at: string
  /** Đánh dấu bid của "bạn" trong demo phòng đấu */
  isYou?: boolean
}

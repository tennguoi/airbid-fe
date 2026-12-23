import type { SlotPosition } from '../types/auction'

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('vi-VN')

/** 900000 -> "900.000 ₫" */
export const formatVnd = (amount: number): string => vndFormatter.format(amount)

/** 185000 -> "185.000" */
export const formatNumber = (value: number): string => numberFormatter.format(value)

/** ISO datetime -> "15/12/2026 09:41" */
export const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))

/** ISO datetime -> "09:41:36" (dùng cho lịch sử bid) */
export const formatTimeOnly = (iso: string): string =>
  new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(iso))

/** ISO date (00:00 +07:00) -> "CN 20/12" */
export const formatAirDate = (isoDate: string): string =>
  new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(`${isoDate}T00:00:00+07:00`))

export const POSITION_LABEL: Record<SlotPosition, string> = {
  FIRST: 'mở đầu break',
  MIDDLE: 'giữa break',
  LAST: 'kết thúc break',
}

export const POSITION_SHORT: Record<SlotPosition, string> = {
  FIRST: 'FIRST',
  MIDDLE: 'MIDDLE',
  LAST: 'LAST',
}

/** "5 phút trước", "2 giờ trước", "3 ngày trước"… */
export function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const rtf = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' })
  const minutes = Math.round(diffMs / 60_000)
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}

/** Rút gọn User-Agent thành "Chrome · Windows" */
export function describeUserAgent(ua: string): string {
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : 'Trình duyệt khác'
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/.test(ua)
        ? 'iOS'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : ''
  return os ? `${browser} · ${os}` : browser
}

export const USER_STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  LOCKED: 'Đã bị khóa',
  DISABLED: 'Đã vô hiệu hóa',
}

export const PLATFORM_ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: 'Quản trị cấp cao',
  ADMIN: 'Quản trị viên',
  USER: 'Thành viên',
}

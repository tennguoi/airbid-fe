import { useCountdown, pad } from '../../hooks/useCountdown'
import './countdown.css'

interface CountdownProps {
  endsAt: string | number
  /** inline: dòng chữ gọn; chips: các ô giờ:phút:giây cho phòng đấu */
  mode?: 'inline' | 'chips'
  /** light: trên nền sáng; dark: trên nền tối (hero) */
  tone?: 'light' | 'dark'
  prefix?: string
}

export function Countdown({ endsAt, mode = 'inline', tone = 'light', prefix = 'Kết thúc sau' }: CountdownProps) {
  const c = useCountdown(endsAt)

  if (c.ended) {
    return <span className={`countdown countdown--ended countdown--${tone}`}>Đã kết thúc</span>
  }

  const urgent = c.totalMs < 15 * 60_000
  const daysLabel = c.days > 0 ? `${c.days} ngày ` : ''
  const timeLabel = `${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`

  if (mode === 'chips') {
    return (
      <span
        className={`countdown countdown--chips countdown--${tone} ${urgent ? 'countdown--urgent' : ''}`}
      >
        {c.days > 0 && (
          <span className="countdown__chip">
            {c.days}
            <small>ngày</small>
          </span>
        )}
        <span className="countdown__chip">
          {pad(c.hours)}
          <small>giờ</small>
        </span>
        <span className="countdown__chip">
          {pad(c.minutes)}
          <small>phút</small>
        </span>
        <span className="countdown__chip">
          {pad(c.seconds)}
          <small>giây</small>
        </span>
      </span>
    )
  }

  return (
    <span className={`countdown ${urgent ? 'countdown--urgent' : ''}`}>
      {prefix} <b className="mono">{daysLabel}{timeLabel}</b>
    </span>
  )
}

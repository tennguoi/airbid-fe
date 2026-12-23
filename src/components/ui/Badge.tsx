import type { ReactNode } from 'react'

const VARIANTS = ['live', 'scheduled', 'settled', 'neutral', 'amber', 'danger', 'dark'] as const

export type BadgeVariant = (typeof VARIANTS)[number]

interface BadgeProps {
  variant?: BadgeVariant
  /** Hiển thị chấm nhấp nháy — dùng cho trạng thái LIVE */
  pulse?: boolean
  children: ReactNode
}

export function Badge({ variant = 'neutral', pulse = false, children }: BadgeProps) {
  return (
    <span className={`badge badge--${variant}`}>
      {pulse && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

import { useEffect, useState } from 'react'

export interface Countdown {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
  ended: boolean
}

function calc(targetMs: number): Countdown {
  const diff = targetMs - Date.now()
  const clamped = Math.max(0, diff)
  return {
    days: Math.floor(clamped / 86_400_000),
    hours: Math.floor(clamped / 3_600_000) % 24,
    minutes: Math.floor(clamped / 60_000) % 60,
    seconds: Math.floor(clamped / 1_000) % 60,
    totalMs: diff,
    ended: diff <= 0,
  }
}


export function useCountdown(target: string | number): Countdown {
  const targetMs = typeof target === 'number' ? target : new Date(target).getTime()
  const [state, setState] = useState<Countdown>(() => calc(targetMs))

  useEffect(() => {
    setState(calc(targetMs))
    const id = window.setInterval(() => setState(calc(targetMs)), 1_000)
    return () => window.clearInterval(id)
  }, [targetMs])

  return state
}

export const pad = (n: number): string => String(n).padStart(2, '0')

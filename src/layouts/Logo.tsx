interface LogoProps {
  /** dark: chữ tối trên nền sáng; light: chữ trắng trên nền tối */
  tone?: 'dark' | 'light'
}

export function Logo({ tone = 'dark' }: LogoProps) {
  return (
    <span className={`logo logo--${tone}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#f59e0b" />
        <g fill="#0a1322">
          <rect x="5.5" y="13" width="2.8" height="6" rx="1.4" />
          <rect x="10.3" y="9.5" width="2.8" height="13" rx="1.4" />
          <rect x="15.1" y="5.5" width="2.8" height="21" rx="1.4" />
          <rect x="19.9" y="9.5" width="2.8" height="13" rx="1.4" />
          <rect x="24.7" y="13" width="2.8" height="6" rx="1.4" />
        </g>
      </svg>
      AirBid
    </span>
  )
}

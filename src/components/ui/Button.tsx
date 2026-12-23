import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export type ButtonVariant =
  | 'primary'
  | 'dark'
  | 'outline'
  | 'ghost'
  | 'ghost-light'
  | 'light'
  | 'dark-outline'
  | 'danger'
  | 'danger-outline'

export type ButtonSize = 'sm' | 'md' | 'lg'

interface BaseProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
  iconEnd?: IconName
  block?: boolean
  children: ReactNode
  className?: string
}

export type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>

export type ButtonLinkProps = BaseProps & { to: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'href'
  >

const iconSizeOf = (size: ButtonSize): number => (size === 'lg' ? 19 : size === 'sm' ? 15 : 17)

const classOf = (variant: ButtonVariant, size: ButtonSize, block: boolean, className: string) =>
  ['btn', `btn--${variant}`, `btn--${size}`, block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ')

interface InnerProps {
  icon?: IconName
  iconEnd?: IconName
  size: ButtonSize
  children: ReactNode
}

function Inner({ icon, iconEnd, size, children }: InnerProps) {
  const s = iconSizeOf(size)
  return (
    <>
      {icon && <Icon name={icon} size={s} />}
      <span>{children}</span>
      {iconEnd && <Icon name={iconEnd} size={s} />}
    </>
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconEnd,
  block = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={classOf(variant, size, block, className)} {...rest}>
      <Inner icon={icon} iconEnd={iconEnd} size={size}>
        {children}
      </Inner>
    </button>
  )
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  icon,
  iconEnd,
  block = false,
  className = '',
  children,
  to,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link to={to} className={classOf(variant, size, block, className)} {...rest}>
      <Inner icon={icon} iconEnd={iconEnd} size={size}>
        {children}
      </Inner>
    </Link>
  )
}

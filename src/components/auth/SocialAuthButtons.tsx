import { Icon } from '../ui/Icon'

const providers = [
  { id: 'google', label: 'Google', icon: 'google' as const },
  { id: 'github', label: 'GitHub', icon: 'github' as const },
  { id: 'facebook', label: 'Facebook', icon: 'facebook' as const },
] as const

export function SocialAuthButtons() {
  return (
    <div className="auth-social">
      <div className="auth-divider">hoặc tiếp tục với</div>
      <div className="auth-social__buttons">
        {providers.map((provider) => (
          <a
            key={provider.id}
            className="btn btn--outline btn--md auth-social__button"
            href={`/oauth2/authorization/${provider.id}`}
            aria-label={`Tiếp tục với ${provider.label}`}
          >
            <Icon
              name={provider.icon}
              className={`auth-social__icon auth-social__icon--${provider.id}`}
              size={20}
              aria-hidden="true"
            />
            <span>{provider.label}</span>
          </a>
        ))}
      </div>
      <p className="auth-hint">
        Cần bật OAuth tương ứng ở backend; GitHub và Facebook hiện cần được tích hợp thêm phía backend.
      </p>
    </div>
  )
}

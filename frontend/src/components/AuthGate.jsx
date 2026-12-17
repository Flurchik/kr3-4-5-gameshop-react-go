import { Link } from 'react-router-dom';

export default function AuthGate({ title, description, from, reason }) {
  const encodedReason = encodeURIComponent(reason);
  const encodedFrom = encodeURIComponent(from);

  return (
    <div className="auth-gate" role="region" aria-label={title}>
      <div className="auth-gate__icon" aria-hidden="true">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>
      <h2 className="auth-gate__title">{title}</h2>
      <p className="auth-gate__text">{description}</p>
      <div className="auth-gate__actions">
        <Link
          className="button button--primary"
          to={`/account?mode=login&reason=${encodedReason}&from=${encodedFrom}`}
        >
          Войти в аккаунт
        </Link>
        <Link
          className="button button--outline"
          to={`/account?mode=register&reason=${encodedReason}&from=${encodedFrom}`}
        >
          Создать аккаунт
        </Link>
      </div>
    </div>
  );
}

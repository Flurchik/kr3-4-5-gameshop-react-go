import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import OrdersHistory from '../components/OrdersHistory';
import { useShop } from '../context/ShopContext';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'П';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatRegistrationDate(rawDate) {
  if (!rawDate) return '';
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ru-RU');
}

export default function AccountPage() {
  const {
    user,
    login,
    register,
    logout,
    updateProfile,
    ordersCount,
    favoritesCount,
    cartCount
  } = useShop();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'orders' ? 'orders' : 'profile';
  const modeParam = searchParams.get('mode');
  const reasonParam = searchParams.get('reason');
  const fromParam = searchParams.get('from') || '';

  const [authMode, setAuthMode] = useState(() =>
    modeParam === 'register' ? 'register' : 'login'
  );
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileStatus, setProfileStatus] = useState(null);

  useEffect(() => {
    document.title = 'Личный кабинет — GameShop';
  }, []);

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfileEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    if (user) return;
    setAuthMode(modeParam === 'register' ? 'register' : 'login');
    setAuthConfirmPassword('');
    setAuthError('');
  }, [modeParam, user]);

  const handleTabChange = (tab) => {
    setSearchParams(tab === 'orders' ? { tab: 'orders' } : {}, { replace: true });
  };

  const handleAuthModeSwitch = (mode) => {
    setAuthMode(mode);
    setAuthConfirmPassword('');
    setAuthError('');
  };

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    setAuthError('');

    if (authMode === 'register' && authPassword !== authConfirmPassword) {
      setAuthError('Пароли не совпадают.');
      return;
    }

    const result =
      authMode === 'register'
        ? register({ name: authName, email: authEmail, password: authPassword })
        : login({ email: authEmail, password: authPassword });

    if (!result.ok) {
      setAuthError(result.error || 'Не удалось выполнить вход.');
      return;
    }

    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthConfirmPassword('');
    setShowPassword(false);
    setProfileStatus(null);

    if (fromParam.startsWith('/') && !fromParam.startsWith('//')) {
      navigate(fromParam, { replace: true });
    }
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const result = updateProfile({ name: profileName, email: profileEmail });
    if (!result.ok) {
      setProfileStatus({ type: 'error', text: result.error });
      return;
    }
    setProfileStatus({ type: 'success', text: 'Данные профиля сохранены.' });
  };

  const handleLogout = () => {
    logout();
    setProfileStatus(null);
    setAuthError('');
  };

  const registeredAt = formatRegistrationDate(user?.createdAt);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current">Личный кабинет</span>
      </nav>

      <section className="section">
        <div className="favorites-header">
          <div>
            <h1>Личный кабинет</h1>
            <p className="catalog-summary">
              {user
                ? `Вы вошли как ${user.name}`
                : 'Войдите в аккаунт или зарегистрируйтесь для управления профилем'}
            </p>
          </div>
        </div>

        <div className="account-tabs" role="tablist" aria-label="Разделы личного кабинета">
          <button
            type="button"
            id="tab-profile"
            role="tab"
            className={`account-tab${activeTab === 'profile' ? ' account-tab--active' : ''}`}
            aria-selected={activeTab === 'profile'}
            aria-controls="panel-profile"
            onClick={() => handleTabChange('profile')}
          >
            Профиль
          </button>
          <button
            type="button"
            id="tab-orders"
            role="tab"
            className={`account-tab${activeTab === 'orders' ? ' account-tab--active' : ''}`}
            aria-selected={activeTab === 'orders'}
            aria-controls="panel-orders"
            onClick={() => handleTabChange('orders')}
          >
            <span>История заказов</span>
            {ordersCount > 0 && <span className="account-tab__count">{ordersCount}</span>}
          </button>
        </div>

        {activeTab === 'profile' ? (
          <div
            id="panel-profile"
            role="tabpanel"
            aria-labelledby="tab-profile"
            className="account-panel"
          >
            {!user ? (
              <div className="account-auth-shell">
                <aside className="account-auth__promo" aria-label="Преимущества аккаунта">
                  <span className="account-auth__badge">Аккаунт GameShop</span>
                  <h2 className="account-auth__promo-title">
                    Все игры, ключи и скидки в одном профиле
                  </h2>
                  <p className="account-auth__promo-text">
                    Управляйте покупками, сохраняйте понравившиеся игры и получайте цифровые
                    ключи сразу после оформления заказа.
                  </p>
                  <ul className="account-auth__benefits">
                    <li className="account-auth__benefit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Личная корзина и применение промокодов</span>
                    </li>
                    <li className="account-auth__benefit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Избранное всегда под рукой</span>
                    </li>
                    <li className="account-auth__benefit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>История заказов и мгновенные ключи активации</span>
                    </li>
                    <li className="account-auth__benefit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Автоподстановка данных при оформлении заказа</span>
                    </li>
                  </ul>
                </aside>

                <div className="account-auth__card">
                  <div className="account-auth__switch" role="group" aria-label="Режим авторизации">
                    <button
                      type="button"
                      className={`account-auth__mode${
                        authMode === 'login' ? ' account-auth__mode--active' : ''
                      }`}
                      onClick={() => handleAuthModeSwitch('login')}
                    >
                      Вход
                    </button>
                    <button
                      type="button"
                      className={`account-auth__mode${
                        authMode === 'register' ? ' account-auth__mode--active' : ''
                      }`}
                      onClick={() => handleAuthModeSwitch('register')}
                    >
                      Регистрация
                    </button>
                  </div>

                  <h2 className="account-auth__heading">
                    {authMode === 'register' ? 'Создание аккаунта' : 'С возвращением'}
                  </h2>
                  <p className="account-auth__subheading">
                    {authMode === 'register'
                      ? 'Заполните поля ниже, чтобы открыть доступ ко всем возможностям магазина.'
                      : 'Введите e-mail и пароль, чтобы вернуться к вашим играм и заказам.'}
                  </p>

                  {(reasonParam === 'cart' || reasonParam === 'favorites') && (
                    <p className="account-auth__notice" role="status">
                      {reasonParam === 'cart'
                        ? 'Войдите или создайте аккаунт, чтобы пользоваться корзиной и оформлять заказы.'
                        : 'Войдите или создайте аккаунт, чтобы добавлять игры в избранное.'}
                    </p>
                  )}

                  <form className="account-form" onSubmit={handleAuthSubmit} noValidate>
                    {authMode === 'register' && (
                      <div className="order-form__field">
                        <label className="order-form__label" htmlFor="auth-name">
                          Ваше имя
                        </label>
                        <div className="auth-input-wrap">
                          <span className="auth-input-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          </span>
                          <input
                            id="auth-name"
                            type="text"
                            className="order-form__input"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="Например, Алексей"
                            autoComplete="name"
                            required
                          />
                        </div>
                      </div>
                    )}

                    <div className="order-form__field">
                      <label className="order-form__label" htmlFor="auth-email">
                        E-mail
                      </label>
                      <div className="auth-input-wrap">
                        <span className="auth-input-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="4" width="20" height="16" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                        </span>
                        <input
                          id="auth-email"
                          type="email"
                          className="order-form__input"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="name@example.com"
                          autoComplete="email"
                          required
                        />
                      </div>
                    </div>

                    <div className="order-form__field">
                      <label className="order-form__label" htmlFor="auth-password">
                        Пароль
                      </label>
                      <div className="auth-input-wrap auth-input-wrap--password">
                        <span className="auth-input-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          className="order-form__input"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="Введите пароль"
                          minLength={4}
                          autoComplete={
                            authMode === 'login' ? 'current-password' : 'new-password'
                          }
                          required
                        />
                        <button
                          type="button"
                          className="auth-password-toggle"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                          aria-pressed={showPassword}
                        >
                          {showPassword ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                      {authMode === 'register' && (
                        <p className="auth-field-hint">Минимум 4 символа</p>
                      )}
                    </div>

                    {authMode === 'register' && (
                      <div className="order-form__field">
                        <label className="order-form__label" htmlFor="auth-confirm-password">
                          Подтвердите пароль
                        </label>
                        <div className="auth-input-wrap auth-input-wrap--password">
                          <span className="auth-input-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                          </span>
                          <input
                            id="auth-confirm-password"
                            type={showPassword ? 'text' : 'password'}
                            className="order-form__input"
                            value={authConfirmPassword}
                            onChange={(e) => setAuthConfirmPassword(e.target.value)}
                            placeholder="Повторите пароль"
                            minLength={4}
                            autoComplete="new-password"
                            required
                          />
                        </div>
                      </div>
                    )}

                    {authError && (
                      <p className="account-status account-status--error" role="alert">
                        {authError}
                      </p>
                    )}

                    <button type="submit" className="button button--primary account-auth__submit">
                      {authMode === 'register' ? 'Зарегистрироваться' : 'Войти в аккаунт'}
                    </button>
                  </form>

                  <p className="account-auth__footer-switch">
                    {authMode === 'login' ? (
                      <>
                        Нет аккаунта?{' '}
                        <button
                          type="button"
                          className="account-auth__footer-link"
                          onClick={() => handleAuthModeSwitch('register')}
                        >
                          Зарегистрироваться
                        </button>
                      </>
                    ) : (
                      <>
                        Уже есть аккаунт?{' '}
                        <button
                          type="button"
                          className="account-auth__footer-link"
                          onClick={() => handleAuthModeSwitch('login')}
                        >
                          Войти
                        </button>
                      </>
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <div className="account-profile">
                <div className="account-profile-head">
                  <div className="account-profile-head__info">
                    <div className="account-avatar" aria-hidden="true">
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <h2 className="account-profile-head__name">{user.name}</h2>
                      <p className="account-profile-head__email">{user.email}</p>
                      {registeredAt && (
                        <p className="account-profile-head__date">
                          Дата регистрации: {registeredAt}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={handleLogout}
                  >
                    Выйти
                  </button>
                </div>

                <div className="account-stats">
                  <button
                    type="button"
                    className="account-stat-card"
                    onClick={() => handleTabChange('orders')}
                  >
                    <span className="account-stat-card__value">{ordersCount}</span>
                    <span className="account-stat-card__label">Заказов</span>
                  </button>
                  <Link className="account-stat-card" to="/favorites">
                    <span className="account-stat-card__value">{favoritesCount}</span>
                    <span className="account-stat-card__label">В избранном</span>
                  </Link>
                  <Link className="account-stat-card" to="/cart">
                    <span className="account-stat-card__value">{cartCount}</span>
                    <span className="account-stat-card__label">В корзине</span>
                  </Link>
                </div>

                <form className="account-form" onSubmit={handleProfileSubmit} noValidate>
                  <h2 className="section__title">Редактирование профиля</h2>

                  <div className="order-form__field">
                    <label className="order-form__label" htmlFor="profile-name">
                      Имя
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      className="order-form__input"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="order-form__field">
                    <label className="order-form__label" htmlFor="profile-email">
                      E-mail
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      className="order-form__input"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  {profileStatus && (
                    <p
                      className={`account-status account-status--${profileStatus.type}`}
                      role={profileStatus.type === 'error' ? 'alert' : 'status'}
                    >
                      {profileStatus.text}
                    </p>
                  )}

                  <button type="submit" className="button button--primary">
                    Сохранить изменения
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div
            id="panel-orders"
            role="tabpanel"
            aria-labelledby="tab-orders"
            className="account-panel"
          >
            <OrdersHistory />
          </div>
        )}
      </section>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { resolveAssetUrl } from '../utils/shop';

export default function Header() {
  const { cartCount, favoritesCount, ordersCount, isAuthenticated, user, theme, toggleTheme } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const isLight = theme === 'light';

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-brand" to="/" onClick={closeMenu}>
          <img className="site-brand__icon" src={resolveAssetUrl('/images/favicon.ico')} alt="" width="36" height="36" />
          <span className="site-brand__text">
            <span className="site-brand__title">GameShop</span>
            <span className="site-brand__subtitle">Лицензионные игры для ПК</span>
          </span>
        </Link>

        <div
          className={`site-header__collapse${menuOpen ? ' site-header__collapse--open' : ''}`}
          id="main-nav"
        >
          <nav className="site-nav" aria-label="Основная навигация">
            <ul className="site-nav__list">
              <li className="site-nav__item">
                <NavLink
                  to="/"
                  end
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                  }
                >
                  Главная
                </NavLink>
              </li>
              <li className="site-nav__item">
                <NavLink
                  to="/catalog"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                  }
                >
                  Каталог
                </NavLink>
              </li>
              <li className="site-nav__item">
                <NavLink
                  to="/about"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                  }
                >
                  О нас
                </NavLink>
              </li>
              <li className="site-nav__item">
                <NavLink
                  to="/contacts"
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
                  }
                >
                  Контакты
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="site-header__actions">
          <button
            className="site-nav__link site-header__icon-btn theme-toggle"
            type="button"
            id="theme-toggle"
            aria-label={isLight ? 'Включить тёмную тему' : 'Включить светлую тему'}
            title={isLight ? 'Включить тёмную тему' : 'Включить светлую тему'}
            aria-pressed={isLight}
            onClick={toggleTheme}
          >
            {isLight ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>

          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `site-nav__link site-header__icon-btn favorites-toggle${isActive ? ' site-nav__link--active' : ''}`
            }
            aria-label={favoritesCount > 0 ? `Избранное, товаров: ${favoritesCount}` : 'Избранное'}
            title="Избранное"
            onClick={closeMenu}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {favoritesCount > 0 && (
              <span className="favorites-toggle__count" id="favorites-count" aria-hidden="true">
                {favoritesCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `site-nav__link site-header__icon-btn cart-toggle${isActive ? ' site-nav__link--active' : ''}`
            }
            aria-label={cartCount > 0 ? `Корзина, товаров: ${cartCount}` : 'Корзина'}
            title="Корзина"
            onClick={closeMenu}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="cart-toggle__count" id="cart-count" aria-hidden="true">
                {cartCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/account"
            className={({ isActive }) =>
              `site-nav__link site-header__icon-btn account-toggle${isActive ? ' site-nav__link--active' : ''}`
            }
            aria-label={isAuthenticated && user?.name ? `Личный кабинет (${user.name})` : 'Личный кабинет'}
            title={isAuthenticated && user?.name ? `Личный кабинет (${user.name})` : 'Личный кабинет'}
            onClick={closeMenu}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            {ordersCount > 0 ? (
              <span className="account-toggle__count" aria-hidden="true">
                {ordersCount}
              </span>
            ) : (
              isAuthenticated && <span className="account-toggle__dot" aria-hidden="true" />
            )}
          </NavLink>
        </div>

        <button
          className="site-header__burger"
          type="button"
          id="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Закрыть меню навигации' : 'Открыть меню навигации'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="site-header__burger-bar" aria-hidden="true" />
          <span className="site-header__burger-bar" aria-hidden="true" />
          <span className="site-header__burger-bar" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { SOCIAL_LINKS, SocialIcon } from './SocialLinks';

export default function Footer() {
  return (
    <footer className="site-footer" id="contacts">
      <div className="site-footer__grid">
        <div className="site-footer__col">
          <h2 className="site-footer__brand">GameShop</h2>
          <p className="site-footer__desc">
            Интернет-магазин лицензионных цифровых ключей для ПК: хиты, новинки и инди-игры для
            Steam, Epic Games Store и других лаунчеров.
          </p>
          <p className="site-footer__payment">
            Оплата: МИР, Visa, Mastercard, СБП — мгновенная доставка ключа на E-mail.
          </p>
        </div>

        <div className="site-footer__col">
          <h2 className="site-footer__heading">Навигация</h2>
          <ul className="site-footer__list">
            <li><Link className="site-footer__link" to="/">Главная</Link></li>
            <li><Link className="site-footer__link" to="/catalog">Каталог</Link></li>
            <li><Link className="site-footer__link" to="/about">О нас</Link></li>
            <li><Link className="site-footer__link" to="/contacts">Контакты</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h2 className="site-footer__heading">Контакты</h2>
          <ul className="site-footer__contacts">
            <li className="site-footer__contact-item">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="site-footer__contact-icon"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a className="site-footer__link" href="tel:+78007004219">+7 (800) 700-42-19</a>
            </li>
            <li className="site-footer__contact-item">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="site-footer__contact-icon"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>Ежедневно: 9:00–21:00 (МСК), онлайн 24/7</span>
            </li>
            <li className="site-footer__contact-item">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="site-footer__contact-icon"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <a className="site-footer__link" href="mailto:support@gameshop.ru">support@gameshop.ru</a>
            </li>
          </ul>
          <div className="site-footer__socials" aria-label="Мы в социальных сетях">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                className="site-footer__social-btn"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.name}
                title={item.name}
              >
                <SocialIcon id={item.id} className="site-footer__social-icon" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p className="site-footer__text">© 2026 GameShop. Все права защищены.</p>
        <p className="site-footer__text">Цифровой магазин игр · Лицензионные ключи для ПК</p>
      </div>
    </footer>
  );
}

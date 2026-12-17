import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { resolveAssetUrl } from '../utils/shop';

export default function HomePage() {
  const { products } = useShop();
  const popularProducts = products.slice(0, 3);

  useEffect(() => {
    document.title = 'Главная — Магазин видеоигр GameShop';
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero__content">
          <h1 className="hero__title">Магазин видеоигр GameShop</h1>
          <p>
            Добро пожаловать в интернет-магазин лицензионных видеоигр GameShop.
            Здесь собраны мировые хиты: Minecraft, Terraria, Grand Theft Auto V и многие другие.
            Моментальная цифровая доставка ключей на E-mail сразу после оформления заказа.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">Перейти в каталог игр</Link>
            <a className="button button--secondary" href="#popular">Смотреть популярное</a>
          </div>
        </div>
        <div className="hero__media">
          <picture>
            <source media="(min-width: 1200px)" srcSet={resolveAssetUrl('/images/hero-desktop.jpg')} />
            <source media="(min-width: 768px)" srcSet={resolveAssetUrl('/images/hero-tablet.jpg')} />
            <img
              src={resolveAssetUrl('/images/hero-mobile.jpg')}
              alt="Баннер интернет-магазина GameShop — каталог лицензионных цифровых ключей для ПК: экшен-RPG, песочницы, выживание и хиты"
              width="640"
              height="360"
              className="hero__image"
            />
          </picture>
        </div>
      </section>

      <section className="section" id="advantages">
        <h2>Преимущества нашего магазина</h2>
        <ul className="advantages-grid">
          <li className="advantages-card">
            <h3>Моментальная доставка</h3>
            <p>Цифровой ключ активации отправляется на указанный e-mail в течение нескольких минут.</p>
          </li>
          <li className="advantages-card">
            <h3>Лицензионные ключи</h3>
            <p>Все игры активируются в официальных сервисах: Steam, Microsoft Store, Rockstar Games.</p>
          </li>
          <li className="advantages-card">
            <h3>Круглосуточная поддержка</h3>
            <p>Помощь в установке и активации ключей в режиме 24/7 без выходных.</p>
          </li>
          <li className="advantages-card">
            <h3>Гарантия возврата</h3>
            <p>Гарантия работоспособности каждого ключа или 100% возврат средств.</p>
          </li>
        </ul>
      </section>

      <section className="section" id="popular">
        <h2>Популярные игры</h2>
        <div className="products-grid">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="section" id="genres">
        <h2>Жанры и подборки</h2>
        <div className="genres-grid">
          <article className="genre-card">
            <h3>Экшен-RPG</h3>
            <p className="genre-card__desc">Зачистка подземелий, прокачка героев и масштабные сюжетные кампании.</p>
            <p className="genre-card__meta">от 550 руб.</p>
            <Link className="button button--secondary" to="/catalog">Смотреть в каталоге →</Link>
          </article>
          <article className="genre-card">
            <h3>Песочницы</h3>
            <p className="genre-card__desc">Свобода строительства, крафта и совместного выживания с друзьями.</p>
            <p className="genre-card__meta">от 349 руб.</p>
            <Link className="button button--secondary" to="/catalog">Смотреть в каталоге →</Link>
          </article>
          <article className="genre-card">
            <h3>Открытый мир</h3>
            <p className="genre-card__desc">Огромные мегаполисы, свобода действий и десятки часов приключений.</p>
            <p className="genre-card__meta">от 1 490 руб.</p>
            <Link className="button button--secondary" to="/catalog">Смотреть в каталоге →</Link>
          </article>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <h2>Как проходит покупка</h2>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-card__num" aria-hidden="true">01</span>
            <h3>Выберите игры</h3>
            <p>Добавьте одну или несколько игр в корзину и примените промокод на скидку.</p>
          </article>
          <article className="step-card">
            <span className="step-card__num" aria-hidden="true">02</span>
            <h3>Оплатите удобным способом</h3>
            <p>СБП, банковская карта (МИР / Visa / MC) или электронный кошелёк без скрытых комиссий.</p>
          </article>
          <article className="step-card">
            <span className="step-card__num" aria-hidden="true">03</span>
            <h3>Получите ключи на E-mail</h3>
            <p>Лицензионный ключ приходит мгновенно — активируйте в Steam, Windows или Rockstar.</p>
          </article>
        </div>
      </section>

      <aside className="aside-info">
        <h2>Гарантия подлинности и быстрая доставка</h2>
        <p>
          Все ключи активации приобретаются у официальных дистрибьюторов и проходят проверку перед отправкой.
          Мгновенная доставка на e-mail сразу после оплаты и круглосуточная поддержка клиентов.
        </p>
      </aside>
    </>
  );
}

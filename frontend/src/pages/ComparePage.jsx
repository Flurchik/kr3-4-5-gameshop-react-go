import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import {
  buildProductImageAlt,
  calculateDiscountPercent,
  formatPrice,
  getProductStatus,
  resolveAssetUrl
} from '../utils/shop';

export default function ComparePage() {
  const {
    products,
    cart,
    compareIds,
    maxCompareItems,
    removeFromCompare,
    clearCompare,
    addItem,
    isFavorite,
    toggleFavorite,
    isAuthenticated
  } = useShop();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectToAuth = (reason) => {
    const from = encodeURIComponent(location.pathname + location.search);
    navigate(`/account?mode=login&reason=${reason}&from=${from}`);
  };

  const handleAddToCart = (productId) => {
    if (!isAuthenticated) {
      redirectToAuth('cart');
      return;
    }
    addItem(productId);
  };

  const handleToggleFavorite = (productId) => {
    if (!isAuthenticated) {
      redirectToAuth('favorites');
      return;
    }
    toggleFavorite(productId);
  };

  useEffect(() => {
    document.title = 'Сравнение игр — GameShop';
  }, []);

  const compareProducts = useMemo(() => {
    if (!compareIds.length) return [];
    const byId = new Map(products.map((item) => [item.id, item]));
    return compareIds.map((id) => byId.get(id)).filter(Boolean);
  }, [products, compareIds]);

  const minPrice = useMemo(() => {
    if (compareProducts.length < 2) return null;
    return Math.min(...compareProducts.map((item) => item.price));
  }, [compareProducts]);

  const mobileSpecRows = useMemo(
    () => [
      {
        key: 'price',
        label: 'Цена',
        render: (product) => {
          const isBestPrice = minPrice !== null && product.price === minPrice;
          return (
            <div className="compare-table__price-cell">
              <span className="compare-table__price">{formatPrice(product.price)}</span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="compare-table__old-price">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
              {isBestPrice && <span className="compare-best-badge">Лучшая цена</span>}
            </div>
          );
        }
      },
      {
        key: 'discount',
        label: 'Скидка',
        render: (product) => {
          const discountPercent = calculateDiscountPercent(
            product.price,
            product.oldPrice
          );
          const savings = discountPercent > 0 ? product.oldPrice - product.price : 0;
          return discountPercent > 0
            ? `-${discountPercent}% (экономия ${formatPrice(savings)})`
            : '—';
        }
      },
      {
        key: 'genre',
        label: 'Жанр',
        render: (product) => product.genre || '—'
      },
      {
        key: 'platform',
        label: 'Платформа',
        render: (product) => product.platform || 'PC'
      },
      {
        key: 'stock',
        label: 'Наличие',
        render: (product) => {
          const discountPercent = calculateDiscountPercent(
            product.price,
            product.oldPrice
          );
          return getProductStatus(product.inStock !== false, discountPercent);
        }
      },
      {
        key: 'description',
        label: 'Описание',
        render: (product) => product.description || '—'
      }
    ],
    [minPrice]
  );

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current">Сравнение игр</span>
      </nav>

      <section className="section">
        <div className="favorites-header">
          <div>
            <h1>Сравнение игр</h1>
            <p className="catalog-summary" aria-live="polite">
              {compareProducts.length > 0
                ? `Выбрано игр: ${compareProducts.length} из ${maxCompareItems}`
                : 'Список сравнения пока пуст'}
            </p>
          </div>
          {compareProducts.length > 0 && (
            <button
              type="button"
              className="button button--secondary"
              onClick={clearCompare}
            >
              Очистить сравнение
            </button>
          )}
        </div>

        {compareProducts.length === 0 ? (
          <div className="cart-empty">
            <p>
              Добавьте до {maxCompareItems} игр из каталога с помощью кнопки сравнения, чтобы
              сопоставить цены, скидки, жанры и характеристики.
            </p>
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
          </div>
        ) : (
          <>
            <div className="compare-mobile">
              <div className="compare-mobile__cards">
                {compareProducts.map((product) => {
                  const isBestPrice = minPrice !== null && product.price === minPrice;
                  const inStock = product.inStock !== false;
                  const entry = cart.find((item) => item.id === product.id);
                  const favorite = isFavorite(product.id);

                  return (
                    <article key={product.id} className="compare-mobile-card">
                      <div className="compare-mobile-card__media">
                        <img
                          className="compare-mobile-card__image"
                          src={resolveAssetUrl(product.image)}
                          alt={buildProductImageAlt(product)}
                          loading="lazy"
                        />
                        <button
                          type="button"
                          className="compare-mobile-card__remove"
                          onClick={() => removeFromCompare(product.id)}
                          aria-label={`Убрать ${product.title} из сравнения`}
                        >
                          ×
                        </button>
                        {isBestPrice && (
                          <span className="compare-best-badge compare-mobile-card__badge">
                            Лучшая цена
                          </span>
                        )}
                      </div>

                      <Link
                        className="compare-mobile-card__title"
                        to={`/product/${product.id}`}
                      >
                        {product.title}
                      </Link>

                      <div className="compare-mobile-card__prices">
                        <span className="compare-table__price">
                          {formatPrice(product.price)}
                        </span>
                        {product.oldPrice && product.oldPrice > product.price && (
                          <span className="compare-table__old-price">
                            {formatPrice(product.oldPrice)}
                          </span>
                        )}
                      </div>

                      <div className="compare-mobile-card__actions">
                        <button
                          type="button"
                          className="button button--primary button--sm"
                          disabled={!inStock}
                          onClick={() => handleAddToCart(product.id)}
                        >
                          {!inStock
                            ? 'Нет в наличии'
                            : entry
                              ? `В корзине (${entry.quantity})`
                              : 'В корзину'}
                        </button>
                        <button
                          type="button"
                          className="button button--secondary button--sm"
                          aria-pressed={favorite}
                          onClick={() => handleToggleFavorite(product.id)}
                        >
                          {favorite ? 'В избранном' : 'В избранное'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="compare-mobile__specs">
                {mobileSpecRows.map((row) => (
                  <section key={row.key} className="compare-spec-card">
                    <h2 className="compare-spec-card__title">{row.label}</h2>
                    <div className="compare-spec-card__grid">
                      {compareProducts.map((product) => (
                        <div
                          key={product.id}
                          className={`compare-spec-card__item${
                            row.key === 'price' &&
                            minPrice !== null &&
                            product.price === minPrice
                              ? ' compare-spec-card__item--best'
                              : ''
                          }`}
                        >
                          <span className="compare-spec-card__game">{product.title}</span>
                          <div className="compare-spec-card__value">
                            {row.render(product)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>

            <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Параметр</th>
                  {compareProducts.map((product) => (
                    <th scope="col" key={product.id}>
                      <div className="compare-table__product">
                        <img
                          className="compare-table__image"
                          src={resolveAssetUrl(product.image)}
                          alt={buildProductImageAlt(product)}
                          width="160"
                          height="96"
                          loading="lazy"
                        />
                        <Link className="compare-table__title" to={`/product/${product.id}`}>
                          {product.title}
                        </Link>
                        <button
                          type="button"
                          className="button button--secondary button--sm"
                          onClick={() => removeFromCompare(product.id)}
                        >
                          Убрать
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Цена</th>
                  {compareProducts.map((product) => {
                    const isBestPrice = minPrice !== null && product.price === minPrice;
                    return (
                      <td key={product.id}>
                        <div className="compare-table__price-cell">
                          <span className="compare-table__price">
                            {formatPrice(product.price)}
                          </span>
                          {product.oldPrice && product.oldPrice > product.price && (
                            <span className="compare-table__old-price">
                              {formatPrice(product.oldPrice)}
                            </span>
                          )}
                          {isBestPrice && (
                            <span className="compare-best-badge">Лучшая цена</span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">Скидка</th>
                  {compareProducts.map((product) => {
                    const discountPercent = calculateDiscountPercent(
                      product.price,
                      product.oldPrice
                    );
                    const savings =
                      discountPercent > 0 ? product.oldPrice - product.price : 0;
                    return (
                      <td key={product.id}>
                        {discountPercent > 0
                          ? `-${discountPercent}% (экономия ${formatPrice(savings)})`
                          : '—'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">Жанр</th>
                  {compareProducts.map((product) => (
                    <td key={product.id}>{product.genre || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Платформа</th>
                  {compareProducts.map((product) => (
                    <td key={product.id}>{product.platform || 'PC'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Наличие</th>
                  {compareProducts.map((product) => {
                    const discountPercent = calculateDiscountPercent(
                      product.price,
                      product.oldPrice
                    );
                    return (
                      <td key={product.id}>
                        {getProductStatus(product.inStock !== false, discountPercent)}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">Описание</th>
                  {compareProducts.map((product) => (
                    <td key={product.id}>{product.description || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Действия</th>
                  {compareProducts.map((product) => {
                    const inStock = product.inStock !== false;
                    const entry = cart.find((item) => item.id === product.id);
                    const favorite = isFavorite(product.id);

                    return (
                      <td key={product.id}>
                        <div className="compare-table__actions">
                          <button
                            type="button"
                            className="button button--primary button--sm"
                            disabled={!inStock}
                            onClick={() => handleAddToCart(product.id)}
                          >
                            {!inStock
                              ? 'Нет в наличии'
                              : entry
                                ? `В корзине (${entry.quantity})`
                                : 'В корзину'}
                          </button>
                          <button
                            type="button"
                            className="button button--secondary button--sm"
                            aria-pressed={favorite}
                            onClick={() => handleToggleFavorite(product.id)}
                          >
                            {favorite ? 'В избранном' : 'В избранное'}
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
    </>
  );
}

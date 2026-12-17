import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchProductById } from '../api/client';
import { useShop } from '../context/ShopContext';
import { buildProductImageAlt, calculateDiscountPercent, formatPrice, getProductById, resolveAssetUrl } from '../utils/shop';

export default function ProductPage() {
  const { id } = useParams();
  const {
    products,
    cart,
    addItem,
    openQuickOrder,
    isFavorite,
    toggleFavorite,
    isInCompare,
    toggleCompare,
    compareCount,
    maxCompareItems,
    isAuthenticated
  } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(() => getProductById(products, id));
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let active = true;
    const localMatch = getProductById(products, id);
    if (localMatch) {
      setProduct(localMatch);
    }
    fetchProductById(id || 'minecraft-dungeons').then((remote) => {
      if (active && remote) {
        setProduct(remote);
      }
    });
    return () => {
      active = false;
    };
  }, [id, products]);

  useEffect(() => {
    if (product) {
      document.title = `${product.fullTitle} — GameShop`;
    }
  }, [product]);

  if (!product) {
    return null;
  }

  const discountPercent = calculateDiscountPercent(product.price, product.oldPrice);
  const entry = cart.find((item) => item.id === product.id);
  const favorite = isFavorite(product.id);
  const inCompare = isInCompare(product.id);
  const compareLimitReached = !inCompare && compareCount >= maxCompareItems;

  let addBtnText = 'В корзину';
  if (!product.inStock) {
    addBtnText = 'Нет в наличии';
  } else if (justAdded) {
    addBtnText = 'Добавлено ✓';
  } else if (entry) {
    addBtnText = `В корзине (${entry.quantity})`;
  }

  const redirectToAuth = (reason) => {
    const from = encodeURIComponent(location.pathname + location.search);
    navigate(`/account?mode=login&reason=${reason}&from=${from}`);
  };

  const handleAdd = () => {
    if (!product.inStock) return;
    if (!isAuthenticated) {
      redirectToAuth('cart');
      return;
    }
    addItem(product.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 800);
  };

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      redirectToAuth('favorites');
      return;
    }
    toggleFavorite(product.id);
  };

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <Link className="breadcrumbs__link" to="/catalog">Каталог</Link>
        <span className="breadcrumbs__current">{product.title}</span>
      </nav>

      <section className="section">
        <article className="product-detail">
          <div className="product-detail__media">
            {product.badge && (
              <span className={`product-card__badge product-card__badge--${product.badgeType || 'hit'}`}>
                {product.badge}
              </span>
            )}

            {product.id === 'minecraft-dungeons' ? (
              <img
                className="product-detail__image"
                src={resolveAssetUrl('/images/product-1-640.jpg')}
                srcSet={`${resolveAssetUrl('/images/product-1-480.jpg')} 480w, ${resolveAssetUrl('/images/product-1-640.jpg')} 640w, ${resolveAssetUrl('/images/product-1-960.jpg')} 960w`}
                sizes="(max-width: 767px) 100vw, 50vw"
                alt={buildProductImageAlt(product)}
                width="640"
                height="480"
              />
            ) : (
              <img
                className="product-detail__image"
                src={resolveAssetUrl(product.image)}
                alt={buildProductImageAlt(product)}
                width="640"
                height="480"
              />
            )}
          </div>

          <div className="product-detail__info">
            <h1 className="product-detail__title">{product.fullTitle}</h1>

            <div className="product-detail__meta">
              <span>Артикул: {product.sku}</span>
              <span>★ {product.rating} ({product.reviewsCount} отзывов)</span>
              <span
                className={`product-detail__badge-status${
                  product.inStock ? '' : ' product-detail__badge-status--out'
                }`}
              >
                {product.inStock ? 'В наличии' : 'Нет в наличии'}
              </span>
            </div>

            <p className="product-card__description">
              {product.fullDescription || product.description}
            </p>

            <div className="product-detail__price-box">
              <span className="product-detail__price">{formatPrice(product.price)}</span>
              {product.oldPrice && discountPercent > 0 && (
                <>
                  <span className="product-detail__old-price">{formatPrice(product.oldPrice)}</span>
                  <span className="product-card__badge product-card__badge--discount" style={{ position: 'static' }}>
                    -{discountPercent}%
                  </span>
                </>
              )}
            </div>

            <div className="product-detail__actions">
              <button
                className="button button--primary product-card__button"
                type="button"
                disabled={!product.inStock}
                onClick={() => openQuickOrder(product)}
              >
                {product.inStock ? 'Быстрый заказ' : 'Нет в наличии'}
              </button>
              <button
                className="button button--secondary"
                type="button"
                disabled={!product.inStock}
                onClick={handleAdd}
              >
                {addBtnText}
              </button>
              <button
                type="button"
                className={`button button--secondary${favorite ? ' product-detail__fav--active' : ''}`}
                aria-pressed={favorite}
                onClick={handleToggleFavorite}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={favorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>{favorite ? 'В избранном' : 'В избранное'}</span>
              </button>
              <button
                type="button"
                className={`button button--secondary${inCompare ? ' product-detail__compare--active' : ''}`}
                aria-pressed={inCompare}
                disabled={compareLimitReached}
                title={
                  compareLimitReached
                    ? `Максимум ${maxCompareItems} игры в сравнении`
                    : inCompare
                      ? 'Убрать из сравнения'
                      : 'В сравнение'
                }
                onClick={() => toggleCompare(product.id)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M12 3v18" />
                  <path d="M5 7h14" />
                  <path d="M5 7l-3 7h6l-3-7z" />
                  <path d="M19 7l-3 7h6l-3-7z" />
                  <path d="M8 21h8" />
                </svg>
                <span>{inCompare ? 'В сравнении' : 'Сравнить'}</span>
              </button>
              <Link className="button button--secondary" to="/cart">
                Перейти в корзину
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section className="section">
        <h2>Характеристики и спецификация</h2>
        <div className="table-wrapper">
          <table className="product-table">
            <caption className="product-table__caption">Характеристики {product.fullTitle}</caption>
            <thead className="product-table__head">
              <tr>
                <th className="product-table__th" scope="col">Параметр</th>
                <th className="product-table__th" scope="col">Значение</th>
              </tr>
            </thead>
            <tbody className="product-table__body">
              {(product.specs || []).map((spec) => (
                <tr key={spec.label} className="product-table__row">
                  <td className="product-table__td">{spec.label}</td>
                  <td className="product-table__td">{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section reviews" id="reviews">
        <h2>Отзывы покупателей</h2>
        <div className="reviews-grid">
          {(product.reviews || []).map((review) => (
            <article key={review.author} className="review-card">
              <div className="review-card__header">
                <h3 className="review-card__author">{review.author}</h3>
                <span className="review-card__rating" aria-label={`Оценка ${review.rating} из 5`}>
                  {'★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)}
                </span>
              </div>
              <time className="review-card__date" dateTime={review.date}>{review.dateText}</time>
              <p className="review-card__text">{review.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section related-games" aria-labelledby="related-games-title">
        <h2 id="related-games-title">Другие игры каталога</h2>
        <nav className="related-games__list" aria-label="Переход к другим играм">
          {products.map((item) => (
            <Link
              key={item.id}
              to={`/product/${item.id}`}
              className={`related-games__link${item.id === product.id ? ' related-games__link--active' : ''}`}
              aria-current={item.id === product.id ? 'page' : undefined}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </section>
    </>
  );
}

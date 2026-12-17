import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { buildProductImageAlt, formatPrice, resolveAssetUrl } from '../utils/shop';

export default function ProductCard({ product, showQuickOrder = true }) {
  const {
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
  const [justAdded, setJustAdded] = useState(false);

  const favorite = isFavorite(product.id);
  const inCompare = isInCompare(product.id);
  const compareLimitReached = !inCompare && compareCount >= maxCompareItems;
  const entry = cart.find((item) => item.id === product.id);
  const isDiscount = product.badgeType === 'discount';
  const cardModifier = isDiscount
    ? 'product-card--discount'
    : product.id === 'minecraft-dungeons' || product.id === 'witcher3'
      ? 'product-card--featured'
      : '';

  const redirectToAuth = (reason) => {
    const from = encodeURIComponent(location.pathname + location.search);
    navigate(`/account?mode=login&reason=${reason}&from=${from}`);
  };

  const handleAddToCart = () => {
    if (!product.inStock) {
      return;
    }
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

  let addButtonText = 'В корзину';
  if (!product.inStock) {
    addButtonText = 'Нет в наличии';
  } else if (justAdded) {
    addButtonText = 'Добавлено ✓';
  } else if (entry) {
    addButtonText = `В корзине (${entry.quantity})`;
  }

  return (
    <article className={`product-card ${cardModifier}`} data-product-id={product.id}>
      <button
        type="button"
        className={`product-card__favorite${favorite ? ' product-card__favorite--active' : ''}`}
        aria-pressed={favorite}
        aria-label={
          favorite
            ? `Убрать ${product.title} из избранного`
            : `Добавить ${product.title} в избранное`
        }
        title={favorite ? 'Убрать из избранного' : 'В избранное'}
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
      </button>

      <button
        type="button"
        className={`product-card__compare${inCompare ? ' product-card__compare--active' : ''}`}
        aria-pressed={inCompare}
        aria-label={
          inCompare
            ? `Убрать ${product.title} из сравнения`
            : `Добавить ${product.title} к сравнению`
        }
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
      </button>

      {product.badge && (
        <span className={`product-card__badge product-card__badge--${product.badgeType || 'hit'}`}>
          {product.badge}
        </span>
      )}

      <div className="product-card__image-wrapper">
        {product.id === 'minecraft-dungeons' ? (
          <img
            className="product-card__image"
            src={resolveAssetUrl('/images/product-1-640.jpg')}
            srcSet={`${resolveAssetUrl('/images/product-1-480.jpg')} 480w, ${resolveAssetUrl('/images/product-1-640.jpg')} 640w, ${resolveAssetUrl('/images/product-1-960.jpg')} 960w`}
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            alt={buildProductImageAlt(product)}
            width="640"
            height="480"
            loading="lazy"
          />
        ) : (
          <img
            className="product-card__image"
            src={resolveAssetUrl(product.image)}
            alt={buildProductImageAlt(product)}
            width="300"
            height="180"
            loading="lazy"
          />
        )}
      </div>

      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__description">{product.description}</p>

      <div className="product-card__price-box">
        <p className={`product-card__price${isDiscount ? ' product-card__price--discount' : ''}`}>
          {formatPrice(product.price)}
        </p>
        {product.oldPrice && (
          <span className="product-card__old-price">{formatPrice(product.oldPrice)}</span>
        )}
      </div>

      <div className="product-card__actions">
        <Link className="button button--secondary product-card__button" to={`/product/${product.id}`}>
          Подробнее
        </Link>
        <button
          className={`button ${showQuickOrder ? 'button--secondary' : 'button--primary'} product-card__button`}
          type="button"
          disabled={!product.inStock}
          onClick={handleAddToCart}
        >
          {addButtonText}
        </button>
        {showQuickOrder && (
          <button
            className="button button--primary product-card__button"
            type="button"
            disabled={!product.inStock}
            onClick={() => openQuickOrder(product)}
          >
            {product.inStock ? 'Купить' : 'Нет в наличии'}
          </button>
        )}
      </div>
    </article>
  );
}

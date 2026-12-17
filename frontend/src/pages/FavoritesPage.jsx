import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AuthGate from '../components/AuthGate';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';

export default function FavoritesPage() {
  const { products, favorites, clearFavorites, isAuthenticated } = useShop();

  useEffect(() => {
    document.title = 'Избранное — GameShop';
  }, []);

  const favoriteProducts = useMemo(() => {
    if (!favorites.length) return [];
    const favoriteSet = new Set(favorites);
    return products.filter((item) => favoriteSet.has(item.id));
  }, [products, favorites]);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current">Избранное</span>
      </nav>

      <section className="section favorites-products">
        <div className="favorites-header">
          <div>
            <h1>Избранное</h1>
            {isAuthenticated && (
              <p className="catalog-summary" aria-live="polite">
                {favoriteProducts.length > 0
                  ? `Сохранено игр: ${favoriteProducts.length}`
                  : 'Список избранного пока пуст'}
              </p>
            )}
          </div>
          {isAuthenticated && favoriteProducts.length > 0 && (
            <button
              type="button"
              className="button button--secondary"
              onClick={clearFavorites}
            >
              Очистить избранное
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <AuthGate
            title="Избранное доступно после входа"
            description="Войдите или зарегистрируйтесь, чтобы сохранять понравившиеся игры в личном списке."
            from="/favorites"
            reason="favorites"
          />
        ) : favoriteProducts.length === 0 ? (
          <div className="cart-empty">
            <p>
              Добавляйте понравившиеся игры в избранное с помощью сердечка на карточке, чтобы
              быстро вернуться к ним позже.
            </p>
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
          </div>
        ) : (
          <div className="products-grid">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

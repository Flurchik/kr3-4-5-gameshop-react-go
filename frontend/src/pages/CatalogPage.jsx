import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import {
  calculateDiscountPercent,
  filterProducts,
  formatPrice,
  getProductStatus
} from '../utils/shop';

const INITIAL_FILTERS = {
  query: '',
  categories: ['all'],
  priceFrom: '',
  priceTo: '',
  inStockOnly: false,
  discountOnly: false
};

export default function CatalogPage() {
  const { products } = useShop();
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    document.title = 'Каталог игр — GameShop';
  }, []);

  const filteredProducts = useMemo(() => {
    return filterProducts(products, {
      query: filters.query,
      categories: filters.categories,
      priceFrom: filters.priceFrom !== '' ? Number(filters.priceFrom) : NaN,
      priceTo: filters.priceTo !== '' ? Number(filters.priceTo) : NaN,
      inStockOnly: filters.inStockOnly,
      discountOnly: filters.discountOnly
    });
  }, [products, filters]);

  const handleCategoryChange = (value, checked) => {
    setFilters((prev) => {
      if (value === 'all' && checked) {
        return { ...prev, categories: ['all'] };
      }
      if (value !== 'all') {
        const nextSpecific = checked
          ? [...prev.categories.filter((c) => c !== 'all'), value]
          : prev.categories.filter((c) => c !== 'all' && c !== value);
        return {
          ...prev,
          categories: nextSpecific.length > 0 ? nextSpecific : ['all']
        };
      }
      return prev;
    });
  };

  const handleReset = () => setFilters(INITIAL_FILTERS);

  const availableCount = filteredProducts.filter((item) => item.inStock).length;
  const discountedCount = filteredProducts.filter(
    (item) => item.inStock && calculateDiscountPercent(item.price, item.oldPrice) > 0
  ).length;
  const firstProduct = filteredProducts[0];

  const summaryText =
    filteredProducts.length === 0
      ? `Найдено игр: 0 из ${products.length}. Измените фильтры или поисковый запрос.`
      : `Показано игр: ${filteredProducts.length} из ${products.length} ` +
        `(в наличии: ${availableCount}, со скидкой: ${discountedCount}). ` +
        `Подборка: ${firstProduct.title} — ${formatPrice(firstProduct.price)} ` +
        `(${getProductStatus(firstProduct.inStock, calculateDiscountPercent(firstProduct.price, firstProduct.oldPrice))}).`;

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Каталог</span>
      </nav>

      <section className="section">
        <h1>Каталог игр</h1>
        <p>
          В нашем каталоге собраны лицензионные цифровые ключи популярных игр для ПК.
          Используйте боковой фильтр для быстрого подбора по жанру, стоимости и наличию.
        </p>
      </section>

      <section className="catalog-layout">
        <aside className="catalog-filters">
          <h2>Фильтры</h2>

          <form
            className="filters-form"
            onSubmit={(e) => e.preventDefault()}
            onReset={handleReset}
          >
            <fieldset>
              <legend>Поиск</legend>
              <label className="visually-hidden" htmlFor="catalog-search">
                Поиск по каталогу
              </label>
              <input
                id="catalog-search"
                type="search"
                className="order-form__input catalog-search__input"
                placeholder="Название или жанр..."
                autoComplete="off"
                value={filters.query}
                onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              />
            </fieldset>

            <fieldset>
              <legend>Жанры игр</legend>
              {[
                { value: 'all', label: 'Все игры' },
                { value: 'action-rpg', label: 'Экшен-RPG' },
                { value: 'sandbox', label: 'Песочницы' },
                { value: 'open-world', label: 'Открытый мир' },
                { value: 'survival', label: 'Выживание' },
                { value: 'horror', label: 'Кооп-хоррор' }
              ].map((genre) => (
                <label key={genre.value} className="filters-form__option">
                  <input
                    type="checkbox"
                    name="category"
                    value={genre.value}
                    checked={filters.categories.includes(genre.value)}
                    onChange={(e) => handleCategoryChange(genre.value, e.target.checked)}
                  />
                  <span>{genre.label}</span>
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend>Цена (руб.)</legend>
              <div className="filters-price-grid">
                <div className="filters-price-field">
                  <label htmlFor="price-from">От</label>
                  <input
                    id="price-from"
                    name="price-from"
                    type="number"
                    min="0"
                    placeholder="300"
                    value={filters.priceFrom}
                    onChange={(e) => setFilters((prev) => ({ ...prev, priceFrom: e.target.value }))}
                  />
                </div>
                <div className="filters-price-field">
                  <label htmlFor="price-to">До</label>
                  <input
                    id="price-to"
                    name="price-to"
                    type="number"
                    min="0"
                    placeholder="5000"
                    value={filters.priceTo}
                    onChange={(e) => setFilters((prev) => ({ ...prev, priceTo: e.target.value }))}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend>Наличие и скидки</legend>
              <label className="filters-form__option">
                <input
                  type="checkbox"
                  name="in_stock"
                  checked={filters.inStockOnly}
                  onChange={(e) => setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))}
                />
                <span>Только в наличии</span>
              </label>
              <label className="filters-form__option">
                <input
                  type="checkbox"
                  name="discount_only"
                  checked={filters.discountOnly}
                  onChange={(e) => setFilters((prev) => ({ ...prev, discountOnly: e.target.checked }))}
                />
                <span>Только со скидкой</span>
              </label>
            </fieldset>

            <div className="filters-form__actions">
              <button className="button button--primary" type="submit">Применить</button>
              <button className="button button--secondary" type="reset">Сбросить</button>
            </div>
          </form>
        </aside>

        <section className="catalog-products">
          <h2>Список игр</h2>

          <p className="catalog-summary" id="catalog-summary" aria-live="polite" style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
            {summaryText}
          </p>

          {filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="catalog-empty" id="catalog-empty">
              По вашему запросу игры не найдены. Попробуйте изменить параметры фильтрации или сбросить поиск.
            </p>
          )}
        </section>
      </section>
    </>
  );
}

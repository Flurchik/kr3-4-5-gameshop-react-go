import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

export default function CompareBar() {
  const {
    products,
    compareIds,
    compareCount,
    maxCompareItems,
    removeFromCompare,
    clearCompare
  } = useShop();
  const location = useLocation();

  const compareProducts = useMemo(() => {
    if (!compareIds.length) return [];
    const byId = new Map(products.map((item) => [item.id, item]));
    return compareIds.map((id) => byId.get(id)).filter(Boolean);
  }, [products, compareIds]);

  if (compareCount === 0 || location.pathname === '/compare') {
    return null;
  }

  return (
    <div className="compare-bar" role="region" aria-label="Панель сравнения игр">
      <div className="compare-bar__inner">
        <div className="compare-bar__info">
          <span className="compare-bar__title">
            Сравнение: {compareCount} / {maxCompareItems}
          </span>
          <div className="compare-bar__chips">
            {compareProducts.map((product) => (
              <span key={product.id} className="compare-bar__chip">
                <span className="compare-bar__chip-title">{product.title}</span>
                <button
                  type="button"
                  className="compare-bar__chip-remove"
                  aria-label={`Убрать ${product.title} из сравнения`}
                  onClick={() => removeFromCompare(product.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="compare-bar__actions">
          <Link className="button button--primary button--sm" to="/compare">
            Сравнить
          </Link>
          <button
            type="button"
            className="button button--secondary button--sm"
            onClick={clearCompare}
          >
            Очистить
          </button>
        </div>
      </div>
    </div>
  );
}

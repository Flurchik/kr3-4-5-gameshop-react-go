import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/shop';

const PAYMENT_LABELS = {
  sbp: 'Система быстрых платежей (СБП)',
  card: 'Банковская карта (МИР / Visa / MC)',
  wallet: 'Электронный кошелёк'
};

function formatOrderDate(rawDate) {
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function fallbackCopyText(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function OrdersHistory() {
  const { orders, clearOrders } = useShop();
  const [copiedKey, setCopiedKey] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyKey = async (keyCode) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(keyCode);
      } else {
        fallbackCopyText(keyCode);
      }
    } catch {
      fallbackCopyText(keyCode);
    }

    setCopiedKey(keyCode);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 2000);
  };

  return (
    <>
      <div className="favorites-header">
        <div>
          <h2 className="section__title">История заказов</h2>
          <p className="catalog-summary" aria-live="polite">
            {orders.length > 0
              ? `Всего заказов: ${orders.length}`
              : 'История заказов пока пуста'}
          </p>
        </div>
        {orders.length > 0 && (
          <button
            type="button"
            className="button button--secondary"
            onClick={clearOrders}
          >
            Очистить историю
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="cart-empty">
          <p>
            Здесь будут отображаться ваши оформленные заказы и выданные цифровые ключи
            активации.
          </p>
          <Link className="button button--primary" to="/catalog">
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.orderNumber}>
              <header className="order-card__header">
                <div>
                  <h3 className="order-card__number">Заказ #{order.orderNumber}</h3>
                  <p className="order-card__meta">
                    <span>{formatOrderDate(order.createdAt)}</span>
                    <span> • </span>
                    <span>{PAYMENT_LABELS[order.payment] || order.payment}</span>
                  </p>
                </div>
                <span className="order-card__status">Оплачен • Ключи выданы</span>
              </header>

              {(order.name || order.email) && (
                <div className="order-card__customer">
                  {order.name && <span>Получатель: {order.name}</span>}
                  {order.email && <span>E-mail: {order.email}</span>}
                </div>
              )}

              <ul className="order-card__items">
                {order.items.map((item, idx) => (
                  <li key={`${order.orderNumber}-${item.id || idx}`} className="order-card__item">
                    <div className="order-card__item-head">
                      {item.id ? (
                        <Link className="order-card__item-title" to={`/product/${item.id}`}>
                          {item.title || item.id}
                        </Link>
                      ) : (
                        <span className="order-card__item-title">{item.title}</span>
                      )}
                      <span className="order-card__item-price">
                        {item.quantity} × {formatPrice(item.price)}
                      </span>
                    </div>

                    {Array.isArray(item.keys) && item.keys.length > 0 && (
                      <div className="order-keys">
                        {item.keys.map((keyCode) => {
                          const isCopied = copiedKey === keyCode;
                          return (
                            <div key={keyCode} className="order-key-row">
                              <code className="order-key-code">{keyCode}</code>
                              <button
                                type="button"
                                className="button button--secondary button--sm"
                                onClick={() => handleCopyKey(keyCode)}
                              >
                                {isCopied ? 'Скопировано ✓' : 'Скопировать ключ'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              <footer className="order-card__summary">
                <div className="order-card__summary-row">
                  <span>Стоимость</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="order-card__summary-row">
                    <span>
                      Скидка{order.promoCode ? ` (${order.promoCode})` : ''}
                    </span>
                    <span>−{formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="order-card__summary-row order-card__summary-total">
                  <span>Итого</span>
                  <span>{formatPrice(order.finalTotal)}</span>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

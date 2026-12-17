import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createOrderApi, validatePromoApi } from '../api/client';
import AuthGate from '../components/AuthGate';
import ProductCard from '../components/ProductCard';
import { PROMO_CODES } from '../data/products';
import { useShop } from '../context/ShopContext';
import { applyPromoCode, buildProductImageAlt, formatPrice, resolveAssetUrl } from '../utils/shop';

export default function CartPage() {
  const {
    products,
    cart,
    cartCount,
    cartSubtotal,
    promoCode,
    setPromoCode,
    changeQty,
    removeItem,
    clearCart,
    addOrder,
    user,
    isAuthenticated
  } = useShop();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState(() =>
    promoCode && cartSubtotal > 0
      ? applyPromoCode(cartSubtotal, promoCode, PROMO_CODES)
      : { valid: false, discountAmount: 0, finalTotal: cartSubtotal, message: '' }
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const checkoutDialogRef = useRef(null);
  const checkoutFormRef = useRef(null);

  useEffect(() => {
    document.title = 'Корзина — GameShop';
  }, []);

  useEffect(() => {
    if (promoCode && cartSubtotal > 0) {
      setPromoFeedback(applyPromoCode(cartSubtotal, promoCode, PROMO_CODES));
    } else {
      setPromoFeedback({
        valid: false,
        discountAmount: 0,
        finalTotal: cartSubtotal,
        message: ''
      });
    }
  }, [promoCode, cartSubtotal]);

  useEffect(() => {
    const dialog = checkoutDialogRef.current;
    if (!dialog) return;

    if (checkoutOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [checkoutOpen]);

  const handleApplyPromo = async () => {
    const result = await validatePromoApi(promoInput, cartSubtotal);
    if (result.valid) {
      setPromoCode(result.code);
      setPromoFeedback(result);
    } else {
      setPromoCode('');
      setPromoFeedback({
        valid: false,
        discountAmount: 0,
        finalTotal: cartSubtotal,
        message: result.message
      });
    }
  };

  const handleBackdropClick = (event) => {
    const dialog = checkoutDialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInDialog =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (event.target === dialog && !isInDialog) {
      setCheckoutOpen(false);
    }
  };

  const handleCheckoutSubmit = async (event) => {
    event.preventDefault();
    const form = checkoutFormRef.current;
    if (!form) return;

    const elements = Array.from(form.elements);
    elements.forEach((el) => el.willValidate && el.removeAttribute('aria-invalid'));

    if (!form.checkValidity()) {
      elements.forEach((el) => {
        if (el.willValidate && !el.checkValidity()) {
          el.setAttribute('aria-invalid', 'true');
        }
      });
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    setSubmitting(true);
    setCheckoutError('');

    try {
      const name = String(formData.get('name') || '');
      const email = String(formData.get('email') || '');
      const payment = String(formData.get('payment') || 'sbp');
      const comment = String(formData.get('comment') || '');

      const order = await createOrderApi({
        name,
        email,
        payment,
        comment,
        promoCode: promoCode,
        items: cart.map((entry) => ({ id: entry.id, quantity: entry.quantity }))
      });

      const enrichedItems = cart.map((entry) => {
        const p = products.find((item) => item.id === entry.id);
        return {
          id: entry.id,
          title: p ? p.title : entry.id,
          price: p ? p.price : 0,
          quantity: entry.quantity
        };
      });

      const discountAmount = promoFeedback.valid ? promoFeedback.discountAmount : 0;

      addOrder({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt || new Date().toISOString(),
        name,
        email,
        payment,
        comment,
        promoCode: order.promoCode || promoCode || '',
        subtotal: order.subtotal ?? cartSubtotal,
        discountAmount: order.discountAmount ?? discountAmount,
        finalTotal: order.finalTotal ?? finalTotal,
        items: enrichedItems
      });

      const titles = cart
        .map((entry) => {
          const p = products.find((item) => item.id === entry.id);
          return p ? `${p.title} ×${entry.quantity}` : null;
        })
        .filter(Boolean);

      form.reset();
      setCheckoutOpen(false);
      setPromoCode('');
      setPromoInput('');
      clearCart();
      setSuccessMessage(
        `Заказ ${order.orderNumber} успешно оплачен! Состав: ${titles.join(', ')}. ` +
          `Итого: ${formatPrice(order.finalTotal)}. Ключи активации отправлены на указанный E-mail.`
      );
    } catch (err) {
      setCheckoutError(err.message || 'Ошибка при оформлении заказа');
    } finally {
      setSubmitting(false);
    }
  };

  const finalTotal = promoFeedback.valid ? promoFeedback.finalTotal : cartSubtotal;
  const recommendedProducts = products.slice(0, 3);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Корзина</span>
      </nav>

      <section className="section">
        <h1 className="page-title">Корзина</h1>
        <p className="page-subtitle">
          Проверьте выбранные игры, измените количество ключей или примените промокод перед оформлением заказа.
        </p>

        {!isAuthenticated ? (
          <AuthGate
            title="Корзина доступна после входа"
            description="Войдите или зарегистрируйтесь, чтобы добавлять игры в корзину, применять промокоды и оформлять заказы."
            from="/cart"
            reason="cart"
          />
        ) : (
          <>
            <div className="order-layout">
          <div className="cart-page__list-col">
            {cart.length > 0 ? (
              <div className="cart-cards" id="cart-page-items" aria-live="polite">
                {cart.map((entry) => {
                  const product = products.find((p) => p.id === entry.id);
                  if (!product) return null;

                  return (
                    <article key={product.id} className="cart-card">
                      <div className="cart-card__media">
                        <img
                          className="cart-card__image"
                          src={resolveAssetUrl(product.image)}
                          alt={buildProductImageAlt(product)}
                          width="160"
                          height="107"
                        />
                      </div>

                      <div className="cart-card__body">
                        <h2 className="cart-card__title">
                          <Link to={`/product/${product.id}`}>{product.title}</Link>
                        </h2>
                        <span className="cart-card__genre">{product.genreLabel || 'Цифровой ключ'}</span>
                        <div className="cart-card__prices">
                          <span className="cart-card__price">{formatPrice(product.price)} / шт.</span>
                          {product.oldPrice && (
                            <span className="cart-card__old-price">{formatPrice(product.oldPrice)}</span>
                          )}
                        </div>
                      </div>

                      <div className="cart-card__aside">
                        <span className="cart-card__subtotal">
                          {formatPrice(product.price * entry.quantity)}
                        </span>
                        <div className="cart-item__controls">
                          <button
                            className="cart-item__qty-btn"
                            type="button"
                            aria-label={`Уменьшить количество ${product.title}`}
                            onClick={() => changeQty(product.id, -1)}
                          >
                            −
                          </button>
                          <span className="cart-item__qty">{entry.quantity}</span>
                          <button
                            className="cart-item__qty-btn"
                            type="button"
                            aria-label={`Увеличить количество ${product.title}`}
                            onClick={() => changeQty(product.id, 1)}
                          >
                            +
                          </button>
                          <button
                            className="cart-item__remove"
                            type="button"
                            aria-label={`Удалить ${product.title} из корзины`}
                            onClick={() => removeItem(product.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="cart-empty" id="cart-page-empty">
                <p className="cart-empty__text">Ваша корзина пока пуста. Добавьте интересующие игры из каталога.</p>
                <Link className="button button--primary" to="/catalog">Перейти в каталог игр</Link>
              </div>
            )}
          </div>

          <aside className="order-summary" id="cart-summary">
            <h2 className="order-summary__title">Итог корзины</h2>

            <div className="order-summary__row">
              <span>Товаров:</span>
              <span>{cartCount} шт.</span>
            </div>

            <div className="order-summary__row">
              <span>Стоимость:</span>
              <span>{formatPrice(cartSubtotal)}</span>
            </div>

            {promoFeedback.valid && cartSubtotal > 0 && (
              <div className="order-summary__row">
                <span>Скидка по промокоду:</span>
                <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                  -{formatPrice(promoFeedback.discountAmount)}
                </span>
              </div>
            )}

            <div className="order-summary__row">
              <span>Доставка:</span>
              <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>Бесплатно (E-mail)</span>
            </div>

            <div className="promo-box">
              <label className="order-form__label" htmlFor="promo-input">Промокод</label>
              <div className="promo-box__controls">
                <input
                  className="order-form__input promo-box__input"
                  id="promo-input"
                  type="text"
                  placeholder="Например, GAME10"
                  autoComplete="off"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyPromo();
                    }
                  }}
                />
                <button
                  className="button button--secondary promo-box__button"
                  type="button"
                  onClick={handleApplyPromo}
                >
                  Применить
                </button>
              </div>
              <small className="order-form__help">Доступны: GAME10 (-10%), START15 (-15%), VIP20 (-20%)</small>
              {promoFeedback.message && (
                <p
                  className={`promo-box__status ${
                    promoFeedback.valid ? 'promo-box__status--success' : 'promo-box__status--error'
                  }`}
                  aria-live="polite"
                >
                  {promoFeedback.message}
                </p>
              )}
            </div>

            <div className="order-summary__row order-summary__row--total">
              <span>Итого к оплате:</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>

            {cart.length > 0 && (
              <div className="cart-summary__actions">
                <button
                  className="button button--primary"
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                >
                  Оформить заказ
                </button>
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => {
                    clearCart();
                    setPromoCode('');
                    setPromoInput('');
                  }}
                >
                  Очистить корзину
                </button>
              </div>
            )}
          </aside>
        </div>

        {successMessage && (
          <p className="success-message" role="status">
            {successMessage}{' '}
            <Link to="/account?tab=orders">Посмотреть заказ и ключи</Link>
          </p>
        )}
          </>
        )}
      </section>

      {isAuthenticated && (
        <>
          <section className="section" id="cart-recommendations">
        <h2>Рекомендуем добавить к заказу</h2>
        <div className="products-grid">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.id} product={product} showQuickOrder={false} />
          ))}
        </div>
      </section>

      <dialog
        ref={checkoutDialogRef}
        className="order-dialog"
        id="cart-checkout-dialog"
        aria-labelledby="cart-checkout-title"
        onClick={handleBackdropClick}
        onCancel={() => setCheckoutOpen(false)}
      >
        <div className="order-dialog__header">
          <div>
            <h2 className="order-dialog__title" id="cart-checkout-title">Оформление и оплата заказа</h2>
            <p className="order-dialog__subtitle">
              К оплате:
              <span className="order-dialog__product-badge">
                {cartCount} шт. — {formatPrice(finalTotal)}
              </span>
            </p>
          </div>
          <button
            className="order-dialog__close"
            type="button"
            aria-label="Закрыть окно"
            onClick={() => setCheckoutOpen(false)}
          >
            &times;
          </button>
        </div>

        <form
          key={user?.id || 'guest'}
          ref={checkoutFormRef}
          className="order-form"
          onSubmit={handleCheckoutSubmit}
          noValidate
        >
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="checkout-name">Ваше имя *</label>
            <input
              className="order-form__input"
              id="checkout-name"
              name="name"
              type="text"
              defaultValue={user?.name || ''}
              placeholder="Введите ваше имя"
              minLength={2}
              autoComplete="given-name"
              aria-required="true"
              required
            />
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="checkout-email">E-mail для получения ключей *</label>
            <input
              className="order-form__input"
              id="checkout-email"
              name="email"
              type="email"
              defaultValue={user?.email || ''}
              placeholder="your-email@mail.ru"
              autoComplete="email"
              aria-describedby="checkout-email-help"
              aria-required="true"
              required
            />
            <small className="order-form__help" id="checkout-email-help">
              На этот адрес придут лицензионные ключи активации
            </small>
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="checkout-payment">Способ оплаты *</label>
            <select className="order-form__select" id="checkout-payment" name="payment" defaultValue="sbp" aria-required="true" required>
              <option value="sbp">Система быстрых платежей (СБП)</option>
              <option value="card">Банковская карта (МИР / Visa / MC)</option>
              <option value="wallet">Электронный кошелёк</option>
            </select>
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="checkout-comment">Комментарий к заказу</label>
            <textarea
              className="order-form__textarea"
              id="checkout-comment"
              name="comment"
              rows={3}
              placeholder="Укажите пожелания или никнейм"
            />
          </div>

          <div className="order-form__field order-form__field--checkbox">
            <label>
              <input
                className="order-form__checkbox"
                id="checkout-agreement"
                name="agreement"
                type="checkbox"
                aria-required="true"
                required
              />
              Согласен с правилами предоставления услуг и обработки данных *
            </label>
          </div>

          {checkoutError && (
            <p className="promo-box__status promo-box__status--error" role="alert">
              {checkoutError}
            </p>
          )}

          <div className="order-form__actions">
            <button className="button button--secondary" type="button" onClick={() => setCheckoutOpen(false)}>
              Закрыть
            </button>
            <button className="button button--primary" type="submit" disabled={submitting}>
              {submitting ? 'Оплата...' : 'Оплатить и получить ключи'}
            </button>
          </div>
        </form>
      </dialog>
        </>
      )}
    </>
  );
}

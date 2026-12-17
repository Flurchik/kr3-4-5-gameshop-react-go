import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { createOrderApi } from '../api/client';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/shop';

export default function QuickOrderModal() {
  const { quickOrderProduct, closeQuickOrder, addOrder, user } = useShop();
  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const [successText, setSuccessText] = useState('');
  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (quickOrderProduct) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [quickOrderProduct]);

  const handleBackdropClick = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInDialog =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (event.target === dialog && !isInDialog) {
      closeQuickOrder();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = formRef.current;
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
    setErrorText('');

    try {
      const name = String(formData.get('name') || '');
      const email = String(formData.get('email') || '');
      const topic = String(formData.get('topic') || 'sbp');
      const comment = String(formData.get('comment') || '');

      const order = await createOrderApi({
        name,
        email,
        payment: topic,
        comment,
        items: [{ id: quickOrderProduct.id, quantity: 1 }]
      });

      addOrder({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt || new Date().toISOString(),
        name,
        email,
        payment: topic,
        comment,
        promoCode: '',
        subtotal: quickOrderProduct.price,
        discountAmount: 0,
        finalTotal: order.finalTotal ?? quickOrderProduct.price,
        items: [
          {
            id: quickOrderProduct.id,
            title: quickOrderProduct.title,
            price: quickOrderProduct.price,
            quantity: 1
          }
        ]
      });

      form.reset();
      closeQuickOrder();
      setSuccessText(
        `Заказ ${order.orderNumber} на «${quickOrderProduct.title}» (${formatPrice(order.finalTotal)}) успешно оформлен! Ключ отправлен на указанный E-mail.`
      );
    } catch (err) {
      setErrorText(err.message || 'Не удалось оформить заказ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        className="order-dialog"
        id="order-dialog"
        aria-labelledby="order-dialog-title"
        onClick={handleBackdropClick}
        onCancel={closeQuickOrder}
      >
        <div className="order-dialog__header">
          <div>
            <h2 className="order-dialog__title" id="order-dialog-title">Быстрое оформление покупки</h2>
            <p className="order-dialog__subtitle">
              Выбранная игра:
              <span className="order-dialog__product-badge">
                {quickOrderProduct ? quickOrderProduct.fullTitle || quickOrderProduct.title : ''}
              </span>
            </p>
          </div>
          <button
            className="order-dialog__close"
            type="button"
            aria-label="Закрыть окно"
            onClick={closeQuickOrder}
          >
            &times;
          </button>
        </div>

        <form
          key={user?.id || 'guest'}
          ref={formRef}
          className="order-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="quick-order-name">Ваше имя *</label>
            <input
              className="order-form__input"
              id="quick-order-name"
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
            <label className="order-form__label" htmlFor="quick-order-email">E-mail для получения ключа *</label>
            <input
              className="order-form__input"
              id="quick-order-email"
              name="email"
              type="email"
              defaultValue={user?.email || ''}
              placeholder="your-email@mail.ru"
              autoComplete="email"
              aria-describedby="quick-order-email-help"
              aria-required="true"
              required
            />
            <small className="order-form__help" id="quick-order-email-help">
              На этот адрес придёт лицензионный ключ активации
            </small>
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="quick-order-topic">Способ оплаты</label>
            <select className="order-form__select" id="quick-order-topic" name="topic" defaultValue="sbp" required>
              <option value="sbp">Система быстрых платежей (СБП)</option>
              <option value="card">Банковская карта (МИР / Visa / MC)</option>
              <option value="wallet">Электронный кошелёк</option>
            </select>
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="quick-order-comment">Комментарий к заказу</label>
            <textarea
              className="order-form__textarea"
              id="quick-order-comment"
              name="comment"
              rows={3}
              placeholder="Укажите никнейм или промокод, если есть"
            />
          </div>

          <div className="order-form__field order-form__field--checkbox">
            <label>
              <input
                className="order-form__checkbox"
                id="quick-order-agreement"
                name="agreement"
                type="checkbox"
                aria-required="true"
                required
              />
              Согласен с правилами предоставления услуг и обработки данных *
            </label>
          </div>

          {errorText && (
            <p className="promo-box__status promo-box__status--error" role="alert">
              {errorText}
            </p>
          )}

          <div className="order-form__actions">
            <button className="button button--secondary" type="button" onClick={closeQuickOrder}>
              Закрыть
            </button>
            <button className="button button--primary" type="submit" disabled={submitting}>
              {submitting ? 'Оформление...' : 'Получить ключ'}
            </button>
          </div>
        </form>
      </dialog>

      {successText && (
        <p className="success-message" role="status">
          {successText}{' '}
          <Link to="/account?tab=orders">Открыть историю заказов</Link>
        </p>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendFeedbackApi } from '../api/client';
import { SOCIAL_LINKS, SocialIcon } from '../components/SocialLinks';

export default function ContactsPage() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dialogRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    document.title = 'Контакты и FAQ — GameShop';
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (feedbackOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [feedbackOpen]);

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
      setFeedbackOpen(false);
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
    setFeedbackError('');

    try {
      await sendFeedbackApi({
        name: String(formData.get('name') || ''),
        email: String(formData.get('email') || ''),
        topic: String(formData.get('topic') || 'question'),
        message: String(formData.get('message') || '')
      });

      form.reset();
      setFeedbackOpen(false);
      setFeedbackSent(true);
    } catch (err) {
      setFeedbackError(err.message || 'Не удалось отправить сообщение');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Контакты</span>
      </nav>

      <section className="section">
        <h1>Контактная информация</h1>
        <p>
          Мы всегда рады ответить на ваши вопросы, помочь с выбором игры, оформлением заказа или активацией ключа.
        </p>

        <div className="contacts-grid">
          <div className="contacts-card">
            <h2>Телефон поддержки</h2>
            <p><a href="tel:+78007004219">+7 (800) 700-42-19</a></p>
            <small style={{ color: 'var(--color-muted)' }}>Ежедневно с 9:00 до 21:00</small>
          </div>

          <div className="contacts-card">
            <h2>Электронная почта</h2>
            <p><a href="mailto:support@gameshop.ru">support@gameshop.ru</a></p>
            <small style={{ color: 'var(--color-muted)' }}>Отвечаем в течение 1 часа</small>
          </div>

          <div className="contacts-card">
            <h2>Режим работы</h2>
            <p>Онлайн-поддержка: ежедневно 24/7</p>
            <small style={{ color: 'var(--color-muted)' }}>Цифровая доставка ключей — автоматически</small>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="socials-heading">
        <h2 id="socials-heading">Социальные сети и мессенджеры</h2>
        <p>Подписывайтесь на наши площадки, чтобы первыми узнавать о скидках, новинках и промокодах.</p>
        <div className="contacts-grid">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              className="contacts-card contacts-card--link"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="contacts-card__head">
                <SocialIcon id={item.id} className="contacts-card__social-icon" />
                <h3>{item.name}</h3>
              </div>
              <p className="contacts-card__url">{item.displayUrl} ↗</p>
              <small style={{ color: 'var(--color-muted)' }}>{item.description}</small>
            </a>
          ))}
        </div>
      </section>

      <section className="section faq" id="faq">
        <h2>Часто задаваемые вопросы (FAQ)</h2>
        <p>Здесь собраны ответы на самые популярные вопросы наших клиентов.</p>

        <div className="faq__list">
          <details className="faq__item" open>
            <summary className="faq__question">Как оформить заказ на сайте?</summary>
            <div className="faq__answer">
              Выберите понравившуюся игру в каталоге и нажмите кнопку «Заказать» для быстрой покупки одной игры
              либо добавьте несколько игр в «Корзину» и нажмите «Оформить заказ» для оплаты во всплывающем окне.
            </div>
          </details>

          <details className="faq__item">
            <summary className="faq__question">Какие способы оплаты поддерживаются?</summary>
            <div className="faq__answer">
              Вы можете оплатить заказ банковской картой (МИР, Visa, Mastercard), по QR-коду через СБП,
              а также с помощью электронного кошелька.
            </div>
          </details>

          <details className="faq__item">
            <summary className="faq__question">Сколько времени занимает доставка ключа?</summary>
            <div className="faq__answer">
              Цифровой ключ активации отправляется на указанный E-mail автоматически
              в течение 1–5 минут сразу после подтверждения оплаты.
            </div>
          </details>

          <details className="faq__item">
            <summary className="faq__question">Предоставляется ли официальная гарантия?</summary>
            <div className="faq__answer">
              Да, все игры являются официальными лицензионными ключами
              и сопровождаются гарантией активации и круглосуточной поддержкой.
            </div>
          </details>

          <details className="faq__item">
            <summary className="faq__question">Каковы условия возврата или замены ключа?</summary>
            <div className="faq__answer">
              Если при активации возникла проблема, мы оперативно заменим ключ или оформим полный возврат средств
              после проверки обращения службой поддержки.
            </div>
          </details>
        </div>
      </section>

      <section className="section" id="feedback">
        <div className="feedback-cta">
          <div className="feedback-cta__content">
            <h2>Остались вопросы?</h2>
            <p className="feedback-cta__text">
              Напишите нам в поддержку — ответим на почту в течение 1 часа и поможем с заказом или активацией ключа.
            </p>
          </div>
          <button
            className="button button--primary"
            type="button"
            id="open-feedback-dialog"
            onClick={() => setFeedbackOpen(true)}
          >
            Написать нам
          </button>
        </div>

        {feedbackSent && (
          <p className="success-message" role="status">
            Спасибо! Ваше сообщение отправлено. Мы ответим вам в течение 1 часа.
          </p>
        )}
      </section>

      <dialog
        ref={dialogRef}
        className="order-dialog"
        id="feedback-dialog"
        aria-labelledby="feedback-dialog-title"
        onClick={handleBackdropClick}
        onCancel={() => setFeedbackOpen(false)}
      >
        <div className="order-dialog__header">
          <div>
            <h2 className="order-dialog__title" id="feedback-dialog-title">Обратная связь</h2>
            <p className="order-dialog__subtitle">Ответим на ваш вопрос в течение 1 часа</p>
          </div>
          <button
            className="order-dialog__close"
            type="button"
            aria-label="Закрыть окно"
            onClick={() => setFeedbackOpen(false)}
          >
            &times;
          </button>
        </div>

        <form ref={formRef} className="order-form" onSubmit={handleSubmit} noValidate>
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="contact-name">Ваше имя *</label>
            <input
              className="order-form__input"
              id="contact-name"
              name="name"
              type="text"
              placeholder="Иван"
              autoComplete="name"
              aria-required="true"
              required
              minLength={2}
            />
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="contact-email">Ваш E-mail *</label>
            <input
              className="order-form__input"
              id="contact-email"
              name="email"
              type="email"
              placeholder="example@mail.ru"
              autoComplete="email"
              aria-required="true"
              required
            />
          </div>

          <div className="order-form__field order-form__field--wide">
            <label className="order-form__label" htmlFor="contact-topic">Тема сообщения</label>
            <select className="order-form__select" id="contact-topic" name="topic" defaultValue="question">
              <option value="question">Вопрос по ассортименту</option>
              <option value="order_status">Статус заказа</option>
              <option value="cooperation">Сотрудничество</option>
              <option value="other">Другое</option>
            </select>
          </div>

          <div className="order-form__field order-form__field--wide">
            <label className="order-form__label" htmlFor="contact-message">Сообщение *</label>
            <textarea
              className="order-form__textarea"
              id="contact-message"
              name="message"
              rows={4}
              placeholder="Напишите ваш вопрос..."
              aria-required="true"
              required
            />
          </div>

          <div className="order-form__field order-form__field--checkbox">
            <label>
              <input
                className="order-form__checkbox"
                id="contact-agreement"
                name="agreement"
                type="checkbox"
                aria-required="true"
                required
              />
              Согласен на обработку персональных данных *
            </label>
          </div>

          {feedbackError && (
            <p className="promo-box__status promo-box__status--error" role="alert">
              {feedbackError}
            </p>
          )}

          <div className="order-form__actions">
            <button className="button button--secondary" type="button" onClick={() => setFeedbackOpen(false)}>
              Закрыть
            </button>
            <button className="button button--primary" type="submit" disabled={submitting}>
              {submitting ? 'Отправка...' : 'Отправить сообщение'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

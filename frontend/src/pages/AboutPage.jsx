import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'О нас — GameShop';
  }, []);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">
          Главная
        </Link>
        <span className="breadcrumbs__current">О нас</span>
      </nav>

      <section className="section">
        <h1>О магазине GameShop</h1>
        <p>
          GameShop — специализированный цифровой магазин лицензионных ключей для компьютерных игр,
          работающий с 2022 года. В нашем каталоге собраны актуальные хиты, предзаказы, дополнения и
          инди-проекты для популярных ПК-платформ.
        </p>
        <p>
          Мы сотрудничаем напрямую с проверенными дистрибьюторами и официальными партнёрами
          издателей, поэтому каждый ключ в каталоге проходит проверку подлинности и имеет чётко
          указанный регион активации.
        </p>
        <p>
          После оплаты ключ автоматически формируется, отправляется на указанный E-mail и навсегда
          сохраняется в вашем личном кабинете, чтобы к покупке можно было вернуться в любой момент.
        </p>
      </section>

      <section className="section">
        <h2>Наши принципы</h2>
        <ul className="advantages-grid">
          <li className="advantages-card">
            <h3>Лицензионные ключи</h3>
            <p>
              Только официальные цифровые издания от проверенных дистрибьюторов с гарантией
              активации и прозрачными условиями по региону.
            </p>
          </li>
          <li className="advantages-card">
            <h3>Автоматическая доставка</h3>
            <p>
              Цифровые ключи отправляются на E-mail и появляются в личном кабинете сразу после
              оплаты — без ожидания и лишних задержек.
            </p>
          </li>
          <li className="advantages-card">
            <h3>Честные цены и промокоды</h3>
            <p>
              Регулярные скидки на популярные релизы, прозрачная стоимость без скрытых комиссий и
              рабочие промокоды прямо в корзине.
            </p>
          </li>
          <li className="advantages-card">
            <h3>Поддержка каждый день</h3>
            <p>
              Помогаем с выбором издания, проверкой системных требований и активацией ключей
              ежедневно с 9:00 до 21:00 (МСК) и принимаем обращения онлайн 24/7.
            </p>
          </li>
        </ul>
      </section>

      <section className="section">
        <h2>Поддерживаемые платформы</h2>
        <div className="platforms-grid">
          <article className="platform-card">
            <span className="platform-card__badge">Лаунчер ПК</span>
            <h3>Steam</h3>
            <p>
              Крупнейший каталог ААА-релизов, инди-игр и дополнений с поддержкой достижений,
              облачных сохранений и мастерской.
            </p>
          </article>
          <article className="platform-card">
            <span className="platform-card__badge">Лаунчер ПК</span>
            <h3>Epic Games Store</h3>
            <p>
              Официальные цифровые ключи для популярных тайтлов и эксклюзивов с быстрой активацией
              через аккаунт Epic Games.
            </p>
          </article>
          <article className="platform-card">
            <span className="platform-card__badge">Издательский клиент</span>
            <h3>Rockstar Games Launcher</h3>
            <p>
              Лицензионные издания игр Rockstar Games с прямой активацией в фирменном клиенте и
              доступом к онлайн-режимам.
            </p>
          </article>
          <article className="platform-card">
            <span className="platform-card__badge">Экосистема Windows</span>
            <h3>Xbox / Microsoft Store (ПК)</h3>
            <p>
              Цифровые ключи для Windows 10/11 с интеграцией в приложение Xbox и поддержкой
              кроссплея там, где он предусмотрен.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Гарантии и безопасность</h2>
        <div className="guarantees-grid">
          <article className="guarantee-card">
            <h3>Проверка каждого ключа</h3>
            <p>
              Все коды поступают от верифицированных поставщиков и проверяются перед размещением в
              каталоге, что исключает нерабочие или повторно выданные ключи.
            </p>
          </article>
          <article className="guarantee-card">
            <h3>Защищённая оплата</h3>
            <p>
              Принимаем карты МИР, Visa, Mastercard и переводы через СБП по защищённому соединению
              без сохранения платёжных данных на стороне магазина.
            </p>
          </article>
          <article className="guarantee-card">
            <h3>Ключи всегда под рукой</h3>
            <p>
              Каждый приобретённый ключ автоматически сохраняется в истории заказов в личном
              кабинете и дублируется на электронную почту.
            </p>
          </article>
          <article className="guarantee-card">
            <h3>Быстрая помощь с активацией</h3>
            <p>
              Если при вводе ключа возникнут вопросы, служба поддержки проверит заказ и ответит в
              течение часа.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Как проходит покупка</h2>
        <div className="steps-grid steps-grid--four">
          <article className="step-card">
            <span className="step-card__num">01</span>
            <h3>Выбор и сравнение</h3>
            <p>
              Найдите нужную игру через поиск или фильтры по жанру и платформе, сравните издания и
              изучите системные требования.
            </p>
          </article>
          <article className="step-card">
            <span className="step-card__num">02</span>
            <h3>Корзина и промокоды</h3>
            <p>
              Добавьте выбранные ключи в корзину, примените промокод на скидку и перейдите к
              оформлению заказа.
            </p>
          </article>
          <article className="step-card">
            <span className="step-card__num">03</span>
            <h3>Мгновенная доставка</h3>
            <p>
              После подтверждения оплаты цифровой ключ сразу отправляется на ваш E-mail и
              появляется в личном кабинете.
            </p>
          </article>
          <article className="step-card">
            <span className="step-card__num">04</span>
            <h3>Активация и поддержка</h3>
            <p>
              Активируйте ключ в выбранном лаунчере и начинайте игру — а при любых вопросах мы
              оперативно поможем.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="feedback-cta">
          <div className="feedback-cta__content">
            <h2>Готовы выбрать новую игру?</h2>
            <p className="feedback-cta__text">
              Откройте полный каталог цифровых ключей или напишите нам, если нужна помощь с подбором
              издания.
            </p>
          </div>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">
              Перейти в каталог
            </Link>
            <Link className="button button--secondary" to="/contacts">
              Связаться с нами
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

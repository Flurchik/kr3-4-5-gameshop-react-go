import { useEffect, useRef, useState } from 'react';

const SCROLL_THRESHOLD = 260;

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  text: 'Здравствуйте! Я онлайн-консультант GameShop. Выберите быстрый вопрос ниже или напишите свой.',
};

const QUICK_REPLIES = [
  {
    label: 'Как получить ключ?',
    reply:
      'После оплаты лицензионный ключ приходит на указанный E-mail и отображается в подтверждении заказа в течение 1–2 минут.',
  },
  {
    label: 'Какие есть промокоды?',
    reply:
      'Действуют промокоды: GAME10 (−10%), START15 (−15%) и VIP20 (−20%). Примените код в корзине перед оплатой.',
  },
  {
    label: 'Способы оплаты',
    reply:
      'Доступна оплата банковской картой (Visa, MasterCard, МИР), через СБП и электронные кошельки.',
  },
  {
    label: 'Связаться с поддержкой',
    reply:
      'Служба поддержки GameShop: +7 (800) 700-42-19, support@gameshop.ru или форма обратной связи в разделе «Контакты».',
  },
];

function getConsultantReply(query) {
  const text = query.toLowerCase();

  if (/(ключ|почт|достав|email|e-mail)/.test(text)) {
    return QUICK_REPLIES[0].reply;
  }
  if (/(промокод|скидк|купон)/.test(text)) {
    return QUICK_REPLIES[1].reply;
  }
  if (/(оплат|карт|сбп|кошел)/.test(text)) {
    return QUICK_REPLIES[2].reply;
  }
  if (/(возврат|ошибк|проблем|не работ)/.test(text)) {
    return 'Если возникла ошибка с активацией или нужен возврат, обратитесь в поддержку по телефону +7 (800) 700-42-19 или на support@gameshop.ru — мы обязательно поможем.';
  }
  if (/(поддержк|телефон|контакт|связ|оператор)/.test(text)) {
    return QUICK_REPLIES[3].reply;
  }
  if (/(привет|здравств|добрый)/.test(text)) {
    return 'Здравствуйте! Подскажите, что вас интересует: получение ключа, промокоды, способы оплаты или связь с поддержкой?';
  }

  return 'Спасибо за обращение! По индивидуальным вопросам заказа свяжитесь с поддержкой по телефону +7 (800) 700-42-19 или напишите на support@gameshop.ru.';
}

export default function ConsultantChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > SCROLL_THRESHOLD : false
  );
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');

  const toggleBtnRef = useRef(null);
  const messagesRef = useRef(null);
  const replyTimerRef = useRef(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const updateScrolled = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      setIsScrolled(scrollY > SCROLL_THRESHOLD);
    };

    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const appendExchange = (userText, botText) => {
    const userMsg = {
      id: `user-${nextIdRef.current++}`,
      sender: 'user',
      text: userText,
    };
    setMessages((prev) => [...prev, userMsg]);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      const botMsg = {
        id: `bot-${nextIdRef.current++}`,
        sender: 'bot',
        text: botText,
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 250);
  };

  const handleQuickReply = (item) => {
    appendExchange(item.label, item.reply);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    setInputValue('');
    appendExchange(trimmed, getConsultantReply(trimmed));
  };

  return (
    <div className={`chat-widget${isScrolled ? ' chat-widget--shifted' : ''}`}>
      {isOpen && (
        <section
          id="consultant-chat-panel"
          className="chat-widget__window"
          role="dialog"
          aria-label="Чат-консультант GameShop"
        >
          <header className="chat-widget__header">
            <div className="chat-widget__title-group">
              <strong className="chat-widget__title">Консультант GameShop</strong>
              <span className="chat-widget__status">Онлайн</span>
            </div>
            <button
              type="button"
              className="chat-widget__close"
              aria-label="Закрыть чат-консультант"
              onClick={() => {
                setIsOpen(false);
                toggleBtnRef.current?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div
            ref={messagesRef}
            className="chat-widget__messages"
            role="log"
            aria-live="polite"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-widget__message chat-widget__message--${msg.sender}`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chat-widget__quick-replies" aria-label="Быстрые вопросы">
            {QUICK_REPLIES.map((item) => (
              <button
                key={item.label}
                type="button"
                className="chat-widget__quick-btn"
                onClick={() => handleQuickReply(item)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form className="chat-widget__form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-widget__input"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Напишите вопрос..."
              aria-label="Сообщение консультанту"
            />
            <button
              type="submit"
              className="chat-widget__send"
              aria-label="Отправить сообщение"
              disabled={!inputValue.trim()}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleBtnRef}
        type="button"
        className="chat-widget__toggle"
        aria-expanded={isOpen}
        aria-controls="consultant-chat-panel"
        aria-label={isOpen ? 'Закрыть чат-консультант' : 'Открыть чат-консультант'}
        title={isOpen ? 'Закрыть чат' : 'Чат с консультантом'}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          </svg>
        )}
      </button>
    </div>
  );
}

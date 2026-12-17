export const SOCIAL_LINKS = [
  {
    id: 'vk',
    name: 'ВКонтакте',
    href: 'https://vk.com',
    displayUrl: 'vk.com',
    description: 'Новости каталога, скидки и розыгрыши ключей',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    href: 'https://telegram.org',
    displayUrl: 'telegram.org',
    description: 'Анонсы новинок, промокоды и быстрые новости',
  },
  {
    id: 'max',
    name: 'MAX',
    href: 'https://max.ru',
    displayUrl: 'max.ru',
    description: 'Оперативная связь и уведомления об акциях',
  },
];

/**
 * Renders an inline decorative social/messenger SVG icon by platform id.
 */
export function SocialIcon({ id, className }) {
  if (id === 'vk') {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.427.132-.427s-.019-1.304.587-1.496c.597-.19 1.363 1.26 2.176 1.817.614.421 1.08.329 1.08.329l2.17-.03s1.135-.07.597-.964c-.044-.073-.314-.662-1.618-1.87-1.365-1.264-1.182-1.06.462-3.246.999-1.33 1.399-2.142 1.274-2.49-.119-.332-.855-.244-.855-.244l-2.443.015s-.181-.025-.315.055c-.131.079-.215.263-.215.263s-.387 1.03-.903 1.906c-1.088 1.85-1.523 1.948-1.701 1.833-.414-.267-.31-1.075-.31-1.648 0-1.792.272-2.539-.53-2.732-.266-.064-.462-.107-1.142-.114-.873-.009-1.612.003-2.031.208-.278.136-.493.44-.362.457.162.022.528.099.722.363.25.341.241 1.106.241 1.106s.144 2.104-.336 2.365c-.329.179-.78-.186-1.749-1.859-.496-.857-.87-1.805-.87-1.805s-.072-.177-.2-.272c-.155-.114-.372-.15-.372-.15l-2.321.015s-.349.01-.477.161c-.114.135-.009.413-.009.413s1.816 4.249 3.872 6.39c1.886 1.964 4.027 1.835 4.027 1.835h.971z" />
      </svg>
    );
  }

  if (id === 'telegram') {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M21.426 3.574a1.1 1.1 0 0 0-1.132-.166L2.78 10.483a1.05 1.05 0 0 0 .068 1.976l4.426 1.44 1.662 5.21a.9.9 0 0 0 1.49.36l2.444-2.41 4.626 3.39a1.1 1.1 0 0 0 1.72-.66l2.74-14.92a1.1 1.1 0 0 0-.53-1.295zM9.26 14.37l-.74 2.9-.98-3.07 9.9-6.37-8.18 6.54z" />
      </svg>
    );
  }

  if (id === 'max') {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3.25c-4.97 0-9 3.74-9 8.35 0 2.02.77 3.88 2.06 5.33L4.2 20.5l3.92-1.46A9.35 9.35 0 0 0 12 19.95c4.97 0 9-3.74 9-8.35s-4.03-8.35-9-8.35z" />
        <path d="M8.3 14.4V8.9l3.7 3.85 3.7-3.85v5.5" />
      </svg>
    );
  }

  return null;
}

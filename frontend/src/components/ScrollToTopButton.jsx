import { useEffect, useState } from 'react';

const RADIUS = 21;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const VISIBILITY_THRESHOLD = 260;

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const nextProgress =
        scrollableHeight > 0
          ? Math.min(1, Math.max(0, scrollY / scrollableHeight))
          : 0;

      setVisible(scrollY > VISIBILITY_THRESHOLD);
      setProgress(nextProgress);
    };

    const handleScrollOrResize = () => {
      if (rafId !== 0) {
        return;
      }
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  const handleClick = () => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <button
      type="button"
      className={visible ? 'scroll-top scroll-top--visible' : 'scroll-top'}
      aria-label="Вернуться к началу страницы"
      title="Наверх"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={handleClick}
    >
      <svg
        className="scroll-top__ring"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <circle className="scroll-top__track" cx="24" cy="24" r={RADIUS} />
        <circle
          className="scroll-top__progress"
          cx="24"
          cy="24"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <svg
        className="scroll-top__icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
      </svg>
    </button>
  );
}

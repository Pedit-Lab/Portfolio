import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import './PentagonShowcase.css';

interface PentagonItem { id: string; image: string; thumbnail?: string }
interface PentagonShowcaseProps<T extends PentagonItem> {
  items: T[];
  label: (item: T) => string;
  title: (item: T) => string;
  children: (item: T, index: number) => ReactNode;
  autoAdvanceSeconds?: number;
  variant?: 'default' | 'horizontal-service';
}

const mobileShowcaseQuery = '(max-width: 767px)';
const matchesMobileShowcase = () => window.matchMedia(mobileShowcaseQuery).matches;
const subscribeToShowcaseWidth = (notify: () => void) => {
  const media = window.matchMedia(mobileShowcaseQuery);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

/** Five focusable selectors share one detail area without clipping its content. */
export function PentagonShowcase<T extends PentagonItem>({
  items,
  label,
  title,
  children,
  autoAdvanceSeconds,
  variant = 'default',
}: PentagonShowcaseProps<T>) {
  const [active, setActive] = useState(items[0].id);
  const [entered, setEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );
  const isMobile = useSyncExternalStore(subscribeToShowcaseWidth, matchesMobileShowcase, () => false);
  const prefix = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const programmaticScrollRef = useRef<{ left: number; timer: number } | null>(null);
  const activeIndex = items.findIndex(item => item.id === active);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(motionQuery.matches);
    const onVisibilityChange = () => setTabHidden(document.hidden);
    const checkViewport = () => {
      const rect = root.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      setInView(visible);
      if (rect.top < window.innerHeight) setEntered(true);
    };
    const handlePageHide = () => {
      setPaused(false);
    };
    const handlePageShow = () => {
      setPaused(false);
      setTabHidden(document.hidden);
      checkViewport();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.01 }
    );
    observer.observe(root);
    checkViewport();
    motionQuery.addEventListener('change', onMotionChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);

    return () => {
      if (programmaticScrollRef.current) {
        window.clearTimeout(programmaticScrollRef.current.timer);
        programmaticScrollRef.current = null;
      }
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
    };
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!isMobile || !element) return;
    const selected = element.querySelector<HTMLElement>('[data-selected="true"]');
    if (selected) element.scrollTo({ left: selected.offsetLeft, behavior: 'instant' });
  }, [isMobile]);

  const goToCard = (index: number) => {
    const targetItem = items[index];
    if (targetItem) setActive(targetItem.id);
    const element = track.current;
    const card = element?.children[index] as HTMLElement | undefined;
    if (!element || !card) return;

    if (programmaticScrollRef.current) {
      window.clearTimeout(programmaticScrollRef.current.timer);
      programmaticScrollRef.current = null;
    }

    if (!reducedMotion) {
      const targetLeft = card.offsetLeft;
      const timer = window.setTimeout(() => {
        programmaticScrollRef.current = null;
      }, 650);
      programmaticScrollRef.current = { left: targetLeft, timer };
      element.scrollTo({ left: targetLeft, behavior: 'smooth' });
    } else {
      element.scrollTo({ left: card.offsetLeft, behavior: 'instant' });
    }
  };

  const updateActiveCard = () => {
    const element = track.current;
    if (!element || !isMobile) return;

    const pending = programmaticScrollRef.current;
    if (pending) {
      if (Math.abs(element.scrollLeft - pending.left) <= 2) {
        window.clearTimeout(pending.timer);
        programmaticScrollRef.current = null;
      } else {
        return;
      }
    }

    const cards = Array.from(element.children) as HTMLElement[];
    const closest = cards.reduce((best, card) =>
      Math.abs(card.offsetLeft - element.scrollLeft) < Math.abs(best.offsetLeft - element.scrollLeft)
        ? card : best);
    const item = items[cards.indexOf(closest)];
    setActive(item.id);
  };

  const handleTimerComplete = () => {
    const nextIndex = (activeIndex + 1) % items.length;
    if (isMobile) {
      goToCard(nextIndex);
    } else {
      setActive(items[nextIndex].id);
    }
  };

  const hasTimer = Boolean(autoAdvanceSeconds && autoAdvanceSeconds > 0);
  const timerRunning = hasTimer && inView && entered && !paused && !userPaused && !tabHidden && !reducedMotion;

  return (
    <div
      ref={rootRef}
      className={`pentagon-showcase${variant === 'horizontal-service' ? ' pentagon-showcase--horizontal-service' : ''}`}
      data-entered={entered || undefined}
      data-timer-running={timerRunning || undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="pentagon-stage" role="group" aria-label="Choose an item to explore">
        <svg className="pentagon-connections" viewBox="0 0 560 560" aria-hidden="true">
          <polygon points="280,95 470,230 398,455 162,455 90,230" />
          <polygon className="pentagon-inner" points="280,160 404,250 357,395 203,395 156,250" />
          {[[280, 95], [470, 230], [398, 455], [162, 455], [90, 230]].map(([x, y]) => (
            <line key={x} x1="280" y1="295" x2={x} y2={y} />
          ))}
          {hasTimer ? (
            <>
              <circle className="pentagon-timer-track" cx="280" cy="295" r="46" />
              <circle
                key={active}
                className="pentagon-timer-ring"
                cx="280"
                cy="295"
                r="46"
                pathLength={1}
                transform="rotate(-90 280 295)"
                style={{ '--timer-duration': `${autoAdvanceSeconds}s` } as CSSProperties}
                onAnimationEnd={handleTimerComplete}
              />
            </>
          ) : (
            <circle cx="280" cy="295" r="45" />
          )}
        </svg>
        <span className="pentagon-center" aria-hidden="true">
          <span key={active} className="pentagon-center-num">
            {String(activeIndex + 1).padStart(2, '0')}
          </span>
          <small>/ 0{items.length}</small>
        </span>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`pentagon-node ${active === item.id ? 'is-active' : ''}`}
            style={{ '--node-index': index } as CSSProperties}
            aria-label={title(item)}
            aria-pressed={active === item.id}
            aria-controls={`${prefix}-${item.id}-panel`}
            id={`${prefix}-${item.id}-button`}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(item.id); }}
            onFocus={() => setActive(item.id)}
            onClick={() => setActive(item.id)}
          >
            <span className="pentagon-face">
              <img src={item.thumbnail ?? item.image} alt="" loading="lazy" width={1280} height={720} decoding="async" />
              <span className="pentagon-label">
                <small>0{index + 1}</small>
                {label(item)}
              </span>
            </span>
          </button>
        ))}
        {hasTimer && !isMobile && (
          <button
            type="button"
            className="showcase-autoplay-toggle showcase-autoplay-toggle--desktop"
            aria-label={userPaused ? 'Resume auto-advance' : 'Pause auto-advance'}
            aria-pressed={userPaused}
            onClick={() => setUserPaused((current) => !current)}
          >
            {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          </button>
        )}
      </div>
      {isMobile && (
        <div className="showcase-controls" role="group" aria-label="Browse cards">
          <button
            type="button"
            aria-label="Previous card"
            aria-controls={`${prefix}-cards`}
            disabled={activeIndex === 0}
            onClick={() => goToCard(activeIndex - 1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="showcase-controls-center">
            <div className="showcase-indicators">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Card ${index + 1} of ${items.length}: ${label(item)}`}
                  aria-controls={`${prefix}-${item.id}-panel`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                  onClick={() => goToCard(index)}
                />
              ))}
            </div>
            {hasTimer && (
              <span className="showcase-mobile-timer" aria-hidden="true">
                <span
                  key={active}
                  className="showcase-mobile-timer-fill"
                  style={{ '--timer-duration': `${autoAdvanceSeconds}s` } as CSSProperties}
                  onAnimationEnd={handleTimerComplete}
                />
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Next card"
            aria-controls={`${prefix}-cards`}
            disabled={activeIndex === items.length - 1}
            onClick={() => goToCard(activeIndex + 1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          {hasTimer && (
            <button
              type="button"
              className="showcase-autoplay-toggle"
              aria-label={userPaused ? 'Resume auto-advance' : 'Pause auto-advance'}
              aria-pressed={userPaused}
              onClick={() => setUserPaused((current) => !current)}
            >
              {userPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
      <div className="pentagon-details" id={`${prefix}-cards`} ref={track} onScroll={isMobile ? updateActiveCard : undefined}>
        {items.map((item, index) => (
          <div
            key={item.id}
            id={`${prefix}-${item.id}-panel`}
            role="region"
            aria-labelledby={isMobile ? undefined : `${prefix}-${item.id}-button`}
            aria-label={isMobile ? title(item) : undefined}
            className="pentagon-panel"
            data-selected={active === item.id}
            hidden={!isMobile && active !== item.id}
          >
            {children(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './PentagonShowcase.css';

interface PentagonItem { id: string; image: string; thumbnail?: string }
interface PentagonShowcaseProps<T extends PentagonItem> {
  items: T[];
  label: (item: T) => string;
  title: (item: T) => string;
  children: (item: T) => ReactNode;
}

const mobileShowcaseQuery = '(max-width: 767px)';
const matchesMobileShowcase = () => window.matchMedia(mobileShowcaseQuery).matches;
const subscribeToShowcaseWidth = (notify: () => void) => {
  const media = window.matchMedia(mobileShowcaseQuery);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

/** Five focusable selectors share one detail area without clipping its content. */
export function PentagonShowcase<T extends PentagonItem>({ items, label, title, children }: PentagonShowcaseProps<T>) {
  const [active, setActive] = useState(items[0].id);
  const isMobile = useSyncExternalStore(subscribeToShowcaseWidth, matchesMobileShowcase, () => false);
  const prefix = useId();
  const track = useRef<HTMLDivElement>(null);
  const activeIndex = items.findIndex(item => item.id === active);

  useEffect(() => {
    const element = track.current;
    if (!isMobile || !element) return;
    const selected = element.querySelector<HTMLElement>('[data-selected="true"]');
    if (selected) element.scrollTo({ left: selected.offsetLeft, behavior: 'instant' });
  }, [isMobile]);

  const goToCard = (index: number) => {
    const element = track.current;
    const card = element?.children[index] as HTMLElement | undefined;
    if (card) element?.scrollTo({ left: card.offsetLeft, behavior: 'instant' });
  };

  const updateActiveCard = () => {
    const element = track.current;
    if (!element || !isMobile) return;
    const cards = Array.from(element.children) as HTMLElement[];
    const closest = cards.reduce((best, card) =>
      Math.abs(card.offsetLeft - element.scrollLeft) < Math.abs(best.offsetLeft - element.scrollLeft)
        ? card : best);
    const item = items[cards.indexOf(closest)];
    setActive(item.id);
  };

  return <div className="pentagon-showcase">
    <div className="pentagon-stage" role="group" aria-label="Choose an item to explore">
      <svg className="pentagon-connections" viewBox="0 0 560 560" aria-hidden="true">
        <polygon points="280,95 470,230 398,455 162,455 90,230" />
        <polygon className="pentagon-inner" points="280,160 404,250 357,395 203,395 156,250" />
        {[[280,95],[470,230],[398,455],[162,455],[90,230]].map(([x,y]) => <line key={x} x1="280" y1="295" x2={x} y2={y} />)}
        <circle cx="280" cy="295" r="45" />
      </svg>
      <span className="pentagon-center" aria-hidden="true">{String(items.findIndex(item => item.id === active) + 1).padStart(2, '0')}<small>/ 05</small></span>
      {items.map((item, index) => <button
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
        <span className="pentagon-face"><img src={item.thumbnail ?? item.image} alt="" loading="lazy" /><span className="pentagon-label"><small>0{index + 1}</small>{label(item)}</span></span>
      </button>)}
    </div>
    {isMobile && <div className="showcase-controls" role="group" aria-label="Browse cards">
      <button type="button" aria-label="Previous card" aria-controls={`${prefix}-cards`} disabled={activeIndex === 0} onClick={() => goToCard(activeIndex - 1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <div className="showcase-indicators">
        {items.map((item, index) => <button key={item.id} type="button"
          aria-label={`Card ${index + 1} of ${items.length}: ${label(item)}`}
          aria-controls={`${prefix}-${item.id}-panel`}
          aria-current={index === activeIndex ? 'true' : undefined}
          onClick={() => goToCard(index)}
        />)}
      </div>
      <button type="button" aria-label="Next card" aria-controls={`${prefix}-cards`} disabled={activeIndex === items.length - 1} onClick={() => goToCard(activeIndex + 1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>}
    <div className="pentagon-details" id={`${prefix}-cards`} ref={track} onScroll={isMobile ? updateActiveCard : undefined}>
      {items.map(item => <div
        key={item.id}
        id={`${prefix}-${item.id}-panel`}
        role="region"
        aria-labelledby={isMobile ? undefined : `${prefix}-${item.id}-button`}
        aria-label={isMobile ? title(item) : undefined}
        className="pentagon-panel"
        data-selected={active === item.id}
        hidden={!isMobile && active !== item.id}
      >{children(item)}</div>)}
    </div>
  </div>;
}

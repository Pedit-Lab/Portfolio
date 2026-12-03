import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ANIMATION_CONFIG, prefersReducedMotion } from '../config/animation';
import { FloatingChat } from './FloatingChat';

const SHOW_AFTER_PX = 400;
const CLEARANCE_PX = 10;
const motionStyle = {
  '--floating-duration': `${ANIMATION_CONFIG.duration.floatingMs}ms`,
  '--floating-distance': `${ANIMATION_CONFIG.distance.floatingY}px`,
  '--floating-easing': ANIMATION_CONFIG.easing.smooth,
} as CSSProperties;

export function FloatingControls() {
  const dockRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { pathname, search } = useLocation();

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const viewport = window.visualViewport;
    const header = document.querySelector<HTMLElement>('.premium-header');
    const main = document.querySelector('main');
    const pricingView = main?.querySelector('.wz-view');
    const obstacles = [...document.querySelectorAll<HTMLElement>('.wz-bar, .footer-bottom')];
    let frame = 0;

    const update = () => {
      frame = 0;
      setShowTop(window.scrollY > SHOW_AFTER_PX);
      const style = getComputedStyle(dock);
      const edge = Number.parseFloat(style.getPropertyValue('--floating-edge'));
      const viewportBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      const row = dock.getBoundingClientRect();
      const headerBottom = header ? header.offsetTop + header.offsetHeight : 0;
      let top = Math.max(headerBottom, viewport?.offsetTop ?? 0) + CLEARANCE_PX;
      let bottom = viewportBottom - edge;
      const panelWidth = Math.min(390, window.innerWidth - 2 * edge);
      const panelHeight = Number.parseFloat(style.getPropertyValue('--floating-panel-height'));
      const left = isChatOpen ? Math.min(row.left, row.right - panelWidth) : row.left;
      const stackHeight = row.height + (isChatOpen ? panelHeight + CLEARANCE_PX : 0);
      const pricingViewMoving = pricingView?.getAnimations()
        .some(animation => animation.pending || animation.playState === 'running');

      const boxes = obstacles.map(element => ({
        box: element.getBoundingClientRect(),
        clearance: CLEARANCE_PX + (pricingViewMoving && pricingView?.contains(element)
          ? ANIMATION_CONFIG.distance.entranceY : 0),
      })).sort((a, b) => b.box.bottom - a.box.bottom);
      for (const { box, clearance } of boxes) {
        if (!box.width || !box.height || box.left >= row.right || box.right <= left) continue;
        if (box.top >= bottom + clearance || box.bottom + clearance <= Math.max(top, bottom - stackHeight)) continue;

        // Use the larger clear band when an action bar crosses the open panel.
        const above = box.top - clearance - top;
        const below = bottom - box.bottom - clearance;
        if (isChatOpen && below > above && below >= row.height) top = box.bottom + clearance;
        else bottom = box.top - clearance;
      }

      bottom = Math.max(top + row.height, bottom);
      dock.style.setProperty('--floating-bottom', `${window.innerHeight - bottom}px`);
      dock.style.setProperty('--floating-panel-space', `${Math.max(0, bottom - row.height - top - CLEARANCE_PX)}px`);

      // The pricing step's entrance moves its action bar without resizing it.
      if (pricingViewMoving) {
        frame = requestAnimationFrame(update);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    for (const element of [header, main, ...obstacles]) {
      if (element) observer.observe(element);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
    };
  }, [pathname, search, isChatOpen]);

  return (
    <div className="floating-controls" ref={dockRef} style={motionStyle}>
      <button
        type="button"
        className="floating-scroll-top"
        aria-label="Scroll to top of page"
        aria-hidden={!showTop}
        disabled={!showTop}
        onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })}
      >
        <ArrowUp size={22} aria-hidden="true" />
      </button>
      <FloatingChat isOpen={isChatOpen} setIsOpen={setIsChatOpen} />
    </div>
  );
}

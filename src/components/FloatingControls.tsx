import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { FloatingChat } from './FloatingChat';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

const SHOW_AFTER_PX = 400;
const CLEARANCE_PX = 10;
const PRICING_TRANSITION_CLEARANCE_PX = 24;
const motionStyle = {
  '--floating-duration': '240ms',
  '--floating-distance': '8px',
  '--floating-easing': 'cubic-bezier(0.22, 1, 0.36, 1)',
} as CSSProperties;

export function FloatingControls() {
  const dockRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasOpenModal, setHasOpenModal] = useState(false);
  const { pathname, search } = useLocation();
  const { scrollToTop } = useQuickNavigation();

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const viewport = window.visualViewport;
    const header = document.querySelector<HTMLElement>('.premium-header');
    const main = document.querySelector('main');
    const pricingContent = pathname === '/pricing' ? main?.querySelector('.container-custom') : null;
    const footerElement = document.querySelector<HTMLElement>('.premium-footer');
    const footer = document.querySelector<HTMLElement>('.footer-bottom');
    let pricingView: Element | null = null;
    let pricingBar: HTMLElement | null = null;
    let frame = 0;
    let lastBottomPx = '';
    let lastPanelSpacePx = '';

    const update = () => {
      frame = 0;
      setShowTop(window.scrollY > SHOW_AFTER_PX);
      const footerRect = footerElement?.getBoundingClientRect();
      setInFooter(Boolean(footerRect && footerRect.top < window.innerHeight - 40));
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
      const pricingViewMoving = [pricingView, pricingBar].some((element) =>
        element?.getAnimations().some(animation => animation.pending || animation.playState === 'running')
      );

      const boxes = [pricingBar, footer].flatMap(element => element ? [{
        box: element.getBoundingClientRect(),
        clearance: CLEARANCE_PX + (pricingViewMoving && element === pricingBar
          ? PRICING_TRANSITION_CLEARANCE_PX : 0),
      }] : []).sort((a, b) => b.box.bottom - a.box.bottom);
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
      const nextBottomPx = `${window.innerHeight - bottom}px`;
      const nextPanelSpacePx = `${Math.max(0, bottom - row.height - top - CLEARANCE_PX)}px`;
      if (nextBottomPx !== lastBottomPx) {
        lastBottomPx = nextBottomPx;
        dock.style.setProperty('--floating-bottom', nextBottomPx);
      }
      if (nextPanelSpacePx !== lastPanelSpacePx) {
        lastPanelSpacePx = nextPanelSpacePx;
        dock.style.setProperty('--floating-panel-space', nextPanelSpacePx);
      }

      // The pricing step's entrance moves its action bar without resizing it.
      if (pricingViewMoving) {
        frame = requestAnimationFrame(update);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    for (const element of [header, main, footer]) {
      if (element) observer.observe(element);
    }

    // A local pricing step can replace the action bar without a route change.
    const readPricingStep = () => {
      const nextView = pricingContent?.querySelector('.wz-view') ?? null;
      const nextBar = nextView?.querySelector<HTMLElement>('.wz-bar') ?? null;
      if (nextView === pricingView && nextBar === pricingBar) return;
      if (pricingBar) observer.unobserve(pricingBar);
      pricingView = nextView;
      pricingBar = nextBar;
      if (pricingBar) observer.observe(pricingBar);
      cancelAnimationFrame(frame);
      update();
    };
    const pricingObserver = pricingContent ? new MutationObserver(readPricingStep) : null;
    if (pricingContent) {
      pricingObserver?.observe(pricingContent, { childList: true, subtree: true });
      readPricingStep();
    }
    const checkModals = () => {
      setHasOpenModal(Boolean(document.querySelector('.wz-orders-backdrop, .detail-modal-backdrop')));
    };
    checkModals();
    const modalObserver = new MutationObserver(checkModals);
    modalObserver.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    if (!frame) update();
    return () => {
      modalObserver.disconnect();
      pricingObserver?.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
    };
  }, [pathname, search, isChatOpen]);

  return (
    <div
      className={`floating-controls${pathname === '/' ? ' floating-controls--hero-mount' : ''}${hasOpenModal ? ' floating-controls--modal-hidden' : ''}`}
      ref={dockRef}
      style={motionStyle}
      aria-hidden={hasOpenModal || undefined}
    >
      <button
        type="button"
        className="floating-scroll-top"
        aria-label="Scroll to top of page"
        aria-hidden={!showTop || inFooter}
        disabled={!showTop || inFooter}
        onClick={() => scrollToTop()}
      >
        <ArrowUp size={22} aria-hidden="true" />
      </button>
      <FloatingChat isOpen={isChatOpen} setIsOpen={setIsChatOpen} />
    </div>
  );
}

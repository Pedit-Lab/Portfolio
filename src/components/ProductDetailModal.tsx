import React, { useEffect, useRef } from 'react';
import { X, CheckCircle2, ArrowRight, Info } from 'lucide-react';
import type { InnovationProduct } from './ProductsInnovations';

interface ProductDetailModalProps {
  product: InnovationProduct | null;
  onClose: () => void;
  onOpenQuote: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose, onOpenQuote }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const modal = modalRef.current;
      if (!modal) return;
      const focusable = Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (opener && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [product]);

  if (!product) return null;

  return (
    <div
      className="detail-modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={modalRef}
        className="glass-modal detail-modal project-concept-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
      >
        <button
          ref={closeButtonRef}
          onClick={onClose}
          className="detail-modal-close"
          aria-label="Close project details"
        >
          <X size={20} />
        </button>

        <div className="detail-modal-hero">
          <img src={product.image} alt="" aria-hidden="true" />
          <div className="detail-modal-hero-shade" />
          <div className="detail-modal-heading">
            <div className={`detail-modal-icon concept-title-icon concept-icon-${product.id}`}>{product.icon}</div>
            <div className="project-concept-heading-copy">
              <div className="project-concept-badges">
                <span className="project-concept-category">{product.category}</span>
                <span className="project-concept-tag">Concept</span>
              </div>
              <h3 id="product-detail-title">{product.name}</h3>
            </div>
          </div>
        </div>

        <div className="detail-modal-content">
          <p className="detail-modal-lead project-concept-lead">{product.description}</p>
          <p className="project-concept-note">
            <Info size={15} aria-hidden="true" />
            <span>Illustrative concept: specifications and performance figures shown below are proposed targets, not validated results.</span>
          </p>
          <section className="project-concept-specs">
            <h4>Proposed Technical Direction</h4>
            <div className="detail-kpi-grid">
              {Object.entries(product.specs).map(([key, val]) => (
                <div className="detail-kpi-card" key={key}>
                  <span>{key}</span>
                  <strong>{val}</strong>
                </div>
              ))}
            </div>
          </section>
          <section className="project-concept-features">
            <h4>Planned Features &amp; Targets</h4>
            <div className="detail-feature-grid">
              {product.features.map((feat) => (
                <div className="detail-feature" key={feat}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="detail-modal-actions project-concept-actions">
          <button onClick={onClose} className="btn-secondary">Close</button>
          <button onClick={onOpenQuote} className="btn-primary">
            <span>Discuss This Idea</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

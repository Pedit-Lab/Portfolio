import React from 'react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  Tag,
  PackageCheck,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ServiceDetail } from './Services';

interface ServiceDetailModalProps {
  service: ServiceDetail | null;
  onClose: () => void;
  onOpenQuote: () => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({ service, onClose, onOpenQuote }) => {
  const navigate = useNavigate();

  if (!service) return null;

  const handlePricing = () => {
    onClose();
    navigate(`/pricing?service=${service.pricingServiceId}`);
  };

  return (
    <div
      className="detail-modal-backdrop service-detail-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="glass-modal detail-modal service-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-detail-title"
      >
        <button
          onClick={onClose}
          className="detail-modal-close"
          aria-label="Close service details"
        >
          <X size={20} />
        </button>

        <div className="detail-modal-hero">
          <img src={service.image} alt="" aria-hidden="true" />
          <div className="detail-modal-hero-shade" />
          <div className="detail-modal-heading">
            <div className={`detail-modal-icon service-icon-motion service-icon-${service.id}`}>{service.icon}</div>
            <div>
              <span className="detail-modal-category">{service.category}</span>
              <h3 id="service-detail-title">{service.title}</h3>
            </div>
          </div>
        </div>

        <div className="detail-modal-content">
          <section className="detail-modal-block detail-modal-overview-block">
            <h4><span className="detail-modal-block-number">01</span>Overview</h4>
            <p className="detail-modal-lead">{service.description}</p>
            {service.detailedOverview && (
              <p className="detail-modal-overview">{service.detailedOverview}</p>
            )}
          </section>

          <section className="detail-modal-block detail-modal-specs-block">
            <h4><span className="detail-modal-block-number">02</span>Key Specifications</h4>
            <div className="detail-kpi-grid">
              {service.specifications.slice(0, 4).map((spec) => (
                <div className="detail-kpi-card" key={spec.label}>
                  <span>{spec.label}</span>
                  <strong>{spec.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-modal-block detail-modal-capabilities-block">
            <h4><span className="detail-modal-block-number">03</span>Capabilities &amp; Tech Stack</h4>

            <div className="detail-capability-group">
              <h5><Sparkles size={15} aria-hidden="true" />Core Capabilities</h5>
              <div className="detail-feature-grid">
                {service.keyFeatures.map((feature) => (
                  <div className="detail-feature" key={feature}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="detail-capability-group">
              <h5><Cpu size={15} aria-hidden="true" />Technology Stack</h5>
              <div className="detail-tech-list" role="list">
                {service.technologies.map((technology) => (
                  <div key={technology} role="listitem">
                    <span className="detail-tech-dot" aria-hidden="true" />
                    <span>{technology}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="detail-capability-group">
              <h5><PackageCheck size={15} aria-hidden="true" />Production Deliverables</h5>
              <div className="detail-deliverables-grid">
                {service.deliverables.map((deliverable) => (
                  <div className="detail-deliverable-item" key={deliverable}>
                    <span>{deliverable}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="detail-modal-actions">
          <button onClick={onClose} className="btn-secondary">Close</button>
          <div className="detail-modal-action-group">
            <button onClick={handlePricing} className="btn-pricing">
              <Tag size={17} aria-hidden="true" />
              <span>Pricing</span>
            </button>
            <button onClick={onOpenQuote} className="btn-primary">
              <span>Request Architecture Consultation</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

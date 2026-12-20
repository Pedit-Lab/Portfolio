import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PentagonShowcase } from './PentagonShowcase';
import { Cloud, Globe, Cpu, Brain, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Layers, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import type { PricingServiceId } from '../data/pricing';

export interface ServiceSpecification {
  label: string;
  value: string;
}

export interface ServiceDetail {
  id: string;
  pricingServiceId: PricingServiceId;
  title: string;
  category: string;
  description: string;
  detailedOverview: string;
  technologies: string[];
  keyFeatures: string[];
  deliverables: string[];
  specifications: ServiceSpecification[];
  image: string;
  imagePosition?: string;
  icon: React.ReactNode;
}

interface ServicesProps {
  onSelectService: (service: ServiceDetail) => void;
}

export const Services: React.FC<ServicesProps> = ({ onSelectService }) => {
  const { colors } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();
  const [expandedTechId, setExpandedTechId] = useState<string | null>(null);

  const toggleTechStack = (serviceId: string) => {
    setExpandedTechId((current) => current === serviceId ? null : serviceId);
  };

  const scrollTechStrip = (button: HTMLButtonElement, direction: -1 | 1) => {
    const strip = button.parentElement?.querySelector<HTMLElement>('.service-card-tech-preview');
    strip?.scrollBy({ left: direction * 130, behavior: 'smooth' });
  };

  useEffect(() => {
    const showcase = sectionRef.current?.querySelector('.pentagon-showcase--horizontal-service');
    if (!showcase) return;

    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.attributeName === 'data-selected')) {
        setExpandedTechId(null);
      }
    });
    observer.observe(showcase, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-selected'],
    });

    return () => observer.disconnect();
  }, []);

  const servicesList: ServiceDetail[] = [
    {
      id: 'service-1',
      pricingServiceId: 'dbcloud',
      title: 'Cloud Infrastructure & Backend Services',
      category: 'Cloud Systems',
      description:
        'Secure cloud hosting, microservices, databases, and automated deployments for large workloads.',
      detailedOverview:
        'We build enterprise cloud platforms and scalable backends with Kubernetes microservices, low-latency serverless workflows, and distributed SQL and NoSQL databases. Our cloud systems guarantee high availability and include failover and automatic recovery.',
      technologies: [
        'AWS Cloud',
        'Google Cloud (GCP)',
        'Docker & K8s',
        'MongoDB Atlas',
        'PostgreSQL',
        'Redis Caching',
        'Firebase Realtime',
        'Node.js / Express',
        'Python FastAPI',
        'REST & GraphQL APIs',
        'Terraform IaC',
        'Prometheus & Grafana',
      ],
      keyFeatures: [
        'High-concurrency microservices architecture with auto-scaling',
        '99.99% high availability with automated multi-region failover',
        'Real-time WebSocket, gRPC, and pub/sub message streaming',
        'Encrypted MongoDB Atlas clusters and optimized SQL schemas',
        'Zero-downtime CI/CD deployment pipelines with rollback safety',
        'Enterprise VPC isolation, IAM role security & WAF firewall protection',
      ],
      deliverables: [
        'Production Cloud Infrastructure as Code (Terraform / Docker)',
        'Secure API Gateway with JWT / OAuth2 token authentication',
        'Distributed database clustering with automated snapshot backups',
        'Centralized logging, real-time APM metrics & uptime alerting',
      ],
      specifications: [
        { label: 'Uptime SLA', value: '99.99% Guaranteed' },
        { label: 'Edge Latency', value: 'Under 45ms Worldwide' },
        { label: 'Security', value: 'TLS 1.3 & AES-256' },
        { label: 'Deployment', value: 'Multi-Region Cloud' },
      ],
      image: '/visuals/service-cloud-photo.webp',
      imagePosition: '50% center',
      icon: <Cloud size={28} color={colors.primary} />,
    },
    {
      id: 'service-2',
      pricingServiceId: 'software',
      title: 'Custom Software Development',
      category: 'Software Development',
      description:
        'Custom web apps, SaaS products, portals, and business tools shaped precisely around your workflow.',
      detailedOverview:
        'We build full-stack software with modern frameworks and modular, maintainable code. Our multi-tenant SaaS apps, internal tools, and customer-facing products are fast, easy to use, and designed to scale quickly.',
      technologies: [
        'React / Next.js',
        'TypeScript',
        'Node.js & Express',
        'PostgreSQL & Prisma',
        'Tailwind CSS',
        'MongoDB',
        'Redis',
        'Stripe API',
        'Vercel Deployment',
        'Docker',
        'Jest / Playwright',
        'Git CI/CD',
      ],
      keyFeatures: [
        'End-to-end full-stack development from architecture to production release',
        'Multi-tenant SaaS architectures with tiered billing & granular role permissions',
        'Fast, reactive frontends with server-side rendering (SSR)',
        'High-throughput RESTful and GraphQL backend APIs',
        'Real-time collaborative workflows and WebSocket state synchronization',
        'Strict type-safety, component modularity, and automated end-to-end testing',
      ],
      deliverables: [
        'Production-ready web application with mobile-first responsive UI',
        'Administrative dashboard with role-based user management & analytics',
        'Clean, thoroughly documented source code repository',
        'Automated testing suite and continuous deployment pipeline',
      ],
      specifications: [
        { label: 'Architecture', value: 'Next.js & TypeScript' },
        { label: 'Lighthouse Score', value: '95+ Core Web Vitals' },
        { label: 'Delivery Cycle', value: 'Agile 2-Week Sprints' },
        { label: 'Code Quality', value: 'Strict TypeScript + CI' },
      ],
      image: '/visuals/service-software-photo.webp',
      imagePosition: '24% center',
      icon: <Globe size={28} color={colors.accentCyan} />,
    },
    {
      id: 'service-3',
      pricingServiceId: 'iot',
      title: 'IoT & Embedded Systems Engineering',
      category: 'Hardware & IoT',
      description:
        'Firmware, sensors, and connected devices with real-time remote monitoring and cloud control.',
      detailedOverview:
        'Bridging physical electronic hardware with modern cloud platforms. We design custom micro-circuitry, calibrate precision sensors, develop ultra-low-power firmware, and implement bidirectional MQTT/CoAP protocols so your team can monitor, automate, and control remote physical assets in real time.',
      technologies: [
        'ESP32 & STM32 Microcontrollers',
        'Custom PCB Design (KiCAD)',
        'Embedded C / C++',
        'FreeRTOS',
        'MQTT & CoAP Protocols',
        'WebSockets Streaming',
        'Firebase Realtime IoT',
        'LoRaWAN & BLE 5.0',
        'Sensors & Relays',
        'Telemetry Dashboards',
        'OTA Firmware Pipelines',
        'Industrial Automation',
      ],
      keyFeatures: [
        'Custom PCB schematic design, rapid prototyping, and component sourcing',
        'Ultra-low power deep-sleep modes (under 15µA) for battery-powered field sensors',
        'Bidirectional cloud communication with remote relay and switch actuation',
        'Secure Over-The-Air (OTA) firmware updating with cryptographic verification',
        'Real-time telemetry ingestion pipelines and instant threshold alert triggers',
        'Industrial protocol support across Wi-Fi, BLE 5.0, LoRaWAN, and GSM/4G',
      ],
      deliverables: [
        'Production PCB Gerber manufacturing files & CAD 3D enclosure models',
        'Tested & flashed C/C++ embedded firmware codebase',
        'Live cloud telemetry dashboard with interactive switch controls',
        'Circuit schematics, pinout documentation, and wiring diagrams',
      ],
      specifications: [
        { label: 'Processing', value: 'Dual-Core ESP32 / STM32' },
        { label: 'Connectivity', value: 'Wi-Fi / BLE / LoRaWAN' },
        { label: 'Sleep Current', value: 'Under 15µA Ultra-Low Power' },
        { label: 'Reliability', value: 'Hardware Watchdog' },
      ],
      image: '/visuals/service-iot-photo.webp',
      imagePosition: '56% center',
      icon: <Cpu size={28} color={colors.accentEmerald} />,
    },
    {
      id: 'service-4',
      pricingServiceId: 'aiml',
      title: 'AI & Machine Learning Integration',
      category: 'Artificial Intelligence',
      description:
        'AI assistants, LLMs, and automation that reduce repetitive work and help teams make sense of their data.',
      detailedOverview:
        'We add AI to existing business workflows. Examples include Retrieval-Augmented Generation (RAG) systems that answer internal questions, automated document processing, real-time image recognition, and predictive machine learning models.',
      technologies: [
        'Python AI Stack',
        'PyTorch & TensorFlow',
        'OpenAI GPT-4 APIs',
        'Anthropic Claude',
        'LangChain & LlamaIndex',
        'Pinecone & Milvus Vector DBs',
        'Hugging Face Transformers',
        'Computer Vision (OpenCV)',
        'FastAPI Inference Servers',
        'Pandas & NumPy',
        'Scikit-learn',
        'Predictive Analytics',
      ],
      keyFeatures: [
        'Custom RAG knowledge retrieval engines with semantic vector search',
        'Automated document extraction, OCR parsing, and data summarization',
        'Predictive analytics models for demand forecasting and churn detection',
        'Real-time computer vision for object detection and visual anomaly inspection',
        'Tailored fine-tuning of Large Language Models (LLMs) on private datasets',
        'Low-latency inference serving with token streaming and caching',
      ],
      deliverables: [
        'Deployed AI API endpoints with real-time streaming inference',
        'Vector database embedding pipeline for custom document indexing',
        'Interactive AI conversational interface with chat history retention',
        'Model evaluation benchmark reports and inference cost optimization plan',
      ],
      specifications: [
        { label: 'Response Time', value: 'Under 1.2s First-Token' },
        { label: 'Data Privacy', value: 'Zero-Retention / VPC' },
        { label: 'Accuracy', value: 'Evaluated Benchmarks' },
        { label: 'Vector Index', value: 'Sub-10ms Hybrid Search' },
      ],
      image: '/visuals/service-ai-photo.webp',
      imagePosition: '34% center',
      icon: <Brain size={28} color={colors.accentPurple} />,
    },
    {
      id: 'service-5',
      pricingServiceId: 'uiux',
      title: 'UI/UX & Graphic Design',
      category: 'Design',
      description:
        'Interfaces, design systems, and brand visuals that make products easy to use.',
      detailedOverview:
        'We study how people use your product, then create wireframes, clickable high-fidelity prototypes, and design systems that can grow with it. We choose interactions, typography, and colors to make the product easy to use and give it a distinct look.',
      technologies: [
        'Figma UI/UX',
        'FigJam User Journey Mapping',
        'Design Systems & Tokens',
        'Interactive Prototyping',
        'Adobe Illustrator',
        'Adobe Photoshop',
        'Wireframing & Information Architecture',
        'WCAG Accessibility Audits',
        'Tailwind Design Tokens',
        'Framer',
        'Micro-Interactions',
        'Brand Identity Guidelines',
      ],
      keyFeatures: [
        'Comprehensive user research, competitor auditing, and persona mapping',
        'Clickable high-fidelity Figma prototypes for rapid interactive user testing',
        'Scalable design systems with tokens, atomic components, and dark/light modes',
        'WCAG 2.1 AA accessibility compliance with optimal contrast and touch targets',
        'Bespoke brand identity systems: logos, typography, iconography, and color palettes',
        'Developer-ready handoff specs with auto-layout, spacing rules, and CSS tokens',
      ],
      deliverables: [
        'Interactive Figma prototype covering desktop, tablet, and mobile views',
        'Comprehensive UI Component Kit with typography scales & color tokens',
        'Production-ready SVG icons, vector illustrations, and brand assets',
        'UX user flow diagrams, screen wireframes, and design rationale guide',
      ],
      specifications: [
        { label: 'Design Tool', value: 'Figma & Design Tokens' },
        { label: 'Accessibility', value: 'WCAG 2.1 AA Compliant' },
        { label: 'Handoff', value: 'Auto-Layout Dev Specs' },
        { label: 'Deliverable', value: 'Interactive Prototypes' },
      ],
      image: '/visuals/service-design-photo.webp',
      imagePosition: '22% center',
      icon: <Palette size={28} color={colors.accentPurple} />,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="services"
      className="premium-section services-section"
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Section Header */}
        <div ref={headerRef} className="section-intro section-intro-centered section-header-parallax">
          <motion.div
            className="section-eyebrow"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: `color-mix(in srgb, ${colors.accentTeal} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${colors.accentTeal} 30%, transparent)`,
              marginBottom: '16px',
            }}
          >
            <Layers size={14} color={colors.accentTeal} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.accentTeal, letterSpacing: '0.5px' }}>
              OUR CORE CAPABILITIES
            </span>
          </motion.div>

          <motion.h2 className="flow-heading section-title services-heading" style={{ color: colors.textPrimary, x: headingX }}>
            <span className="flow-heading-line section-heading-part section-heading-part--first">
              Software Development &amp;
            </span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">
              Technology Services
            </span>
          </motion.h2>

          <motion.p
            className="services-subtitle"
            style={{ fontSize: '1.08rem', color: colors.textSecondary, lineHeight: 1.6, x: descriptionX }}
          >
            Everything needed to design, build, connect, and grow your digital product.
          </motion.p>
        </div>

        {/* Compact left pentagon (10s circular timer) + expanded horizontal split detail card */}
        <PentagonShowcase
          variant="horizontal-service"
          autoAdvanceSeconds={10}
          items={[...servicesList].sort(
            (a, b) =>
              ['service-2', 'service-4', 'service-1', 'service-3', 'service-5'].indexOf(a.id) -
              ['service-2', 'service-4', 'service-1', 'service-3', 'service-5'].indexOf(b.id)
          )}
          title={service => service.title}
          label={service =>
            ({
              'service-2': 'Software',
              'service-4': 'AI',
              'service-1': 'Cloud',
              'service-3': 'IoT',
              'service-5': 'UI/UX & Design',
            }[service.id] || service.category)
          }
        >
          {(service, index) => (
            <div
              key={service.id}
              className={`glass-card service-card ${service.id}`}
              style={{
                borderRadius: '20px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Left Split Panel: Full-height Service Photo with character-safe focal framing */}
              <div className="service-card-media">
                <img
                  className="service-art"
                  src={service.image}
                  alt={`${service.title} workspace`}
                  loading="lazy"
                  width="1280"
                  height="720"
                  style={{ '--media-pos': service.imagePosition ?? 'center' } as React.CSSProperties}
                />
                <span className="service-card-media-fade" aria-hidden="true" />
              </div>

              {/* Right Split Panel: Other Details */}
              <div className={`service-card-body${expandedTechId === service.id ? ' service-card-body--capabilities-open' : ''}`}>
                <div className="service-card-top-meta">
                  <span
                    className="service-category-badge"
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: colors.primary,
                      background: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                      padding: '4px 11px',
                      borderRadius: '8px',
                    }}
                  >
                    {service.category}
                  </span>
                  <span className="service-card-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')} / 05
                  </span>
                </div>

                <div className="service-card-heading-row">
                  <div className="service-card-title-line">
                    <div className={`service-card-icon service-icon-motion service-icon-${service.id}`}>
                      {service.icon}
                    </div>
                    <h3>{service.title}</h3>
                  </div>
                </div>

                <div className={`service-card-content${expandedTechId === service.id ? ' service-card-content--expanded' : ''}`}>
                  <p
                    className="service-card-desc"
                    style={{
                      fontSize: '0.92rem',
                      color: colors.textSecondary,
                      lineHeight: 1.65,
                      marginBottom: '20px',
                    }}
                  >
                    {service.description}
                  </p>

                  <div className="service-card-tech">
                    <button
                      type="button"
                      className="mobile-only service-tech-scroll-btn"
                      aria-label="Scroll technologies left"
                      onClick={(e) => scrollTechStrip(e.currentTarget, -1)}
                    >
                      <ChevronLeft size={13} aria-hidden="true" />
                    </button>
                    <div className="service-card-tech-preview" aria-label="Technology preview">
                      {service.technologies.slice(0, 4).map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                      {service.technologies.slice(4).map((tech) => (
                        <span key={tech} className="mobile-only">{tech}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mobile-only service-tech-scroll-btn"
                      aria-label="Scroll technologies right"
                      onClick={(e) => scrollTechStrip(e.currentTarget, 1)}
                    >
                      <ChevronRight size={13} aria-hidden="true" />
                    </button>
                    {service.technologies.length > 4 && (
                      <button
                        type="button"
                        className="service-tech-toggle"
                        aria-expanded={expandedTechId === service.id}
                        aria-controls={`service-capabilities-${service.id}`}
                        onClick={() => toggleTechStack(service.id)}
                      >
                        <span>+{service.technologies.length - 4} more</span>
                        <ChevronDown size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    id={`service-capabilities-${service.id}`}
                    className="service-card-capabilities"
                    aria-label={`${service.category} full capabilities and stack`}
                    hidden={expandedTechId !== service.id}
                  >
                    <div className="service-card-capabilities-heading">
                      <div>
                        <span className="service-card-capabilities-category">{service.category}</span>
                        <div className="service-card-capabilities-title">
                          <strong>Full Capabilities &amp; Stack</strong>
                          <span>{service.technologies.length} items</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="service-tech-toggle service-tech-toggle--less"
                        aria-expanded={expandedTechId === service.id}
                        onClick={() => toggleTechStack(service.id)}
                      >
                        <ChevronUp size={14} aria-hidden="true" />
                        <span>Show less</span>
                      </button>
                    </div>
                    <div className="service-card-capabilities-grid" role="list">
                      {service.technologies.map((tech) => (
                        <div className="service-card-capability" key={tech} role="listitem">
                          <span aria-hidden="true" />
                          <span>{tech}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Balanced 2x2 Engineering Specifications Grid */}
                <div className="service-card-specs" aria-label={`${service.title} key metrics`}>
                  {service.specifications.slice(0, 4).map((spec) => (
                    <div key={spec.label} className="service-card-spec-item">
                      <span>{spec.label}</span>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>

                {/* Card Footer Action */}
                <button
                  onClick={() => onSelectService(service)}
                  className="service-card-cta"
                  style={{
                    background: 'transparent',
                    border: `1px solid ${colors.borderColor}`,
                    color: colors.textPrimary,
                    padding: '12px 18px',
                    borderRadius: '12px',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                    width: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = colors.primary;
                    e.currentTarget.style.color = colors.primary;
                    e.currentTarget.style.background = 'color-mix(in srgb, var(--accent-primary) 5%, transparent)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = colors.borderColor;
                    e.currentTarget.style.color = colors.textPrimary;
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span>Explore Service Details</span>
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          )}
        </PentagonShowcase>
      </div>
    </section>
  );
};

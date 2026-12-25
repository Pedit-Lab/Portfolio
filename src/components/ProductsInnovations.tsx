import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Cpu as Microchip,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MonitorCog,
  Brain,
  Cloud,
  Wifi,
  Palette,
  Sparkles,
  Pause,
  Play,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

export interface InnovationProduct {
  id: string;
  name: string;
  shortName?: string;
  tagline: string;
  category: 'Software Development' | 'AI' | 'Cloud' | 'IoT' | 'UI/UX & Design';
  description: string;
  features: string[];
  specs: Record<string, string>;
  image: string;
  thumbnail: string;
  icon: React.ReactNode;
}

interface ProductsInnovationsProps {
  onOpenProductModal: (product: InnovationProduct) => void;
}

type CategoryFilter = 'All' | InnovationProduct['category'];

const PROJECTS_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Software Development', label: 'Software' },
  { value: 'AI', label: 'AI' },
  { value: 'Cloud', label: 'Cloud' },
  { value: 'IoT', label: 'IoT' },
  { value: 'UI/UX & Design', label: 'UI/UX & Design' },
];

const SHORT_CATEGORY_LABEL: Record<InnovationProduct['category'], string> = {
  'Software Development': 'Software',
  AI: 'AI',
  Cloud: 'Cloud',
  IoT: 'IoT',
  'UI/UX & Design': 'UI/UX',
};

export const ProductsInnovations: React.FC<ProductsInnovationsProps> = ({ onOpenProductModal }) => {
  const { colors } = useTheme();
  const { navigateToSection } = useQuickNavigation();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const projectsRailListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [selectedProductId, setSelectedProductId] = useState<string>('software');
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();

  const products = useMemo(
    (): InnovationProduct[] => [
      {
        id: 'software',
        name: 'BizFlow (Business Operations)',
        shortName: 'BizFlow',
        tagline: 'One workspace for orders, inventory, and customer accounts',
        category: 'Software Development',
        description: 'One workspace for small teams to manage orders, inventory, customers, and reports.',
        features: [
          'Order and inventory management',
          'Customer portal and staff workspaces',
          'Role-based access and business reports',
          'API integrations and automated task reminders',
        ],
        specs: {
          Frontend: 'React & TypeScript',
          Backend: 'Node.js REST API',
          Database: 'PostgreSQL',
          Delivery: 'Responsive Web App',
        },
        image: '/concepts/software.svg',
        thumbnail: '/visuals/service-software-photo.webp',
        icon: <MonitorCog size={22} color={colors.primary} />,
      },
      {
        id: 'ai',
        name: 'DocPilot (Document Assistant)',
        shortName: 'DocPilot',
        tagline: 'Turn business documents into useful answers',
        category: 'AI',
        description: 'Search business documents, ask questions, and verify answers against their sources.',
        features: [
          'Document search with source references',
          'Structured information extraction',
          'Human review and approval workflow',
          'Workspace permissions and audit history',
        ],
        specs: {
          Approach: 'RAG Architecture',
          Stack: 'Python & LLM APIs',
          Knowledge: 'Vector Search',
          Review: 'Cited Source Checks',
        },
        image: '/concepts/ai.svg',
        thumbnail: '/visuals/service-ai-photo-960.webp',
        icon: <Brain size={22} color={colors.accentPurple} />,
      },
      {
        id: 'cloud',
        name: 'DeployDock (Cloud Delivery)',
        shortName: 'DeployDock',
        tagline: 'A clear path from commit to deployment',
        category: 'Cloud',
        description: 'A repeatable cloud workflow for testing, deploying, monitoring, and backing up web apps.',
        features: [
          'Automated build and release pipeline',
          'Service health and log monitoring',
          'Environment management and recovery planning',
          'Deployment approvals and rollback tracking',
        ],
        specs: {
          Hosting: 'AWS Containers',
          Automation: 'GitHub Actions & IaC',
          Packaging: 'Docker Runtime',
          Operations: 'Logs, Alerts & Backups',
        },
        image: '/concepts/cloud.svg',
        thumbnail: '/visuals/service-cloud-photo-960.webp',
        icon: <Cloud size={22} color={colors.primary} />,
      },
      {
        id: 'iot',
        name: 'GrowSense (Smart Greenhouse)',
        shortName: 'GrowSense',
        tagline: 'Make growing conditions visible in real time',
        category: 'IoT',
        description: 'Live greenhouse readings, alerts, device status, and remote irrigation controls.',
        features: [
          'Soil moisture and environmental readings',
          'Threshold alerts and live device status',
          'Remote irrigation control with manual override',
          'Historical readings and trend summaries',
        ],
        specs: {
          Device: 'ESP32 Prototype',
          Sensors: 'Moisture, Temp & RH',
          Messaging: 'MQTT Telemetry',
          Controls: 'Relay & Override',
        },
        image: '/concepts/iot.svg',
        thumbnail: '/visuals/service-iot-photo.webp',
        icon: <Wifi size={22} color={colors.accentEmerald} />,
      },
      {
        id: 'design',
        name: 'CarePath (Appointment Experience)',
        shortName: 'CarePath',
        tagline: 'A simpler clinic booking journey',
        category: 'UI/UX & Design',
        description:
          'A sample clinic booking experience with user journeys, accessible screens, and a consistent visual identity.',
        features: [
          'End-to-end booking user flow & wireframes',
          'Accessible mobile-first patient screens',
          'Reusable component tokens & visual system',
          'Appointment confirmations and reminder flow',
        ],
        specs: {
          Tool: 'Figma & Tokens',
          Screens: 'Mobile & Web Flows',
          Target: 'WCAG AA Accessible',
          Handoff: 'Interactive Prototype',
        },
        image: '/concepts/design.svg',
        thumbnail: '/visuals/service-design-photo.webp',
        icon: <Palette size={22} color={colors.accentPurple} />,
      },
    ],
    [colors.primary, colors.accentPurple, colors.accentEmerald]
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onVisibilityChange = () => {
      setTabHidden(document.hidden);
    };
    const checkViewport = () => {
      const rect = section.getBoundingClientRect();
      setInView(rect.bottom > 0 && rect.top < window.innerHeight);
      if (rect.top < window.innerHeight) setHasEntered(true);
    };
    const handlePageHide = () => {
      setHovered(false);
    };
    const handlePageShow = () => {
      setHovered(false);
      setTabHidden(document.hidden);
      checkViewport();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { threshold: 0.01 }
    );
    observer.observe(section);
    checkViewport();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
    };
  }, []);

  const filteredProducts = useMemo(
    () => (selectedCategory === 'All' ? products : products.filter(p => p.category === selectedCategory)),
    [products, selectedCategory]
  );

  const activeIndex = useMemo(() => {
    const idx = filteredProducts.findIndex(p => p.id === selectedProductId);
    return idx >= 0 ? idx : 0;
  }, [filteredProducts, selectedProductId]);

  const activeProduct = filteredProducts[activeIndex] ?? products[0];

  useEffect(() => {
    if (!window.matchMedia('(max-width: 720px)').matches) return;
    const rail = projectsRailListRef.current;
    const activeItem = rail?.querySelector<HTMLElement>('.projects-rail-item.is-active');
    if (!rail || !activeItem) return;
    if (window.matchMedia('(max-width: 767px)').matches) return;

    const firstItem = rail.querySelector<HTMLElement>('.projects-rail-item');
    const left = activeItem.offsetLeft - (firstItem?.offsetLeft ?? 0);
    rail.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [activeProduct.id, prefersReducedMotion]);

  const handleSelectCategory = (category: CategoryFilter) => {
    setSelectedCategory(category);
    const nextList = category === 'All' ? products : products.filter(p => p.category === category);
    if (nextList.length > 0 && !nextList.some(p => p.id === selectedProductId)) {
      setSelectedProductId(nextList[0].id);
    }
  };

  const handleStep = (delta: number) => {
    if (filteredProducts.length <= 1) return;
    const nextIdx = (activeIndex + delta + filteredProducts.length) % filteredProducts.length;
    setSelectedProductId(filteredProducts[nextIdx].id);
  };

  const reveal = (delay: number, y = 12, duration = 0.34) => ({
    initial: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y },
    animate: hasEntered
      ? prefersReducedMotion
        ? { opacity: 1, transition: { duration: 0.25 } }
        : { opacity: 1, y: 0, transition: { duration, delay, ease: PROJECTS_EASE } }
      : prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y },
  });

  const visibleTabs = useMemo(
    () =>
      CATEGORY_TABS.filter((tab) => {
        if (tab.value === 'All') return true;
        return products.some((p) => p.category === tab.value);
      }),
    [products]
  );

  const activeTabId = `projects-tab-${selectedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = visibleTabs.length;
    if (count === 0) return;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = count - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = visibleTabs[nextIndex];
    handleSelectCategory(nextTab.value);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleOptionKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = filteredProducts.length;
    if (count <= 1) return;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = count - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setSelectedProductId(filteredProducts[nextIndex].id);
    optionRefs.current[nextIndex]?.focus();
  };

  const canAutoPlay =
    filteredProducts.length > 1 && inView && hasEntered && !hovered && !userPaused && !tabHidden && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="products"
      className="premium-section products-section"
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Centered two-part section heading */}
        <div ref={headerRef} className="section-intro section-intro-centered section-header-parallax">
          <motion.div
            className="section-eyebrow"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: `1px solid ${colors.accentEmerald}`,
              marginBottom: '16px',
            }}
          >
            <Microchip size={14} color={colors.accentEmerald} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.accentEmerald, letterSpacing: '0.5px' }}>
              ILLUSTRATIVE PROJECTS
            </span>
          </motion.div>

          <motion.h2 className="flow-heading section-title" style={{ color: colors.textPrimary, x: headingX }}>
            <span className="flow-heading-line section-heading-part section-heading-part--first">Sample Project</span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">Concepts</span>
          </motion.h2>

          <motion.p
            style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6, x: descriptionX }}
          >
            Explore practical examples of what we can design and build. These are illustrative concepts.
          </motion.p>
        </div>

        {/* Dynamic Category Filter Pill Bar */}
        <motion.div
          className="projects-filter-wrap"
          {...reveal(0.18, 12, 0.34)}
        >
          <div className="projects-filter-bar" role="tablist" aria-label="Filter projects by category">
            {visibleTabs.map((tab, tabIndex) => {
              const count =
                tab.value === 'All' ? products.length : products.filter(p => p.category === tab.value).length;
              const isSelected = selectedCategory === tab.value;
              const tabId = `projects-tab-${tab.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

              return (
                <button
                  key={tab.value}
                  ref={(el) => { tabRefs.current[tabIndex] = el; }}
                  id={tabId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="projects-stage-panel"
                  tabIndex={isSelected ? 0 : -1}
                  className={`projects-filter-tab${isSelected ? ' is-selected' : ''}`}
                  onClick={() => handleSelectCategory(tab.value)}
                  onKeyDown={(event) => handleTabKeyDown(event, tabIndex)}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="projects-active-filter-pill"
                      className="projects-filter-pill-bg"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.15 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                    />
                  )}
                  <span className="projects-filter-label">
                    {tab.label} <small>({count})</small>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Option A: Left Project Selector Rail + Right Live App-Window Stage */}
        <div
          className="projects-explorer-grid"
          data-playing={canAutoPlay || undefined}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocusCapture={() => setHovered(true)}
          onBlurCapture={() => setHovered(false)}
        >
          {/* Left Column: Scalable Project Selector Rail */}
          <motion.div className="projects-rail glass-card" {...reveal(0.24, 14, 0.38)}>
            <div className="projects-rail-header">
              <span className="projects-rail-counter">
                <strong>{String(activeIndex + 1).padStart(2, '0')}</strong>
                <span> / {String(filteredProducts.length).padStart(2, '0')}</span>
              </span>
              <div className="projects-rail-arrows">
                <button
                  type="button"
                  className="projects-autoplay-toggle"
                  onClick={() => setUserPaused((current) => !current)}
                  disabled={filteredProducts.length <= 1}
                  aria-label={userPaused ? 'Play project auto-advance' : 'Pause project auto-advance'}
                  aria-pressed={userPaused}
                >
                  {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={filteredProducts.length <= 1}
                  aria-label="Previous project"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={filteredProducts.length <= 1}
                  aria-label="Next project"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div ref={projectsRailListRef} className="projects-rail-list" role="listbox" aria-label="Projects in selected category">
              {filteredProducts.map((prod, optionIndex) => {
                const isActive = prod.id === activeProduct.id;
                const shortTitle = prod.shortName ?? prod.name.split(' (')[0];
                return (
                  <button
                    key={prod.id}
                    ref={(el) => { optionRefs.current[optionIndex] = el; }}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    className={`projects-rail-item${isActive ? ' is-active' : ''}`}
                    onClick={() => setSelectedProductId(prod.id)}
                    onKeyDown={(event) => handleOptionKeyDown(event, optionIndex)}
                  >
                    <div className="projects-rail-item-main">
                      <span className="projects-rail-item-icon">{prod.icon}</span>
                      <div className="projects-rail-item-text">
                        <div className="projects-rail-item-title">
                          <strong>{shortTitle}</strong>
                          <span>{SHORT_CATEGORY_LABEL[prod.category]}</span>
                        </div>
                        <p>{prod.tagline}</p>
                      </div>
                    </div>
                    <span className="projects-rail-progress" aria-hidden="true">
                      {isActive && filteredProducts.length > 1 && (
                        <span
                          key={`${selectedCategory}-${prod.id}`}
                          className="projects-rail-progress-fill"
                          onAnimationEnd={() => handleStep(1)}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Keeps single/two-project filtered views visually balanced and purposeful */}
            {filteredProducts.length <= 2 && (
              <div className="projects-rail-callout">
                <div className="projects-rail-callout-badge">
                  <Sparkles size={13} color={colors.primary} />
                  <span>Custom {selectedCategory === 'All' ? 'Product' : SHORT_CATEGORY_LABEL[activeProduct.category]} Build</span>
                </div>
                <p>
                  Have a custom {selectedCategory === 'All' ? 'product' : SHORT_CATEGORY_LABEL[activeProduct.category]} concept in mind? We design and engineer tailored architectures around your workflow.
                </p>
                <a
                  href="/#contact"
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    navigateToSection('contact');
                  }}
                  className="projects-rail-callout-link"
                >
                  <span>Discuss a Similar Project</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            )}
          </motion.div>

          {/* Right Column: Live App-Window Case-Study Stage */}
          <motion.div
            id="projects-stage-panel"
            role="tabpanel"
            aria-labelledby={activeTabId}
            className="projects-stage glass-card"
            {...reveal(0.3, 14, 0.4)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProduct.id}
                className="projects-stage-inner"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, transition: { duration: 0.25 } }
                    : { opacity: 1, y: 0, transition: { duration: 0.3, ease: PROJECTS_EASE } }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0, transition: { duration: 0.18 } }
                    : { opacity: 0, y: -8, transition: { duration: 0.18, ease: PROJECTS_EASE } }
                }
              >
                {/* Top App-Window Preview Backdrop */}
                <div className="projects-browser-backdrop">
                  <div className="projects-browser-window">
                    <div className="projects-browser-chrome">
                      <div className="projects-browser-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="projects-browser-pill">
                        Concept: {activeProduct.category}
                      </div>
                      <span className="projects-browser-spacer" aria-hidden="true" />
                    </div>
                    <div className="projects-browser-viewport">
                      <img
                        loading="lazy"
                        decoding="async"
                        width="1200"
                        height="760"
                        src={activeProduct.image}
                        alt={`Illustrative interface for ${activeProduct.name}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Case-Study Details */}
                <div className="projects-stage-body">
                  <div className="projects-stage-heading">
                    <span className={`concept-title-icon concept-icon-${activeProduct.id}`}>
                      {activeProduct.icon}
                    </span>
                    <div className="projects-stage-titles">
                      <h3>{activeProduct.name}</h3>
                      <p className="projects-stage-tagline">{activeProduct.tagline}</p>
                    </div>
                  </div>

                  <p className="projects-stage-desc">{activeProduct.description}</p>

                  <div className="projects-stage-meta-grid">
                    {/* Left: Feature Checkmarks */}
                    <div className="projects-stage-features">
                      {activeProduct.features.slice(0, 3).map((feat, idx) => (
                        <div key={idx} className="projects-stage-feature">
                          <CheckCircle2 size={16} color={colors.accentEmerald} />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Right: 2x2 Architecture Spec Chips */}
                    <div className="projects-stage-specs">
                      {Object.entries(activeProduct.specs)
                        .slice(0, 4)
                        .map(([key, val]) => (
                          <div key={key} className="projects-stage-spec-chip">
                            <small>{key}</small>
                            <strong>{val}</strong>
                          </div>
                        ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProductModal(activeProduct)}
                    className="btn-primary projects-stage-cta"
                  >
                    <span>Explore Project Concept</span>
                    <ArrowRight size={17} />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

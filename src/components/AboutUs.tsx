import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Cpu, Layout, Cloud, Rocket, Users, Brain, Zap, ShieldCheck, Bot, Radio, Pause, Play } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';

const ABOUT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const AboutUs: React.FC = () => {
  const { colors } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const aboutImg = '/visuals/about-office-employee-900.webp';
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();
  const [hasEntered, setHasEntered] = useState(false);
  const [activePillar, setActivePillar] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const corePillars = useMemo(
    () => [
      {
        id: 'software',
        icon: <Rocket size={22} color={colors.primary} />,
        title: 'Custom Software Development',
        desc: 'Web apps, SaaS products, portals, and business tools built around your workflow.',
      },
      {
        id: 'ai',
        icon: <Brain size={22} color={colors.accentPurple} />,
        title: 'AI & Intelligent Automation',
        desc: 'Practical AI that reduces repetitive work and helps teams use their data.',
      },
      {
        id: 'cloud',
        icon: <Cloud size={22} color={colors.accentCyan} />,
        title: 'Robust Cloud Architectures',
        desc: 'Secure, scalable hosting, backends, databases, and deployment pipelines.',
      },
      {
        id: 'iot',
        icon: <Cpu size={22} color={colors.accentEmerald} />,
        title: 'IoT & Connected Systems',
        desc: 'Connected devices, sensors, remote monitoring, and cloud control.',
      },
      {
        id: 'design',
        icon: <Layout size={22} color={colors.accentPurple} />,
        title: 'UI/UX & Graphic Design',
        desc: 'Clear interfaces and visual identities people enjoy using.',
      },
    ],
    [colors.primary, colors.accentPurple, colors.accentCyan, colors.accentEmerald]
  );

  const strengthBadges = useMemo(
    () => [
      {
        label: 'End-to-End Product Lifecycle',
        shortLabel: 'End-to-End',
        icon: <Rocket size={18} aria-hidden="true" />,
        color: colors.primary,
        pillarIndex: 0,
        arcY: 20,
      },
      {
        label: 'AI & Workflow Automation',
        shortLabel: 'AI & Auto',
        icon: <Bot size={18} aria-hidden="true" />,
        color: colors.accentPurple,
        pillarIndex: 1,
        arcY: 6,
      },
      {
        label: 'Scalable & Secure Cloud Systems',
        shortLabel: 'Cloud',
        icon: <ShieldCheck size={18} aria-hidden="true" />,
        color: colors.accentCyan,
        pillarIndex: 2,
        arcY: 0,
      },
      {
        label: 'IoT & Remote Monitoring',
        shortLabel: 'IoT',
        icon: <Radio size={18} aria-hidden="true" />,
        color: colors.accentEmerald,
        pillarIndex: 3,
        arcY: 6,
      },
      {
        label: 'High-Performance Architecture',
        shortLabel: 'Speed',
        icon: <Zap size={18} aria-hidden="true" />,
        color: colors.accentPurple,
        pillarIndex: 4,
        arcY: 20,
      },
    ],
    [colors.primary, colors.accentCyan, colors.accentEmerald, colors.accentPurple]
  );

  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let gridVisible = false;

    const sync = () => {
      setPlaying(gridVisible && !document.hidden && !motionQuery.matches);
    };

    const checkViewport = () => {
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.top < window.innerHeight) {
        setHasEntered(true);
        enterObserver.disconnect();
      }
      const gridRect = grid.getBoundingClientRect();
      gridVisible = gridRect.bottom > 0 && gridRect.top < window.innerHeight;
      sync();
    };

    const handlePageHide = () => {
      setHovered(false);
    };

    const handlePageShow = () => {
      setHovered(false);
      checkViewport();
    };

    const enterObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          enterObserver.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    enterObserver.observe(section);

    const observer = new IntersectionObserver(([entry]) => {
      gridVisible = entry.isIntersecting;
      sync();
    }, { threshold: 0.01 });
    observer.observe(grid);
    checkViewport();
    motionQuery.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);

    return () => {
      enterObserver.disconnect();
      observer.disconnect();
      motionQuery.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
    };
  }, []);

  const reveal = (delay: number, y = 12, duration = 0.34, scale?: number) => ({
    initial: prefersReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) },
    animate: hasEntered
      ? prefersReducedMotion
        ? { opacity: 1, transition: { duration: 0.25 } }
        : {
            opacity: 1,
            y: 0,
            ...(scale !== undefined ? { scale: 1 } : {}),
            transition: { duration, delay, ease: ABOUT_EASE },
          }
      : prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) },
  });

  const currentPillar = corePillars[activePillar];
  const currentBadge = strengthBadges[activePillar];
  const isTimerActive = playing && !hovered && !userPaused && hasEntered && !prefersReducedMotion;

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = strengthBadges.length;
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % count;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = count - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setActivePillar(strengthBadges[nextIndex].pillarIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="premium-section about-section"
    >
      <AnimatedBackground />
      <div className="container-custom">
        <header ref={headerRef} className="about-intro section-header-parallax">
          <motion.div className="about-kicker section-eyebrow">
            <Users size={14} aria-hidden="true" />
            <span>ABOUT PEDIT LAB</span>
          </motion.div>
          <motion.h2 className="flow-heading section-title" style={{ x: headingX }}>
            <span className="flow-heading-line section-heading-part section-heading-part--first">Who We</span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">Are</span>
          </motion.h2>
          <motion.p style={{ x: descriptionX }}>
            One team for software engineering, design, cloud, IoT, and applied AI.
          </motion.p>
        </header>

        <div className="about-grid" ref={gridRef}>
          <motion.div className="about-art glass-card" {...reveal(0.18, 14, 0.42, 0.97)}>
            <img
              src={aboutImg}
              srcSet="/visuals/about-office-employee-600.webp 600w, /visuals/about-office-employee-900.webp 900w"
              sizes="(max-width: 767px) 344px, 513px"
              loading="lazy"
              decoding="async"
              width={900}
              height={1125}
              alt="Software professional working on a laptop in a modern office"
            />
          </motion.div>

          <div className="about-copy">
            <div className="about-body">
              <motion.p
                {...reveal(0.26, 12, 0.34)}
                style={{
                  fontSize: '1.05rem',
                  color: colors.textPrimary,
                  lineHeight: 1.75,
                  fontWeight: 500,
                  marginBottom: '14px',
                }}
              >
                PEDIT Lab is a software engineering and digital product studio. We solve complex business problems with reliable, high-performance software, from initial concept and architecture to production launch.
              </motion.p>
              <motion.p
                className="about-body-secondary mobile-hide"
                {...reveal(0.34, 12, 0.34)}
                style={{
                  fontSize: '0.96rem',
                  color: colors.textSecondary,
                  lineHeight: 1.7,
                  marginBottom: '18px',
                }}
              >
                Our team builds scalable software for startups and established businesses. We work across full-stack web and mobile engineering, applied AI, cloud architecture, and connected IoT systems.
              </motion.p>

              {/* Equal-sized icon arc + highlighted text box synced with the 5-pillar bar */}
              <div
                className="about-arc-showcase glass-card shared-section-card"
                onPointerEnter={() => setHovered(true)}
                onPointerLeave={() => setHovered(false)}
                onFocusCapture={() => setHovered(true)}
                onBlurCapture={() => setHovered(false)}
              >
                <div className="about-arc-track" role="tablist" aria-label="Core engineering strengths">
                  <svg
                    className="about-arc-svg"
                    viewBox="0 0 420 76"
                    fill="none"
                    aria-hidden="true"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="about-arc-grad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.18" />
                        <stop offset="50%" stopColor="var(--accent-primary)" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="var(--color-accent-purple, #8b5cf6)" stopOpacity="0.18" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 36 52 Q 210 2 384 52"
                      stroke="url(#about-arc-grad)"
                      strokeWidth="1.5"
                      strokeDasharray="4 6"
                    />
                  </svg>

                  {strengthBadges.map((badge, index) => {
                    const isSynced = activePillar === badge.pillarIndex;
                    return (
                      <motion.button
                        key={badge.label}
                        ref={(el) => { tabRefs.current[index] = el; }}
                        id={`about-tab-${index}`}
                        type="button"
                        role="tab"
                        aria-selected={isSynced}
                        aria-controls={`about-tabpanel-${index}`}
                        tabIndex={isSynced ? 0 : -1}
                        aria-label={badge.label}
                        title={badge.label}
                        className={`about-arc-node${isSynced ? ' is-active' : ''}`}
                        onClick={() => setActivePillar(badge.pillarIndex)}
                        onKeyDown={(e) => handleTabKeyDown(e, index)}
                        style={
                          {
                            '--chip-color': badge.color,
                            '--arc-y': `${badge.arcY}px`,
                          } as React.CSSProperties
                        }
                        {...reveal(0.4 + index * 0.045, 10, 0.32, 0.9)}
                      >
                        <span className="about-arc-node-icon">{badge.icon}</span>
                        <span className="about-arc-node-label">
                          <span className="mobile-hide">{badge.label}</span>
                          <span className="mobile-only">{badge.shortLabel}</span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Highlighted caption box directly under the arc */}
                <motion.div
                  className="about-arc-caption"
                  style={{ '--chip-color': currentBadge.color } as React.CSSProperties}
                  {...reveal(0.54, 10, 0.32)}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentBadge.label}
                      className="about-arc-caption-inner"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1, transition: { duration: 0.25 } }
                          : { opacity: 1, y: 0, transition: { duration: 0.28, ease: ABOUT_EASE } }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0, transition: { duration: 0.18 } }
                          : { opacity: 0, y: -6, transition: { duration: 0.16, ease: ABOUT_EASE } }
                      }
                    >
                      <span className="about-arc-caption-dot" aria-hidden="true" />
                      <span className="about-arc-caption-text">{currentBadge.label}</span>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>

            {/* Core pillars: smooth cross-slide every 4.5s, pauses on hover/focus. */}
            <motion.div
              className="about-pillars"
              aria-label="PEDIT Lab core capabilities"
              data-playing={isTimerActive}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              onFocusCapture={() => setHovered(true)}
              onBlurCapture={() => setHovered(false)}
              {...reveal(0.56, 12, 0.34)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentPillar.id}
                  id={`about-tabpanel-${activePillar}`}
                  role="tabpanel"
                  aria-labelledby={`about-tab-${activePillar}`}
                  className={`about-pillar-slide about-pillar-${activePillar + 1} is-active`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, transition: { duration: 0.25 } }
                      : { opacity: 1, x: 0, transition: { duration: 0.32, ease: ABOUT_EASE } }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.2 } }
                      : { opacity: 0, x: -10, transition: { duration: 0.18, ease: ABOUT_EASE } }
                  }
                >
                  <div className="about-pillar-heading">
                    <span className="about-pillar-icon">{currentPillar.icon}</span>
                    <h3>{currentPillar.title}</h3>
                  </div>
                  <p>{currentPillar.desc}</p>
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                className="about-autoplay-toggle"
                aria-label={userPaused ? 'Resume capability rotation' : 'Pause capability rotation'}
                aria-pressed={userPaused}
                onClick={() => setUserPaused((current) => !current)}
              >
                {userPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              </button>
              <span className="about-pillar-progress" aria-hidden="true">
                <span
                  key={activePillar}
                  className="about-pillar-progress-fill"
                  onAnimationEnd={() => setActivePillar(current => (current + 1) % corePillars.length)}
                />
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layers, TrendingUp, Cpu, CheckCircle, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const WHY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const WhyChooseUs: React.FC = () => {
  const { colors } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeReason, setActiveReason] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tabHidden, setTabHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  const reasons = useMemo(
    () => [
      {
        id: 'delivery',
        icon: <Layers size={32} color={colors.primary} />,
        title: 'End-to-End Delivery',
        subtitle: 'From Product Idea to Software Launch',
        description:
          'One team takes your product from planning and design through development, testing, and launch.',
        badge: 'Complete Product Delivery',
        accentColor: colors.primary,
      },
      {
        id: 'architecture',
        icon: <TrendingUp size={32} color={colors.accentPurple} />,
        title: 'Scalable Architecture',
        subtitle: 'Handles Rapid Growth',
        description:
          'Flexible architecture keeps your product fast and dependable as users and data grow.',
        badge: 'Zero Bottlenecks',
        accentColor: colors.accentPurple,
      },
      {
        id: 'integrations',
        icon: <Cpu size={32} color={colors.accentEmerald} />,
        title: 'Intelligent Integrations',
        subtitle: 'Cloud, IoT & AI Working Together',
        description:
          'Connect cloud, IoT, and AI around practical needs such as monitoring and automation.',
        badge: 'Connected Business Tools',
        accentColor: colors.accentEmerald,
      },
    ],
    [colors.primary, colors.accentPurple, colors.accentEmerald]
  );

  useEffect(() => {
    const section = sectionRef.current;
    const intro = introRef.current;
    if (!section || !intro) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const updateHeading = () => {
      frame = 0;
      if (motionQuery.matches || document.hidden) {
        intro.style.removeProperty('--why-heading-offset');
        return;
      }

      const height = window.innerHeight;
      const start = height * 0.98;
      const end = height * 0.48;
      const progress = Math.max(0, Math.min(1, (start - intro.getBoundingClientRect().top) / (start - end)));
      const eased = progress * progress * (3 - 2 * progress);
      const distance = Math.min(64, Math.max(16, window.innerWidth * 0.04));
      const offset = `${(distance * (1 - eased)).toFixed(2)}px`;
      intro.style.setProperty('--why-heading-offset', offset);
    };

    const scheduleHeading = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeading);
    };

    const onVisibilityChange = () => {
      setTabHidden(document.hidden);
      scheduleHeading();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { threshold: 0.12 }
    );
    observer.observe(section);
    window.addEventListener('scroll', scheduleHeading, { passive: true });
    window.addEventListener('resize', scheduleHeading);
    motionQuery.addEventListener('change', scheduleHeading);
    document.addEventListener('visibilitychange', onVisibilityChange);
    scheduleHeading();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleHeading);
      window.removeEventListener('resize', scheduleHeading);
      motionQuery.removeEventListener('change', scheduleHeading);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.cancelAnimationFrame(frame);
      intro.style.removeProperty('--why-heading-offset');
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
            transition: { duration, delay, ease: WHY_EASE },
          }
      : prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) },
  });

  const reason = reasons[activeReason];
  const isPlaying = inView && hasEntered && !hovered && !tabHidden && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="why-us"
      className="premium-section why-us-section"
      style={{
        position: 'relative',
        background: colors.bgSecondary,
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Header */}
        <div className="section-intro section-intro-centered" ref={introRef}>
          <motion.div
            {...reveal(0, 10, 0.3)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: 'rgba(112, 0, 255, 0.1)',
              border: `1px solid ${colors.accentPurple}`,
              marginBottom: '16px',
            }}
          >
            <Sparkles size={14} color={colors.accentPurple} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.accentPurple, letterSpacing: '0.5px' }}>
              THE PEDIT LAB ADVANTAGE
            </span>
          </motion.div>

          <motion.h2
            {...reveal(0.08, 12, 0.34)}
            style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.25rem)',
              fontWeight: 800,
              color: colors.textPrimary,
              marginBottom: '12px',
            }}
          >
            Why Choose Us
          </motion.h2>

          <motion.p
            {...reveal(0.14, 12, 0.34)}
            style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6 }}
          >
            One practical team, clear decisions, and technology chosen around your goals.
          </motion.p>
        </div>

        <div className="why-showcase">
          <motion.div
            className="why-slider-column"
            data-playing={isPlaying || undefined}
            style={{ '--why-accent': reason.accentColor } as React.CSSProperties}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocusCapture={() => setHovered(true)}
            onBlurCapture={() => setHovered(false)}
            {...reveal(0.2, 14, 0.38)}
          >
            <div
              className="why-triangle"
              style={{ '--triangle-turn': `${activeReason * 120}deg` } as React.CSSProperties}
              aria-hidden="true"
            >
              <span /><span /><span />
            </div>

            <div className="why-reason-stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={reason.id}
                  className="glass-card advantage-card why-reason-slide"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, transition: { duration: 0.25 } }
                      : { opacity: 1, x: 0, transition: { duration: 0.32, ease: WHY_EASE } }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.2 } }
                      : { opacity: 0, x: -12, transition: { duration: 0.18, ease: WHY_EASE } }
                  }
                >
                  <div>
                    <div className="why-reason-topline">
                      <div className={`why-reason-icon why-reason-icon-${activeReason + 1}`}>
                        {reason.icon}
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: reason.accentColor,
                          border: `1px solid ${reason.accentColor}`,
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: 'rgba(0, 0, 0, 0.24)',
                        }}
                      >
                        {reason.badge}
                      </span>
                    </div>

                    <h3>{reason.title}</h3>

                    <p
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: colors.primary,
                        marginBottom: '16px',
                      }}
                    >
                      {reason.subtitle}
                    </p>

                    <p
                      style={{
                        fontSize: '0.95rem',
                        color: colors.textSecondary,
                        lineHeight: 1.65,
                        marginBottom: '24px',
                      }}
                    >
                      {reason.description}
                    </p>
                  </div>

                  {/* Bottom Checklist highlight */}
                  <div
                    style={{
                      paddingTop: '16px',
                      borderTop: `1px solid ${colors.borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <CheckCircle size={16} color={reason.accentColor} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: colors.textPrimary }}>
                      100% Quality &amp; Performance SLA
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="why-slider-controls" aria-label="Why choose us slides">
              {reasons.map((item, index) => {
                const isActive = index === activeReason;
                return (
                  <button
                    key={item.title}
                    type="button"
                    className={isActive ? 'is-active' : ''}
                    onClick={() => setActiveReason(index)}
                    aria-label={`Show ${item.title}`}
                    aria-pressed={isActive}
                  >
                    {isActive && (
                      <span
                        key={activeReason}
                        className="why-indicator-fill"
                        style={{ background: item.accentColor }}
                        onAnimationEnd={() => setActiveReason(current => (current + 1) % reasons.length)}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <motion.div className="why-photo-panel" {...reveal(0.28, 14, 0.42, 0.97)}>
            <img
              src="/visuals/why-choose-team.webp"
              alt="Software product team collaborating in a modern technology studio"
              width="1280"
              height="720"
              loading="lazy"
            />
            <div>
              <strong>One connected delivery team</strong>
              <span>Software · Design · Cloud · IoT · AI</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

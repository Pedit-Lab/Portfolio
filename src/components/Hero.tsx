import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AnimatedBackground } from './AnimatedBackground';
import { HeroSculpture } from './HeroSculpture';
import { ArrowRight, ChevronDown, Cpu, Cloud, Zap, Sparkles, Terminal, Brain } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

interface HeroProps {
  onOpenQuote: () => void;
  fastReveal?: boolean;
}

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const HERO_REVEAL_OFFSET_S = 0.95;
const ROTATION_INTERVAL_MS = 5500;

export const Hero: React.FC<HeroProps> = ({ onOpenQuote, fastReveal = false }) => {
  const { colors } = useTheme();
  const { navigateToSection } = useQuickNavigation();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasRotated, setHasRotated] = useState(false);

  const heroSlides = useMemo(
    () => [
      {
        id: 'software',
        lines: ['Building Software', 'That Moves', 'You Forward.'] as const,
        card: {
          title: 'Custom Software',
          subtitle: 'Web & Business Apps',
          icon: <Cpu size={20} />,
          color: colors.primary,
        },
      },
      {
        id: 'ai',
        lines: ['Applying AI', 'That Simplifies', 'Your Work.'] as const,
        card: {
          title: 'Practical AI',
          subtitle: 'Insights & Automation',
          icon: <Brain size={20} />,
          color: colors.accentPurple,
        },
      },
      {
        id: 'cloud',
        lines: ['Engineering', 'Cloud Systems', 'That Scale.'] as const,
        card: {
          title: 'AWS & GCP',
          subtitle: 'Cloud Arch',
          icon: <Cloud size={20} />,
          color: colors.accentPurple,
        },
      },
      {
        id: 'iot',
        lines: ['Connecting', 'Devices, Data', '& Decisions.'] as const,
        card: {
          title: 'Connected IoT',
          subtitle: 'Devices & Embedded Systems',
          icon: <Zap size={20} />,
          color: colors.accentEmerald,
        },
      },
    ],
    [colors.primary, colors.accentPurple, colors.accentEmerald]
  );

  // Rotate headline + synced bottom-left card every 5.5s while visible and motion is enabled.
  useEffect(() => {
    if (prefersReducedMotion) return;

    let inView = true;
    let timerId = 0;

    const clearTimer = () => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = 0;
      }
    };

    const syncTimer = () => {
      clearTimer();
      sectionRef.current?.classList.toggle('hero-offscreen', !inView || document.hidden);
      if (!inView || document.hidden) return;
      timerId = window.setInterval(() => {
        setHasRotated(true);
        setActiveIndex((prev) => (prev + 1) % heroSlides.length);
      }, ROTATION_INTERVAL_MS);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncTimer();
      },
      { threshold: 0.05 }
    );

    const handlePageShow = () => {
      const rect = sectionRef.current?.getBoundingClientRect();
      inView = rect ? rect.bottom > 0 && rect.top < window.innerHeight : true;
      syncTimer();
    };

    if (sectionRef.current) observer.observe(sectionRef.current);
    document.addEventListener('visibilitychange', syncTimer);
    window.addEventListener('pageshow', handlePageShow);
    syncTimer();

    return () => {
      clearTimer();
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncTimer);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [prefersReducedMotion, heroSlides.length]);

  const currentSlide = heroSlides[activeIndex];
  const currentCard = currentSlide.card;

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="premium-section hero-section"
      style={{
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <AnimatedBackground />

      {!fastReveal && (
        <div className="hero-depth-intro" aria-hidden="true">
          <div className="hero-depth-portal" />
          <img
            src="/visuals/hero-depth-hand.webp"
            alt=""
            fetchPriority="high"
            decoding="async"
            width={1536}
            height={1024}
            className="hero-depth-hand"
          />
          <div className="hero-depth-flash" />
        </div>
      )}

      <div className="container-custom hero-reveal-content" style={{ position: 'relative', zIndex: 2 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '48px',
            alignItems: 'center',
          }}
          className="hero-grid"
        >
          {/* Hero Left Content */}
          <div className="hero-copy">
            {/* 120ms: Eyebrow fades up 10px FIRST */}
            <div
              className="hero-eyebrow-enter"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '30px',
                background: 'rgba(0, 240, 255, 0.08)',
                border: `1px solid ${colors.borderGlow}`,
                marginBottom: '24px',
              }}
            >
              <Sparkles size={16} color={colors.primary} />
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: colors.primary, letterSpacing: '0.5px' }}>
                SOFTWARE / DESIGN / CLOUD / IoT / AI
              </span>
            </div>

            {/* 200ms: 3-line headline with masked upward slide & AnimatePresence mode="wait" */}
            <h1
              className="hero-rotating-title"
              aria-label={currentSlide.lines.join(' ')}
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-1.5px',
                marginBottom: '20px',
                color: colors.textPrimary,
              }}
            >
              <AnimatePresence mode="wait" initial={true}>
                <motion.span
                  key={currentSlide.id}
                  className="hero-title-message-active"
                  aria-hidden="true"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {currentSlide.lines.map((line, lineIndex) => {
                    const revealOffset = fastReveal ? 0 : HERO_REVEAL_OFFSET_S;
                    const enterDelay = prefersReducedMotion
                      ? 0
                      : hasRotated
                        ? lineIndex * 0.06
                        : revealOffset + (fastReveal ? 0.04 : 0.27) + lineIndex * 0.07;

                    return (
                      <span className="hero-title-line-mask" key={line}>
                        <motion.span
                          className={`hero-title-line-inner${lineIndex > 0 ? ' gradient-text' : ''}`}
                          variants={{
                            hidden: prefersReducedMotion
                              ? { opacity: 0, y: 0 }
                              : { opacity: 0, y: '100%' },
                            visible: {
                              opacity: 1,
                              y: '0%',
                              transition: {
                                duration: prefersReducedMotion ? 0.25 : 0.36,
                                delay: enterDelay,
                                ease: HERO_EASE,
                              },
                            },
                            exit: prefersReducedMotion
                              ? {
                                  opacity: 0,
                                  transition: { duration: 0.25 },
                                }
                              : {
                                  opacity: 0,
                                  y: '-100%',
                                  transition: {
                                    duration: 0.28,
                                    ease: HERO_EASE,
                                  },
                                },
                          }}
                        >
                          {line}
                        </motion.span>
                      </span>
                    );
                  })}
                </motion.span>
              </AnimatePresence>
            </h1>

            {/* Subheadline fades up after the opening hand intro clears */}
            <p
              className="hero-subheadline-enter"
              style={{
                fontSize: 'clamp(1.05rem, 1.8vw, 1.25rem)',
                color: colors.textSecondary,
                lineHeight: 1.6,
                marginBottom: '36px',
                maxWidth: '620px',
              }}
            >
              We build clear, reliable software that simplifies work and helps businesses grow.
            </p>

            {/* 540ms: CTA buttons fade up 12px, staggered 60ms apart */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '40px' }}>
              {/* Primary Button (540ms) */}
              <a
                href="/#services"
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  navigateToSection('services');
                }}
                className="btn-primary hero-cta-enter hero-cta-primary"
                style={{ textDecoration: 'none' }}
              >
                <span>Explore Our Services</span>
                <ArrowRight size={18} />
              </a>

              {/* Secondary Button (600ms) with subtle blinking '_' cursor */}
              <button onClick={onOpenQuote} className="btn-secondary hero-cta-enter hero-cta-talk">
                <span>Let's Talk</span>
                <Terminal size={18} color={colors.primary} />
              </button>
            </div>

            {/* 880ms: Bottom-left feature card synced to active headline index */}
            <div className="hero-highlights hero-bottom-left-enter" style={{ borderTop: `1px solid ${colors.borderColor}` }}>
              <div className="hero-highlight-slot">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentSlide.id}
                    className="hero-highlight-card"
                    style={{ '--highlight-color': currentCard.color } as React.CSSProperties}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, transition: { duration: 0.25 } }
                        : { opacity: 1, x: 0, transition: { duration: 0.35, ease: HERO_EASE } }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.2 } }
                        : { opacity: 0, x: -12, transition: { duration: 0.18, ease: HERO_EASE } }
                    }
                  >
                    <div className="hero-highlight-icon">{currentCard.icon}</div>
                    <div>
                      <h4>{currentCard.title}</h4>
                      <p>{currentCard.subtitle}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Hero Right 3D Visual Assembly (280ms - 1000ms) */}
          <div className="hero-art" style={{ position: 'relative' }}>
            <div
              className="glass-card"
              style={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '24px',
                padding: '12px',
                border: `1px solid ${colors.borderGlow}`,
              }}
            >
              <div className="hero-art-stage" style={{ position: 'relative', borderRadius: '18px', overflow: 'hidden', aspectRatio: '16/10' }}>
                <HeroSculpture />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(10, 14, 23, 0.8) 0%, transparent 60%)',
                  }}
                />

                {/* 960ms: Bottom-right Software & Cloud Connected bar fades up 14px */}
                <div
                  className="hero-telemetry-bar"
                  style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '20px',
                    right: '20px',
                    background: 'rgba(15, 23, 42, 0.85)',
                    backdropFilter: 'blur(12px)',
                    border: `1px solid ${colors.borderGlow}`,
                    padding: '14px 18px',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      className="hero-status-dot"
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: '#10B981',
                        boxShadow: '0 0 10px #10B981',
                      }}
                    />
                    <div>
                      <h5 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, color: '#F8FAFC' }}>
                        Software & Cloud Connected
                      </h5>
                      <p style={{ fontSize: '0.72rem', color: '#94A3B8', margin: 0 }}>
                        Applications / APIs / Data / Automation
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
                      color: 'var(--accent-primary)',
                      padding: '4px 10px',
                      borderRadius: '8px',
                    }}
                  >
                    99.99% Uptime
                  </span>
                </div>
              </div>
            </div>

            {/* Satellite Card 2 (Clockwise #2 — 695ms): Official Company Logo Badge */}
            <div className="hero-logo-badge-anchor">
              <div className="hero-logo-badge-enter">
                <div
                  className="hero-logo-badge-float"
                  style={{
                    background: 'var(--bg-elevated-2)',
                    border: `1px solid ${colors.primary}`,
                    borderRadius: '16px',
                    padding: '12px 18px',
                    boxShadow: `0 10px 25px ${colors.glowPrimary}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <img
                    src="/visuals/pedit-logo.webp"
                    decoding="async"
                    alt="PEDIT Lab Logo"
                    width={36}
                    height={36}
                    style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }}
                  />
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: colors.textPrimary, display: 'block' }}>
                      PEDIT LAB
                    </span>
                    <span style={{ fontSize: '0.65rem', color: colors.primary, fontWeight: 700 }}>
                      INNOVATION READY
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="mobile-only hero-mobile-scroll-cue"
          aria-label="Scroll to About section"
          onClick={() => navigateToSection('about')}
        >
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .hero-grid {
            grid-template-columns: 1.1fr 0.9fr !important;
          }
        }
      `}</style>
    </section>
  );
};

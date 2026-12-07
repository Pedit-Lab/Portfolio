import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';
import { Globe, CheckCircle2, Users, Radio } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const IMPACT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const GlobalImpactStats: React.FC = () => {
  const { colors } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const metrics = useMemo(
    () => [
      {
        value: '125+',
        label: 'Completed Projects',
        subtext: 'Web, AI, Cloud & IoT systems',
        accent: colors.primary,
        icon: <CheckCircle2 size={22} color={colors.primary} />,
      },
      {
        value: '48+',
        label: 'Active Clients',
        subtext: 'Startups & growing enterprises',
        accent: colors.accentPurple,
        icon: <Users size={22} color={colors.accentPurple} />,
      },
      {
        value: '15+',
        label: 'Countries Served',
        subtext: 'Cross-border remote delivery',
        accent: colors.accentCyan,
        icon: <Globe size={22} color={colors.accentCyan} />,
      },
      {
        value: '10k+',
        label: 'IoT Devices Synced',
        subtext: 'Live telemetry & edge endpoints',
        accent: colors.accentEmerald,
        icon: <Radio size={22} color={colors.accentEmerald} />,
      },
    ],
    [colors.primary, colors.accentPurple, colors.accentCyan, colors.accentEmerald]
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
        intro.style.removeProperty('--impact-heading-offset');
        return;
      }

      const height = window.innerHeight;
      const start = height * 0.98;
      const end = height * 0.48;
      const progress = Math.max(0, Math.min(1, (start - intro.getBoundingClientRect().top) / (start - end)));
      const eased = progress * progress * (3 - 2 * progress);
      const distance = Math.min(64, Math.max(16, window.innerWidth * 0.04));
      const offset = `${(distance * (1 - eased)).toFixed(2)}px`;
      intro.style.setProperty('--impact-heading-offset', offset);
    };

    const scheduleHeading = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeading);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(section);
    window.addEventListener('scroll', scheduleHeading, { passive: true });
    window.addEventListener('resize', scheduleHeading);
    motionQuery.addEventListener('change', scheduleHeading);
    document.addEventListener('visibilitychange', scheduleHeading);
    scheduleHeading();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleHeading);
      window.removeEventListener('resize', scheduleHeading);
      motionQuery.removeEventListener('change', scheduleHeading);
      document.removeEventListener('visibilitychange', scheduleHeading);
      window.cancelAnimationFrame(frame);
      intro.style.removeProperty('--impact-heading-offset');
    };
  }, []);

  const reveal = (delay: number, y = 12, duration = 0.34) => ({
    initial: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y },
    animate: hasEntered
      ? prefersReducedMotion
        ? { opacity: 1, transition: { duration: 0.25 } }
        : { opacity: 1, y: 0, transition: { duration, delay, ease: IMPACT_EASE } }
      : prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y },
  });

  return (
    <section
      ref={sectionRef}
      id="impact"
      className="premium-section impact-section"
      style={{
        position: 'relative',
        background: colors.bgPrimary,
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Unified Centered Single-Line Header with Scroll-Linked Opposing Glide */}
        <div className="section-intro section-intro-centered" ref={introRef}>
          <motion.div
            {...reveal(0, 10, 0.3)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: 'rgba(0, 240, 255, 0.1)',
              border: `1px solid ${colors.borderGlow}`,
              marginBottom: '16px',
            }}
          >
            <Globe size={14} color={colors.primary} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.primary, letterSpacing: '0.5px' }}>
              GLOBAL FOOTPRINT &amp; METRICS
            </span>
          </motion.div>

          <motion.h2
            {...reveal(0.08, 12, 0.34)}
            style={{
              fontSize: 'clamp(2.1rem, 3.5vw, 3.2rem)',
              fontWeight: 800,
              color: colors.textPrimary,
              marginBottom: '12px',
            }}
          >
            Our Track Record &amp; Global Reach
          </motion.h2>

          <motion.p
            {...reveal(0.14, 12, 0.34)}
            style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6 }}
          >
            Proven delivery across projects, clients, countries, and connected devices.
          </motion.p>
        </div>

        {/* 4 Cohesive Glassmorphic Stat Cards */}
        <div className="metric-grid">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              className="glass-card impact-card"
              style={{ '--metric-accent': m.accent } as React.CSSProperties}
              {...reveal(0.18 + i * 0.07, 14, 0.36)}
            >
              <div className="impact-card-icon">{m.icon}</div>
              <h3 className="gradient-text metric-value">
                <AnimatedCounter value={m.value} delayMs={180 + i * 70} />
              </h3>
              <h4>{m.label}</h4>
              <p>{m.subtext}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

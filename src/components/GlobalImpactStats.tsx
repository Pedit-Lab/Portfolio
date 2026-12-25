import { AnimatedBackground } from './AnimatedBackground';
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Globe, CheckCircle2, Users, Radio } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import { AnimatedCounter } from './AnimatedCounter';
import projectFlow from '../assets/proj-flow-cropped-opt.webp';
import projectFlowLight from '../assets/proj-flow-light-cropped-opt.webp';

export const GlobalImpactStats: React.FC = () => {
  const { colors, mode } = useTheme();
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();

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

  return (
    <section
      id="impact"
      className="premium-section impact-section"
      style={{
        position: 'relative',
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        <div ref={headerRef} className="section-intro section-intro-centered section-header-parallax">
          <div
            className="section-eyebrow"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: `color-mix(in srgb, ${colors.info} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${colors.info} 30%, transparent)`,
              marginBottom: '16px',
            }}
          >
            <Globe size={14} color={colors.info} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.info, letterSpacing: '0.5px' }}>
              GLOBAL FOOTPRINT &amp; METRICS
            </span>
          </div>

          <motion.h2
            className="flow-heading section-title"
            style={{
              fontSize: 'clamp(2.1rem, 3.5vw, 3.2rem)',
              fontWeight: 800,
              color: colors.textPrimary,
              marginBottom: '12px',
              x: headingX,
            }}
          >
            <span className="flow-heading-line section-heading-part section-heading-part--first">Our Track Record</span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">&amp; Global Reach</span>
          </motion.h2>

          <motion.p
            style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6, x: descriptionX }}
          >
            Proven delivery across projects, clients, countries, and connected devices.
          </motion.p>
        </div>

        {/* 4 Cohesive Glassmorphic Stat Cards */}
        <div className="metric-grid">
          {metrics.map((m, index) => (
            <div
              key={m.label}
              className="glass-card impact-card shared-section-card"
              style={{ '--metric-accent': m.accent } as React.CSSProperties}
            >
              <div className="impact-card-icon">{m.icon}</div>
              <p className="gradient-text metric-value">
                <AnimatedCounter value={m.value} delayMs={index * 90} />
              </p>
              <h3>{m.label}</h3>
              <p>{m.subtext}</p>
            </div>
          ))}
        </div>
        <div className="impact-card shared-section-card impact-flow-card">
          <div className="impact-flow-frame">
            <img
              className="impact-flow-image"
              src={mode === 'light' ? projectFlowLight : projectFlow}
              alt="End-to-end software development, UI, backend, and cloud deployment workflow"
              width={mode === 'light' ? 1344 : 1600}
              height={mode === 'light' ? 525 : 625}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

import { AnimatedBackground } from './AnimatedBackground';
import React from 'react';
import { AnimatedCounter } from './AnimatedCounter';
import { Globe, CheckCircle2, Users, Radio } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const GlobalImpactStats: React.FC = () => {
  const { colors } = useTheme();

  const metrics = [
    {
      value: '125+',
      label: 'Completed Projects',
      subtext: 'Projects delivered',
      icon: <CheckCircle2 size={28} color={colors.primary} />,
    },
    {
      value: '48+',
      label: 'Active Clients',
      subtext: 'Businesses and startups',
      icon: <Users size={28} color={colors.accentPurple} />,
    },
    {
      value: '15+',
      label: 'Countries Served',
      subtext: 'Global reach',
      icon: <Globe size={28} color={colors.accentCyan} />,
    },
    {
      value: '10k+',
      label: 'IoT Devices Synced',
      subtext: 'Connected devices',
      icon: <Radio size={28} color={colors.accentEmerald} />,
    },
  ];

  return (
    <section
      id="impact"
      className="premium-section impact-section"
      style={{
        position: 'relative',
        background: colors.bgPrimary,
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Header */}
        <div className="section-intro">
          <div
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
              GLOBAL FOOTPRINT & METRICS
            </span>
          </div>

          <h2
            className="flow-heading"
            style={{
              fontSize: 'clamp(2.2rem, 4vw, 3rem)',
              fontWeight: 800,
              color: colors.textPrimary,
              marginBottom: '16px',
            }}
          >
            <span className="flow-heading-line">Our Track Record</span>
            <span className="flow-heading-line">&amp; Global Reach</span>
          </h2>

          <p style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6 }}>
            Proven delivery across projects, clients, countries, and connected devices.
          </p>
        </div>

        {/* 4 Counter Metric Cards */}
        <div className="metric-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px',
          }}
        >
          {metrics.map((m, i) => (
            <div
              key={i}
              className="glass-card impact-card"
              style={{
                padding: '28px',
                borderRadius: '20px',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: `1px solid ${colors.borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                }}
              >
                {m.icon}
              </div>
              <h3
                className="gradient-text metric-value"
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  marginBottom: '4px',
                }}
              >
                <AnimatedCounter value={m.value} />
              </h3>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: colors.textPrimary, margin: '0 0 6px 0' }}>
                {m.label}
              </h4>
              <p style={{ fontSize: '0.8rem', color: colors.textMuted, margin: 0 }}>
                {m.subtext}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

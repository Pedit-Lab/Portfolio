import { AnimatedBackground } from './AnimatedBackground';
import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useQuickNavigation } from '../hooks/useQuickNavigation';
import { envConfig } from '../config/env';
import linkedinImg from '../assets/social/linkedin.png';
import githubImg from '../assets/social/github.png';
import facebookImg from '../assets/social/facebook.png';
import tiktokImg from '../assets/social/tik-tok.png';
import youtubeImg from '../assets/social/youtube.png';
import gmailImg from '../assets/social/gmail.png';
import mediumImg from '../assets/social/medium.png';

const socialLinks = [
  { name: 'LinkedIn', href: envConfig.socialLinks.linkedin, icon: <img src={linkedinImg} alt="LinkedIn" width={15} height={15} /> },
  { name: 'GitHub', href: envConfig.socialLinks.github, icon: <img src={githubImg} alt="GitHub" width={15} height={15} /> },
  { name: 'Facebook', href: envConfig.socialLinks.facebook, icon: <img src={facebookImg} alt="Facebook" width={15} height={15} /> },
  { name: 'TikTok', href: envConfig.socialLinks.tiktok, icon: <img src={tiktokImg} alt="TikTok" width={15} height={15} /> },
  { name: 'YouTube', href: envConfig.socialLinks.youtube, icon: <img src={youtubeImg} alt="YouTube" width={15} height={15} /> },
  { name: 'Medium', href: envConfig.socialLinks.medium, icon: <img src={mediumImg} alt="Medium" width={15} height={15} /> },
  { name: 'Gmail', href: `mailto:${envConfig.companyEmail}`, icon: <img src={gmailImg} alt="Gmail" width={15} height={15} /> },
].filter(({ href }) => href);

const navigationLinks = [
  ['Home', '/#hero'],
  ['About Us', '/#about'],
  ['Services', '/#services'],
  ['Why Us', '/#why-us'],
  ['Product Ideas', '/#products'],
  ['Impact & Stats', '/#impact'],
  ['Contact Us', '/#contact'],
] as const;

export const Footer: React.FC = () => {
  const { colors } = useTheme();
  const { navigateToSection } = useQuickNavigation();

  const handleSectionClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (
      event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    event.preventDefault();
    navigateToSection(href.slice(href.indexOf('#') + 1));
  };

  return (
    <footer
      className="premium-footer"
      style={{
        background: colors.bgSecondary,
        borderTop: `1px solid ${colors.borderColor}`,
        paddingTop: '44px',
        paddingBottom: '20px',
        position: 'relative',
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        <div
          className="footer-columns"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '28px',
            marginBottom: '28px',
          }}
        >
          {/* Column 1: Company Logo & Overview */}
          <div className="footer-brand">
            <div className="footer-brand-header" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <img
                src="/visuals/pedit-logo-96.webp"
                decoding="async"
                loading="lazy"
                width={96}
                height={96}
                alt="PEDIT Lab Logo"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  objectFit: 'cover',
                  border: `2px solid ${colors.primary}`,
                }}
              />
              <span style={{ fontWeight: 800, fontSize: '1.25rem', color: colors.textPrimary }}>
                PEDIT<span style={{ color: colors.primary }}> LAB</span>
              </span>
            </div>

            <p className="footer-brand-tagline" style={{ fontSize: '0.86rem', color: colors.textSecondary, lineHeight: 1.55, marginBottom: '14px' }}>
              Clear, reliable digital products for growing businesses.
            </p>

            {socialLinks.length > 0 && (
              <div className="footer-social-links" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {socialLinks.map(({ name, href, icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="footer-social-link"
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: colors.bgTertiary,
                      border: `1px solid ${colors.borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: colors.primary,
                      transition: 'all 0.2s ease',
                      textDecoration: 'none',
                    }}
                  >
                    {icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-navigation">
            <h2 className="footer-section-title" style={{ fontSize: '1rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '12px' }}>
              Navigation
            </h2>
            <ul className="footer-nav-list" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {navigationLinks.map(([item, href]) => (
                <li key={item} className="footer-nav-item">
                  <a
                    href={href}
                    className="footer-nav-link"
                    onClick={(event) => handleSectionClick(event, href)}
                    style={{
                      color: colors.textSecondary,
                      fontSize: '0.9rem',
                      textDecoration: 'none',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Engineering Services */}
          <div className="footer-services">
            <h2 className="footer-section-title" style={{ fontSize: '1rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '12px' }}>
              Services Stack
            </h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>Custom Software & Web Applications</li>
              <li style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>UI/UX & Graphic Design</li>
              <li style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>Cloud Infrastructure & Backend Services</li>
              <li style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>IoT & Embedded Systems</li>
              <li style={{ color: colors.textSecondary, fontSize: '0.9rem' }}>AI Models & Machine Learning</li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="footer-headquarters">
            <h2 className="footer-section-title" style={{ fontSize: '1rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '12px' }}>
              Headquarters
            </h2>
            <div className="footer-hq-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="footer-hq-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Mail className="footer-hq-icon" size={18} color={colors.primary} style={{ marginTop: '3px', flexShrink: 0 }} />
                <div className="footer-hq-meta">
                  <span className="footer-hq-label" style={{ fontSize: '0.75rem', color: colors.textMuted, display: 'block' }}>Email Support</span>
                  <a
                    href={`mailto:${envConfig.companyEmail}`}
                    className="footer-hq-value"
                    style={{ color: colors.textPrimary, fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}
                  >
                    {envConfig.companyEmail}
                  </a>
                </div>
              </div>

              <div className="footer-hq-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin className="footer-hq-icon" size={18} color={colors.primary} style={{ marginTop: '3px', flexShrink: 0 }} />
                <div className="footer-hq-meta">
                  <span className="footer-hq-label" style={{ fontSize: '0.75rem', color: colors.textMuted, display: 'block' }}>Location</span>
                  <span className="footer-hq-value" style={{ color: colors.textPrimary, fontWeight: 600, fontSize: '0.88rem' }}>
                    {envConfig.companyLocation}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar & Copyright */}
        <div
          className="footer-bottom"
          style={{
            paddingTop: '16px',
            borderTop: `1px solid ${colors.borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <p className="footer-copyright" style={{ fontSize: '0.85rem', color: colors.textMuted, margin: 0 }}>
            © 2026 PEDIT Lab. All rights reserved. Built with care for software & innovation.
          </p>
        </div>
      </div>
    </footer>
  );
};
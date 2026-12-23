import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Menu, X, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

interface NavbarProps {
  activeSection: string;
  fastReveal?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, fastReveal = false }) => {
  const { mode, toggleTheme, colors } = useTheme();
  const { navigateToSection } = useQuickNavigation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [navEntered, setNavEntered] = useState(fastReveal);
  const headerRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const timer = window.setTimeout(() => setNavEntered(true), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    const handlePageShow = () => {
      setNavHidden(false);
      setMobileMenuOpen(false);
      setNavEntered(true);
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pedit:scroll-restored', handlePageShow);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pedit:scroll-restored', handlePageShow);
    };
  }, []);

  useEffect(() => {
    const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!precisePointer.matches) {
      setNavHidden(false);
      return;
    }

    const TOP_PIN_THRESHOLD_PX = 120;
    let idleTimer = 0;

    const scheduleAutoHide = () => {
      window.clearTimeout(idleTimer);
      if (window.scrollY <= TOP_PIN_THRESHOLD_PX) return;
      idleTimer = window.setTimeout(() => {
        const header = document.querySelector('.premium-header');
        const focusedInside = header?.contains(document.activeElement) ?? false;
        if (window.scrollY > TOP_PIN_THRESHOLD_PX && !header?.matches(':hover') && !focusedInside && !mobileMenuOpen) {
          setNavHidden(true);
        }
      }, 2600);
    };

    const showNavigation = () => {
      setNavHidden(prev => (prev ? false : prev));
      if (window.scrollY > TOP_PIN_THRESHOLD_PX) {
        scheduleAutoHide();
      } else {
        window.clearTimeout(idleTimer);
      }
    };

    scheduleAutoHide();
    window.addEventListener('pointermove', showNavigation, { passive: true });
    window.addEventListener('keydown', showNavigation);
    window.addEventListener('scroll', showNavigation, { passive: true });
    window.addEventListener('pageshow', showNavigation);
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', showNavigation);
      window.removeEventListener('keydown', showNavigation);
      window.removeEventListener('scroll', showNavigation);
      window.removeEventListener('pageshow', showNavigation);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '/#hero' },
    { name: 'About Us', href: '/#about' },
    { name: 'Services', href: '/#services' },
    { name: 'Students', href: '/#student-support' },
    { name: 'Why Us', href: '/#why-us' },
    { name: 'Projects', href: '/#products' },
    { name: 'Impact', href: '/#impact' },
    { name: 'FAQ', href: '/#faq' },
    { name: 'Start Project', href: '/#cta' },
    { name: 'Contact Us', href: '/#contact' },
  ];

  const handleSectionClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (
      event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    event.preventDefault();
    setMobileMenuOpen(false);
    navigateToSection(href.slice(href.indexOf('#') + 1));
  };

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="mobile-menu-backdrop"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <header
        ref={headerRef}
        className={`premium-header fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${!navEntered ? 'hero-nav-enter' : ''} ${navHidden ? 'nav-is-hidden' : ''} ${
          scrolled ? 'glass-nav py-3 shadow-lg' : 'bg-transparent py-5'
        }`}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setNavEntered(true);
      }}
      onPointerEnter={() => setNavHidden(false)}
      onFocusCapture={() => setNavHidden(false)}
    >
      <div className="container-custom flex items-center justify-between" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Brand Logo & Name */}
        <a href="/#hero" onClick={event => handleSectionClick(event, '/#hero')} style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
          <div
            style={{
              position: 'relative',
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              overflow: 'hidden',
              border: `2px solid ${colors.primary}`,
              boxShadow: `0 0 15px ${colors.glowPrimary}`,
              background: 'var(--bg-elevated-2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/visuals/pedit-logo-96.webp"
              decoding="async"
              width={96}
              height={96}
              alt="PEDIT Lab Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.5px', color: colors.textPrimary }}>
                PEDIT<span style={{ color: colors.primary }}> LAB</span>
              </span>
            </div>
            <p style={{ fontSize: '0.7rem', color: colors.textSecondary, letterSpacing: '0.5px', margin: 0, marginTop: '-2px' }}>
              Software, Design & Technology
            </p>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav aria-label="Primary" style={{ display: 'none', gap: '18px', alignItems: 'center' }} className="desktop-nav">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={event => handleSectionClick(event, link.href)}
              aria-current={activeSection === link.href.replace('/#', '') ? 'location' : undefined}
              style={{
                color: activeSection === link.href.replace('/#', '') ? colors.primary : colors.textSecondary,
                fontWeight: 600,
                fontSize: '0.92rem',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
                position: 'relative',
                padding: '4px 0',
              }}
            >
              {link.name}
              {activeSection === link.href.replace('/#', '') && (
                <span
                  className="nav-active-underline"
                  style={{
                    position: 'absolute',
                    bottom: '-4px',
                    left: 0,
                    right: 0,
                    height: '2px',
                    borderRadius: '2px',
                    background: colors.primary,
                    boxShadow: `0 0 8px ${colors.primary}`,
                  }}
                />
              )}
            </a>
          ))}
        </nav>

        {/* Theme Toggle & CTA Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Light / Dark Mode Switcher Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Mode"
            title={`Switch to ${mode === 'dark' ? 'Light' : 'Dark'} Mode`}
            style={{
              background: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              border: `1px solid ${colors.borderColor}`,
              color: colors.primary,
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          >
            {mode === 'dark' ? <Sun size={17} color={colors.primary} /> : <Moon size={17} color={colors.primary} />}
          </button>

          {/* Quick Quote CTA Button */}
          <button
            onClick={() => navigateToSection('contact')}
            className="btn-primary desktop-nav"
            style={{
              padding: '10px 20px',
              fontSize: '0.88rem',
            }}
          >
            <span>Let's Talk</span>
            <ArrowRight size={16} />
          </button>

          {/* Mobile Menu Button */}
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            style={{
              background: 'transparent',
              border: 'none',
              color: colors.textPrimary,
              cursor: 'pointer',
              padding: '8px',
              minWidth: '44px',
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="mobile-toggle"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            background: 'var(--bg-elevated-2)',
            borderBottom: `1px solid ${colors.borderColor}`,
            padding: '24px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
          className="mobile-menu"
        >
          <div className="mobile-menu-links">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                aria-current={activeSection === link.href.replace('/#', '') ? 'location' : undefined}
                onClick={event => handleSectionClick(event, link.href)}
                style={{
                  color: colors.textPrimary,
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: activeSection === link.href.replace('/#', '') ? 'color-mix(in srgb, var(--accent-primary) 10%, transparent)' : 'transparent',
                }}
              >
                {link.name}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigateToSection('contact');
            }}
            className="btn-primary mobile-menu-cta"
            style={{ marginTop: '12px', width: '100%', justifyContent: 'center' }}
          >
            <span>Let's Talk</span>
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* Responsive Inline CSS Styles */}
      <style>{`
        @media (min-width: 1400px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 1399px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: flex !important; }
        }
      `}</style>
    </header>
    </>
  );
};

import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Mail, BriefcaseBusiness, GraduationCap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface CallToActionProps {
  onOpenQuote: () => void;
}

export const CallToAction: React.FC<CallToActionProps> = ({ onOpenQuote }) => {
  const { mode } = useTheme();
  const introRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intro = introRef.current;
    const panel = panelRef.current;
    if (!intro || !panel) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    const updateHeading = () => {
      frame = 0;
      if (motion.matches || document.hidden) {
        intro.style.removeProperty('--cta-heading-offset');
        return;
      }

      const height = window.innerHeight;
      const start = height * .98;
      const end = height * .48;
      const progress = Math.max(0, Math.min(1, (start - intro.getBoundingClientRect().top) / (start - end)));
      const eased = progress * progress * (3 - 2 * progress);
      const distance = Math.min(64, Math.max(16, window.innerWidth * .04));
      intro.style.setProperty('--cta-heading-offset', `${(distance * (1 - eased)).toFixed(2)}px`);
    };
    const scheduleHeading = () => {
      if (!frame) frame = requestAnimationFrame(updateHeading);
    };
    const sync = () => {
      panel.dataset.artMoving = String(visible && !document.hidden && !motion.matches);
      scheduleHeading();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(panel);
    window.addEventListener('scroll', scheduleHeading, { passive: true });
    window.addEventListener('resize', scheduleHeading);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    scheduleHeading();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleHeading);
      window.removeEventListener('resize', scheduleHeading);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
      intro.style.removeProperty('--cta-heading-offset');
      delete panel.dataset.artMoving;
    };
  }, []);

  return (
    <section id="cta" className="cta-section premium-section">
      <AnimatedBackground />
      <div className="container-custom">
        <div className="section-intro section-intro-centered cta-intro" ref={introRef}>
          <div className="cta-kicker">
            <Sparkles size={16} aria-hidden="true" />
            <span>START YOUR PROJECT TODAY</span>
          </div>
          <h2>Ready to Build Something Extraordinary?</h2>
          <p>Tell us what you want to build. We will help shape the right solution and next steps.</p>
        </div>

        <div className="glass-card cta-panel" ref={panelRef}>
          <div className="cta-visual" aria-hidden="true">
            <img
              loading="lazy"
              decoding="async"
              src={mode === 'dark' ? '/visuals/innovation-lab-dark.svg' : '/visuals/innovation-lab.svg'}
              width="900"
              height="800"
              alt=""
            />
            <span className="cta-visual-orbit cta-visual-orbit-one" />
            <span className="cta-visual-orbit cta-visual-orbit-two" />
          </div>

          <div className="cta-actions">
            <button type="button" onClick={onOpenQuote} className="btn-primary">
              <span>Contact Us Today</span>
              <Send size={18} aria-hidden="true" />
            </button>
            <a href="mailto:hello@peditlab.com" className="btn-secondary">
              <Mail size={18} aria-hidden="true" />
              <span>hello@peditlab.com</span>
            </a>
            <Link to="/pricing" className="btn-secondary">
              <BriefcaseBusiness size={18} aria-hidden="true" />
              <span>Service Pricing</span>
            </Link>
            <Link to="/pricing?audience=student" className="btn-secondary">
              <GraduationCap size={18} aria-hidden="true" />
              <span>Student Pricing</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

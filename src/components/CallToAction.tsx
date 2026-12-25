import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Send, Mail, BriefcaseBusiness, GraduationCap, Pause, Play } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { envConfig } from '../config/env';

const copy = {
  availability: 'Now booking new projects',
  heading: ['Ready to build your', 'next project?'] as const,
  description: 'Tell us what you need. We will review your idea, suggest the best approach, and send a clear quote within one business day.',
  contact: 'Contact us today',
  email: envConfig.companyEmail,
  service: 'Service pricing',
  student: 'Student pricing',
  live: 'Live',
  copied: 'Email address copied',
};

export function CallToAction({ onOpenQuote }: { onOpenQuote: () => void }) {
  const navigate = useNavigate();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [toast, setToast] = useState(false);
  const [artPaused, setArtPaused] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(copy.email);
      clearTimeout(timer.current);
      setToast(true);
      timer.current = setTimeout(() => setToast(false), 1800);
    } catch {
      /* The mailto link remains available when clipboard permission is denied. */
    }
  }

  return (
    <section id="cta" className="premium-section cta-section">
      <AnimatedBackground />
      <div className="container-custom">
        <div className="project-card shared-section-card" data-user-paused={artPaused} data-moving={artPaused ? 'false' : 'true'}>
          <div className="project-copy">
            <div className="project-content">
              <span className="project-availability section-eyebrow"><i />{copy.availability}</span>
              <h2 className="flow-heading section-title">
                <span className="flow-heading-line section-heading-part section-heading-part--first">{copy.heading[0]}</span>{' '}
                <span className="flow-heading-line section-heading-part section-heading-part--second">{copy.heading[1]}</span>
              </h2>
              <p>{copy.description}</p>
            </div>
            <div
              className="project-actions"
              role="group"
              aria-label="Contact and pricing options"
              onPointerMove={event => {
                const target = (event.target as HTMLElement).closest<HTMLElement>('.project-action');
                if (!target) return;
                const rect = target.getBoundingClientRect();
                target.style.setProperty('--mx', event.clientX - rect.left + 'px');
                target.style.setProperty('--my', event.clientY - rect.top + 'px');
              }}
            >
              <a
                className="project-action project-primary project-action--contact"
                href="#contact"
                onClick={event => {
                  event.preventDefault();
                  onOpenQuote();
                }}
              >
                {copy.contact}
                <Send aria-hidden="true" size={19} />
              </a>
              <a
                className="project-action project-action--service"
                href="#service-pricing"
                onClick={event => {
                  if (!document.getElementById('service-pricing')) {
                    event.preventDefault();
                    navigate('/pricing');
                  }
                }}
              >
                <BriefcaseBusiness aria-hidden="true" size={19} />
                {copy.service}
              </a>
              <a
                className="project-action project-action--email"
                href={'mailto:' + copy.email}
                onClick={copyEmail}
              >
                <Mail aria-hidden="true" size={19} />
                {copy.email}
              </a>
              <a
                className="project-action project-action--student"
                href="#student-pricing"
                onClick={event => {
                  if (!document.getElementById('student-pricing')) {
                    event.preventDefault();
                    navigate('/pricing?audience=student');
                  }
                }}
              >
                <GraduationCap aria-hidden="true" size={20} />
                {copy.student}
              </a>
            </div>
          </div>
          <div className="project-art" role="group" aria-label="Project illustration animation controls">
            <svg viewBox="0 40 440 345" focusable="false" aria-hidden="true">
              <ellipse className="project-shadow" cx="220" cy="275" rx="100" ry="23" fill="var(--color-bg-primary)" opacity=".6" />
              <path d="M70 215 220 130 370 215 220 300Z" fill="var(--color-primary)" fillOpacity=".07" stroke="var(--color-primary)" strokeOpacity=".15" strokeDasharray="3 5" />
              <g className="project-ring"><ellipse cx="220" cy="215" rx="155" ry="75" fill="none" stroke="var(--color-secondary)" strokeOpacity=".3" strokeDasharray="3 6" /></g>
              <g className="project-float">
                {[{ x: 118, y: 230, w: 102, h: 50 }, { x: 148, y: 196, w: 72, h: 36 }, { x: 174, y: 165, w: 46, h: 23 }, { x: 191, y: 112, w: 29, h: 15 }].map((s, i) => (
                  <g className="project-layer" key={i} style={{ animationDelay: i * 160 + 'ms' }}>
                    <path d={`M${s.x} ${s.y}l${s.w} ${-s.h} ${s.w} ${s.h} -${s.w} ${s.h}Z`} fill={i === 3 ? 'var(--color-accent-cyan)' : 'var(--color-primary)'} />
                    <path d={`M${s.x} ${s.y}v${i === 3 ? 36 : 18}l${s.w} ${s.h}v-${i === 3 ? 36 : 18}Z`} fill="var(--color-primary-hover)" />
                    <path d={`M220 ${s.y + s.h}l${s.w} -${s.h}v${i === 3 ? 36 : 18}l-${s.w} ${s.h}Z`} fill="var(--color-secondary)" />
                  </g>
                ))}
              </g>
              {[{ x: 62, y: 89 }, { x: 302, y: 171 }].map((p, i) => (
                <g transform={`translate(${p.x} ${p.y}) skewY(-12)`} key={i}>
                  <g className={`project-code-enter project-code-${i}`}>
                    <g className={`project-code-float project-code-${i}`}>
                      <rect width="78" height="58" rx="7" fill="var(--color-bg-secondary)" stroke="var(--color-border-color)" />
                      {[15, 26, 36, 46].map((y, j) => <path key={y} d={`M12 ${y}h${44 - j * 6}`} stroke={j ? 'var(--color-text-secondary)' : 'var(--color-primary)'} strokeWidth="3" strokeLinecap="round" />)}
                    </g>
                  </g>
                </g>
              ))}
            </svg>
            <span className="project-live"><i />{copy.live}</span>
            <button
              type="button"
              className="project-art-pause"
              aria-label={artPaused ? 'Resume illustration animation' : 'Pause illustration animation'}
              aria-pressed={artPaused}
              onClick={() => setArtPaused(paused => !paused)}
            >
              {artPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </button>
            <span className="project-art-caption">Active Project Architecture Simulation</span>
          </div>
          <div className="project-toast" role="status" aria-live="polite">{toast ? copy.copied : ''}</div>
        </div>
      </div>
    </section>
  );
}
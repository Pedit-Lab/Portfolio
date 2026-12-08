import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, Mail, BriefcaseBusiness, GraduationCap, Clock, Pause, Play } from 'lucide-react';

const copy = {
  badge: 'From idea to launch',
  availability: 'Now booking new projects',
  heading: 'Ready to build your next project?',
  description: 'Tell us what you need. We will review your idea, suggest the best approach, and send a clear quote within one business day.',
  chips: ['Web apps', 'Mobile apps', 'IoT systems', 'Final-year projects'],
  contact: 'Contact us today',
  email: 'hello@peditlab.com',
  service: 'Service pricing',
  student: 'Student pricing',
  note: 'Typical reply within one business day. No obligation.',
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
    } catch { /* The mailto link remains available when clipboard permission is denied. */ }
  }
  return (
    <section id="cta" className="premium-section cta-section">
      <div className="container-custom">
        <div className="project-card" data-user-paused={artPaused}>
          <div className="project-left">
            <span className="project-pill"><Sparkles size={15} aria-hidden="true" />{copy.badge}</span>
            <div className="project-art" role="group" aria-label="Project illustration animation controls">
              <svg viewBox="0 0 440 330" focusable="false" aria-hidden="true">
                <ellipse className="project-shadow" cx="220" cy="275" rx="100" ry="23" fill="#06152c" opacity=".6" />
                <path d="M70 215 220 130 370 215 220 300Z" fill="#38d5f5" fillOpacity=".07" stroke="#38d5f5" strokeOpacity=".15" strokeDasharray="3 5" />
                <g className="project-ring"><ellipse cx="220" cy="215" rx="155" ry="75" fill="none" stroke="#58bbef" strokeOpacity=".3" strokeDasharray="3 6" /></g>
                <g className="project-float">
                  {[{x:118,y:230,w:102,h:50},{x:148,y:196,w:72,h:36},{x:174,y:165,w:46,h:23},{x:191,y:112,w:29,h:15}].map((s,i) => (
                    <g className="project-layer" key={i} style={{ animationDelay: i*160+'ms' }}>
                      <path d={`M${s.x} ${s.y}l${s.w} ${-s.h} ${s.w} ${s.h} -${s.w} ${s.h}Z`} fill={i===3?'#97edff':'#52c7f4'} />
                      <path d={`M${s.x} ${s.y}v${i===3?36:18}l${s.w} ${s.h}v-${i===3?36:18}Z`} fill="#228fce" />
                      <path d={`M220 ${s.y+s.h}l${s.w} -${s.h}v${i===3?36:18}l-${s.w} ${s.h}Z`} fill="#1761a5" />
                    </g>
                  ))}
                </g>
                {[{x:62,y:89},{x:302,y:171}].map((p,i)=>(
                  <g transform={`translate(${p.x} ${p.y}) skewY(-12)`} key={i}>
                    <g className={`project-code-enter project-code-${i}`}>
                      <g className={`project-code-float project-code-${i}`}>
                        <rect width="78" height="58" rx="7" fill="#16365c" stroke="#38729b" />
                        {[15,26,36,46].map((y,j)=><path key={y} d={`M12 ${y}h${44-j*6}`} stroke={j?'#658bb3':'#38d5f5'} strokeWidth="3" strokeLinecap="round" />)}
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
            </div>
            <div className="project-chips">{copy.chips.map(chip=><span key={chip}>{chip}</span>)}</div>
          </div>
          <div className="project-content">
            <span className="project-availability"><i />{copy.availability}</span>
            <h2>{copy.heading}</h2>
            <p>{copy.description}</p>
            <div className="project-actions" onPointerMove={event => {
              const target = (event.target as HTMLElement).closest<HTMLElement>('.project-action');
              if (!target) return;
              const rect = target.getBoundingClientRect();
              target.style.setProperty('--mx', event.clientX-rect.left+'px');
              target.style.setProperty('--my', event.clientY-rect.top+'px');
            }}>
              <a className="project-action project-primary" href="#contact" onClick={event=>{event.preventDefault();onOpenQuote();}}>{copy.contact}<Send aria-hidden="true" size={19}/></a>
              <a className="project-action" href={'mailto:'+copy.email} onClick={copyEmail}><Mail aria-hidden="true" size={19}/>{copy.email}</a>
              <a className="project-action" href="#service-pricing" onClick={event => { if (!document.getElementById("service-pricing")) { event.preventDefault(); navigate("/pricing"); } }}><BriefcaseBusiness aria-hidden="true" size={19}/>{copy.service}</a>
              <a className="project-action" href="#student-pricing" onClick={event => { if (!document.getElementById("student-pricing")) { event.preventDefault(); navigate("/pricing?audience=student"); } }}><GraduationCap aria-hidden="true" size={20}/>{copy.student}</a>
            </div>
            <div className="project-note"><Clock aria-hidden="true" size={17}/>{copy.note}</div>
          </div>
          <div className="project-toast" role="status" aria-live="polite">{toast ? copy.copied : ''}</div>
        </div>
      </div>
    </section>
  );
}

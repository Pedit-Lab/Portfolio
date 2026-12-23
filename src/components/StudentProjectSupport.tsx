import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Brain, CheckCircle2, Cloud, Code2, Cpu, FileText, GraduationCap, Microscope, ShieldCheck, Tag } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

const STUDENTS_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SupportArea {
  icon: React.ReactNode;
  iconTone?: 'emerald';
  title: string;
  text: string;
}

const supportAreas: SupportArea[] = [
  {
    icon: <GraduationCap size={20} aria-hidden="true" />,
    title: 'Topic & Project Planning',
    text: 'Scope, milestones, and a practical roadmap.',
  },
  {
    icon: <Code2 size={20} aria-hidden="true" />,
    title: 'Software Development',
    text: 'Web, mobile, APIs, testing, and debugging.',
  },
  {
    icon: <Brain size={20} aria-hidden="true" />,
    title: 'AI & Data Projects',
    text: 'ML, GenAI, analytics, and model guidance.',
  },
  {
    icon: <Cpu size={20} aria-hidden="true" />,
    title: 'Embedded & IoT',
    text: 'Arduino, ESP32, sensors, and connectivity.',
  },
  {
    icon: <Cloud size={20} aria-hidden="true" />,
    title: 'Cloud & Databases',
    text: 'Architecture, hosting, data, and deployment.',
  },
  {
    icon: <FileText size={20} aria-hidden="true" />,
    title: 'Documentation & Presentation',
    text: 'Clear reports, demos, and presentation coaching.',
  },
  {
    icon: <Microscope size={20} aria-hidden="true" />,
    title: 'Research Support',
    text: 'Literature, methodology, analysis, citations, and research guidance.',
  },
  {
    icon: <ShieldCheck size={20} aria-hidden="true" />,
    iconTone: 'emerald',
    title: 'Mentorship & Guidance',
    text: 'We mentor and guide. Students understand and submit their own academic work.',
  },
];

export const StudentProjectSupport: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { navigateToSection } = useQuickNavigation();
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const checkViewport = () => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        setHasEntered(true);
        observer.disconnect();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(section);
    checkViewport();
    window.addEventListener('pageshow', checkViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener('pageshow', checkViewport);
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
            transition: { duration, delay, ease: STUDENTS_EASE },
          }
      : prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) },
  });
  const revealCard = (index: number) => prefersReducedMotion
    ? {
        initial: false,
        animate: { opacity: 1, y: 0, transition: { duration: 0 } },
      }
    : reveal(index * 0.045, 14, 0.42);
  return (
    <section
      ref={sectionRef}
      id="student-support"
      className="premium-section student-support-section"
    >
      <AnimatedBackground />
      <div className="container-custom">
        <header ref={headerRef} className="about-intro section-header-parallax">
          <motion.div className="about-kicker section-eyebrow">
            <GraduationCap size={14} aria-hidden="true" />
            <span>UNIVERSITY PROJECT SUPPORT</span>
          </motion.div>
          <motion.h2 className="flow-heading section-title" style={{ x: headingX }}>
            <span className="flow-heading-line section-heading-part section-heading-part--first">Build with</span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">Expert Guidance</span>
          </motion.h2>
          <motion.p style={{ x: descriptionX }}>
            Expert guidance for planning, development, testing, documentation, and presentation.
          </motion.p>
        </header>

        <div className="student-support-layout">
          <motion.div className="student-support-visual" {...reveal(0, 14, 0.42, 0.97)}>
            <img
              src="/visuals/university-project-support-900.webp"
              srcSet="/visuals/university-project-support-600.webp 600w, /visuals/university-project-support-900.webp 900w"
              sizes="(max-width: 767px) 0px, 432px"
              alt="University student developing a software and IoT project in an innovation lab"
              loading="lazy"
              decoding="async"
              width="900"
              height="1125"
            />
            <motion.div className="student-visual-caption" {...reveal(0.12, 10, 0.32)}>
              <span><CheckCircle2 size={16} /> Student-friendly guidance</span>
              <strong className={`student-caption-steps${hasEntered ? ' is-animated' : ''}`}>
                {['Learn it.', 'Build it.', 'Present it.'].map((step, i) => (
                  <motion.span
                    key={step}
                    className="student-caption-step"
                    style={{ '--step-index': i } as React.CSSProperties}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={
                      hasEntered
                        ? prefersReducedMotion
                          ? { opacity: 1, transition: { duration: 0.25 } }
                          : {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.42, delay: 0.22 + i * 0.14, ease: STUDENTS_EASE },
                            }
                        : prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12 }
                    }
                  >
                    <span className="student-caption-step-inner">{step}</span>
                  </motion.span>
                ))}
              </strong>
            </motion.div>
          </motion.div>

          <div className="student-support-panel glass-card">
            <div className="student-support-grid">
              {supportAreas.map((area, index) => (
                <motion.div
                  className="student-support-item"
                  key={area.title}
                  {...revealCard(index)}
                  whileHover={prefersReducedMotion ? undefined : { y: -2, transition: { duration: 0.2, ease: 'easeOut' } }}
                >
                  <span className={`student-support-icon${area.iconTone ? ` student-support-icon--${area.iconTone}` : ''}`}>
                    {area.icon}
                  </span>
                  <div className="student-support-card-content">
                    <h3 className="student-support-card-title">{area.title}</h3>
                    <p className="student-support-card-description">{area.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div className="student-support-actions" {...reveal(0.58, 10, 0.32)}>
              <a
                href="/#contact"
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  navigateToSection('contact');
                }}
                className="btn-primary student-support-cta"
              >
                <span>Discuss Your Project</span><ArrowRight size={18} />
              </a>
              <Link to="/pricing?audience=student" className="btn-secondary student-support-cta">
                <Tag size={17} /><span>Student Pricing</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

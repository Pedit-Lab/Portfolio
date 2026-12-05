import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Brain, CheckCircle2, Cloud, Code2, Cpu, FileText, GraduationCap, Microscope, Tag } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { useTheme } from '../context/ThemeContext';

const STUDENTS_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const StudentProjectSupport: React.FC = () => {
  const { colors } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const supportAreas = [
    { icon: <GraduationCap size={20} />, title: 'Topic & Project Planning', text: 'Scope, milestones, and a practical roadmap.' },
    { icon: <Code2 size={20} />, title: 'Software Development', text: 'Web, mobile, APIs, testing, and debugging.' },
    { icon: <Brain size={20} />, title: 'AI & Data Projects', text: 'ML, GenAI, analytics, and model guidance.' },
    { icon: <Cpu size={20} />, title: 'Embedded & IoT', text: 'Arduino, ESP32, sensors, and connectivity.' },
    { icon: <Cloud size={20} />, title: 'Cloud & Databases', text: 'Architecture, hosting, data, and deployment.' },
    { icon: <FileText size={20} />, title: 'Documentation & Presentation', text: 'Clear reports, demos, and presentation coaching.' },
    { icon: <Microscope size={20} />, title: 'Research Support', text: 'Literature, methodology, analysis, citations, and research guidance.' },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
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
    return () => observer.disconnect();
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

  return (
    <section
      ref={sectionRef}
      id="student-support"
      className="premium-section student-support-section"
      style={{ background: colors.bgSecondary }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        <div className="student-support-layout">
          <motion.div className="student-support-visual" {...reveal(0, 14, 0.42, 0.97)}>
            <img
              src="/visuals/university-project-support.webp"
              alt="University student developing a software and IoT project in an innovation lab"
              loading="lazy"
              decoding="async"
              width="1122"
              height="1402"
            />
            <motion.div className="student-visual-caption" {...reveal(0.12, 10, 0.32)}>
              <span><CheckCircle2 size={16} /> Student-friendly guidance</span>
              <strong>Learn it. Build it. Present it.</strong>
            </motion.div>
          </motion.div>

          <div className="student-support-panel glass-card">
            <motion.div className="student-support-kicker" {...reveal(0.06, 10, 0.3)}>
              <GraduationCap size={16} />
              <span>UNIVERSITY PROJECT SUPPORT</span>
            </motion.div>
            <motion.h2 className="flow-heading" {...reveal(0.12, 12, 0.34)}>
              <span className="flow-heading-line">Build Your Project</span>
              <span className="flow-heading-line">With Expert Guidance</span>
            </motion.h2>
            <motion.p className="student-support-intro" {...reveal(0.18, 12, 0.34)}>
              Expert guidance for planning, development, testing, documentation, and presentation.
            </motion.p>

            <div className="student-support-grid">
              {supportAreas.map((area, index) => (
                <motion.div
                  className="student-support-item"
                  key={area.title}
                  {...reveal(0.24 + index * 0.045, 10, 0.3)}
                >
                  <span className="student-support-icon">{area.icon}</span>
                  <div><h3>{area.title}</h3><p>{area.text}</p></div>
                </motion.div>
              ))}
            </div>

            <motion.div className="student-support-note" {...reveal(0.52, 10, 0.32)}>
              <CheckCircle2 size={17} />
              <span>We mentor and guide. Students understand and submit their own academic work.</span>
            </motion.div>

            <motion.div className="student-support-actions" {...reveal(0.58, 10, 0.32)}>
              <a href="#contact" className="btn-primary student-support-cta">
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

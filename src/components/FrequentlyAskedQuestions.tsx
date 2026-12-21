import { useState } from 'react';
import { motion } from 'framer-motion';
import { CircleHelp } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import { useQuickNavigation } from '../hooks/useQuickNavigation';

const questions = [
  {
    question: 'What types of projects does PEDIT Lab build?',
    answer: 'We build web and mobile applications, business software, AI and data solutions, cloud platforms, IoT systems, and user-focused digital experiences. Every project is scoped around the actual problem, timeline, and growth plan.',
  },
  {
    question: 'How is the final project price decided?',
    answer: 'Pricing depends on the selected service, package, features, integrations, delivery time, and support requirements. Our pricing builder gives an initial transparent estimate before we confirm the final scope with you.',
  },
  {
    question: 'Can you support university and final-year projects?',
    answer: 'Yes. Our student service covers topic planning, software, AI and data, embedded and IoT, cloud, documentation, presentations, research guidance, and viva preparation. We mentor students so they understand and submit their own academic work.',
  },
  {
    question: 'Will I own the source code and project files?',
    answer: 'Yes. The agreed source code, designs, documentation, and project deliverables are handed over according to your package and proposal. Any third-party licences or recurring platform costs are clearly identified separately.',
  },
  {
    question: 'How long does a typical project take?',
    answer: 'Small tasks can take a few days, while complete products may take several weeks. After reviewing the scope, we provide milestones and an estimated delivery schedule. Priority delivery can be discussed when capacity allows.',
  },
  {
    question: 'Do you provide deployment and post-launch support?',
    answer: 'Yes. We can help with domains, hosting, cloud deployment, databases, monitoring, backups, maintenance, and future improvements. The exact support period and services are confirmed in the selected package.',
  },
  {
    question: 'Can an existing system be improved instead of rebuilt?',
    answer: 'Absolutely. We can review an existing product, identify performance, usability, security, or architecture issues, and propose a practical improvement plan without replacing parts that already work well.',
  },
  {
    question: 'How do I start a project with PEDIT Lab?',
    answer: 'Choose a service or student package, share your requirements through the contact form or WhatsApp, and we will arrange a short discovery discussion. You will then receive a recommended scope, timeline, and next steps.',
  },
];

export function FrequentlyAskedQuestions() {
  const { colors } = useTheme();
  const { navigateToSection } = useQuickNavigation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();

  return (
    <section id="faq" className="premium-section faq-section" style={{ background: colors.bgPrimary }}>
      <AnimatedBackground />
      <div className="container-custom">
        <div className="faq-layout">
          <header ref={headerRef} className="section-intro section-intro-centered faq-intro section-header-parallax">
            <div className="faq-eyebrow section-eyebrow">
              <CircleHelp
                size={14}
                color={colors.secondaryHover}
                aria-hidden="true"
                style={{ transform: 'translateY(2px)' }}
              />
              <span style={{ color: colors.secondaryHover, textTransform: 'uppercase' }}> Go With Correct Plan</span>
            </div>
            <motion.h2 className="flow-heading section-title" style={{ x: headingX }}>
              <span className="flow-heading-line section-heading-part section-heading-part--first">Frequently asked</span>{' '}
              <span className="flow-heading-line section-heading-part section-heading-part--second">questions</span>
            </motion.h2>
            <motion.p style={{ x: descriptionX }}>
              Clear answers about our process, pricing, delivery, ownership, and student project support.
            </motion.p>
          </header>

          <div className="faq-list" data-show-all={showAllMobile || undefined}>
            {questions.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <article className={`faq-item${isOpen ? ' is-open' : ''}${index >= 6 ? ' faq-item--extra' : ''}`} key={item.question}>
                  <h3 className="faq-item-heading">
                    <button
                      id={`faq-question-${index}`}
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${index}`}
                      onClick={() => setOpenIndex(current => current === index ? null : index)}
                    >
                      <span className="faq-label">{item.question}</span>
                      <span className="faq-icon" aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    className="faq-answer-wrap"
                    id={`faq-answer-${index}`}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    aria-hidden={!isOpen}
                  >
                    <div className="faq-answer"><p>{item.answer}</p></div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="faq-show-all-btn mobile-only"
            aria-expanded={showAllMobile}
            onClick={() => setShowAllMobile((prev) => !prev)}
          >
            {showAllMobile ? 'Show fewer questions' : `Show all ${questions.length} questions`}
          </button>

          <a
            className="faq-contact-link"
            href="/#contact"
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigateToSection('contact');
            }}
          >
            Still have a question? Talk to us
          </a>
        </div>
      </div>
    </section>
  );
}

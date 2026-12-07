import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { envConfig } from '../config/env';
import emailjs from '@emailjs/browser';

export const ContactSection: React.FC = () => {
  const { colors } = useTheme();
  const introRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.entered = 'true';
      observer.disconnect();
    }, { threshold: 0.08 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const intro = introRef.current;
    if (!intro) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (motion.matches || document.hidden) {
        intro.style.removeProperty('--contact-heading-offset');
        return;
      }
      const height = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (height * .98 - intro.getBoundingClientRect().top) / (height * .5)));
      const eased = progress * progress * (3 - 2 * progress);
      const distance = Math.min(64, Math.max(16, window.innerWidth * .04));
      intro.style.setProperty('--contact-heading-offset', (distance * (1 - eased)).toFixed(2) + 'px');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
      intro.style.removeProperty('--contact-heading-offset');
    };
  }, []);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Custom Software Development',
    budget: '$5,000 to $15,000',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');

    if (!envConfig.emailjsServiceId || !envConfig.emailjsTemplateId || !envConfig.emailjsPublicKey) {
      setSubmitting(false);
      setSubmitError('Email service is not configured yet. Please contact us through WhatsApp.');
      return;
    }

    const cleanPhone = formData.phone.replace(/[^\d]/g, '');
    const userWhatsapp = cleanPhone ? `https://wa.me/${cleanPhone}` : 'Not provided';

    try {
      await emailjs.send(
        envConfig.emailjsServiceId,
        envConfig.emailjsTemplateId,
        {
          inquiry_type: 'Website Contact Inquiry',
          user_name: formData.name,
          user_email: formData.email,
          reply_to: formData.email,
          user_phone: formData.phone || 'Not provided',
          user_whatsapp: userWhatsapp,
          service_name: formData.service,
          budget: formData.budget,
          message: formData.message,
          to_email: envConfig.companyEmail,
        },
        envConfig.emailjsPublicKey,
      );

      setSubmitted(true);
      setFormData({
        name: '', email: '', phone: '', service: 'Custom Software Development',
        budget: '$5,000 to $15,000', message: '',
      });
    } catch (error) {
      console.error('Contact email failed:', error);
      setSubmitError('The message could not be sent. Please try again or contact us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="premium-section contact-section"
      style={{
        position: 'relative',
        background: colors.bgPrimary,
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Header */}
        <div className="section-intro section-intro-centered" ref={introRef}>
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
            <MessageSquare size={14} color={colors.primary} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.primary, letterSpacing: '0.5px' }}>
              GET IN TOUCH WITH OUR ENGINEERS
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
            <span className="flow-heading-line">Contact</span>{' '}
            <span className="flow-heading-line">PEDIT Lab</span>
          </h2>

          <p style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6 }}>
            Tell us about your project. Our team will respond within 24 hours.
          </p>
        </div>

        <div className="contact-grid">
          {/* Contact Information & Cards */}
          <div className="contact-info">
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '24px' }}>
              Direct Contact & Headquarters
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
              {/* Email Card */}
              <a
                href={`mailto:${envConfig.companyEmail}`}
                className="glass-card"
                style={{
                  padding: '24px',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  textDecoration: 'none',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '14px',
                    background: 'rgba(0, 240, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Mail size={24} color={colors.primary} />
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.textMuted, display: 'block' }}>
                    OFFICIAL EMAIL
                  </span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: colors.textPrimary }}>
                    {envConfig.companyEmail}
                  </span>
                </div>
              </a>

              {/* Location Card */}
              <div
                className="glass-card"
                style={{
                  padding: '24px',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '14px',
                    background: 'rgba(112, 0, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <MapPin size={24} color={colors.accentPurple} />
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.textMuted, display: 'block' }}>
                    HEADQUARTERS LOCATION
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: colors.textPrimary }}>
                    {envConfig.companyLocation}
                  </span>
                </div>
              </div>

              {/* Phone Card */}
              <a
                href={`https://wa.me/${envConfig.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="glass-card"
                style={{
                  padding: '24px',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  textDecoration: 'none',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '14px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Phone size={24} color={colors.accentEmerald} />
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.textMuted, display: 'block' }}>
                    DIRECT PHONE / WHATSAPP
                  </span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: colors.textPrimary }}>
                    {envConfig.companyPhone}
                  </span>
                </div>
              </a>
            </div>

            {/* Operating SLA Banner */}
            <div
              style={{
                background: colors.bgTertiary,
                border: `1px solid ${colors.borderColor}`,
                padding: '20px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <Clock size={24} color={colors.primary} />
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, color: colors.textPrimary, margin: 0 }}>
                  24-Hour Engineer SLA
                </h5>
                <p style={{ fontSize: '0.78rem', color: colors.textMuted, margin: 0 }}>
                  Project consultations are handled by our software, design, cloud, IoT, and AI specialists.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Interactive Form */}
          <div
            className="glass-card"
            style={{
              padding: '40px',
              borderRadius: '24px',
              border: `1px solid ${colors.borderGlow}`,
            }}
          >
            {submitted ? (
              <div role="status" style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: `2px solid ${colors.accentEmerald}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px auto',
                  }}
                >
                  <CheckCircle2 size={38} color={colors.accentEmerald} />
                </div>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '12px' }}>
                  Message Received!
                </h3>
                <p style={{ fontSize: '0.98rem', color: colors.textSecondary, marginBottom: '28px', lineHeight: 1.6 }}>
                  Thank you for reaching out to PEDIT Lab. An engineering team representative will inspect your request and reply to your email shortly.
                </p>
                <button onClick={() => setSubmitted(false)} className="btn-secondary">
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} aria-busy={submitting}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '4px' }}>
                  Send Us a Project Inquiry
                </h3>

                <div>
                  <label htmlFor="contact-name"
                    style={{
                      display: 'block',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: colors.textPrimary,
                      marginBottom: '8px',
                    }}
                  >
                    Your Full Name *
                  </label>
                  <input
                    type="text" autoComplete="name"
                    required
                    placeholder="e.g. Alex Morgan"
                    className="input-field"
                    id="contact-name" name="name" value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div>
                    <label htmlFor="contact-email"
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: colors.textPrimary,
                        marginBottom: '8px',
                      }}
                    >
                      Email Address *
                    </label>
                    <input
                      type="email" autoComplete="email"
                      required
                      placeholder="alex@company.com"
                      className="input-field"
                      id="contact-email" name="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone"
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: colors.textPrimary,
                        marginBottom: '8px',
                      }}
                    >
                      Phone Number
                    </label>
                    <input
                      type="tel" autoComplete="tel"
                      placeholder="+1 (555) 000-0000"
                      className="input-field"
                      id="contact-phone" name="phone" value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div>
                    <label htmlFor="contact-service"
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: colors.textPrimary,
                        marginBottom: '8px',
                      }}
                    >
                      Service Category
                    </label>
                    <select
                      className="input-field"
                      style={{ cursor: 'pointer' }}
                      id="contact-service" name="service" value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    >
                      <option value="Cloud Infrastructure & Backend Services">Cloud & Backend Dev</option>
                      <option value="Custom Software Development">Software Development</option>
                      <option value="UI/UX & Graphic Design">UI/UX & Graphic Design</option>
                      <option value="IoT & Embedded Systems Engineering">IoT & Hardware Engineering</option>
                      <option value="AI & Machine Learning Integration">AI & ML Models Integration</option>
                      <option value="Product Idea Discussion">Product Idea Discussion</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-budget"
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: colors.textPrimary,
                        marginBottom: '8px',
                      }}
                    >
                      Estimated Budget
                    </label>
                    <select
                      className="input-field"
                      style={{ cursor: 'pointer' }}
                      id="contact-budget" name="budget" value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    >
                      <option value="Under $5,000">Under $5,000</option>
                      <option value="$5,000 to $15,000">$5,000 to $15,000</option>
                      <option value="$15,000 to $50,000">$15,000 to $50,000</option>
                      <option value="$50,000+">$50,000 Enterprise</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message"
                    style={{
                      display: 'block',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: colors.textPrimary,
                      marginBottom: '8px',
                    }}
                  >
                    Project Description & Requirements *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us about your software requirements, design needs, cloud goals, IoT use case, or AI workflow..."
                    className="input-field"
                    style={{ resize: 'vertical' }}
                    id="contact-message" name="message" value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
                >
                  {submitting ? (
                    <span>Sending your inquiry...</span>
                  ) : (
                    <>
                      <span>Submit Inquiry</span>
                      <Send size={18} />
                    </>
                  )}
                </button>
                {submitError && (
                  <p role="alert" style={{ margin: 0, color: '#fb7185', fontSize: '0.8rem', lineHeight: 1.55 }}>
                    {submitError}{' '}
                    <a href={`https://wa.me/${envConfig.whatsappNumber}`} target="_blank" rel="noreferrer" style={{ color: colors.primary, fontWeight: 700 }}>
                      Open WhatsApp
                    </a>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

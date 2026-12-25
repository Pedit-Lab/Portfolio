import { AnimatedBackground } from './AnimatedBackground';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Send, Clock, MessageSquare, Loader2, ChevronDown, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSectionHeaderParallax } from '../hooks/useSectionHeaderParallax';
import { envConfig } from '../config/env';
import gmailIcon from '../assets/social/gmail.png';
import whatsappIcon from '../assets/social/social.png';

const SEND_CHANNELS = [
  { id: 'email' as const, label: 'Email', icon: gmailIcon },
  { id: 'whatsapp' as const, label: 'WhatsApp', icon: whatsappIcon },
];

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  service: '',
  budget: '',
  message: '',
};

type FormDataState = typeof EMPTY_FORM;

function validateInquiry(data: FormDataState): string {
  if (!data.name.trim()) return 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) return 'Please enter a valid email address.';
  if (!data.service) return 'Please select a service category.';
  if (!data.budget) return 'Please select an estimated budget range.';
  if (!data.message.trim()) return 'Please describe your project requirements.';
  return '';
}

export const ContactSection: React.FC = () => {
  const { colors } = useTheme();
  const { ref: headerRef, headingX, descriptionX } = useSectionHeaderParallax();
  const [formData, setFormData] = useState<FormDataState>(EMPTY_FORM);
  const [sendChannel, setSendChannel] = useState<'email' | 'whatsapp'>('email');
  const [channelMenuOpen, setChannelMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sentNotice, setSentNotice] = useState('');
  const [validationError, setValidationError] = useState('');
  const submitTimerRef = useRef<number | null>(null);
  const channelMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!channelMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!channelMenuRef.current?.contains(event.target as Node)) {
        setChannelMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setChannelMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [channelMenuOpen]);

  const activeChannel = SEND_CHANNELS.find((c) => c.id === sendChannel) ?? SEND_CHANNELS[0];

  const whatsappDigits = envConfig.whatsappNumber.replace(/[^\d]/g, '');

  const updateField = (field: keyof FormDataState, value: string) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    if (validationError && !validateInquiry(next)) {
      setValidationError('');
    }
    if (sentNotice) {
      setSentNotice('');
    }
  };

  const { whatsappHref, mailtoHref } = useMemo(() => {
    const lines = [
      'Hello PEDIT Lab,',
      '',
      `Name: ${formData.name.trim()}`,
      `Email: ${formData.email.trim()}`,
      ...(formData.phone.trim() ? [`Phone: ${formData.phone.trim()}`] : []),
      `Service: ${formData.service}`,
      `Budget: ${formData.budget}`,
      '',
      'Project Details:',
      formData.message.trim(),
    ];
    const body = lines.join('\n');
    const subject = `Project Inquiry: ${formData.service} (${formData.name.trim()})`;
    return {
      whatsappHref: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(body)}`,
      mailtoHref: `mailto:${envConfig.companyEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    };
  }, [formData, whatsappDigits]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const error = validateInquiry(formData);
    if (error) {
      setValidationError(error);
      setSentNotice('');
      return;
    }

    setValidationError('');
    setSentNotice('');
    setSubmitting(true);

    if (sendChannel === 'whatsapp') {
      window.open(whatsappHref, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = mailtoHref;
    }

    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
    }
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setSubmitting(false);
      setSentNotice(`Opened ${sendChannel === 'whatsapp' ? 'WhatsApp' : 'Email'} with your inquiry.`);
    }, 400);
  };

  return (
    <section
      id="contact"
      className="premium-section contact-section"
      style={{
        position: 'relative',
      }}
    >
      <AnimatedBackground />
      <div className="container-custom">
        {/* Header */}
        <div ref={headerRef} className="section-intro section-intro-centered section-header-parallax">
          <div
            className="section-eyebrow"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 14px',
              borderRadius: '20px',
              background: `color-mix(in srgb, ${colors.primaryHover} 10%, transparent)`,
              border: `1px solid color-mix(in srgb, ${colors.primaryHover} 30%, transparent)`,
              marginBottom: '16px',
            }}
          >
            <MessageSquare size={14} color={colors.primaryHover} />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: colors.primaryHover, letterSpacing: '0.5px' }}>
              GET IN TOUCH WITH OUR ENGINEERS
            </span>
          </div>

          <motion.h2
            className="flow-heading section-title"
            style={{
              fontSize: 'clamp(2.2rem, 4vw, 3rem)',
              fontWeight: 800,
              color: colors.textPrimary,
              marginBottom: '16px',
              x: headingX,
            }}
          >
            <span className="flow-heading-line section-heading-part section-heading-part--first">Contact</span>{' '}
            <span className="flow-heading-line section-heading-part section-heading-part--second">PEDIT Lab</span>
          </motion.h2>

          <motion.p style={{ fontSize: '1.05rem', color: colors.textSecondary, lineHeight: 1.6, x: descriptionX }}>
            Tell us about your project. Our team will respond within 24 hours.
          </motion.p>
        </div>

        <div className="contact-grid">
          {/* Contact Information & Cards */}
          <div className="contact-info glass-card shared-section-card">
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: colors.textPrimary, marginBottom: '24px' }}>
              Direct Contact & Headquarters
            </h3>

            <div className="contact-methods">
              {/* Email Card */}
              <a
                href={`mailto:${envConfig.companyEmail}`}
                className="glass-card shared-section-card"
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
                    background: `color-mix(in srgb, ${colors.primary} 10%, transparent)`,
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
                className="glass-card shared-section-card"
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
                    background: `color-mix(in srgb, ${colors.accentPurple} 10%, transparent)`,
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
                    LOCATION
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: colors.textPrimary }}>
                    {envConfig.companyLocation}
                  </span>
                </div>
              </div>

              {/* Phone Card */}
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noreferrer"
                className="glass-card shared-section-card"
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
                    background: `color-mix(in srgb, ${colors.accentEmerald} 10%, transparent)`,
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
                    PHONE
                  </span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 700, color: colors.textPrimary }}>
                    {envConfig.companyPhone}
                  </span>
                </div>
              </a>
              {/* Operating SLA Banner */}
              <div
                className="glass-card shared-section-card contact-sla-card"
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
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: colors.textPrimary, margin: 0 }}>
                    24-Hour Response Target
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: colors.textMuted, margin: 0 }}>
                    Project consultations are handled by our software, design, cloud, IoT, and AI specialists.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Interactive Form */}
          <div
            className="glass-card shared-section-card"
            style={{
              padding: '40px',
              borderRadius: '24px',
              border: `1px solid ${colors.borderGlow}`,
            }}
          >
            <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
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
                  Your Full Name
                </label>
                <input
                  type="text" autoComplete="name"
                  required
                  aria-invalid={Boolean(validationError && !formData.name.trim())}
                  aria-describedby={validationError && !formData.name.trim() ? 'contact-validation-error' : undefined}
                  placeholder="e.g. Alex Morgan"
                  className="input-field"
                  id="contact-name" name="name" value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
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
                    Email Address
                  </label>
                  <input
                    type="email" autoComplete="email"
                    required
                    aria-invalid={Boolean(validationError && !/^\S+@\S+\.\S+$/.test(formData.email.trim()))}
                    aria-describedby={validationError && !/^\S+@\S+\.\S+$/.test(formData.email.trim()) ? 'contact-validation-error' : undefined}
                    placeholder="alex@company.com"
                    className="input-field"
                    id="contact-email" name="email" value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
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
                    placeholder="+947XXXXXXX"
                    className="input-field"
                    id="contact-phone" name="phone" value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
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
                    required
                    aria-invalid={Boolean(validationError && !formData.service)}
                    aria-describedby={validationError && !formData.service ? 'contact-validation-error' : undefined}
                    className="input-field"
                    style={{ cursor: 'pointer', color: formData.service ? colors.textPrimary : colors.textMuted }}
                    id="contact-service" name="service" value={formData.service}
                    onChange={(e) => updateField('service', e.target.value)}
                  >
                    <option value="" disabled style={{ color: colors.textMuted, background: colors.bgSecondary }}>
                      Select a service
                    </option>
                    <option value="Cloud Infrastructure & Backend Services" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>Cloud & Backend Dev</option>
                    <option value="Custom Software Development" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>Software Development</option>
                    <option value="UI/UX & Graphic Design" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>UI/UX & Graphic Design</option>
                    <option value="IoT & Embedded Systems Engineering" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>IoT & Hardware Engineering</option>
                    <option value="AI & Machine Learning Integration" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>AI & ML Models Integration</option>
                    <option value="Product Idea Discussion" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>Product Idea Discussion</option>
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
                    required
                    aria-invalid={Boolean(validationError && !formData.budget)}
                    aria-describedby={validationError && !formData.budget ? 'contact-validation-error' : undefined}
                    className="input-field"
                    style={{ cursor: 'pointer', color: formData.budget ? colors.textPrimary : colors.textMuted }}
                    id="contact-budget" name="budget" value={formData.budget}
                    onChange={(e) => updateField('budget', e.target.value)}
                  >
                    <option value="" disabled style={{ color: colors.textMuted, background: colors.bgSecondary }}>
                      Select budget range
                    </option>
                    <option value="Under LKR 10,000" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>Under LKR 10,000</option>
                    <option value="LKR 10,000 to LKR 25,000" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>LKR 10,000 to LKR 25,000</option>
                    <option value="LKR 25,000 to LKR 50,000" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>LKR 25,000 to LKR 50,000</option>
                    <option value="LKR 50,000+" style={{ color: colors.textPrimary, background: colors.bgSecondary }}>LKR 50,000+</option>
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
                  Project Description & Requirements
                </label>
                <textarea
                  rows={3}
                  required
                  aria-invalid={Boolean(validationError && !formData.message.trim())}
                  aria-describedby={validationError && !formData.message.trim() ? 'contact-validation-error' : undefined}
                  placeholder="Tell us about your requirements and goals"
                  className="input-field"
                  style={{ resize: 'vertical' }}
                  id="contact-message" name="message" value={formData.message}
                  onChange={(e) => updateField('message', e.target.value)}
                />
              </div>

              {validationError && (
                <p id="contact-validation-error" role="alert" className="contact-validation-msg">
                  {validationError}
                </p>
              )}

              <div className="contact-submit-row">
                <div className="contact-channel-dropdown" ref={channelMenuRef}>
                  <button
                    type="button"
                    id="contact-send-via"
                    className={`input-field contact-channel-trigger${channelMenuOpen ? ' is-open' : ''}`}
                    aria-label={`Send inquiry via ${activeChannel.label}`}
                    aria-haspopup="listbox"
                    aria-expanded={channelMenuOpen}
                    onClick={() => setChannelMenuOpen((open) => !open)}
                  >
                    <img src={activeChannel.icon} alt="" width={18} height={18} className="contact-channel-icon" />
                    <span className="contact-channel-label">{activeChannel.label}</span>
                    <ChevronDown size={16} className="contact-channel-arrow" aria-hidden="true" />
                  </button>

                  {channelMenuOpen && (
                    <div
                      className="contact-channel-menu"
                      role="listbox"
                      aria-label="Choose send channel"
                    >
                      {SEND_CHANNELS.map((channel) => {
                        const selected = channel.id === sendChannel;
                        return (
                          <button
                            key={channel.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={`contact-channel-option${selected ? ' is-selected' : ''}`}
                            onClick={() => {
                              setSendChannel(channel.id);
                              setChannelMenuOpen(false);
                            }}
                          >
                            <img src={channel.icon} alt="" width={18} height={18} className="contact-channel-icon" />
                            <span>{channel.label}</span>
                            {selected && <Check size={14} className="contact-channel-check" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary contact-submit-btn"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="contact-submit-spinner" aria-hidden="true" />
                      <span>Preparing...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Inquiry</span>
                      <Send size={18} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              {sentNotice && (
                <p role="status" className="contact-send-notice">
                  {sentNotice}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

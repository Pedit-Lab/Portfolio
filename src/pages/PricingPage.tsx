import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link, useNavigationType } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  History,
  Link2,
  Mail,
  Phone,
  Plus,
  Trash2,
  UploadCloud,
  User,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Navbar } from '../components/Navbar';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { Footer } from '../components/Footer';
import { useQuickNavigation } from '../hooks/useQuickNavigation';
import { SERVICES, STUDENT_SERVICES, calcBill, formatLKR, formatDays, formatAddonDays, getIncludedQty, CATEGORIES, STUDENT_CATEGORIES } from '../data/pricing';
import type { Plan } from '../data/pricing';
import './PricingPage.css';
import { envConfig } from '../config/env';
import {
  buildOrderMailtoUrl,
  buildOrderWhatsAppUrl,
  buildPlainOrderSummary,
  deleteSavedOrder,
  formatFileSize,
  formatOrderTimestamp,
  loadSavedOrders,
  saveOrderRecord,
  toSavedOrderDocuments,
} from '../utils/orderHistory';
import type { SavedOrderRecord } from '../utils/orderHistory';
import gmailIcon from '../assets/social/gmail.png';
import whatsappIcon from '../assets/social/social.png';

import imgAiml from '../assets/ai.png';
import imgIot from '../assets/iot.png';
import imgDbcloud from '../assets/cloud.png';
import imgDataai from '../assets/data.png';
import imgNetwork from '../assets/network.png';

const imgSoftware = '/visuals/pricing-software.webp';
const MAX_ADDON_QTY = 10;

const formatPlanFeature = (text: string): string =>
  text.replace(/\bai\b/gi, 'AI').replace(/\biot\b/gi, 'IoT');

const SERVICE_IMAGES: Record<string, string> = {
  software: imgSoftware,
  aiml: imgAiml,
  iot: imgIot,
  dbcloud: imgDbcloud,
  dataai: imgDataai,
  network: imgNetwork,
  uiux: '/visuals/service-design-photo.webp',
  'student-planning': imgSoftware,
  'student-software': imgSoftware,
  'student-ai': imgAiml,
  'student-iot': imgIot,
  'student-cloud': imgDbcloud,
  'student-documentation': imgDataai,
  'student-research': imgDataai,
};

const SERVICE_ICON_COMPONENTS: Record<
  string,
  React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>
> = {
  'student-planning': Compass,
  'student-documentation': FileText,
  'student-research': BookOpen,
};

const STEPS = [
  { n: 1, label: 'Select Service' },
  { n: 2, label: 'Plan & Add-ons' },
  { n: 3, label: 'Checkout' },
];

const SEND_CHANNELS = [
  { id: 'email' as const, label: 'Email', icon: gmailIcon },
  { id: 'whatsapp' as const, label: 'WhatsApp', icon: whatsappIcon },
];

type Errors = { name?: string; email?: string; phone?: string; figmaUrl?: string };

type Step = 1 | 2 | 3 | 4;

export default function PricingPage() {
  const [searchParams] = useSearchParams();
  const isStudentPricing = searchParams.get('audience') === 'student';
  const pricingServices = isStudentPricing ? STUDENT_SERVICES : SERVICES;
  const urlService = searchParams.get('service');
  const initialServiceId = pricingServices.some((service) => service.id === urlService) ? urlService : null;

  return <PricingFlow
    key={(isStudentPricing ? 'student:' : 'business:') + (initialServiceId ?? '')}
    isStudentPricing={isStudentPricing}
    initialServiceId={initialServiceId}
  />;
}

function PricingFlow({ isStudentPricing, initialServiceId }: {
  isStudentPricing: boolean;
  initialServiceId: string | null;
}) {
  const { colors } = useTheme();
  const { scrollToTop } = useQuickNavigation();
  const navigationType = useNavigationType();
  const pricingServices = isStudentPricing ? STUDENT_SERVICES : SERVICES;
  const pricingCategories = isStudentPricing ? STUDENT_CATEGORIES : CATEGORIES;

  const [step, setStep] = useState<Step>(initialServiceId ? 2 : 1);
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [planId, setPlanId] = useState('standard');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', notes: '', figmaUrl: '' });
  const [projectDocuments, setProjectDocuments] = useState<File[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [sendChannel, setSendChannel] = useState<'email' | 'whatsapp'>('email');
  const [channelMenuOpen, setChannelMenuOpen] = useState(false);
  const channelMenuRef = useRef<HTMLDivElement>(null);
  const [savedOrders, setSavedOrders] = useState<SavedOrderRecord[]>(() => loadSavedOrders());
  const [ordersOpen, setOrdersOpen] = useState(false);
  const ordersModalRef = useRef<HTMLDivElement>(null);
  const ordersCloseRef = useRef<HTMLButtonElement>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [showAllAddonsMobile, setShowAllAddonsMobile] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  useEffect(() => {
    if (navigationType === 'PUSH') scrollToTop(false);
  }, [navigationType, scrollToTop]);

  const changeStep = (nextStep: Step) => {
    if (nextStep === step) return;
    setStep(nextStep);
    scrollToTop(false);
  };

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

  useEffect(() => {
    if (!ordersOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ordersCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOrdersOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const modal = ordersModalRef.current;
      if (!modal) return;
      const focusable = Array.from(modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [ordersOpen]);

  const service = pricingServices.find((s) => s.id === serviceId) ?? null;
  const plan: Plan | null = service ? service.plans.find((p) => p.id === planId) ?? service.plans[1] : null;
  const bill = useMemo(
    () => (service && plan ? calcBill(service, plan, qtyMap) : null),
    [service, plan, qtyMap]
  );

  // Handlers
  const handleSelectService = (id: string) => {
    if (id !== serviceId) {
      setServiceId(id);
      setPlanId('standard');
      setQtyMap({});
      setShowAllAddonsMobile(false);
      setMobileSummaryOpen(false);
    }
  };

  const handleSelectPlan = (p: Plan) => {
    setPlanId(p.id);
    setQtyMap((prev) => {
      const next: Record<string, number> = {};
      service?.addons.forEach((addon) => {
        const oldIncluded = getIncludedQty(plan, addon.id);
        const newIncluded = getIncludedQty(p, addon.id);
        const current = prev[addon.id] !== undefined ? prev[addon.id] : oldIncluded;
        const extra = Math.max(0, current - oldIncluded);
        next[addon.id] = newIncluded + extra;
      });
      if (next.express && next.express > p.days - 1) {
        next.express = Math.max(p.days - 1, 0);
      }
      return next;
    });
  };

  const changeQty = (addonId: string, delta: number) => {
    if (!plan || !service) return;
    const min = getIncludedQty(plan, addonId);
    const current = qtyMap[addonId] !== undefined ? qtyMap[addonId] : min;
    const max = addonId === 'express' ? Math.max(plan.days - 1, 0) : min + MAX_ADDON_QTY;
    const nextVal = Math.min(max, Math.max(min, current + delta));
    setQtyMap((prev) => ({
      ...prev,
      [addonId]: nextVal,
    }));
  };

  const validate = (): boolean => {
    const e: Errors = {};
    if (!formData.name.trim()) {
      e.name = isStudentPricing
        ? 'Please enter your name and university.'
        : 'Please enter your name or company.';
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) e.email = 'Please enter a valid email address.';
    if (formData.phone.replace(/[^\d]/g, '').length < 9) e.phone = 'Please enter a valid WhatsApp number.';
    if (formData.figmaUrl.trim()) {
      try {
        const url = new URL(formData.figmaUrl.trim());
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol');
      } catch {
        e.figmaUrl = 'Please enter a valid Figma or design URL.';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const getFileKey = (file: File) => `${file.name}::${file.size}::${file.lastModified}`;

  const handleAddDocuments = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    setProjectDocuments((prev) => {
      const existingKeys = new Set(prev.map(getFileKey));
      const next = [...prev];
      for (const file of incoming) {
        const key = getFileKey(file);
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          next.push(file);
        }
      }
      return next;
    });
  };

  const handleRemoveDocument = (targetKey: string) => {
    setProjectDocuments((prev) => prev.filter((file) => getFileKey(file) !== targetKey));
  };

  const handleCopyOrderSummary = async (order: SavedOrderRecord) => {
    const summary = buildPlainOrderSummary(order);
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedOrderId(order.id);
      window.setTimeout(() => {
        setCopiedOrderId((current) => (current === order.id ? null : current));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  };

  const handleDeleteOrder = (id: string) => {
    setSavedOrders(deleteSavedOrder(id));
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!service || !plan || !bill || !validate()) return;

    setIsSubmitting(true);

    const addonLines =
      bill.lines
        .slice(1)
        .map((l) => `- ${l.label} (${formatLKR(l.amount)})`)
        .join('\n') || 'No add-ons selected';

    const ref = 'PL-' + Date.now().toString(36).toUpperCase().slice(-6);
    const docs = toSavedOrderDocuments(projectDocuments);
    const docsSummary = docs.length > 0
      ? docs.map((d) => `${d.name} (${d.sizeLabel})`).join(', ')
      : 'Not provided';

    let emailSent = false;
    if (envConfig.emailjsServiceId && envConfig.emailjsTemplateId && envConfig.emailjsPublicKey) {
      try {
        await emailjs.send(
          envConfig.emailjsServiceId,
          envConfig.emailjsTemplateId,
          {
            order_ref: ref,
            user_name: formData.name,
            user_email: formData.email,
            reply_to: formData.email,
            user_phone: formData.phone,
            user_whatsapp: `https://wa.me/${formData.phone.replace(/[^\d]/g, '')}`,
            to_email: envConfig.companyEmail,
            service_name: service.name,
            package_name: `${plan.name} (${formatLKR(plan.price)})`,
            addons: addonLines,
            total_price: formatLKR(bill.total),
            duration: formatDays(bill.days),
            message: formData.notes || (isStudentPricing ? 'University project support request' : 'Order placed from Pricing Page'),
            figma_link: formData.figmaUrl || 'Not provided',
            document_name: docsSummary,
          },
          envConfig.emailjsPublicKey
        );
        emailSent = true;
      } catch (error) {
        console.error('Email sending failed:', error);
      }
    }

    const audience: 'student' | 'business' = isStudentPricing ? 'student' : 'business';
    const messageInput = {
      orderRef: ref,
      audience,
      serviceName: service.name,
      planName: plan.name,
      planPrice: plan.price,
      lines: bill.lines,
      total: bill.total,
      days: bill.days,
      clientName: formData.name.trim(),
      clientEmail: formData.email.trim(),
      clientPhone: formData.phone.trim(),
      notes: formData.notes.trim(),
      figmaUrl: formData.figmaUrl.trim(),
      documents: docs,
    };

    const waUrl = buildOrderWhatsAppUrl(envConfig.whatsappNumber, messageInput);
    const mailUrl = buildOrderMailtoUrl(envConfig.companyEmail, messageInput);

    const deliveryChannel: SavedOrderRecord['deliveryChannel'] =
      sendChannel === 'email'
        ? 'Email'
        : emailSent
          ? 'WhatsApp + Email'
          : 'WhatsApp';

    const record: SavedOrderRecord = {
      id: ref,
      createdAt: new Date().toISOString(),
      audience,
      serviceId: service.id,
      serviceName: service.name,
      planId: plan.id,
      planName: plan.name,
      planPrice: plan.price,
      lines: bill.lines,
      total: bill.total,
      days: bill.days,
      clientName: messageInput.clientName,
      clientEmail: messageInput.clientEmail,
      clientPhone: messageInput.clientPhone,
      notes: messageInput.notes,
      figmaUrl: messageInput.figmaUrl,
      documents: docs,
      deliveryChannel,
      whatsappUrl: waUrl,
      mailtoUrl: mailUrl,
    };

    setSavedOrders(saveOrderRecord(record));
    setOrderRef(ref);
    setWhatsappUrl(waUrl);
    setMailtoUrl(mailUrl);
    setIsSubmitting(false);
    changeStep(4);

    if (sendChannel === 'whatsapp') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = mailUrl;
    }
  };

  const startNewOrder = () => {
    changeStep(1);
    setServiceId(null);
    setPlanId('standard');
    setQtyMap({});
    setFormData({ name: '', email: '', phone: '', notes: '', figmaUrl: '' });
    setProjectDocuments([]);
    setErrors({});
    setOrderRef('');
    setWhatsappUrl('');
    setMailtoUrl('');
    setSendChannel('email');
    setChannelMenuOpen(false);
    setShowAllAddonsMobile(false);
    setMobileSummaryOpen(false);
  };

  // Reusable components
  const renderStepper = () => (
    <div className="wz-stepper" aria-label="Order progress">
      {STEPS.map((s, i) => {
        const done = step > s.n;
        const active = step === s.n;
        const clickable = done && step !== 4 && !isSubmitting;
        return (
          <React.Fragment key={s.n}>
            <button
              type="button"
              className={`wz-step ${active ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => clickable && changeStep(s.n as 1 | 2 | 3)}
              disabled={!clickable}
              aria-current={active ? 'step' : undefined}
            >
              <span className="wz-step-circle">{done ? <Check size={14} aria-hidden="true" /> : s.n}</span>
              <span className="wz-step-label">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && <span className={`wz-step-line ${step > s.n ? 'done' : ''}`} />}
          </React.Fragment>
        );
      })}
    </div>
  );

  const renderOrderSummary = () =>
    service && plan && bill ? (
      <div className="glass-card wz-panel wz-summary-card">
        <h3 className="wz-title">Order Summary</h3>

        <div className="wz-sum-service">
          <img src={SERVICE_IMAGES[service.id]} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
          <div>
            <div style={{ fontWeight: 700, color: colors.textPrimary, fontSize: '0.95rem' }}>{service.name}</div>
            <div style={{ fontSize: '0.78rem', color: colors.textSecondary }}>{plan.name} plan</div>
          </div>
        </div>

        <div className="wz-sum-lines">
          {bill.lines.map((l, i) => (
            <div key={i} className="wz-sum-row">
              <span>{l.label}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{formatLKR(l.amount)}</span>
            </div>
          ))}
          {bill.lines.length === 1 && (
            <div style={{ fontSize: '0.78rem', color: colors.textMuted }}>No add-ons selected</div>
          )}
        </div>

        <div className="wz-sum-total">
          <div className="wz-sum-row" style={{ marginBottom: 6 }}>
            <span>Estimated delivery</span>
            <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Clock size={14} aria-hidden="true" />
              {formatDays(bill.days)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: colors.textPrimary }}>Total</span>
            <span style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-1px', color: colors.textPrimary }}>
              {formatLKR(bill.total)}
            </span>
          </div>
        </div>
      </div>
    ) : null;

  const renderCheckoutSummary = () =>
    service && plan && bill ? (
      <div className="glass-card wz-panel wz-checkout-summary-card">
        <h3 className="wz-title">Order Summary</h3>

        <div className="wz-sum-service">
          <img src={SERVICE_IMAGES[service.id]} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
          <div>
            <div style={{ fontWeight: 700, color: colors.textPrimary, fontSize: '0.95rem' }}>{service.name}</div>
            <div style={{ fontSize: '0.78rem', color: colors.textSecondary }}>{plan.name} plan</div>
          </div>
        </div>

        <div className="wz-sum-grid" role="region" aria-label="Order line items">
          <div className="wz-sum-grid-row wz-sum-grid-head">
            <span>Item</span>
            <span className="wz-col-delivery">Delivery</span>
            <span>Price</span>
          </div>
          <div className="wz-sum-grid-body">
            {bill.lines.map((l, i) => (
              <div key={i} className="wz-sum-grid-row wz-sum-grid-item">
                <span>{l.label}</span>
                <span className="wz-col-delivery">{formatDays(l.days)}</span>
                <span>{formatLKR(l.amount)}</span>
              </div>
            ))}
          </div>
          <div className="wz-sum-grid-row wz-sum-grid-total">
            <span>Estimated Total</span>
            <span className="wz-col-delivery">{formatDays(bill.days)}</span>
            <span>{formatLKR(bill.total)}</span>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <div className="restored-portfolio" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar activeSection="pricing" fastReveal />

      

      <main
        id="main"
        className={`premium-section pricing-page-main${step === 1 ? ' pricing-page-main--step1' : ''}${step === 2 ? ' pricing-page-main--step2' : ''}${step === 3 ? ' pricing-page-main--step3' : ''}`}
        style={{ flex: 1 }}
      >
        <AnimatedBackground />
        <div className="container-custom">
          <div className="wz-top-nav">
            <Link
              className="wz-return-link"
              to={isStudentPricing ? '/#student-support' : '/#services'}
              replace
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Back to {isStudentPricing ? 'Student Support' : 'Services'}
            </Link>
            <button
              type="button"
              className="wz-orders-trigger"
              onClick={() => setOrdersOpen(true)}
            >
              <History size={14} aria-hidden="true" />
              <span>My Orders</span>
              {savedOrders.length > 0 && (
                <span className="wz-orders-count">{savedOrders.length}</span>
              )}
            </button>
          </div>
          <div className="wz-header-row">
            <div className="wz-head">
              <h1>{isStudentPricing ? 'University project support' : 'Service packages'}</h1>
              <p>{isStudentPricing
                ? 'Choose the academic support you need and build a student-friendly guidance package.'
                : 'Build your package by selecting the services you need.'}</p>
            </div>
            {step <= 3 && renderStepper()}
          </div>

          {/* STEP 1: SELECT SERVICE */}
          {step === 1 && (
            <div key="step1" className="wz-view">
              <div className={`wz-services${pricingServices.length === 7 ? ' wz-services--seven' : ''}`}>
                {pricingServices.map((s, index) => {
                  const selected = serviceId === s.id;
                  const IconComponent = SERVICE_ICON_COMPONENTS[s.id];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`glass-card wz-service ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelectService(s.id)}
                      aria-pressed={selected}
                    >
                      {selected && <span className="wz-check"><Check size={14} aria-hidden="true" /></span>}
                      {IconComponent ? (
                        <span className="wz-service-image wz-service-icon" aria-hidden="true">
                          <IconComponent size={40} strokeWidth={1.65} aria-hidden={true} />
                        </span>
                      ) : (
                        <img
                          className="wz-service-image"
                          src={SERVICE_IMAGES[s.id]}
                          alt=""
                          aria-hidden="true"
                          width={677}
                          height={369}
                          loading={index < 2 ? 'eager' : 'lazy'}
                          fetchPriority={index === 0 ? 'high' : 'auto'}
                          decoding="async"
                        />
                      )}
                      <h3>{s.name}</h3>
                      <ul className="wz-service-tags">
                        {pricingCategories[s.id]?.slice(0, 5).map((cat, idx) => (
                          <li key={idx}>
                            <span className="wz-dot" />
                            <span className="tag-text">{cat.name}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className={`wz-bar wz-bar--step1${service ? '' : ' wz-bar--idle'}`}>
                <div className="wz-bar-selected">
                  <span
                    className={`wz-bar-badge${service ? '' : ' wz-bar-badge--idle'}`}
                    aria-hidden="true"
                  >
                    {service ? <Check size={14} /> : <span className="wz-bar-badge-dot" />}
                  </span>
                  <div className="wz-bar-info">
                    <small>{service ? 'Selected service' : 'Step 1 of 3'}</small>
                    <strong>{service ? service.name : 'Select a service to continue'}</strong>
                  </div>
                </div>
                <div className="wz-bar-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => service && changeStep(2)}
                    disabled={!service}
                    style={{ padding: '12px 28px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    Continue
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: PLAN + ADD-ONS */}
          {step === 2 && service && plan && bill && (
            <div key="step2" className="wz-view">
              <div className="wz-split-layout">
                <div className="wz-split-left">
                  {service.id === 'iot' && (
                    <div className="wz-iot-notice" style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      background: 'rgba(152, 94, 58, 0.12)',
                      border: '1px solid rgba(211, 102, 34, 0.35)',
                      fontSize: '0.85rem',
                      lineHeight: 1.5,
                      color: colors.textPrimary,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px'
                    }}>
                      <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>Hardware Note:</strong> Pricing does not include hardware costs (ESP32, sensors, motors, etc.). Required hardware must be supplied by the client or billed separately.
                      </div>
                    </div>
                  )}
                  <div className="wz-pkg-tabs mobile-only" role="tablist" aria-label="Choose a plan">
                    {service.plans.map((p) => {
                      const isSelected = plan.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          className={`wz-pkg-tab${isSelected ? ' is-selected' : ''}`}
                          onClick={() => handleSelectPlan(p)}
                        >
                          <span>{p.name}</span>
                          <small>{formatLKR(p.price)}</small>
                        </button>
                      );
                    })}
                  </div>
                  <div className="wz-packages">
                    {service.plans.map((p) => {
                      const isSelected = plan.id === p.id;
                      return (
                        <div
                          key={p.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectPlan(p)}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelectPlan(p)}
                          className={`glass-card wz-pkg ${isSelected ? 'selected' : ''}`}
                        >
                          <div className="wz-pkg-head">
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: colors.textPrimary }}>{p.name}</h3>
                            {p.popular && <span className="wz-badge">Popular</span>}
                          </div>
                          <div className="wz-pkg-price" style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-1px', color: colors.textPrimary, marginBottom: '12px' }}>
                            {formatLKR(p.price)}
                          </div>
                          <span className="wz-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={14} aria-hidden="true" />
                            {formatDays(p.days)}
                          </span>

                          <ul className="wz-features">
                            {p.features.map((f, i) => (
                              <li key={i}>
                                <span className="wz-dot" />
                                {formatPlanFeature(f)}
                              </li>
                            ))}
                          </ul>

                          <span
                            className={isSelected ? 'btn-primary' : 'btn-secondary'}
                            style={{ width: '100%', pointerEvents: 'none', padding: '11px', fontSize: '0.85rem', textAlign: 'center' }}
                            aria-hidden="true"
                          >
                            {isSelected ? 'Selected' : 'Select Plan'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="glass-card wz-panel">
                    <h3 className="wz-title">Additional Features</h3>
                    <p className="wz-sub">Optional extras for {service.name}. <span className="mobile-hide">Unit price and extra duration are shown for each item.</span></p>

                    <div className="wz-addons" data-show-all={showAllAddonsMobile || undefined}>
                      {service.addons.map((addon) => {
                        const included = getIncludedQty(plan, addon.id);
                        const qty = qtyMap[addon.id] !== undefined ? qtyMap[addon.id] : included;
                        const min = included;
                        const max = addon.id === 'express' ? Math.max(plan.days - 1, 0) : min + MAX_ADDON_QTY;
                        const extra = Math.max(0, qty - included);
                        const isExtra = extra > 0;

                        return (
                          <div key={addon.id} className={`wz-addon ${isExtra ? 'active' : ''}`}>
                            <div style={{ minWidth: 0 }}>
                              <div className="wz-addon-name">
                                <span>{addon.name}</span>
                                {included > 0 && (
                                  <span className="wz-addon-included-badge">{included} included</span>
                                )}
                                {isExtra && (
                                  <span className="wz-addon-extra-badge">+{extra} extra</span>
                                )}
                              </div>
                              <div className="wz-addon-meta">
                                {formatLKR(addon.price)} per {addon.unit}, {formatAddonDays(addon.days)}
                              </div>
                            </div>
                            <div className="wz-qty">
                              <button
                                type="button"
                                aria-label={`Decrease ${addon.name}`}
                                disabled={qty <= min}
                                onClick={() => changeQty(addon.id, -1)}
                              >
                                −
                              </button>
                              <span style={{ fontWeight: 700 }}>{qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${addon.name}`}
                                disabled={qty >= max}
                                onClick={() => changeQty(addon.id, 1)}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {service.addons.length > 4 && (
                      <button
                        type="button"
                        className="wz-addons-toggle mobile-only"
                        aria-expanded={showAllAddonsMobile}
                        onClick={() => setShowAllAddonsMobile((prev) => !prev)}
                      >
                        {showAllAddonsMobile
                          ? 'Show fewer add-ons'
                          : `Show all ${service.addons.length} add-ons (+${service.addons.length - 4} more)`}
                      </button>
                    )}
                  </div>

                  <div className="wz-mobile-summary-wrap mobile-only">
                    <button
                      type="button"
                      className="wz-mobile-summary-toggle"
                      aria-expanded={mobileSummaryOpen}
                      onClick={() => setMobileSummaryOpen((prev) => !prev)}
                    >
                      <span>{mobileSummaryOpen ? 'Hide Order Breakdown' : 'View Order Breakdown'}</span>
                      <ChevronDown size={16} aria-hidden="true" style={{ transform: mobileSummaryOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>
                    {mobileSummaryOpen && (
                      <div className="wz-mobile-summary-body">
                        {renderOrderSummary()}
                      </div>
                    )}
                  </div>
                </div>
                <aside className="wz-order-summary-side" aria-label="Order summary">
                  {renderOrderSummary()}
                </aside>
              </div>

              <div className="wz-bar">
                <div className="wz-bar-info">
                  <small>
                    {service.name}, {plan.name}, {formatDays(bill.days)}
                  </small>
                  <strong>{formatLKR(bill.total)}</strong>
                </div>
                <div className="wz-bar-actions">
                  <button className="btn-secondary" onClick={() => changeStep(1)} style={{ padding: '12px 22px', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ArrowLeft size={15} aria-hidden="true" />
                    Back
                  </button>
                  <button className="btn-primary" onClick={() => changeStep(3)} style={{ padding: '12px 28px', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    Continue
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CHECKOUT */}
          {step === 3 && service && plan && bill && (
            <div key="step3" className="wz-view">
              <div className="wz-checkout-layout">
                <form id="checkout-form" onSubmit={handleSubmit} noValidate className="glass-card wz-panel wz-details-card">
                  <div className="wz-details-head">
                    <div>
                      <h3 className="wz-title">Your Details</h3>
                      <p className="wz-sub">Send your project request via Email or WhatsApp.</p>
                    </div>
                    <span className="wz-required-legend">
                      <span className="wz-req">*</span> Required
                    </span>
                  </div>

                  <div className="wz-form-grid">
                    <div className="wz-field">
                      <label className="wz-label" htmlFor="co-name">
                        <span>
                          {isStudentPricing ? 'Name and University' : 'Name / Company'} <span className="wz-req">*</span>
                        </span>
                      </label>
                      <div className="wz-input-wrap">
                        <span className="wz-input-icon" aria-hidden="true">
                          {isStudentPricing ? <GraduationCap size={15} /> : <User size={15} />}
                        </span>
                        <input
                          id="co-name"
                          type="text"
                          autoComplete="name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'co-name-error' : undefined}
                          placeholder={isStudentPricing
                            ? 'e.g. Kamal Perera, University of Moratuwa'
                            : 'e.g. Kamal Perera, Acme Technologies'}
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className={`input-field wz-input-has-icon ${errors.name ? 'invalid' : ''}`}
                        />
                      </div>
                      {errors.name && <span id="co-name-error" className="wz-error" role="alert">{errors.name}</span>}
                    </div>

                    <div className="wz-field">
                      <label className="wz-label" htmlFor="co-email">
                        <span>
                          Email Address <span className="wz-req">*</span>
                        </span>
                      </label>
                      <div className="wz-input-wrap">
                        <span className="wz-input-icon" aria-hidden="true">
                          <Mail size={15} />
                        </span>
                        <input
                          id="co-email"
                          type="email"
                          autoComplete="email"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'co-email-error' : undefined}
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className={`input-field wz-input-has-icon ${errors.email ? 'invalid' : ''}`}
                        />
                      </div>
                      {errors.email && <span id="co-email-error" className="wz-error" role="alert">{errors.email}</span>}
                    </div>

                    <div className="wz-field">
                      <label className="wz-label" htmlFor="co-phone">
                        <span>
                          WhatsApp Number <span className="wz-req">*</span>
                        </span>
                      </label>
                      <div className="wz-input-wrap">
                        <span className="wz-input-icon" aria-hidden="true">
                          <Phone size={15} />
                        </span>
                        <input
                          id="co-phone"
                          type="tel"
                          autoComplete="tel"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'co-phone-error' : undefined}
                          placeholder="+94 7X XXX XXXX"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className={`input-field wz-input-has-icon ${errors.phone ? 'invalid' : ''}`}
                        />
                      </div>
                      {errors.phone && <span id="co-phone-error" className="wz-error" role="alert">{errors.phone}</span>}
                    </div>

                    <div className="wz-field">
                      <label className="wz-label" htmlFor="co-figma">
                        <span>Figma or design link</span>
                        <span className="wz-optional-tag">Optional</span>
                      </label>
                      <div className="wz-input-wrap">
                        <span className="wz-input-icon" aria-hidden="true">
                          <Link2 size={15} />
                        </span>
                        <input
                          id="co-figma"
                          type="url"
                          autoComplete="url"
                          aria-invalid={Boolean(errors.figmaUrl)}
                          aria-describedby={errors.figmaUrl ? 'co-figma-error' : undefined}
                          placeholder="https://www.figma.com/design/..."
                          value={formData.figmaUrl}
                          onChange={(e) => setFormData({ ...formData, figmaUrl: e.target.value })}
                          className={`input-field wz-input-has-icon ${errors.figmaUrl ? 'invalid' : ''}`}
                        />
                      </div>
                      {errors.figmaUrl && <span id="co-figma-error" className="wz-error" role="alert">{errors.figmaUrl}</span>}
                    </div>

                    <div className="wz-field wz-field--stretch">
                      <label className="wz-label" htmlFor="co-notes">
                        <span>Project brief / requirements</span>
                        <span className="wz-optional-tag">Optional</span>
                      </label>
                      <textarea
                        id="co-notes"
                        placeholder={isStudentPricing
                          ? 'Describe the topic, university requirements, deadline, existing work, and expected outcome...'
                          : 'Describe the business need, required features, deadline, existing system, and expected outcome...'}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="input-field area"
                      />
                    </div>

                    <div className="wz-field wz-field--stretch">
                      <label className="wz-label" htmlFor="co-document">
                        <span>Supporting documents</span>
                        <span className="wz-optional-tag">Optional</span>
                      </label>
                      <input
                        ref={fileInputRef}
                        id="co-document"
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                        className="sr-only"
                        onChange={(e) => {
                          handleAddDocuments(e.target.files);
                          e.target.value = '';
                        }}
                      />
                      <div
                        className={`wz-dropzone${isDraggingFiles ? ' is-dragging' : ''}${projectDocuments.length > 0 ? ' has-files' : ''}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (!isDraggingFiles) setIsDraggingFiles(true);
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                            setIsDraggingFiles(false);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingFiles(false);
                          handleAddDocuments(e.dataTransfer.files);
                        }}
                      >
                        {projectDocuments.length === 0 ? (
                          <button
                            type="button"
                            className="wz-dropzone-empty"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <span className="wz-dropzone-icon" aria-hidden="true">
                              <UploadCloud size={18} />
                            </span>
                            <span className="wz-dropzone-title">
                              Drop files here or <span className="wz-dropzone-browse">browse</span>
                            </span>
                            <span className="wz-dropzone-hint">
                              PDF, DOC, DOCX, TXT &middot; Checklist added to {sendChannel === 'email' ? 'email' : 'WhatsApp'}
                            </span>
                          </button>
                        ) : (
                          <div className="wz-dropzone-files" aria-live="polite">
                            <ul className="wz-dropzone-list">
                              {projectDocuments.map((file) => {
                                const key = getFileKey(file);
                                return (
                                  <li key={key} className="wz-dropzone-pill">
                                    <FileText size={14} aria-hidden="true" className="wz-file-item-icon" />
                                    <span className="wz-file-item-name" title={file.name}>{file.name}</span>
                                    <span className="wz-file-item-size">{formatFileSize(file.size)}</span>
                                    <button
                                      type="button"
                                      className="wz-file-remove"
                                      aria-label={`Remove ${file.name}`}
                                      onClick={() => handleRemoveDocument(key)}
                                    >
                                      <X size={13} aria-hidden="true" />
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                            <button
                              type="button"
                              className="wz-dropzone-add"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              <Plus size={13} aria-hidden="true" />
                              <span>Add file</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </form>

                <aside className="wz-checkout-summary-side" aria-label="Order summary">
                  {renderCheckoutSummary()}
                </aside>
              </div>

              <div className="wz-bar wz-bar--step3">
                <div className="wz-bar-info">
                  <small>Total ({formatDays(bill.days)})</small>
                  <strong>{formatLKR(bill.total)}</strong>
                </div>
                <div className="wz-bar-actions wz-bar-actions--checkout">
                  <button className="btn-secondary" type="button" onClick={() => changeStep(2)} disabled={isSubmitting} style={{ padding: '12px 22px', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ArrowLeft size={15} aria-hidden="true" />
                    Back
                  </button>
                  <div className="wz-checkout-submit-group">
                    <div className="contact-channel-dropdown wz-channel-dropdown" ref={channelMenuRef}>
                      <button
                        type="button"
                        id="order-send-via"
                        className={`input-field contact-channel-trigger wz-channel-trigger${channelMenuOpen ? ' is-open' : ''}`}
                        aria-label={`Send order via ${activeChannel.label}`}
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
                          className="contact-channel-menu wz-channel-menu"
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
                    <button className="btn-primary wz-checkout-submit-btn" type="submit" form="checkout-form" disabled={isSubmitting} style={{ padding: '12px 24px' }}>
                      {isSubmitting ? 'Processing...' : 'Place Order'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUCCESS */}
          {step === 4 && service && plan && bill && (
            <div key="step4" className="wz-view">
              <div className="glass-card wz-success">
                <div className="wz-success-icon"><Check size={28} aria-hidden="true" /></div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 8px', color: colors.textPrimary }}>Order Request Sent!</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: colors.textSecondary, margin: '0 0 20px' }}>
                  Thanks, {formData.name}. We will contact you via {sendChannel === 'email' ? 'Email' : 'WhatsApp'} shortly to confirm the details.
                </p>

                <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 4, padding: '12px 22px', borderRadius: 14, background: 'color-mix(in srgb, var(--color-primary) 14%, transparent)', marginBottom: 24 }}>
                  <small style={{ color: colors.textSecondary }}>Order reference</small>
                  <strong style={{ fontSize: '1.2rem', letterSpacing: 1, color: colors.textPrimary }}>{orderRef}</strong>
                  <small style={{ color: colors.textSecondary }}>
                    {service.name}, {plan.name}, {formatDays(bill.days)}, {formatLKR(bill.total)}
                  </small>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {sendChannel === 'email' ? (
                    <a className="btn-primary" href={mailtoUrl} style={{ padding: '12px 24px', textDecoration: 'none' }}>
                      Open Email again
                    </a>
                  ) : (
                    <a className="btn-primary" href={whatsappUrl} target="_blank" rel="noreferrer" style={{ padding: '12px 24px', textDecoration: 'none' }}>
                      Open WhatsApp again
                    </a>
                  )}
                  <button type="button" className="btn-secondary" onClick={() => setOrdersOpen(true)} style={{ padding: '12px 24px' }}>
                    View My Orders
                  </button>
                  <button className="btn-secondary" onClick={startNewOrder} style={{ padding: '12px 24px' }}>
                    Start a new order
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {ordersOpen && (
        <div
          className="detail-modal-backdrop wz-orders-backdrop"
          onClick={() => setOrdersOpen(false)}
          role="presentation"
        >
          <div
            ref={ordersModalRef}
            className="glass-modal wz-orders-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wz-orders-title"
          >
            <div className="wz-orders-header">
              <div>
                <div className="wz-orders-title-row">
                  <h3 id="wz-orders-title">My Orders</h3>
                  <span className="wz-orders-badge">{savedOrders.length}</span>
                </div>
                <p className="wz-orders-note">Orders are saved locally on this browser.</p>
              </div>
              <button
                ref={ordersCloseRef}
                type="button"
                className="wz-orders-close"
                aria-label="Close My Orders"
                onClick={() => setOrdersOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="wz-orders-body">
              {savedOrders.length === 0 ? (
                <div className="wz-orders-empty">
                  <History size={28} aria-hidden="true" />
                  <h4>No saved orders yet</h4>
                  <p>Submitted project support requests and service orders appear here so you can review details or reopen WhatsApp anytime.</p>
                </div>
              ) : (
                <div className="wz-orders-list">
                  {savedOrders.map((order) => {
                    const msgInput = {
                      orderRef: order.id,
                      audience: order.audience,
                      serviceName: order.serviceName,
                      planName: order.planName,
                      planPrice: order.planPrice,
                      lines: order.lines,
                      total: order.total,
                      days: order.days,
                      clientName: order.clientName,
                      clientEmail: order.clientEmail,
                      clientPhone: order.clientPhone,
                      notes: order.notes,
                      figmaUrl: order.figmaUrl,
                      documents: order.documents,
                    };
                    const waHref = order.whatsappUrl || buildOrderWhatsAppUrl(envConfig.whatsappNumber, msgInput);
                    const mailHref = order.mailtoUrl || buildOrderMailtoUrl(envConfig.companyEmail, msgInput);

                    return (
                      <article key={order.id} className="wz-order-card">
                        <div className="wz-order-card-top">
                          <div className="wz-order-id-wrap">
                            <span className="wz-order-ref">{order.id}</span>
                            <span className="wz-order-audience">
                              {order.audience === 'student' ? 'University Support' : 'Service Package'}
                            </span>
                          </div>
                          <span className="wz-order-date">{formatOrderTimestamp(order.createdAt)}</span>
                        </div>

                        <div className="wz-order-main">
                          <div>
                            <h4>{order.serviceName}</h4>
                            <p className="wz-order-plan">
                              {order.planName} plan, {formatDays(order.days)}, {order.deliveryChannel}
                            </p>
                          </div>
                          <div className="wz-order-total">{formatLKR(order.total)}</div>
                        </div>

                        <div className="wz-order-meta-grid">
                          <div>
                            <small>Client</small>
                            <span>{order.clientName}</span>
                          </div>
                          <div>
                            <small>Contact</small>
                            <span>{order.clientPhone}</span>
                          </div>
                        </div>

                        {order.lines.length > 1 && (
                          <div className="wz-order-section">
                            <small>Selected Add-ons</small>
                            <ul className="wz-order-addons">
                              {order.lines.slice(1).map((line, idx) => (
                                <li key={idx}>
                                  <span>{line.label}</span>
                                  <span>{formatLKR(line.amount)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {order.notes && (
                          <div className="wz-order-section">
                            <small>Project Brief</small>
                            <p className="wz-order-notes">{order.notes}</p>
                          </div>
                        )}

                        {order.figmaUrl && (
                          <div className="wz-order-section">
                            <small>Design Link</small>
                            <a href={order.figmaUrl} target="_blank" rel="noreferrer" className="wz-order-link">
                              {order.figmaUrl}
                            </a>
                          </div>
                        )}

                        <div className="wz-order-section">
                          <small>
                            Attached Documents ({order.documents.length})
                          </small>
                          {order.documents.length > 0 ? (
                            <ul className="wz-order-docs">
                              {order.documents.map((doc, idx) => (
                                <li key={`${doc.name}-${idx}`}>
                                  <FileText size={14} aria-hidden="true" />
                                  <span className="wz-order-doc-name">{doc.name}</span>
                                  <span className="wz-order-doc-size">{doc.sizeLabel}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="wz-order-none">No documents attached</p>
                          )}
                        </div>

                        <div className="wz-order-actions">
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary wz-order-btn"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={mailHref}
                            className="btn-secondary wz-order-btn"
                          >
                            <Mail size={14} aria-hidden="true" />
                            <span>Email</span>
                          </a>
                          <button
                            type="button"
                            className="btn-secondary wz-order-btn"
                            onClick={() => handleCopyOrderSummary(order)}
                          >
                            {copiedOrderId === order.id ? (
                              <>
                                <Check size={14} aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} aria-hidden="true" />
                                <span>Copy Summary</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="wz-order-delete"
                            aria-label={`Delete order ${order.id}`}
                            onClick={() => handleDeleteOrder(order.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

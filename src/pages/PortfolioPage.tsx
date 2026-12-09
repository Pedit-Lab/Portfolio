import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { QuickNavigationOverlay } from '../components/QuickNavigationOverlay';
import { Hero } from '../components/Hero';
import { AboutUs } from '../components/AboutUs';
import { Services } from '../components/Services';
import { StudentProjectSupport } from '../components/StudentProjectSupport';
import type { ServiceDetail } from '../components/Services';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { ProductsInnovations } from '../components/ProductsInnovations';
import type { InnovationProduct } from '../components/ProductsInnovations';
import { GlobalImpactStats } from '../components/GlobalImpactStats';
import { CallToAction } from '../components/CallToAction';
import { ContactSection } from '../components/ContactSection';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Footer } from '../components/Footer';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { useVisualMotion } from '../hooks/useVisualMotion';
import { useSectionTransition } from '../hooks/useSectionTransition';
import { useSectionReveals } from '../hooks/useSectionReveals';
import { useQuickNavigation } from '../hooks/useQuickNavigation';
import { ParticleTransition } from '../components/ParticleTransition';
import type { ParticleTransitionHandle } from '../components/ParticleTransition';

export default function PortfolioPage() {
  useVisualMotion();
  useSectionReveals();
  const { startPendingNavigation } = useQuickNavigation();
  const [activeSection, setActiveSection] = useState('hero');
  const particleRef = useRef<ParticleTransitionHandle | null>(null);
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [product, setProduct] = useState<InnovationProduct | null>(null);

  useSectionTransition({ particleRef, activeSection });

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>('.premium-header');
    if (!header) return;

    const updateOffset = () => {
      const top = Number.parseFloat(window.getComputedStyle(header).top);
      const layoutBottom = Number.isFinite(top) ? top + header.offsetHeight : header.offsetHeight;
      document.documentElement.style.setProperty('--section-scroll-offset', `${Math.ceil(layoutBottom)}px`);
    };

    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(header);
    window.addEventListener('resize', updateOffset);
    header.addEventListener('animationend', updateOffset);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateOffset);
      header.removeEventListener('animationend', updateOffset);
      document.documentElement.style.removeProperty('--section-scroll-offset');
    };
  }, []);

  useEffect(() => {
    if (startPendingNavigation()) return;

    const targetId = window.location.hash.slice(1);
    if (!targetId || targetId === 'hero') return;

    const scrollToTarget = () => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    };
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(scrollToTarget));
    return () => window.cancelAnimationFrame(frame);
  }, [startPendingNavigation]);

  const goToContact = () => {
    setService(null);
    setProduct(null);
    window.setTimeout(() => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      document.getElementById('contact')?.scrollIntoView({ behavior, block: 'start' });
      window.history.replaceState(window.history.state, '', '#contact');
    }, 0);
  };

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('.portfolio-main > section[id]')];
    const header = document.querySelector('.premium-header');
    let frame = 0;
    const update = () => {
      frame = 0;
      // Use layout coordinates so entrance transforms cannot change the selected section.
      const headerHeight = header?.getBoundingClientRect().height ?? 80;
      const marker = window.scrollY + Math.max(headerHeight + 32, window.innerHeight * 0.25);
      let current = sections[0]?.id ?? 'hero';
      for (const section of sections) {
        let top = 0;
        let element: HTMLElement | null = section;
        while (element) {
          top += element.offsetTop;
          element = element.offsetParent as HTMLElement | null;
        }
        if (top > marker) break;
        current = section.id;
      }
      setActiveSection(previous => previous === current ? previous : current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(schedule);
    sections.forEach(section => resize.observe(section));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (!service && !product) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setService(null);
        setProduct(null);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [service, product]);

  return <div className="restored-portfolio">
    <a className="skip-link" href="#main">Skip to content</a>
    <ParticleTransition ref={particleRef} />
    <Navbar activeSection={activeSection} />
    <QuickNavigationOverlay />
    <main id="main" className="portfolio-main">
      <Hero onOpenQuote={goToContact} />
      <AboutUs />
      <Services onSelectService={setService} />
      <StudentProjectSupport />
      <WhyChooseUs />
      <ProductsInnovations onOpenProductModal={setProduct} />
      <GlobalImpactStats />
      <FrequentlyAskedQuestions />
      <CallToAction onOpenQuote={goToContact} />
      <ContactSection />
    </main>
    <Footer />
    <ServiceDetailModal service={service} onClose={() => setService(null)} onOpenQuote={goToContact} />
    <ProductDetailModal product={product} onClose={() => setProduct(null)} onOpenQuote={goToContact} />
  </div>;
}

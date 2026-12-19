import { useEffect, useMemo, useRef, useState } from 'react';

function parseCounterValue(value: string) {
  const rawNum = Number(value.replace(/[^\d]/g, ''));
  const rawSuffix = value.replace(/[\d,]/g, '');

  let target = rawNum;
  let suffix = rawSuffix;
  let finalFormatted = value;

  if (!/k/i.test(rawSuffix) && rawNum >= 1000) {
    target = Math.round(rawNum / 1000);
    suffix = `k${rawSuffix}`;
    finalFormatted = `${target}${suffix}`;
  }

  return { target, suffix, finalFormatted };
}

/** Animate the presentation once; the accessible value stays unchanged. */
export function AnimatedCounter({ value, delayMs = 0 }: { value: string; delayMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = useMemo(() => parseCounterValue(value), [value]);
  const [display, setDisplay] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return parsed.finalFormatted;
    }
    return `0${parsed.suffix}`;
  });

  useEffect(() => {
    const element = ref.current;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!element || media.matches) return;

    let frame = 0;
    let delayTimer = 0;
    let started = false;
    const runCount = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1050, 1);
        const eased = 1 - (1 - progress) ** 3;
        const count = Math.round(parsed.target * eased);
        setDisplay(progress === 1 ? parsed.finalFormatted : `${count}${parsed.suffix}`);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const startIfNeeded = (immediate = false) => {
      if (started) return;
      started = true;
      observer.disconnect();
      if (immediate) {
        setDisplay(parsed.finalFormatted);
        return;
      }
      if (delayMs > 0) {
        delayTimer = window.setTimeout(runCount, delayMs);
      } else {
        runCount();
      }
    };

    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        startIfNeeded(false);
      },
      { threshold: 0.01 }
    );
    observer.observe(element);

    const checkViewport = () => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom <= 0) startIfNeeded(true);
      else if (rect.top < window.innerHeight) startIfNeeded(false);
    };
    checkViewport();

    const stop = () => {
      if (!media.matches) return;
      observer.disconnect();
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(frame);
      setDisplay(parsed.finalFormatted);
    };
    media.addEventListener('change', stop);
    window.addEventListener('pageshow', checkViewport);

    return () => {
      observer.disconnect();
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(frame);
      media.removeEventListener('change', stop);
      window.removeEventListener('pageshow', checkViewport);
    };
  }, [parsed, delayMs]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

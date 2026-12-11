import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
  duration?: number;
}

interface SmoothScrollApi {
  lenis: Lenis | null;
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollApi>({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Inertia scrolling with Lenis. Skipped entirely when the visitor prefers reduced motion. */
export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.95 });
    setLenis(instance);
    return () => {
      instance.destroy();
      setLenis(null);
    };
  }, []);

  const scrollTo = useCallback<SmoothScrollApi['scrollTo']>(
    (target, options = {}) => {
      const { offset = 0, immediate = false, duration } = options;
      if (lenis) {
        lenis.scrollTo(target, { offset, immediate, duration, force: true });
        return;
      }
      let top = 0;
      if (typeof target === 'number') top = target;
      else {
        const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (!el) return;
        top = el.getBoundingClientRect().top + window.scrollY;
      }
      window.scrollTo({ top: top + offset, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [lenis],
  );

  const api = useMemo<SmoothScrollApi>(
    () => ({
      lenis,
      scrollTo,
      stop: () => lenis?.stop(),
      start: () => lenis?.start(),
    }),
    [lenis, scrollTo],
  );

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
};

export const useSmoothScroll = () => useContext(SmoothScrollContext);

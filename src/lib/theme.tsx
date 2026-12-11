import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './smoothScroll';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'portfolio-theme';
const BROWSER_COLOR: Record<Theme, string> = { dark: '#10133a', light: '#f3f3f8' };

/** The theme index.html already put on <html> before the first paint. */
export const currentTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

const savedTheme = (): Theme | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

/*
 * Swap the class, then tell canvas-drawn parts (the particles, the warped
 * grid) straight away, so they repaint inside the same frame the theme
 * transition captures.
 */
const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_COLOR[theme]);
  window.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }));
};

interface ThemeApi {
  theme: Theme;
  /** Switch theme. `origin` is where the new theme starts growing from, in viewport pixels. */
  toggle: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeApi>({ theme: 'dark', toggle: () => undefined });

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  // Follow the system setting until the visitor picks a theme themselves.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => {
      if (savedTheme()) return;
      const next: Theme = query.matches ? 'light' : 'dark';
      applyTheme(next);
      setTheme(next);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* Private browsing: the choice just won't be remembered. */
    }
    const commit = () => {
      applyTheme(next);
      flushSync(() => setTheme(next));
    };

    const doc = document as ViewTransitionDocument;
    if (!doc.startViewTransition || prefersReducedMotion()) {
      commit();
      return;
    }

    // The new theme grows in a circle from the toggle until it covers the screen.
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(commit);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 820, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => undefined);
  }, []);

  const api = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={api}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

/** Run `listener` whenever the theme changes, synchronously with the class swap. */
export function useThemeChange(listener: (theme: Theme) => void) {
  useEffect(() => {
    const handler = (e: Event) => listener((e as CustomEvent<Theme>).detail);
    window.addEventListener('themechange', handler);
    return () => window.removeEventListener('themechange', handler);
  }, [listener]);
}

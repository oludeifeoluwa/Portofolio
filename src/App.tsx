import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SmoothScrollProvider, useSmoothScroll } from './lib/smoothScroll';
import { ThemeProvider } from './lib/theme';
import { RiftProvider } from './components/motion/RiftTransition';
import { SelectionBox } from './components/motion/SelectionBox';
import { Nav } from './components/common/Nav';
import { HomePage } from './pages/HomePage';
import { CaseStudyPage } from './pages/CaseStudyPage';

/** Every route change starts at the top, or at the section named in the hash. */
const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    if (!hash) {
      scrollTo(0, { immediate: true });
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const offset = id === 'work' ? 0 : -24;
    // Images, fonts and the dashboards can still move the target after the first
    // jump, so settle on it again whenever the page changes height in the first
    // few seconds, unless the visitor starts scrolling.
    let touched = false;
    const stop = () => (touched = true);
    const jump = () => {
      const el = document.getElementById(id);
      if (el && !touched) scrollTo(el, { immediate: true, offset });
    };
    const timers = [80, 450, 1200].map((ms) => window.setTimeout(jump, ms));
    const resize = new ResizeObserver(jump);
    resize.observe(document.body);
    timers.push(window.setTimeout(() => resize.disconnect(), 6000));
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    window.addEventListener('pointerdown', stop);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      resize.disconnect();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('pointerdown', stop);
    };
  }, [pathname, hash, scrollTo]);

  return null;
};

export const App: React.FC = () => (
  <ThemeProvider>
    <BrowserRouter>
      <SmoothScrollProvider>
        <RiftProvider>
          <ScrollManager />
          <div className="grain relative min-h-screen bg-night text-paper">
            <Nav />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/work/:slug" element={<CaseStudyPage />} />
              <Route path="/work" element={<Navigate to="/#work" replace />} />
              <Route path="/about" element={<Navigate to="/#cv" replace />} />
              <Route path="/experiments" element={<Navigate to="/#builds" replace />} />
              <Route path="/contact" element={<Navigate to="/#contact" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <SelectionBox />
        </RiftProvider>
      </SmoothScrollProvider>
    </BrowserRouter>
  </ThemeProvider>
);

export default App;

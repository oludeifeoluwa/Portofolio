import React, { lazy, Suspense, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RevealHeading } from '../motion/RevealHeading';

const Workbooks = lazy(() => import('./Workbooks'));

/**
 * Walkthrough zoom: a dashboard sits on screen like a monitor across the room.
 * Scrolling walks you into it until it fills the view, then the
 * findings and the live, filterable versions take over.
 */
export const DataSection: React.FC = () => {
  const zoomRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: zoomRef, offset: ['start start', 'end end'] });

  const scale = useTransform(scrollYProgress, [0, 0.8], [0.52, 1.7]);
  const rotateX = useTransform(scrollYProgress, [0, 0.55], [22, 0]);
  const y = useTransform(scrollYProgress, [0, 0.8], ['26%', '0%']);
  const radius = useTransform(scrollYProgress, [0, 0.7], [18, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.45], ['0%', '-60%']);
  const titleOpacity = useTransform(scrollYProgress, [0.05, 0.38], [1, 0]);
  const glare = useTransform(scrollYProgress, [0, 0.6], [0.5, 0]);
  const veil = useTransform(scrollYProgress, [0.78, 1], [0, 1]);

  return (
    <section id="data" aria-labelledby="data-heading" className="relative">
      <div ref={zoomRef} className="relative" style={{ height: '240svh' }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ perspective: '1400px' }}>
          <motion.div className="wrap absolute inset-x-0 top-[14svh] z-10" style={{ y: titleY, opacity: titleOpacity }}>
            <RevealHeading
              id="data-heading"
              text="Spreadsheets, cleaned and explained."
              className="text-paper max-w-[19ch]"
              style={{ fontSize: 'clamp(40px, 6.4vw, 108px)' }}
            />
          </motion.div>

          <div className="absolute inset-0 flex items-center justify-center">
            <motion.figure
              className="relative w-[min(1100px,88vw)] origin-center"
              style={{ scale, rotateX, y, transformStyle: 'preserve-3d' }}
            >
              <motion.div className="relative overflow-hidden border border-rule shadow-[0_60px_120px_-40px_var(--shadow-deep)]" style={{ borderRadius: radius }}>
                <img
                  src="/assets/excel-dashboard-original.png"
                  alt="Supermarket sales dashboard built in Excel, with revenue by product, city, month and payment type"
                  className="block w-full"
                  draggable={false}
                />
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(115deg,#ffffff_0%,transparent_38%)] mix-blend-overlay"
                  style={{ opacity: glare }}
                />
              </motion.div>
              <figcaption className="label mt-4">The supermarket sales dashboard, built in Excel</figcaption>
            </motion.figure>
          </div>

          <motion.div aria-hidden="true" className="absolute inset-0 bg-night pointer-events-none" style={{ opacity: veil }} />
        </div>
      </div>

      {/* Holds roughly the loaded height so the page below doesn't jump. */}
      <Suspense fallback={<div className="min-h-[2300px]" />}>
        <Workbooks />
      </Suspense>
    </section>
  );
};

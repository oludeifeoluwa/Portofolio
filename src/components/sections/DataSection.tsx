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
  const zoomRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: zoomRef, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, (p) => 0.86 + 0.14 * p);

  return (
    <section id="data" aria-labelledby="data-heading" className="relative">
      <div className="panel pt-24 sm:pt-36">
        <div className="wrap">
          <RevealHeading id="data-heading" text="Spreadsheets, cleaned and explained." className="text-paper max-w-[14ch]" />
          <motion.figure ref={zoomRef} className="mx-auto mt-12 max-w-[1000px] sm:mt-20" style={{ scale }}>
            <img
              src="/assets/excel-dashboard-original.png"
              alt="Supermarket sales dashboard built in Excel, with revenue by product, city, month and payment type"
              className="block w-full rounded-[14px] shadow-[0_40px_90px_-50px_var(--shadow-deep)]"
              width={1024}
              height={549}
              draggable={false}
            />
            <figcaption className="label mt-4 text-center">The supermarket sales dashboard, built in Excel</figcaption>
          </motion.figure>
        </div>
      </div>

      {/* Holds roughly the loaded height so the page below doesn't jump. */}
      <Suspense fallback={<div className="panel min-h-[2300px]" />}>
        <Workbooks />
      </Suspense>
    </section>
  );
};

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { BootcampDashboard } from '../home/BootcampDashboard';
import { SupermarketDashboard } from '../home/SupermarketDashboard';
import { RevealHeading } from '../motion/RevealHeading';

const WORKBOOKS = [
  { id: 'bootcamp', name: 'DSN Bootcamp retail', detail: '420 cleaned transactions across five Nigerian markets, in naira' },
  { id: 'supermarket', name: 'Supermarket sales', detail: '1,000 transactions across three branches in Myanmar, in US dollars' },
] as const;

type WorkbookId = (typeof WORKBOOKS)[number]['id'];

/**
 * Walkthrough zoom: a dashboard sits on screen like a monitor across the room.
 * Scrolling walks you into it until it fills the view, then the live,
 * filterable versions take over.
 */
export const DataSection: React.FC = () => {
  const zoomRef = useRef<HTMLDivElement>(null);
  const [workbook, setWorkbook] = useState<WorkbookId>('bootcamp');
  const { scrollYProgress } = useScroll({ target: zoomRef, offset: ['start start', 'end end'] });

  const scale = useTransform(scrollYProgress, [0, 0.8], [0.52, 1.7]);
  const rotateX = useTransform(scrollYProgress, [0, 0.55], [22, 0]);
  const y = useTransform(scrollYProgress, [0, 0.8], ['14%', '0%']);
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
              className="text-paper max-w-[14ch]"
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

      <div className="wrap relative pb-28 sm:pb-40">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-10 sm:mb-14">
          <div className="lg:col-span-7">
            <RevealHeading text="Explore the workbooks" className="text-paper" style={{ fontSize: 'clamp(34px, 4.4vw, 68px)' }} />
            <p className="mt-5 text-haze max-w-[52ch] leading-relaxed">
              Both dashboards run on the cleaned data from the original Excel files. Filter them, search the rows, or download the workbook.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3" role="group" aria-label="Choose a workbook">
            {WORKBOOKS.map((item) => {
              const active = workbook === item.id;
              return (
                <button
                  key={item.id}
                  data-cell
                  data-cell-pad="3"
                  aria-pressed={active}
                  onClick={() => setWorkbook(item.id)}
                  className={`relative text-left px-5 py-4 rounded-[3px] border transition-colors duration-300 cursor-pointer sm:max-w-[250px] ${
                    active ? 'border-accent bg-deep' : 'border-rule hover:border-haze'
                  }`}
                >
                  <span className={`block font-semibold ${active ? 'text-accent' : 'text-paper'}`}>{item.name}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-haze">{item.detail}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={workbook}
            initial={{ opacity: 0, y: 24, clipPath: 'inset(0% 0% 12% 0%)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {workbook === 'bootcamp' ? <BootcampDashboard /> : <SupermarketDashboard />}
          </motion.div>
        </AnimatePresence>

        <a
          data-cell
          className="btn-line mt-8"
          href="https://github.com/oludeifeoluwa/Excel-Dashboards"
          target="_blank"
          rel="noopener noreferrer"
        >
          More Excel dashboards on GitHub
        </a>
      </div>
    </section>
  );
};

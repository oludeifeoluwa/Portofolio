import React, { lazy, Suspense, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BootcampDashboard, BootcampPreset } from '../home/BootcampDashboard';
import { RevealHeading } from '../motion/RevealHeading';
import { useSmoothScroll } from '../../lib/smoothScroll';
import { Findings } from './Findings';

const SupermarketDashboard = lazy(() => import('../home/SupermarketDashboard').then((m) => ({ default: m.SupermarketDashboard })));

const WORKBOOKS = [
  { id: 'bootcamp', name: 'DSN Bootcamp retail', detail: '420 cleaned transactions across five Nigerian markets, in naira' },
  { id: 'supermarket', name: 'Supermarket sales', detail: '1,000 transactions across three branches in Myanmar, in US dollars' },
] as const;

type WorkbookId = (typeof WORKBOOKS)[number]['id'];

/** The findings and the live dashboards. Loaded beside the page, because the datasets are large. */
const Workbooks: React.FC = () => {
  const [workbook, setWorkbook] = useState<WorkbookId>('bootcamp');
  // A new key remounts the dashboard with the filters a finding asked for.
  const [preset, setPreset] = useState<{ key: number; value?: BootcampPreset }>({ key: 0 });
  const dashboardRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmoothScroll();

  const inspect = (value: BootcampPreset) => {
    setWorkbook('bootcamp');
    setPreset((p) => ({ key: p.key + 1, value }));
    if (dashboardRef.current) {
      dashboardRef.current.focus({ preventScroll: true });
      scrollTo(dashboardRef.current, { offset: -90, duration: 1.2 });
    }
  };

  return (
    <div className="wrap relative pb-28 sm:pb-40">
      <Findings onInspect={inspect} />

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

      <div ref={dashboardRef} tabIndex={-1} role="region" aria-label="Dashboard" className="outline-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={workbook}
            initial={{ opacity: 0, y: 24, clipPath: 'inset(0% 0% 12% 0%)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {workbook === 'bootcamp' ? (
              <BootcampDashboard key={preset.key} preset={preset.value} />
            ) : (
              <Suspense fallback={<p className="min-h-[900px] text-haze">Loading the workbook…</p>}>
                <SupermarketDashboard />
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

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
  );
};

export default Workbooks;

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { PROFILE } from '../../data/profileData';
import { useSmoothScroll } from '../../lib/smoothScroll';
import { useTheme } from '../../lib/theme';
import { RiftLink, useRift } from '../motion/RiftTransition';
import { ScrambleText } from '../motion/ScrambleText';

export const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'data', label: 'Data' },
  { id: 'about', label: 'About' },
  { id: 'cv', label: 'CV' },
  { id: 'contact', label: 'Contact' },
];

/** Scrolls to a home-page section, travelling home first when needed. */
export function useSectionLink() {
  const { pathname } = useLocation();
  const { scrollTo } = useSmoothScroll();
  const { go } = useRift();
  return (id: string) => {
    if (pathname === '/') scrollTo(`#${id}`);
    else go(`/#${id}`);
  };
}

/* Bare at the top of the page. Once it floats over content it gets a backing, so it stays readable. */
const PILL = 'pointer-events-auto h-12 items-center rounded-full text-paper transition-colors duration-300';

const Avatar: React.FC = () => <img src="/assets/icon-180.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full" draggable={false} />;

/** Sun in the dark theme, moon in the light one; the new theme grows out of the button. */
const ThemeToggle: React.FC = () => {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      data-cell
      data-cell-pad="2"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={`Switch to the ${next} theme`}
      title={`Switch to the ${next} theme`}
      className="relative grid h-10 w-10 cursor-pointer place-items-center overflow-hidden text-paper/85 transition-colors hover:text-paper"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={theme}
          className="block"
          initial={{ y: 22, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -22, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {theme === 'dark' ? <Sun size={19} strokeWidth={2} aria-hidden="true" /> : <Moon size={18} strokeWidth={2} aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
};

export const Nav: React.FC = () => {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const pill = `${PILL} ${floating && !open ? 'bg-night/85 backdrop-blur-md' : ''}`;
  const toSection = useSectionLink();
  const { stop, start, scrollTo } = useSmoothScroll();
  const { pathname } = useLocation();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160 && !open);
    setFloating(y > 40);
  });

  useEffect(() => {
    if (open) stop();
    else start();
  }, [open, start, stop]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const select = (id: string) => {
    setOpen(false);
    toSection(id);
  };

  return (
    <>
      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-[60]"
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className="flex items-center justify-between p-[calc(var(--gap)+8px)] sm:p-[calc(var(--gap)+12px)]"
        >
          {pathname === '/' ? (
            <button
              data-cell
              data-scramble-host
              data-cell-pad="0"
              onClick={() => scrollTo(0)}
              className={`${pill} display-wide inline-flex cursor-pointer gap-3 pl-1.5 pr-4 text-[16px] max-[359px]:gap-2 max-[359px]:pr-3 max-[359px]:text-[13px]`}
            >
              <Avatar />
              <ScrambleText text="Olude Ifeoluwa" />
            </button>
          ) : (
            <RiftLink to="/" label="Home" data-cell data-cell-pad="0" data-scramble-host className={`${pill} display-wide inline-flex gap-3 pl-1.5 pr-4 text-[16px] max-[359px]:gap-2 max-[359px]:pr-3 max-[359px]:text-[13px]`}>
              <Avatar />
              <ScrambleText text="Olude Ifeoluwa" />
            </RiftLink>
          )}

          <nav aria-label="Main" className={`${pill} hidden gap-0.5 px-2 md:flex`}>
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                data-cell
                data-cell-pad="2"
                data-scramble-host
                onClick={() => toSection(s.id)}
                className="px-3 py-2 text-[15px] font-medium text-paper/85 hover:text-paper transition-colors cursor-pointer"
              >
                <ScrambleText text={s.label} />
              </button>
            ))}
            <a
              data-cell
              data-cell-pad="2"
              data-scramble-host
              href={PROFILE.cvUrl}
              download="Olude_Ifeoluwa_CV.pdf"
              className="px-3 py-2 text-[15px] font-medium text-paper"
            >
              <ScrambleText text="Download CV" />
            </a>
            <span>
              <ThemeToggle />
            </span>
          </nav>

          <div className={`${pill} flex gap-1 px-1.5 md:hidden`}>
            <ThemeToggle />
            <button
              className="text-[15px] font-semibold px-2 py-2 cursor-pointer"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-[55] bg-night flex flex-col justify-between pt-[96px] pb-10 wrap md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="flex flex-col gap-2">
              {SECTIONS.map((s, i) => (
                <span key={s.id} className="mask-line">
                  <motion.button
                    onClick={() => select(s.id)}
                    className="display text-left cursor-pointer block"
                    style={{ fontSize: 'clamp(42px, 13vw, 80px)' }}
                    initial={{ y: '105%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '105%' }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {s.label}
                  </motion.button>
                </span>
              ))}
            </nav>
            <motion.div
              className="flex flex-col gap-3 text-haze"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45 } }}
              exit={{ opacity: 0 }}
            >
              <a href={`mailto:${PROFILE.email}`} className="text-paper text-lg">{PROFILE.email}</a>
              <a href={PROFILE.cvUrl} download="Olude_Ifeoluwa_CV.pdf" className="text-accent font-semibold">Download CV</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

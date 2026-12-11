import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROFILE } from '../../data/profileData';
import { WarpedGrid } from '../motion/WarpedGrid';
import { LiquidImage } from '../motion/LiquidImage';
import { RevealHeading } from '../motion/RevealHeading';
import { useSmoothScroll } from '../../lib/smoothScroll';

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** The address rises into place, and ripples like a wave when you point at it. */
const EmailButton: React.FC<{ onCopy: () => void }> = ({ onCopy }) => {
  const letters = Array.from(PROFILE.email);
  return (
    <motion.button
      type="button"
      data-cell
      onClick={onCopy}
      initial="hidden"
      whileInView="visible"
      whileHover="wave"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      className="group relative block max-w-full cursor-pointer text-left text-paper transition-colors duration-300 hover:text-accent"
      style={{ fontSize: 'clamp(26px, 7vw, 124px)', fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.02 }}
      aria-label={`Copy ${PROFILE.email}`}
    >
      <span aria-hidden="true" className="mask-line inline-flex flex-wrap pb-[0.06em]">
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            custom={i}
            className="inline-block"
            variants={{
              hidden: { y: '110%' },
              visible: (n: number) => ({ y: '0%', transition: { delay: 0.15 + n * 0.022, duration: 0.9, ease: EASE } }),
              wave: (n: number) => ({ y: ['0%', '-16%', '0%'], transition: { delay: n * 0.02, duration: 0.45, ease: 'easeInOut' } }),
            }}
          >
            {ch}
          </motion.span>
        ))}
      </span>
    </motion.button>
  );
};

const CELLS = [
  { label: 'Phone', value: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s/g, '')}` },
  { label: 'LinkedIn', value: 'olude-ifeoluwa', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', value: 'oludeifeoluwa', href: PROFILE.githubUrl, external: true },
  { label: 'CV', value: 'Download the PDF', href: PROFILE.cvUrl, download: 'Olude_Ifeoluwa_CV.pdf' },
];

/** Contact: a spreadsheet grid that bends around the cursor, with the address as the headline. */
export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const { scrollTo } = useSmoothScroll();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative overflow-hidden border-t border-rule">
      <WarpedGrid />
      <div className="wrap relative pt-24 sm:pt-36">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <RevealHeading
              id="contact-heading"
              text="Got messy data or a product idea?"
              className="text-paper max-w-[12ch]"
              style={{ fontSize: 'clamp(40px, 5.6vw, 96px)' }}
            />
            <p className="mt-6 text-haze leading-relaxed max-w-[46ch]">
              Email is the quickest way to reach me. I'm based in {PROFILE.location} and open to work.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <LiquidImage
              src="/assets/ifeoluwa-photo.jpg"
              alt="Portrait of Olude Ifeoluwa"
              className="aspect-[4/5] w-full max-w-[380px] rounded-[3px] lg:ml-auto"
              imgClassName="object-[50%_22%]"
            />
          </div>
        </div>

        <div className="mt-16 sm:mt-24">
          <EmailButton onCopy={copy} />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 min-h-[48px]">
            <p aria-live="polite" className="text-[15px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? 'copied' : 'idle'}
                  className={`inline-block ${copied ? 'text-accent font-semibold' : 'text-haze'}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {copied ? 'Copied to your clipboard' : 'Click the address to copy it'}
                </motion.span>
              </AnimatePresence>
            </p>
            <a data-cell className="btn-line" href={`mailto:${PROFILE.email}`}>
              Open in your email app
            </a>
          </div>
        </div>

        <ul className="mt-14 grid grid-cols-1 border-l border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
          {CELLS.map((cell) => (
            <li key={cell.label} className="border-b border-r border-rule bg-night/60 backdrop-blur-[2px]">
              <a
                data-cell
                data-cell-pad="0"
                href={cell.href}
                {...(cell.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(cell.download ? { download: cell.download } : {})}
                className="group block px-5 py-5 transition-colors duration-300 hover:bg-deep"
              >
                <span className="label block">{cell.label}</span>
                <span className="mt-1 block text-[17px] font-semibold text-paper group-hover:text-accent transition-colors duration-300">
                  {cell.value}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-24 flex flex-col gap-4 border-t border-rule py-8 text-[14px] text-haze sm:flex-row sm:items-center sm:justify-between">
          <p>Designed and built by {PROFILE.name}, 2026.</p>
          <button data-cell type="button" onClick={() => scrollTo(0, { duration: 1.6 })} className="btn-line self-start sm:self-auto cursor-pointer">
            Back to the top
          </button>
        </footer>
      </div>
    </section>
  );
};

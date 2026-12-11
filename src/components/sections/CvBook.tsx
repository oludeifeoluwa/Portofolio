import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import cv from '../../data/cvContent.json';
import { CV_DATA, PROFILE } from '../../data/profileData';
import { RevealHeading } from '../motion/RevealHeading';

const TURN_EASE: [number, number, number, number] = [0.645, 0.045, 0.355, 1];

/* ---------------- Pages ---------------- */

const Paper: React.FC<{ children: React.ReactNode; folio?: number; dark?: boolean }> = ({ children, folio, dark }) => (
  <div
    className={`relative h-full w-full overflow-hidden px-[2.2em] pt-[2.3em] pb-[2.8em] ${
      dark ? 'bg-[#1b1f58] text-snow' : 'bg-sheet text-sheet-ink'
    }`}
  >
    {children}
    {folio !== undefined && <span className="absolute bottom-[1.3em] left-0 right-0 text-center text-[0.72em] opacity-50">{folio}</span>}
  </div>
);

const PageTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="display-wide text-[1.55em] mb-[0.9em]">{children}</h3>
);

const Cover = () => (
  <Paper dark>
    <div className="absolute inset-[1.1em] border border-signal/40" />
    <div className="relative flex h-full flex-col justify-between">
      <p className="text-[0.85em] text-mist">Curriculum vitae</p>
      <div>
        <p className="display text-signal text-[3.1em]">
          Olude
          <br />
          Ifeoluwa
        </p>
        <p className="mt-[1em] text-[1em] max-w-[18em] leading-snug">Data analyst in training and software engineering undergraduate</p>
      </div>
      <p className="text-[0.8em] text-mist">{PROFILE.location}, 2026</p>
    </div>
  </Paper>
);

const Profile = () => (
  <Paper folio={1}>
    <PageTitle>Profile</PageTitle>
    <p className="text-[0.86em] leading-[1.6]">{cv.summary}</p>
    <dl className="mt-[1.6em] grid grid-cols-[6.5em_1fr] gap-y-[0.55em] text-[0.8em]">
      <dt className="opacity-60">Email</dt>
      <dd><a className="underline decoration-1 underline-offset-2" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></dd>
      <dt className="opacity-60">Phone</dt>
      <dd><a href={`tel:${PROFILE.phone.replace(/\s/g, '')}`}>{PROFILE.phone}</a></dd>
      <dt className="opacity-60">Location</dt>
      <dd>{PROFILE.location}</dd>
      <dt className="opacity-60">LinkedIn</dt>
      <dd><a className="underline decoration-1 underline-offset-2" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">olude-ifeoluwa</a></dd>
      <dt className="opacity-60">GitHub</dt>
      <dd><a className="underline decoration-1 underline-offset-2" href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">oludeifeoluwa</a></dd>
    </dl>
  </Paper>
);

const Education = () => (
  <Paper folio={2}>
    <PageTitle>Education</PageTitle>
    <p className="font-semibold text-[0.95em]">{cv.education.institution}</p>
    <p className="text-[0.86em]">{cv.education.degree}, {cv.education.period}</p>
    <p className="text-[0.8em] opacity-70 mt-[0.2em]">{cv.education.status}</p>
    <p className="text-[0.8em] leading-[1.55] mt-[0.8em]">{CV_DATA.education[0].focus}</p>
    <h4 className="font-semibold text-[0.95em] mt-[2em] mb-[0.6em]">Interests</h4>
    <ul className="space-y-[0.4em] text-[0.82em]">
      {CV_DATA.interests.map((item) => (
        <li key={item} className="pl-[1em] relative before:absolute before:left-0 before:top-[0.55em] before:h-[0.35em] before:w-[0.35em] before:bg-[#c9a800]">
          {item}
        </li>
      ))}
    </ul>
  </Paper>
);

const Skills = () => (
  <Paper folio={3}>
    <PageTitle>Skills</PageTitle>
    <div className="space-y-[0.85em]">
      {cv.skills.map((s) => (
        <div key={s.label}>
          <p className="font-semibold text-[0.86em]">{s.label}</p>
          <p className="text-[0.78em] leading-[1.5] opacity-85">{s.text}</p>
        </div>
      ))}
    </div>
    <h4 className="font-semibold text-[0.95em] mt-[1.5em] mb-[0.6em]">Tools</h4>
    <div className="space-y-[0.6em]">
      {CV_DATA.toolsAndTech.map((group) => (
        <p key={group.category} className="text-[0.76em] leading-[1.45]">
          <span className="font-semibold">{group.category}: </span>
          {group.items.join(', ')}
        </p>
      ))}
    </div>
  </Paper>
);

const ProjectList: React.FC<{ items: typeof cv.projects; folio: number; title: string }> = ({ items, folio, title }) => (
  <Paper folio={folio}>
    <PageTitle>{title}</PageTitle>
    <div className="space-y-[1.15em]">
      {items.map((p) => (
        <div key={p.title}>
          <p className="font-semibold text-[0.9em] leading-tight">{p.title}</p>
          <p className="text-[0.74em] opacity-65 mb-[0.35em]">{p.tool}, {p.year}</p>
          {p.bullets.map((b) => (
            <p key={b} className="text-[0.76em] leading-[1.5] mt-[0.25em]">{b}</p>
          ))}
        </div>
      ))}
    </div>
  </Paper>
);

const Certifications = () => (
  <Paper folio={6}>
    <PageTitle>Certifications</PageTitle>
    <div className="space-y-[0.95em]">
      {CV_DATA.certifications.map((c) => (
        <div key={c.title} className="grid grid-cols-[1fr_auto] gap-x-[1em]">
          <p className="font-semibold text-[0.82em] leading-snug">{c.title}</p>
          <p className="text-[0.74em] opacity-65 text-right">{c.year}</p>
          <p className="text-[0.74em] opacity-75 leading-snug col-span-2">
            {c.issuer}
            {c.status !== 'Completed' ? ', in progress' : ''}
          </p>
        </div>
      ))}
    </div>
  </Paper>
);

const BackCover = () => (
  <Paper dark>
    <div className="absolute inset-[1.1em] border border-signal/40" />
    <div className="relative flex h-full flex-col justify-center gap-[1.2em]">
      <p className="display-wide text-[1.6em] max-w-[10em]">Take a copy with you.</p>
      <p className="text-[0.85em] text-mist max-w-[19em] leading-relaxed">The same CV as a two-page PDF, ready to print or forward.</p>
      <div className="flex flex-col items-start gap-[0.6em] mt-[0.5em]">
        <a className="btn-signal" href={PROFILE.cvUrl} download="Olude_Ifeoluwa_CV.pdf" onClick={(e) => e.stopPropagation()}>
          Download the PDF
        </a>
        <a className="btn-line text-snow" href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
          Open it in a new tab
        </a>
      </div>
    </div>
  </Paper>
);

const PAGES: React.ReactNode[] = [
  <Cover key="cover" />,
  <Profile key="profile" />,
  <Education key="education" />,
  <Skills key="skills" />,
  <ProjectList key="p1" items={cv.projects.slice(0, 3)} folio={4} title="Projects" />,
  <ProjectList key="p2" items={cv.projects.slice(3)} folio={5} title="More projects" />,
  <Certifications key="certs" />,
  <BackCover key="back" />,
];
const PAGE_NAMES = ['Cover', 'Profile', 'Education', 'Skills', 'Projects', 'More projects', 'Certifications', 'Back cover'];
const LEAVES = PAGES.length / 2;

/* ---------------- Book ---------------- */

const Spine: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-y-0 w-[14%]"
    style={{
      [side === 'right' ? 'left' : 'right']: 0,
      background: `linear-gradient(to ${side === 'right' ? 'right' : 'left'}, rgba(10,12,40,0.28), rgba(10,12,40,0))`,
    }}
  />
);

export const CvBook: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [flipped, setFlipped] = useState(0); // spread mode: leaves turned
  const [turning, setTurning] = useState<number | null>(null);
  const [page, setPage] = useState(0); // single-page mode
  const [direction, setDirection] = useState(1);

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const single = width > 0 && width < 760;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  let pageW = single ? Math.min(width, 440) : Math.min(width / 2, 470);
  let pageH = single ? Math.min(pageW * 1.5, vh * 0.74) : pageW / 0.72;
  if (!single && pageH > vh * 0.8) {
    pageH = vh * 0.8;
    pageW = pageH * 0.72;
  }
  const fontSize = single ? Math.max(12.5, pageW / 27) : pageW / 30;

  const next = () => {
    if (single) {
      if (page >= PAGES.length - 1) return;
      setDirection(1);
      setPage((p) => p + 1);
    } else if (flipped < LEAVES) {
      setTurning(flipped);
      setFlipped((f) => f + 1);
    }
  };
  const prev = () => {
    if (single) {
      if (page <= 0) return;
      setDirection(-1);
      setPage((p) => p - 1);
    } else if (flipped > 0) {
      setTurning(flipped - 1);
      setFlipped((f) => f - 1);
    }
  };

  // Keep both modes pointing at the same place when the layout switches.
  useEffect(() => {
    if (single) setPage(Math.min(PAGES.length - 1, flipped * 2 - (flipped > 0 ? 1 : 0)));
    else setFlipped(Math.ceil(page / 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [single]);

  const atStart = single ? page === 0 : flipped === 0;
  const atEnd = single ? page === PAGES.length - 1 : flipped === LEAVES;
  const status = single
    ? `${PAGE_NAMES[page]}, page ${page + 1} of ${PAGES.length}`
    : flipped === 0
      ? 'Cover'
      : flipped === LEAVES
        ? 'Back cover'
        : `${PAGE_NAMES[flipped * 2 - 1]} and ${PAGE_NAMES[flipped * 2]}`;

  return (
    <section id="cv" aria-labelledby="cv-heading" className="relative py-24 sm:py-36">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <RevealHeading id="cv-heading" text="Curriculum vitae" className="text-paper lg:col-span-7" style={{ fontSize: 'clamp(40px, 6vw, 100px)' }} />
          <p className="text-haze leading-relaxed max-w-[44ch] lg:col-span-5">
            Turn the pages here, or take the PDF. Click a page or use the arrow keys.
          </p>
        </div>

        <div ref={hostRef} className="w-full">
          {width > 0 && (
            <div
              role="region"
              aria-roledescription="book"
              aria-label="Curriculum vitae"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  next();
                }
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  prev();
                }
              }}
              className="relative mx-auto outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
              style={{ width: single ? pageW : pageW * 2, height: pageH, fontSize, perspective: 2600 }}
            >
              {single ? (
                <div className="relative h-full w-full" style={{ perspective: 1800 }}>
                  <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                      key={page}
                      custom={direction}
                      className="absolute inset-0 shadow-[0_30px_60px_-30px_var(--shadow-deep)] overflow-y-auto"
                      style={{ transformOrigin: 'left center' }}
                      variants={{
                        enter: (d: number) => (d > 0 ? { opacity: 0.4, scale: 0.97, zIndex: 0 } : { rotateY: -100, opacity: 0, zIndex: 2 }),
                        center: { rotateY: 0, opacity: 1, scale: 1, zIndex: 1 },
                        exit: (d: number) => (d > 0 ? { rotateY: -100, opacity: 0, zIndex: 2 } : { opacity: 0, scale: 0.97, zIndex: 0 }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.8, ease: TURN_EASE }}
                      onClick={next}
                    >
                      {PAGES[page]}
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : (
                <motion.div
                  className="absolute inset-0"
                  animate={{ x: flipped === 0 ? -pageW / 2 : flipped === LEAVES ? pageW / 2 : 0 }}
                  transition={{ duration: 1, ease: TURN_EASE }}
                  style={{ perspective: 2600 }}
                >
                  {Array.from({ length: LEAVES }, (_, i) => {
                    const isFlipped = i < flipped;
                    return (
                      <motion.div
                        key={i}
                        className="absolute top-0 h-full"
                        style={{
                          left: '50%',
                          width: '50%',
                          transformOrigin: 'left center',
                          transformStyle: 'preserve-3d',
                          zIndex: turning === i ? 50 : isFlipped ? i + 1 : LEAVES - i,
                        }}
                        initial={false}
                        animate={{ rotateY: isFlipped ? -180 : 0 }}
                        transition={{ duration: 1.15, ease: TURN_EASE }}
                        onAnimationComplete={() => setTurning((t) => (t === i ? null : t))}
                      >
                        <div
                          className="absolute inset-0 [backface-visibility:hidden] shadow-[0_30px_60px_-30px_var(--shadow-deep)] cursor-pointer"
                          onClick={() => i === flipped && next()}
                        >
                          {PAGES[i * 2]}
                          {i > 0 && <Spine side="right" />}
                        </div>
                        <div
                          className="absolute inset-0 [backface-visibility:hidden] shadow-[0_30px_60px_-30px_var(--shadow-deep)] cursor-pointer"
                          style={{ transform: 'rotateY(180deg)' }}
                          onClick={() => i === flipped - 1 && prev()}
                        >
                          {PAGES[i * 2 + 1]}
                          {i < LEAVES - 1 && <Spine side="left" />}
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          )}

          <div className="mt-8 sm:mt-10 flex items-center justify-center gap-6">
            <button data-cell className="btn-line disabled:opacity-30 cursor-pointer disabled:cursor-default" onClick={prev} disabled={atStart}>
              Previous page
            </button>
            <p className="label min-w-[14ch] text-center" aria-live="polite">
              {status}
            </p>
            <button data-cell className="btn-line disabled:opacity-30 cursor-pointer disabled:cursor-default" onClick={next} disabled={atEnd}>
              Next page
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionValue, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { FEATURED_PROJECTS } from '../../data/projectsData';
import { PROFILE } from '../../data/profileData';
import { prefersReducedMotion, useSmoothScroll } from '../../lib/smoothScroll';
import { useThemeChange } from '../../lib/theme';
import { RiftLink } from '../motion/RiftTransition';
import { KineticLetters, KineticWords } from '../motion/KineticText';
import { measureName } from './nameLayout';
import type { ParticleEngine, ParticleTarget, Rect } from './particles';

// three.js is most of the site's JavaScript, so it loads beside the page rather than in front of it.
type ParticleModule = typeof import('./particles');

const HERO_LENGTH = 0.6; // viewport heights of scroll spent on the opening screen
const NAME_LINES = ['OLUDE', 'IFEOLUWA'];
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface Layout {
  mobile: boolean;
  /** A small screen that is also short: the project copy is trimmed to fit. */
  compact: boolean;
  pad: number;
  title: number | string;
  name: { x: number; y: number; width: number; maxHeight: number };
  image: (aspect: number) => Rect;
}

function getLayout(w: number, h: number): Layout {
  // Phones held sideways get the two-column layout too.
  const mobile = w < 820 && !(w >= 560 && w > h * 1.3);
  const pad = mobile ? 20 : Math.max(28, Math.round(w * 0.045));
  if (mobile) {
    const inner = w - pad * 2;
    const compact = h < 620;
    const title = Math.min(compact ? 34 : 42, Math.floor(inner / 8.8)); // the longest title stays on one line
    // Room the copy and the project names need, so the picture takes only what is left.
    const taglineLines = Math.ceil(780 / (compact ? inner : Math.min(inner, 340)));
    const buttons = inner < 340 ? 114 : 60;
    const copy = compact ? 18 + 8 + title + 10 + taglineLines * 23 + 14 + buttons : 18 + 12 + title + 16 + taglineLines * 26 + 32 + 20 + 20 + buttons;
    const top = compact ? 68 : 84;
    const gap = compact ? 14 : 22;
    const room = Math.max(60, h - top - gap - copy - 62);
    return {
      mobile,
      compact,
      pad,
      title,
      name: { x: pad, y: Math.max(92, h * 0.13), width: w - pad * 2, maxHeight: h * 0.22 },
      image: (aspect) => {
        const iw = Math.min(inner, room / aspect);
        return { x: pad, y: top, w: Math.round(iw), h: Math.round(iw * aspect) };
      },
    };
  }
  const compact = h < 480;
  return {
    mobile,
    compact,
    pad,
    title: compact ? 30 : 'clamp(36px, 3.7vw, 56px)',
    name: { x: pad, y: compact ? 74 : Math.max(100, h * 0.17), width: w - pad * 2, maxHeight: h * (compact ? 0.3 : 0.44) },
    image: (aspect) => {
      const x = Math.round(w * (compact ? 0.43 : 0.37));
      let iw = w - x - pad;
      let ih = iw * aspect;
      const maxH = h - (compact ? 150 : 200);
      if (ih > maxH) {
        iw = maxH / aspect;
        ih = maxH;
      }
      return { x, y: Math.round((h - ih) / 2 + 6), w: Math.round(iw), h: Math.round(ih) };
    },
  };
}

const panelVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
  exit: { transition: { staggerChildren: 0.02 } },
};
const lineVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.25 } },
};

const RailItem: React.FC<{
  label: string;
  active: boolean;
  local: MotionValue<number>;
  start: number;
  length: number;
  onClick: () => void;
}> = ({ label, active, local, start, length, onClick }) => {
  const fill = useTransform(local, (d) => Math.min(1, Math.max(0, (d - start) / length)));
  return (
    <button
      data-cell
      data-cell-pad="4"
      onClick={onClick}
      aria-current={active ? 'step' : undefined}
      className={`text-left cursor-pointer transition-colors duration-300 shrink-0 ${active ? 'text-paper' : 'text-haze hover:text-paper'}`}
    >
      <span className="block text-[13px] sm:text-sm font-medium whitespace-nowrap">{label}</span>
      <span className="mt-2 block h-[2px] w-full min-w-16 bg-rule overflow-hidden">
        <motion.span className="block h-full bg-accent origin-left" style={{ scaleX: fill }} />
      </span>
    </button>
  );
};

export const WorkStage: React.FC = () => {
  const projects = FEATURED_PROJECTS;
  const lengths = useMemo(() => [HERO_LENGTH, ...projects.map(() => 1)], [projects]);
  const starts = useMemo(() => lengths.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1] + l], [0]), [lengths]);
  const total = starts[starts.length - 1];

  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ParticleEngine | null>(null);
  const particlesRef = useRef<ParticleModule | null>(null);
  const stepRef = useRef(0);
  const introRef = useRef(false);
  // Rebuilds whatever the dots currently show, in the current theme's colours.
  const rebuildRef = useRef<(() => ParticleTarget) | null>(null);
  const reduced = useMemo(prefersReducedMotion, []);
  const { scrollTo } = useSmoothScroll();

  const [size, setSize] = useState({ w: 0, h: 0 });
  const [step, setStep] = useState(0);
  const [settledStep, setSettledStep] = useState(-1);
  const [engineState, setEngineState] = useState<'pending' | 'ready' | 'failed'>('pending');
  const [fontReady, setFontReady] = useState(false);
  const [copyReady, setCopyReady] = useState(false);
  const [images, setImages] = useState<(HTMLImageElement | null)[]>(() => projects.map(() => null));

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] });
  const local = useTransform(scrollYProgress, (p) => p * total);
  const heroOut = useTransform(local, (d) => Math.min(1, d / HERO_LENGTH));
  const heroOpacity = useTransform(heroOut, [0, 0.75], [1, 0]);
  const heroY = useTransform(heroOut, [0, 1], [0, -60]);

  const syncStep = (d: number) => {
    let i = 0;
    while (i < lengths.length - 1 && d >= starts[i + 1]) i++;
    if (i !== stepRef.current) {
      stepRef.current = i;
      setStep(i);
    }
    engineRef.current?.setScatter(d < HERO_LENGTH ? d / HERO_LENGTH : 0);
  };
  useMotionValueEvent(local, 'change', syncStep);
  // Pick up a restored scroll position on load.
  useEffect(() => {
    syncStep(local.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track the stage size, settling after resizes finish.
  useLayoutEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    let timer = 0;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 160);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Don't hold the opening copy back for a slow font.
    const copyTimer = window.setTimeout(() => setCopyReady(true), 900);
    document.fonts
      .load('800 100px Archivo', NAME_LINES.join(''))
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        setFontReady(true);
        setCopyReady(true);
      });
    projects.forEach((project, i) => {
      if (!project.heroImage) return;
      const img = new Image();
      img.src = project.heroImage;
      img
        .decode()
        .then(() => {
          if (cancelled) return;
          setImages((prev) => {
            const next = [...prev];
            next[i] = img;
            return next;
          });
        })
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(copyTimer);
    };
  }, [projects]);

  // Create the particle engine once.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let engine: ParticleEngine | null = null;
    let io: IntersectionObserver | null = null;
    import('./particles')
      .then((particles) => {
        if (cancelled) return;
        const created = new particles.ParticleEngine(canvas, window.innerWidth < 820 ? 7000 : 14000, reduced);
        engine = created;
        created.onSettled = () => setSettledStep(stepRef.current);
        particlesRef.current = particles;
        engineRef.current = created;
        setEngineState('ready');

        // Only animate while the stage is on screen.
        io = new IntersectionObserver(([entry]) => {
          if (reduced) return;
          if (entry.isIntersecting) created.start();
          else created.stop();
        });
        if (containerRef.current) io.observe(containerRef.current);
      })
      .catch(() => {
        if (!cancelled) setEngineState('failed');
      });
    return () => {
      cancelled = true;
      io?.disconnect();
      engine?.dispose();
      engineRef.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (engineState === 'ready' && size.w) engineRef.current?.setSize(size.w, size.h);
  }, [engineState, size.w, size.h]);

  const layout = useMemo(() => (size.w ? getLayout(size.w, size.h) : null), [size.w, size.h]);
  const stepImage = step > 0 ? images[step - 1] : null;
  // fontReady is a dependency because the measurement changes once Archivo arrives.
  const nameHeight = useMemo(() => (layout ? measureName(NAME_LINES, layout.name).height : 0), [layout, fontReady]);

  // Morph to whatever the current step shows.
  useEffect(() => {
    const engine = engineRef.current;
    const particles = particlesRef.current;
    if (!engine || !particles || engineState !== 'ready' || !layout || !fontReady) return;
    const { buildDust, buildImage, buildText } = particles;
    let target;
    if (step === 0) {
      target = buildText(NAME_LINES, layout.name, engine.count, size.w, size.h).target;
      rebuildRef.current = () => buildText(NAME_LINES, layout.name, engine.count, size.w, size.h).target;
    } else {
      if (!stepImage) return;
      const rect = layout.image(stepImage.naturalHeight / stepImage.naturalWidth);
      target = buildImage(stepImage, rect, engine.count, size.w, size.h);
      rebuildRef.current = () => buildImage(stepImage, rect, engine.count, size.w, size.h);
    }
    setSettledStep(-1);
    if (!introRef.current) {
      introRef.current = true;
      engine.set(buildDust(engine.count, size.w, size.h));
      engine.morphTo(target, 2.6);
    } else {
      engine.morphTo(target, 1.7);
    }
  }, [engineState, fontReady, layout, size.w, size.h, step, stepImage]);

  // A theme switch repaints the dots in place, inside the same frame as the page.
  useThemeChange(
    useCallback(() => {
      const engine = engineRef.current;
      const particles = particlesRef.current;
      if (!engine || !particles) return;
      engine.setAccent(particles.readStagePalette().accent);
      const rebuild = rebuildRef.current;
      if (rebuild) engine.set(rebuild());
    }, []),
  );

  const onPointer = (e: React.PointerEvent, inside: boolean) => {
    const el = stickyRef.current;
    const engine = engineRef.current;
    if (!el || !engine) return;
    const r = el.getBoundingClientRect();
    engine.setPointer(e.clientX - r.left - r.width / 2, r.height / 2 - (e.clientY - r.top), inside);
  };

  const jumpTo = (target: number) => {
    const container = containerRef.current;
    const sticky = stickyRef.current;
    if (!container || !sticky) return;
    const top = container.getBoundingClientRect().top + window.scrollY;
    scrollTo(top + (starts[target] + 0.04) * window.innerHeight, { duration: 1.4 });
  };

  const project = step > 0 ? projects[step - 1] : null;
  const imageRect = project && layout && stepImage ? layout.image(stepImage.naturalHeight / stepImage.naturalWidth) : null;
  const failed = engineState === 'failed';
  const showReal = !!project && (failed || settledStep === step);

  return (
    <section
      ref={containerRef}
      aria-label="Introduction and selected work"
      className="relative pt-[var(--gap)]"
      style={{ height: `${(total + 1) * 100}svh` }}
    >
      <div id="work" className="absolute left-0 w-px h-px" style={{ top: `${(starts[1] + 0.04) * 100}svh` }} />

      <h1 className="sr-only">Olude Ifeoluwa, data analyst and web product builder</h1>
      <ul className="sr-only">
        {projects.map((p) => (
          <li key={p.slug}>
            <a href={`/work/${p.slug}`}>{p.title} case study: {p.tagline}</a>
          </li>
        ))}
      </ul>

      <div
        ref={stickyRef}
        className="panel !sticky top-[var(--gap)] !my-0 h-[calc(100svh-2*var(--gap))] !overflow-hidden"
        onPointerMove={(e) => onPointer(e, true)}
        onPointerLeave={(e) => onPointer(e, false)}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        {/* Without WebGL the name is plain type. */}
        {failed && layout && step === 0 && (
          <p
            aria-hidden="true"
            className="display absolute text-paper"
            style={{ left: layout.name.x, top: layout.name.y, fontSize: Math.min(layout.name.width / 6.2, layout.name.maxHeight / 1.9) }}
          >
            OLUDE
            <br />
            IFEOLUWA
          </p>
        )}

        {/* The real screenshot wipes in once the dots have settled. */}
        {project && imageRect && (
          <ProjectImage key={project.slug} rect={imageRect} show={showReal} slug={project.slug} title={project.title} src={project.heroImage!} />
        )}

        {/* Opening copy */}
        <AnimatePresence>
          {step === 0 && layout && copyReady && (
            <motion.div
              key="hero"
              className="absolute"
              style={{
                left: layout.pad,
                right: layout.pad,
                // Phones read straight down; wider screens keep the words along the bottom edge.
                ...(layout.mobile ? { top: layout.name.y + nameHeight + 28 } : { bottom: layout.compact ? 20 : 40 }),
                opacity: heroOpacity,
                y: heroY,
              }}
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{ visible: { transition: { delayChildren: 0.15 } } }}
            >
              <div className={layout.mobile ? '' : 'grid grid-cols-[1fr_auto_1fr] items-end gap-8'}>
                <motion.p
                  className="display-wide text-paper max-w-[22ch]"
                  style={{ fontSize: layout.mobile ? 26 : layout.compact ? 18 : 'clamp(22px, 2.3vw, 36px)' }}
                  variants={panelVariants}
                >
                  <KineticWords text="I turn messy data into clear dashboards, and ideas into web products people use." />
                </motion.p>
                <motion.div variants={lineVariants} className={layout.mobile ? 'mt-7' : ''}>
                  <button data-cell className="btn-signal cursor-pointer whitespace-nowrap" onClick={() => jumpTo(1)}>
                    See my work
                  </button>
                </motion.div>
                <motion.p
                  variants={lineVariants}
                  className={`text-haze max-w-[30ch] text-[15px] leading-relaxed ${layout.mobile ? 'mt-7' : 'justify-self-end'}`}
                >
                  Software engineering student in {PROFILE.location}. Open to work.
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Project copy */}
        <AnimatePresence mode="wait">
          {project && layout && imageRect && (
            <motion.div
              key={project.slug}
              className="absolute"
              style={
                layout.mobile
                  ? { left: layout.pad, right: layout.pad, top: imageRect.y + imageRect.h + (layout.compact ? 14 : 22) }
                  : { left: layout.pad, width: imageRect.x - layout.pad - 48, top: '50%', y: '-50%' }
              }
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={panelVariants}
            >
              <motion.p variants={lineVariants} className="label">
                Selected work, {step} of {projects.length}
              </motion.p>
              <h2 className={`display text-paper ${layout.compact ? 'mt-2' : 'mt-3'}`} style={{ fontSize: layout.title }}>
                <KineticLetters text={project.title} />
              </h2>
              <motion.p variants={lineVariants} className={`text-paper/85 ${layout.compact ? 'mt-2.5 text-[15px] leading-normal' : layout.mobile ? 'mt-4 max-w-[38ch] text-[16px] leading-relaxed' : 'mt-6 max-w-[38ch] text-lg leading-relaxed'}`}>
                {project.tagline}
              </motion.p>
              {!layout.compact && (
                <motion.p variants={lineVariants} className="mt-3 text-haze text-sm">
                  {project.role}, {project.year}
                </motion.p>
              )}
              <motion.div variants={lineVariants} className={`flex flex-wrap items-center gap-x-6 gap-y-2 ${layout.compact ? 'mt-3.5' : layout.mobile ? 'mt-5' : 'mt-8'}`}>
                <RiftLink data-cell to={`/work/${project.slug}`} label={project.title} className="btn-signal">
                  Read the case study
                </RiftLink>
                {(project.liveUrl || project.githubUrl) && (
                  <a data-cell className="btn-line" href={project.liveUrl || project.githubUrl} target="_blank" rel="noopener noreferrer">
                    {project.liveUrl ? 'Visit the live site' : 'View the code'}
                  </a>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress through the projects */}
        <motion.nav
          aria-label="Projects"
          initial={false}
          className={`absolute bottom-0 inset-x-0 wrap pb-5 sm:pb-8 gap-5 sm:gap-8 overflow-x-auto ${layout?.compact && !layout.mobile ? 'hidden' : 'flex'}`}
          animate={{ opacity: step > 0 ? 1 : 0, y: step > 0 ? 0 : 20 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          style={{ pointerEvents: step > 0 ? 'auto' : 'none' }}
        >
          {projects.map((p, i) => (
            <RailItem
              key={p.slug}
              label={p.title}
              active={step === i + 1}
              local={local}
              start={starts[i + 1]}
              length={lengths[i + 1]}
              onClick={() => jumpTo(i + 1)}
            />
          ))}
        </motion.nav>

      </div>
    </section>
  );
};

/** The real screenshot: wipes in top to bottom behind a scanline, with a lens that shows the dots underneath. */
const ProjectImage: React.FC<{ rect: Rect; show: boolean; slug: string; title: string; src: string }> = ({ rect, show, slug, title, src }) => {
  const ref = useRef<HTMLDivElement>(null);

  const moveLens = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--lx', `${e.clientX - r.left}px`);
    el.style.setProperty('--ly', `${e.clientY - r.top}px`);
  };

  return (
    <div
      ref={ref}
      className="lens absolute"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      onPointerMove={moveLens}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={{ clipPath: show ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
        transition={{ duration: show ? 1 : 0.3, ease: [0.76, 0, 0.24, 1] }}
      >
        <RiftLink to={`/work/${slug}`} label={title} aria-label={`Read the ${title} case study`} className="block h-full w-full">
          <img src={src} alt="" className="lens-image h-full w-full object-cover rounded-[16px] shadow-[0_40px_90px_-50px_var(--shadow-deep)]" draggable={false} />
        </RiftLink>
      </motion.div>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 h-[2px] bg-accent shadow-[0_0_18px_var(--color-accent)]"
        initial={{ top: '0%', opacity: 0 }}
        animate={show ? { top: ['0%', '100%'], opacity: [1, 1, 0] } : { top: '0%', opacity: 0 }}
        transition={{ top: { duration: 1, ease: [0.76, 0, 0.24, 1] }, opacity: { duration: 1, times: show ? [0, 0.9, 1] : undefined } }}
      />
    </div>
  );
};

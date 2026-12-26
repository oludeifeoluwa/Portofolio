import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { GITHUB_PROJECTS } from '../../data/githubProjectsData';
import type { GitHubRepo } from '../../types';
import { RevealHeading } from '../motion/RevealHeading';
import { KineticLetters } from '../motion/KineticText';
import { useSmoothScroll } from '../../lib/smoothScroll';
import { RecordPlayer } from '../../lib/recordPlayer';

/* ---------------- Sleeve art ---------------- */

type Pattern = 'rings' | 'arcs' | 'stripes' | 'grid' | 'dots' | 'letter' | 'bars' | 'scatter';
interface SleeveStyle {
  bg: string;
  fg: string;
  accent: string;
  pattern: Pattern;
}

const SLEEVES: SleeveStyle[] = [
  { bg: '#ffe14d', fg: '#171a3f', accent: '#3b42a0', pattern: 'rings' },
  { bg: '#2a2f6b', fg: '#eef0ff', accent: '#ffe14d', pattern: 'arcs' },
  { bg: '#f3f2ec', fg: '#171a3f', accent: '#3b42a0', pattern: 'stripes' },
  { bg: '#9ea3d4', fg: '#10133a', accent: '#ffe14d', pattern: 'grid' },
  { bg: '#1b1f58', fg: '#9ea3d4', accent: '#ffe14d', pattern: 'dots' },
  { bg: '#eef0ff', fg: '#2a2f6b', accent: '#ffe14d', pattern: 'letter' },
  { bg: '#3b42a0', fg: '#ffe14d', accent: '#eef0ff', pattern: 'bars' },
  { bg: '#232867', fg: '#ffe14d', accent: '#9ea3d4', pattern: 'scatter' },
];

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const PatternArt: React.FC<{ style: SleeveStyle; name: string }> = ({ style, name }) => {
  const r = rng(hash(name));
  const { fg, accent } = style;
  switch (style.pattern) {
    case 'rings':
      return (
        <g fill="none" stroke={fg} strokeWidth={0.9}>
          {Array.from({ length: 13 }, (_, i) => (
            <circle key={i} cx={68} cy={30} r={4 + i * 5} stroke={i === 4 ? accent : fg} strokeWidth={i === 4 ? 2.2 : 0.9} />
          ))}
        </g>
      );
    case 'arcs': {
      const paths: React.ReactNode[] = [];
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++) {
          const x0 = col * 25;
          const y0 = row * 25;
          const x1 = x0 + 25;
          const y1 = y0 + 25;
          const o = Math.floor(r() * 4);
          const d = [
            `M${x0} ${y0} L${x1} ${y0} A25 25 0 0 1 ${x0} ${y1} Z`,
            `M${x1} ${y0} L${x1} ${y1} A25 25 0 0 1 ${x0} ${y0} Z`,
            `M${x1} ${y1} L${x0} ${y1} A25 25 0 0 1 ${x1} ${y0} Z`,
            `M${x0} ${y1} L${x0} ${y0} A25 25 0 0 1 ${x1} ${y1} Z`,
          ][o];
          paths.push(<path key={`${row}-${col}`} d={d} fill={row === 1 && col === 2 ? accent : fg} />);
        }
      return <g>{paths}</g>;
    }
    case 'stripes':
      return (
        <g>
          <clipPath id={`clip-${name}`}>
            <rect x={0} y={0} width={100} height={70} />
          </clipPath>
          <g clipPath={`url(#clip-${name})`}>
            {Array.from({ length: 24 }, (_, i) => (
              <line key={i} x1={-70 + i * 7} y1={0} x2={i * 7} y2={70} stroke={i === 14 ? accent : fg} strokeWidth={i === 14 ? 3.2 : 2.1} />
            ))}
          </g>
        </g>
      );
    case 'grid': {
      const cells: React.ReactNode[] = [];
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 8; col++) {
          if (r() < 0.24) cells.push(<rect key={`${row}-${col}`} x={col * 12.5} y={row * 10} width={12.5} height={10} fill={fg} />);
        }
      return (
        <g>
          {cells}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={i * 12.5} y1={0} x2={i * 12.5} y2={70} stroke={fg} strokeOpacity={0.45} strokeWidth={0.4} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 10} x2={100} y2={i * 10} stroke={fg} strokeOpacity={0.45} strokeWidth={0.4} />
          ))}
          <rect x={50} y={30} width={12.5} height={10} fill="none" stroke={accent} strokeWidth={1.8} />
          <rect x={60.5} y={38} width={3} height={3} fill={accent} />
        </g>
      );
    }
    case 'dots':
      return (
        <g fill={fg}>
          {Array.from({ length: 7 }, (_, row) =>
            Array.from({ length: 10 }, (_, col) => {
              const x = 5 + col * 10;
              const y = 5 + row * 10;
              const t = 1 - Math.min(1, Math.hypot(x - 100, y) / 120);
              return <circle key={`${row}-${col}`} cx={x} cy={y} r={0.5 + 4.2 * t * t} fill={row === 2 && col === 7 ? accent : fg} />;
            }),
          )}
        </g>
      );
    case 'letter':
      return (
        <g>
          <circle cx={74} cy={22} r={9} fill={accent} />
          <text x={-6} y={78} fill={fg} fontSize={104} fontWeight={800} style={{ fontFamily: 'Archivo, sans-serif', fontStretch: '125%' }}>
            {name.charAt(0).toLowerCase()}
          </text>
        </g>
      );
    case 'bars':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const h = 10 + (i / 8) * 34 + r() * 16;
            return <rect key={i} x={6 + i * 10} y={66 - h} width={6.5} height={h} fill={i === 6 ? accent : fg} />;
          })}
          <line x1={4} y1={66.5} x2={96} y2={66.5} stroke={fg} strokeWidth={0.8} />
        </g>
      );
    case 'scatter': {
      const points = Array.from({ length: 30 }, () => {
        const x = 6 + r() * 88;
        const y = 58 - x * 0.48 + (r() - 0.5) * 22;
        return [x, Math.max(6, Math.min(64, y))];
      });
      return (
        <g>
          {points.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.7} fill={fg} />
          ))}
          <line x1={4} y1={56} x2={96} y2={12} stroke={accent} strokeWidth={1.3} />
        </g>
      );
    }
  }
};

const breakable = (name: string) => name.replace(/([_-])/g, '$1​');

const Sleeve: React.FC<{ repo: GitHubRepo; style: SleeveStyle }> = ({ repo, style }) => (
  <span className="@container absolute inset-0 block overflow-hidden" style={{ background: style.bg, color: style.fg }}>
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <PatternArt style={style} name={repo.name} />
    </svg>
    <span className="display-wide absolute left-[7%] right-[7%] bottom-[6%] block text-[length:8.4cqw] leading-[0.98]">{breakable(repo.name)}</span>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 block shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
  </span>
);

/* ---------------- Vinyl ---------------- */

const Vinyl: React.FC<{ style: SleeveStyle; spinning?: boolean }> = ({ style, spinning }) => (
  <span className="relative block h-full w-full rounded-full shadow-[0_18px_40px_-18px_var(--shadow-deep)]">
    <span
      className={`absolute inset-0 block rounded-full ${spinning ? 'animate-[spin_4.8s_linear_infinite]' : ''}`}
      style={{
        background:
          'repeating-radial-gradient(circle at 50% 50%, #14163a 0 1.1px, #1c1f4c 1.1px 2.3px), radial-gradient(circle, #1b1e4a, #0f1130)',
      }}
    >
      <span className="absolute inset-[31%] block rounded-full" style={{ background: style.bg }}>
        <span className="absolute left-[18%] right-[18%] top-[30%] block h-[7%] rounded-full opacity-70" style={{ background: style.fg }} />
        <span className="absolute left-[28%] right-[28%] bottom-[30%] block h-[5%] rounded-full opacity-40" style={{ background: style.fg }} />
      </span>
      <span className="absolute left-1/2 top-1/2 block h-[3.5%] w-[3.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-night" />
    </span>
    {/* The light on the vinyl stays put while the record turns. */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block rounded-full"
      style={{
        background:
          'conic-gradient(from 20deg, transparent 0 9%, rgba(255,255,255,0.09) 14%, transparent 21%, transparent 56%, rgba(255,255,255,0.07) 63%, transparent 70%)',
      }}
    />
  </span>
);

const NEEDLE_LANDS = 1.8; // seconds; matches the tonearm animation below

const LAYOUT_TRANSITION = { layout: { duration: 0.9, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } };

const sentence = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();
const category = (text: string) => sentence(text.split(' / ').join(', '));

/* ---------------- Section ---------------- */

/**
 * Record wall: the smaller builds as record sleeves. Hovering pulls the
 * record halfway out; choosing one carries it to the turntable, where it
 * spins while you read its notes.
 */
export const RecordShelf: React.FC = () => {
  const [selected, setSelected] = useState(GITHUB_PROJECTS[0].name);
  const playerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const audioRef = useRef<RecordPlayer | null>(null);
  const [sound, setSound] = useState(false);
  const { scrollTo } = useSmoothScroll();
  const index = GITHUB_PROJECTS.findIndex((r) => r.name === selected);
  const current = GITHUB_PROJECTS[index];
  const currentStyle = SLEEVES[index % SLEEVES.length];

  const silence = useCallback(() => {
    audioRef.current?.stop();
    setSound(false);
  }, []);

  const toggleSound = () => {
    if (sound) {
      silence();
      return;
    }
    try {
      audioRef.current ??= new RecordPlayer();
      audioRef.current.play(index);
      setSound(true);
    } catch {
      /* No Web Audio in this browser: the records stay silent. */
    }
  };

  // The music belongs to this section: it stops when the visitor scrolls past or leaves the tab.
  useEffect(() => {
    if (!sound || !sectionRef.current) return;
    const io = new IntersectionObserver(([entry]) => !entry.isIntersecting && silence());
    io.observe(sectionRef.current);
    const onHide = () => document.hidden && silence();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [sound, silence]);

  useEffect(
    () => () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    },
    [],
  );

  const choose = (name: string) => {
    if (name === selected) return;
    setSelected(name);
    if (sound) audioRef.current?.play(GITHUB_PROJECTS.findIndex((r) => r.name === name), NEEDLE_LANDS);
    if (window.matchMedia('(max-width: 1023px)').matches && playerRef.current) {
      scrollTo(playerRef.current, { offset: -90, duration: 0.9 });
    }
  };

  return (
    <section ref={sectionRef} id="builds" aria-labelledby="builds-heading" className="relative py-24 sm:py-36">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end mb-12 sm:mb-20">
          <RevealHeading id="builds-heading" text="Other builds" className="text-paper lg:col-span-7" style={{ fontSize: 'clamp(40px, 6vw, 100px)' }} />
          <p className="text-haze leading-relaxed max-w-[46ch] lg:col-span-5">
            Smaller products and experiments from my GitHub. Pick a record to put it on and read its notes. Each one has its own tune.
          </p>
        </div>

        <LayoutGroup>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Turntable */}
            <div ref={playerRef} className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <div className="relative aspect-square w-full max-w-[440px] rounded-[4px] border border-rule bg-deep">
                  <span aria-hidden="true" className="absolute inset-[5%] rounded-full bg-[#0b0d29] shadow-[inset_0_2px_14px_#000]" />
                  <motion.span
                    key={current.name}
                    layoutId={`disc-${current.name}`}
                    transition={LAYOUT_TRANSITION}
                    className="absolute inset-[7%] block"
                  >
                    <Vinyl style={currentStyle} spinning />
                  </motion.span>
                  <motion.svg
                    key={`arm-${current.name}`}
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    style={{ transformOrigin: '88% 12%' }}
                    initial={{ rotate: 0 }}
                    animate={{ rotate: [0, -26, -26, 0] }}
                    transition={{ duration: 1.9, times: [0, 0.2, 0.55, 1], ease: [0.65, 0, 0.35, 1] }}
                  >
                    <circle cx={88} cy={12} r={5.5} fill="#2a2f6b" stroke="#9ea3d4" strokeWidth={0.6} />
                    <path d="M88 12 L83 50 L69 63" fill="none" style={{ stroke: 'var(--tonearm)' }} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                    <rect x={64.5} y={60.5} width={7} height={4.5} rx={0.8} fill="#ffe14d" transform="rotate(-42 68 62.75)" />
                  </motion.svg>
                </div>

                <button
                  type="button"
                  data-cell
                  onClick={toggleSound}
                  className="btn-line mt-3 cursor-pointer"
                >
                  {sound ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
                  {sound ? 'Stop the music' : 'Play this record'}
                </button>

                <div className="mt-5 min-h-[300px]" aria-live="polite">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.name}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                    >
                      <h3 className="display-wide text-paper" style={{ fontSize: 'clamp(26px, 2.6vw, 40px)' }}>
                        <KineticLetters text={current.name} stagger={0.02} />
                      </h3>
                      <motion.div
                        variants={{
                          hidden: { opacity: 0, y: 14 },
                          visible: { opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
                          exit: { opacity: 0, transition: { duration: 0.2 } },
                        }}
                      >
                        <p className="mt-4 text-haze leading-relaxed max-w-[50ch]">{current.description}</p>
                        <dl className="mt-6 grid grid-cols-[7.5em_1fr] gap-y-2 text-[15px]">
                          <dt className="text-haze">Type</dt>
                          <dd className="text-paper">{category(current.category)}</dd>
                          <dt className="text-haze">Stage</dt>
                          <dd className="text-paper">{sentence(current.status)}</dd>
                          <dt className="text-haze">Built with</dt>
                          <dd className="text-paper">{current.technology.join(', ')}</dd>
                        </dl>
                        <a data-cell className="btn-line mt-7" href={current.githubUrl} target="_blank" rel="noopener noreferrer">
                          View the code on GitHub
                        </a>
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Wall */}
            <motion.ul
              className="grid grid-cols-2 content-start self-start gap-x-4 gap-y-10 pt-[14%] sm:grid-cols-3 sm:gap-x-5 sm:pt-[8%] lg:col-span-7 lg:pt-[6%] xl:grid-cols-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
            >
              {GITHUB_PROJECTS.map((repo, i) => {
                const style = SLEEVES[i % SLEEVES.length];
                const isSelected = repo.name === selected;
                return (
                  <motion.li
                    key={repo.name}
                    className="relative hover:z-20 focus-within:z-20"
                    style={{ transformPerspective: 900 }}
                    variants={{
                      hidden: { opacity: 0, rotateY: -75, x: -24 },
                      visible: { opacity: 1, rotateY: 0, x: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
                    }}
                  >
                    <button
                      type="button"
                      data-cell
                      data-cell-pad="4"
                      onClick={() => choose(repo.name)}
                      aria-pressed={isSelected}
                      aria-label={`${repo.name}${isSelected ? ', on the turntable' : ', put it on the turntable'}`}
                      className="group relative block aspect-square w-full cursor-pointer text-left"
                    >
                      {/* The record, half pulled out on hover */}
                      <span className="absolute inset-[5%] block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[36%] group-focus-visible:-translate-y-[36%]">
                        {!isSelected && (
                          <motion.span layoutId={`disc-${repo.name}`} transition={LAYOUT_TRANSITION} className="block h-full w-full">
                            <Vinyl style={style} />
                          </motion.span>
                        )}
                      </span>
                      <span
                        className={`absolute inset-0 z-10 block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 ${
                          isSelected ? 'opacity-45' : ''
                        }`}
                      >
                        <Sleeve repo={repo} style={style} />
                      </span>
                      {isSelected && (
                        <span className="absolute -top-3 left-3 z-20 rounded-[2px] bg-signal px-2 py-0.5 text-[12px] font-semibold text-coal">
                          Playing
                        </span>
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </motion.ul>
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
};

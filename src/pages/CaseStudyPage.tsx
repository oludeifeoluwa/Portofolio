import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, MotionValue, useScroll, useTransform } from 'framer-motion';
import { FEATURED_PROJECTS } from '../data/projectsData';
import type { Project } from '../types';
import { KineticLetters } from '../components/motion/KineticText';
import { LiquidImage } from '../components/motion/LiquidImage';
import { RiftLink } from '../components/motion/RiftTransition';
import { useSmoothScroll } from '../lib/smoothScroll';

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BASE_TITLE = 'Olude Ifeoluwa · Data analyst and product builder';

const sentence = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

/* The data writes diagram labels in capitals; set them in sentence case, keeping real acronyms and names. */
const ACRONYMS = new Set(['SPA', 'API', 'TS', 'AI', 'DB', 'SMTP', 'QR', 'HMAC', 'SSR', 'UI', 'SQL', 'JWT', 'PDF']);
const NAMES: Record<string, string> = {
  react: 'React',
  electron: 'Electron',
  express: 'Express',
  node: 'Node',
  firebase: 'Firebase',
  firestore: 'Firestore',
  gemini: 'Gemini',
  webrtc: 'WebRTC',
  campuspay: 'CampusPay',
  flask: 'Flask',
  sqlalchemy: 'SQLAlchemy',
  vite: 'Vite',
};
const tidy = (text: string) => {
  const out = text
    .replace(/ · /g, ', ')
    .replace(/\b[A-Z][A-Z0-9]+\b/g, (word) => (ACRONYMS.has(word) ? word : NAMES[word.toLowerCase()] ?? word.toLowerCase()));
  return out.charAt(0).toUpperCase() + out.slice(1);
};

interface DiagramNode {
  name: string;
  note?: string;
}
const parseDiagram = (source: string) => {
  const rows: DiagramNode[][] = [];
  source.split('\n').forEach((line) => {
    const text = line.trim();
    if (!text || /^[↓↙↘\s]+$/.test(text)) return;
    if (text.startsWith('(') && rows.length) {
      rows[rows.length - 1][0].note = text.slice(1, -1);
      return;
    }
    rows.push(text.split(/\s{2,}/).map((name) => ({ name: tidy(name) })));
  });
  return rows;
};

/* ---------------- Architecture: the layers draw themselves in ---------------- */

const Connector: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const centre = (i: number, n: number) => ((i + 0.5) / n) * width;
  const pairs: [number, number][] = [];
  if (from === 1) for (let i = 0; i < to; i++) pairs.push([width / 2, centre(i, to)]);
  else if (to === 1) for (let i = 0; i < from; i++) pairs.push([centre(i, from), width / 2]);
  else for (let i = 0; i < Math.min(from, to); i++) pairs.push([centre(i, from), centre(i, to)]);
  const h = 36;
  return (
    <div ref={ref} className="h-9 w-full" aria-hidden="true">
      {width > 0 && (
        <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} className="block overflow-visible">
          {pairs.map(([x1, x2], i) => (
            <motion.path
              key={i}
              d={`M${x1} 0 C ${x1} ${h / 2}, ${x2} ${h / 2}, ${x2} ${h}`}
              fill="none"
              className="stroke-accent"
              strokeWidth={1.5}
              variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1, transition: { duration: 0.55, ease: 'easeInOut' } } }}
            />
          ))}
        </svg>
      )}
    </div>
  );
};

const Diagram: React.FC<{ source: string }> = ({ source }) => {
  const rows = useMemo(() => parseDiagram(source), [source]);
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -20% 0px' }}
      variants={{ visible: { transition: { staggerChildren: 0.16 } } }}
    >
      {rows.map((row, r) => (
        <React.Fragment key={r}>
          {r > 0 && <Connector from={rows[r - 1].length} to={row.length} />}
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
            {row.map((node) => (
              <motion.div
                key={node.name}
                data-cell
                data-cell-pad="2"
                className="rounded-[3px] border border-rule bg-deep px-3 py-3 sm:px-4"
                variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
              >
                <p className="text-[14px] sm:text-[15px] font-semibold leading-snug text-paper">{node.name}</p>
                {node.note && <p className="mt-1 text-[13px] text-haze">{node.note}</p>}
              </motion.div>
            ))}
          </div>
        </React.Fragment>
      ))}
    </motion.div>
  );
};

/* ---------------- Workflow: a line fills as you read down the steps ---------------- */

const StepDot: React.FC<{ progress: MotionValue<number>; at: number }> = ({ progress, at }) => {
  const lit = useTransform(progress, [Math.max(0, at - 0.02), at], [0, 1]);
  return (
    <span aria-hidden="true" className="absolute left-0 top-[6px] h-[23px] w-[23px] overflow-hidden rounded-full border-[5px] border-night bg-rule">
      <motion.span className="absolute inset-0 bg-accent" style={{ opacity: lit }} />
    </span>
  );
};

const Workflow: React.FC<{ steps: NonNullable<Project['workflowSteps']> }> = ({ steps }) => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.65', 'end 0.6'] });
  return (
    <ol ref={ref} className="relative space-y-9">
      <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-px bg-rule" />
      <motion.span aria-hidden="true" className="absolute bottom-3 left-[10.5px] top-3 w-[2px] origin-top bg-accent" style={{ scaleY: scrollYProgress }} />
      {steps.map((s, i) => (
        <li key={s.step} className="relative pl-12">
          <StepDot progress={scrollYProgress} at={steps.length > 1 ? i / (steps.length - 1) : 0} />
          <p className="text-[14px] text-haze">Step {Number(s.step)}</p>
          <p className="display-wide text-[22px] text-paper">{sentence(s.label)}</p>
          <p className="mt-1 max-w-[52ch] leading-relaxed text-haze">{s.description}</p>
        </li>
      ))}
    </ol>
  );
};

/* ---------------- Page ---------------- */

const Bullets: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="space-y-4">
    {items.map((item) => (
      <li key={item} className="relative pl-6 leading-relaxed text-paper/90 before:absolute before:left-0 before:top-[0.62em] before:h-[7px] before:w-[7px] before:bg-accent">
        {item}
      </li>
    ))}
  </ul>
);

const Block: React.FC<{ id: string; title: string; children: React.ReactNode }> = ({ id, title, children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-rule pt-10 pb-16 sm:pb-20">
    <h2 id={`${id}-title`} className="display-wide mb-7 text-paper" style={{ fontSize: 'clamp(26px, 2.6vw, 38px)' }}>
      {title}
    </h2>
    {children}
  </section>
);

const NotFound: React.FC = () => (
  <main className="wrap flex min-h-[80svh] flex-col items-start justify-center gap-6 pt-32">
    <h1 className="display text-paper" style={{ fontSize: 'clamp(44px, 8vw, 120px)' }}>
      No case study here
    </h1>
    <p className="max-w-[44ch] text-haze">This address doesn't match any project. The four case studies are on the home page.</p>
    <RiftLink to="/#work" className="btn-signal">
      See the selected work
    </RiftLink>
  </main>
);

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const index = FEATURED_PROJECTS.findIndex((p) => p.slug === slug);
  const project = FEATURED_PROJECTS[index];
  const { scrollTo } = useSmoothScroll();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start end', 'end start'] });
  const heroClip = useTransform(heroProgress, [0.05, 0.42], ['inset(12% 9% 12% 9% round 6px)', 'inset(0% 0% 0% 0% round 0px)']);
  const heroScale = useTransform(heroProgress, [0.05, 0.42], [1.2, 1]);

  const sections = useMemo(() => {
    if (!project) return [];
    const list: { id: string; title: string }[] = [
      { id: 'cs-overview', title: 'Overview' },
      { id: 'cs-problem', title: 'The problem' },
      { id: 'cs-role', title: 'My role' },
      { id: 'cs-approach', title: 'Approach' },
    ];
    if (project.workflowSteps?.length) list.push({ id: 'cs-workflow', title: 'How it works' });
    if (project.architectureDiagram) list.push({ id: 'cs-architecture', title: 'Architecture' });
    list.push(
      { id: 'cs-decisions', title: 'Design decisions' },
      { id: 'cs-engineering', title: 'Engineering' },
      { id: 'cs-challenges', title: 'Challenges' },
      { id: 'cs-outcome', title: 'Outcome' },
      { id: 'cs-lessons', title: 'What I learned' },
    );
    return list;
  }, [project]);

  const [active, setActive] = useState('cs-overview');
  useEffect(() => {
    if (!project) return;
    document.title = `${project.title} case study · Olude Ifeoluwa`;
    const els = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-30% 0px -65% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      document.title = BASE_TITLE;
    };
  }, [project, sections]);

  if (!project) return <NotFound />;
  const next = FEATURED_PROJECTS[(index + 1) % FEATURED_PROJECTS.length];

  return (
    <main>
      <article>
        {/* Title */}
        <header className="wrap pt-32 sm:pt-40">
          <RiftLink to="/#work" label="Selected work" className="btn-line" data-cell>
            Back to selected work
          </RiftLink>
          <motion.h1
            key={project.slug}
            className="display mt-8 text-paper"
            style={{ fontSize: 'clamp(44px, 11.5vw, 200px)' }}
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { delayChildren: 0.15 } } }}
          >
            <KineticLetters text={project.title} stagger={0.035} />
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.8, ease: EASE }}
            className="mt-8 grid gap-10 lg:grid-cols-12"
          >
            <p className="text-paper lg:col-span-6 max-w-[34ch] leading-snug" style={{ fontSize: 'clamp(20px, 1.9vw, 28px)' }}>
              {project.tagline}
            </p>
            <div className="lg:col-span-6">
              <dl className="grid grid-cols-2 border-l border-t border-rule">
                {[
                  ['Role', project.role],
                  ['Year', project.year],
                  ['Stage', sentence(project.status)],
                  ['Built with', project.technologies.slice(0, 4).join(', ')],
                ].map(([label, value]) => (
                  <div key={label} data-cell data-cell-pad="0" className="border-b border-r border-rule px-4 py-4">
                    <dt className="label">{label}</dt>
                    <dd className="mt-1 text-[15px] leading-snug text-paper">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                {project.liveUrl && (
                  <a data-cell className="btn-signal" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    Visit the live site
                  </a>
                )}
                {project.githubUrl && (
                  <a data-cell className="btn-line" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    View the code on GitHub
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </header>

        {/* Screenshot: unclips and settles as it scrolls in */}
        {project.heroImage && (
          <div ref={heroRef} className="wrap mt-16 sm:mt-24">
            <motion.div className="mx-auto max-w-[1180px] overflow-hidden" style={{ clipPath: heroClip }}>
              <motion.div style={{ scale: heroScale }}>
                <LiquidImage src={project.heroImage} alt={`${project.title} interface`} className="w-full" imgClassName="h-auto" />
              </motion.div>
            </motion.div>
          </div>
        )}

        {/* Body */}
        <div className="wrap mt-20 grid gap-10 sm:mt-28 lg:grid-cols-12">
          <nav aria-label="Case study sections" className="hidden lg:col-span-3 lg:block">
            <ul className="sticky top-28 space-y-1">
              {sections.map((s) => {
                const isActive = active === s.id;
                return (
                  <li key={s.id} className="relative">
                    {isActive && (
                      <motion.span
                        layoutId="case-index"
                        className="absolute inset-y-1 left-0 w-[3px] bg-accent"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => scrollTo(`#${s.id}`, { offset: -100 })}
                      aria-current={isActive ? 'true' : undefined}
                      className={`block w-full cursor-pointer py-1.5 pl-5 text-left text-[15px] transition-colors duration-300 ${
                        isActive ? 'text-paper font-semibold' : 'text-haze hover:text-paper'
                      }`}
                    >
                      {s.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="lg:col-span-8 lg:col-start-5">
            <Block id="cs-overview" title="Overview">
              <p className="text-[19px] leading-relaxed text-paper max-w-[62ch]">{project.overview}</p>
              <p className="mt-5 leading-relaxed text-haze max-w-[62ch]">{project.context}</p>
            </Block>
            <Block id="cs-problem" title="The problem">
              <p className="leading-relaxed text-paper/90 max-w-[62ch]">{project.problem}</p>
            </Block>
            <Block id="cs-role" title="My role">
              <p className="leading-relaxed text-paper/90 max-w-[62ch]">{project.myRoleDetails}</p>
            </Block>
            <Block id="cs-approach" title="Approach">
              <Bullets items={project.approach} />
            </Block>
            {project.workflowSteps?.length ? (
              <Block id="cs-workflow" title="How it works">
                <Workflow steps={project.workflowSteps} />
              </Block>
            ) : null}
            {project.architectureDiagram && (
              <Block id="cs-architecture" title="Architecture">
                <Diagram source={project.architectureDiagram} />
              </Block>
            )}
            <Block id="cs-decisions" title="Design decisions">
              <Bullets items={project.designDecisions} />
            </Block>
            <Block id="cs-engineering" title="Engineering">
              <Bullets items={project.engineeringDetails} />
            </Block>
            <Block id="cs-challenges" title="Challenges">
              <div className="space-y-10">
                {project.challenges.map((c) => (
                  <div key={c.problem} className="grid gap-4 sm:grid-cols-2 sm:gap-8">
                    <div>
                      <p className="label mb-2">What got in the way</p>
                      <p className="leading-relaxed text-paper/90">{c.problem}</p>
                    </div>
                    <div>
                      <p className="label mb-2">How I solved it</p>
                      <p className="leading-relaxed text-paper/90">{c.resolution}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Block>
            <Block id="cs-outcome" title="Outcome">
              <p className="text-[19px] leading-relaxed text-paper max-w-[62ch]">{project.solutionSummary}</p>
            </Block>
            <Block id="cs-lessons" title="What I learned">
              <Bullets items={project.lessonsLearned} />
            </Block>
          </div>
        </div>
      </article>

      {/* Next project: the rift carries you straight into it */}
      <RiftLink
        to={`/work/${next.slug}`}
        label={next.title}
        data-cell
        data-cell-pad="0"
        className="group relative block overflow-hidden border-t border-rule"
      >
        <div className="wrap grid items-center gap-10 py-20 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="label">Next project</p>
            <p className="display mt-3 text-paper transition-colors duration-500 group-hover:text-accent" style={{ fontSize: 'clamp(44px, 9vw, 160px)' }}>
              {next.title}
            </p>
            <p className="mt-4 max-w-[44ch] text-haze">{next.tagline}</p>
          </div>
          {next.heroImage && (
            <div className="lg:col-span-5">
              <img
                src={next.heroImage}
                alt=""
                loading="lazy"
                className="w-full rounded-[3px] [clip-path:inset(0_0_0_0)] transition-[clip-path,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:[clip-path:inset(46%_46%_46%_46%)] lg:group-hover:[clip-path:inset(0_0_0_0)] lg:group-hover:scale-[1.02]"
              />
            </div>
          )}
        </div>
      </RiftLink>
    </main>
  );
};

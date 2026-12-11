import React, { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { RevealHeading } from '../motion/RevealHeading';
import { prefersReducedMotion } from '../../lib/smoothScroll';

interface Tile {
  id: string;
  src: string;
  alt: string;
  caption: string;
  document?: boolean;
  /** Where the tile starts before the collage assembles: x, y in vw/vh, rotation in degrees. */
  scatter: [number, number, number];
}

const TILES: Tile[] = [
  {
    id: 'award',
    src: '/assets/hackathon-award.jpg',
    alt: 'The team receiving the Hackton 1.0 Certificate of Excellence',
    caption: 'Receiving the third place Certificate of Excellence',
    scatter: [-18, 22, -7],
  },
  {
    id: 'team',
    src: '/assets/hackathon-team.jpg',
    alt: 'The WorkNest team at Hackton 1.0 in Ibadan',
    caption: 'The team at Hackton 1.0',
    scatter: [22, 30, 9],
  },
  {
    id: 'laptop',
    src: '/assets/hackathon-1078.webp',
    alt: 'Hackton 1.0 participants working together around a laptop',
    caption: 'Working together during the hackathon',
    scatter: [30, -10, -12],
  },
  {
    id: 'legit',
    src: '/assets/cert-legit.jpg',
    alt: 'Certified developer certificate from L.E.G.I.T Innovation Hub and the Oyo State Government',
    caption: 'Certified developer, L.E.G.I.T Innovation Hub with the Oyo State Government, August 2026',
    document: true,
    scatter: [-26, 40, 11],
  },
  {
    id: 'discuss',
    src: '/assets/hackathon-1075.webp',
    alt: 'Hackton 1.0 participants discussing their project',
    caption: 'Team discussions and shared ideas',
    scatter: [-8, 52, -5],
  },
  {
    id: 'kaggle',
    src: '/assets/cert-kaggle.png',
    alt: 'Kaggle Learn Python course certificate',
    caption: 'Python course certificate, Kaggle Learn, August 2026',
    document: true,
    scatter: [14, 60, 8],
  },
  {
    id: 'event',
    src: '/assets/hackathon-1074.webp',
    alt: 'Participants listening during Hackton 1.0 in Ibadan',
    caption: 'A moment from the event in Ibadan',
    scatter: [34, 46, -9],
  },
];

/* Featured tile first, then the rest in their original order. */
const SPANS = [
  'col-span-2 aspect-[3/2] lg:aspect-auto lg:col-span-7 lg:row-span-2',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-3',
  'lg:col-span-3',
  'lg:col-span-3',
  'lg:col-span-3',
];

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Grid collage: the photographs arrive scattered across the page and settle
 * into a grid as you scroll. Choosing one makes it the large picture and the
 * rest reflow around it.
 */
export const Recognition: React.FC = () => {
  const gridRef = useRef<HTMLUListElement>(null);
  const tileRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [featured, setFeatured] = useState('award');
  const reduced = prefersReducedMotion();

  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start end', 'start 0.25'] });

  // Individual transform properties compose with the transform framer-motion
  // uses for layout animations, so the two never fight.
  const assemble = (p: number) => {
    if (reduced) return;
    TILES.forEach((tile, i) => {
      const el = tileRefs.current[i];
      if (!el) return;
      const local = easeOut(Math.min(1, Math.max(0, (p - i * 0.035) / 0.75)));
      const k = 1 - local;
      const [x, y, r] = tile.scatter;
      el.style.translate = `${(x * k).toFixed(2)}vw ${(y * k).toFixed(2)}vh`;
      el.style.rotate = `${(r * k).toFixed(2)}deg`;
      el.style.scale = `${(1 - 0.18 * k).toFixed(3)}`;
    });
  };
  useMotionValueEvent(scrollYProgress, 'change', assemble);
  useLayoutEffect(() => {
    assemble(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ordered = [TILES.find((t) => t.id === featured)!, ...TILES.filter((t) => t.id !== featured)];
  const current = ordered[0];

  return (
    <section id="recognition" aria-labelledby="recognition-heading" className="relative py-24 sm:py-36 overflow-x-clip">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end mb-12 sm:mb-16">
          <RevealHeading
            id="recognition-heading"
            text="Third place at Hackton 1.0"
            className="text-paper lg:col-span-7"
            style={{ fontSize: 'clamp(40px, 6vw, 100px)' }}
          />
          <p className="text-haze leading-relaxed max-w-[52ch] lg:col-span-5">
            In August 2026 the WorkNest team presented at Hackton 1.0, run by the Oyo State Bureau of ICT and Digital Development for
            International Youth Day. I helped present the product and walked the judges through how it is built. We placed third and
            received a Certificate of Excellence.
          </p>
        </div>

        <LayoutGroup>
          <ul ref={gridRef} className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-12 lg:auto-rows-[clamp(150px,15vw,230px)]">
            {ordered.map((tile, index) => {
              const isFeatured = index === 0;
              const originalIndex = TILES.indexOf(tile);
              return (
                <motion.li
                  key={tile.id}
                  layout
                  ref={(el) => {
                    tileRefs.current[originalIndex] = el;
                  }}
                  transition={{ layout: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
                  className={`relative overflow-hidden rounded-[3px] ${isFeatured ? '' : 'aspect-[4/3] lg:aspect-auto'} ${SPANS[index]} ${
                    tile.document ? 'bg-sheet' : 'bg-deep'
                  }`}
                  style={{ zIndex: isFeatured ? 2 : 1 }}
                >
                  <button
                    data-cell
                    data-cell-pad="0"
                    type="button"
                    onClick={() => setFeatured(tile.id)}
                    aria-pressed={isFeatured}
                    aria-label={isFeatured ? `${tile.caption}, shown large` : `Show larger: ${tile.caption}`}
                    className="group absolute inset-0 block h-full w-full cursor-pointer"
                  >
                    <motion.img
                      layout
                      transition={{ layout: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
                      src={tile.src}
                      alt={tile.alt}
                      loading="lazy"
                      draggable={false}
                      className={`absolute inset-0 h-full w-full transition-[filter,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        tile.document ? 'object-contain p-[6%]' : 'object-cover'
                      } ${isFeatured ? '' : 'grayscale-[0.55] group-hover:grayscale-0 group-hover:scale-[1.04]'}`}
                    />
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </LayoutGroup>

        <div className="mt-5 min-h-[3.2em]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-paper max-w-[60ch]"
            >
              {current.caption}
            </motion.p>
          </AnimatePresence>
          <p className="label mt-1">Choose any picture to see it large.</p>
        </div>
      </div>
    </section>
  );
};

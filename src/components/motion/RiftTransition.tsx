import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { motion, useAnimate } from 'framer-motion';
import { Link, LinkProps, useNavigate } from 'react-router-dom';
import { prefersReducedMotion, useSmoothScroll } from '../../lib/smoothScroll';

/*
 * Rift transition: jagged shards drop over the page, yellow cracks run along
 * their seams, the route changes underneath, then the shards fall away.
 */

const SHARDS = 6;
const STEPS = 12;

// Deterministic jitter so the cracks look hand-broken but never shift between renders.
const jitter = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function buildSeams() {
  const seams: { x: number; y: number }[][] = [];
  for (let k = 0; k <= SHARDS; k++) {
    const base = (k / SHARDS) * 100;
    const points = [];
    for (let s = 0; s <= STEPS; s++) {
      const edge = k === 0 || k === SHARDS;
      const x = edge ? base : base + (jitter(k * 31 + s * 7) - 0.5) * 9;
      points.push({ x, y: (s / STEPS) * 100 });
    }
    seams.push(points);
  }
  return seams;
}

const SEAMS = buildSeams();
const SHARD_CLIPS = Array.from({ length: SHARDS }, (_, k) => {
  const left = SEAMS[k];
  const right = [...SEAMS[k + 1]].reverse();
  return `polygon(${[...left, ...right].map((p) => `${p.x}% ${p.y}%`).join(', ')})`;
});
// Slightly different shades of the page colour (set per theme in index.css).
const SHARD_TONES = ['var(--rift-1)', 'var(--rift-2)', 'var(--rift-3)', 'var(--rift-4)', 'var(--rift-5)', 'var(--rift-6)'];
// Middle shards move first, so the break starts in the centre.
const ORDER = Array.from({ length: SHARDS }, (_, k) => Math.abs(k - (SHARDS - 1) / 2));

interface RiftApi {
  go: (to: string, label?: string) => void;
  busy: boolean;
}

const RiftContext = createContext<RiftApi>({ go: () => {}, busy: false });

export const RiftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const { stop, start } = useSmoothScroll();
  const [scope, animate] = useAnimate();
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState('');
  const busyRef = useRef(false);

  const go = useCallback(
    async (to: string, nextLabel = '') => {
      if (busyRef.current) return;
      if (prefersReducedMotion()) {
        navigate(to);
        return;
      }
      busyRef.current = true;
      setLabel(nextLabel);
      setActive(true);
      stop();

      // Whatever happens to the animation, never leave the page covered.
      let navigated = false;
      const finish = () => {
        window.clearTimeout(safety);
        if (!navigated) navigate(to);
        navigated = true;
        setActive(false);
        start();
        busyRef.current = false;
      };
      const safety = window.setTimeout(() => {
        (scope.current as HTMLDivElement | null)?.querySelectorAll<HTMLElement>('[data-shard]').forEach((el) => {
          el.style.transform = 'translateY(-102%)';
        });
        finish();
      }, 4000);

      // Wait one frame so the overlay is mounted before animating it.
      await new Promise((r) => requestAnimationFrame(() => r(null)));

      const root = scope.current as HTMLDivElement | null;
      if (!root) {
        finish();
        return;
      }
      const shards = Array.from(root.querySelectorAll<HTMLElement>('[data-shard]'));
      const cracks = Array.from(root.querySelectorAll<SVGPathElement>('[data-crack]'));
      const word = root.querySelector<HTMLElement>('[data-rift-label]');

      await Promise.all(
        shards.map((el, i) =>
          animate(el, { y: ['-102%', '0%'], rotate: [i % 2 ? 2 : -2, 0] }, { duration: 0.55, delay: ORDER[i] * 0.06, ease: [0.76, 0, 0.24, 1] }),
        ),
      );
      animate(cracks, { pathLength: [0, 1], opacity: [1, 1] }, { duration: 0.32, ease: 'easeOut' });
      if (word) animate(word, { opacity: [0, 1], y: [24, 0] }, { duration: 0.4, ease: [0.16, 1, 0.3, 1] });

      navigate(to);
      navigated = true;
      await new Promise((r) => setTimeout(r, 380));

      if (word) animate(word, { opacity: 0, y: -24 }, { duration: 0.3 });
      animate(cracks, { opacity: 0 }, { duration: 0.25 });
      await Promise.all(
        shards.map((el, i) =>
          animate(
            el,
            { y: '108%', rotate: i % 2 ? 3 : -3, x: `${(i - (SHARDS - 1) / 2) * 1.5}%` },
            { duration: 0.75, delay: 0.08 + ORDER[i] * 0.07, ease: [0.55, 0, 0.75, 0.2] },
          ),
        ),
      );

      shards.forEach((el) => {
        el.style.transform = 'translateY(-102%)';
      });
      finish();
    },
    [animate, navigate, scope, start, stop],
  );

  const api = useMemo(() => ({ go, busy: active }), [go, active]);

  return (
    <RiftContext.Provider value={api}>
      {children}
      <div
        ref={scope}
        aria-hidden="true"
        className="fixed inset-0 z-[90] overflow-hidden"
        style={{ pointerEvents: active ? 'auto' : 'none', visibility: active ? 'visible' : 'hidden' }}
      >
        {SHARD_CLIPS.map((clip, i) => (
          <div
            key={i}
            data-shard
            className="absolute inset-0 will-change-transform"
            style={{ clipPath: clip, background: SHARD_TONES[i], transform: 'translateY(-102%)' }}
          />
        ))}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {SEAMS.slice(1, -1).map((seam, i) => (
            <motion.path
              key={i}
              data-crack
              d={`M ${seam.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
              fill="none"
              className="stroke-accent"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span data-rift-label className="display text-paper opacity-0 px-6 text-center" style={{ fontSize: 'clamp(40px, 9vw, 140px)' }}>
            {label}
          </span>
        </div>
      </div>
    </RiftContext.Provider>
  );
};

export const useRift = () => useContext(RiftContext);

/** A router link that plays the rift transition. Modified clicks still open normally. */
export const RiftLink: React.FC<LinkProps & { label?: string }> = ({ to, label, onClick, ...rest }) => {
  const { go } = useRift();
  return (
    <Link
      to={to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(typeof to === 'string' ? to : `${to.pathname ?? ''}${to.hash ?? ''}`, label);
      }}
      {...rest}
    />
  );
};

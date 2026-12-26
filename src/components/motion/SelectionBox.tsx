import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * A spreadsheet-style cell cursor: a yellow selection frame with a fill handle
 * that glides to whatever [data-cell] element the pointer is over.
 * Mouse-only; touch screens never see it.
 */
export const SelectionBox: React.FC = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const w = useMotionValue(0);
  const h = useMotionValue(0);
  const opacity = useMotionValue(0);
  const spring = { stiffness: 520, damping: 42, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  const sw = useSpring(w, spring);
  const sh = useSpring(h, spring);
  const so = useSpring(opacity, { stiffness: 400, damping: 40 });
  const targetRef = useRef<HTMLElement | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef(true);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;

    const place = () => {
      const el = targetRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const pad = Number(el.dataset.cellPad ?? 6);
      x.set(r.left - pad);
      y.set(r.top - pad);
      w.set(r.width + pad * 2);
      h.set(r.height + pad * 2);
      if (firstRef.current) {
        // Appear in place the first time instead of flying in from the corner.
        sx.jump(r.left - pad);
        sy.jump(r.top - pad);
        sw.jump(r.width + pad * 2);
        sh.jump(r.height + pad * 2);
        firstRef.current = false;
      }
    };

    const loop = () => {
      place();
      raf = requestAnimationFrame(loop);
    };

    const onOver = (e: PointerEvent) => {
      const cell = (e.target as HTMLElement | null)?.closest?.('[data-cell]') as HTMLElement | null;
      if (cell === targetRef.current) return;
      targetRef.current = cell;
      cancelAnimationFrame(raf);
      if (cell) {
        // Panels have their own highlight colour, so take it from the cell.
        boxRef.current?.style.setProperty('--color-accent', getComputedStyle(cell).getPropertyValue('--color-accent'));
        opacity.set(1);
        loop();
      } else {
        opacity.set(0);
        firstRef.current = true;
      }
    };

    document.addEventListener('pointerover', onOver);
    return () => {
      document.removeEventListener('pointerover', onOver);
      cancelAnimationFrame(raf);
    };
  }, [h, opacity, sh, sw, sx, sy, w, x, y]);

  return (
    <motion.div
      ref={boxRef}
      aria-hidden="true"
      className="fixed left-0 top-0 z-[70] pointer-events-none border border-accent/50 rounded-[10px]"
      style={{ x: sx, y: sy, width: sw, height: sh, opacity: so }}
    >
    </motion.div>
  );
};

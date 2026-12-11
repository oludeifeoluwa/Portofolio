import React, { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&+=/<>';

interface ScrambleTextProps {
  text: string;
  /** When to scramble: on hover of the nearest parent with data-scramble-host (or itself), or once on mount. */
  trigger?: 'hover' | 'mount';
  className?: string;
  /** Frames between each letter settling. */
  speed?: number;
}

/**
 * Letters cycle through random glyphs, then settle left to right.
 * Layout width stays fixed because the real text sits underneath, invisible.
 */
export const ScrambleText: React.FC<ScrambleTextProps> = ({ text, trigger = 'hover', className = '', speed = 1.4 }) => {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);

  const run = useCallback(() => {
    if (prefersReducedMotion()) return;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    let frame = 0;
    const tick = () => {
      frame++;
      let done = true;
      const next = text
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' ';
          if (frame > i * speed + 5) return char;
          done = false;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);
      if (!done) frameRef.current = requestAnimationFrame(tick);
      else frameRef.current = null;
    };
    tick();
  }, [speed, text]);

  useEffect(() => {
    setDisplay(text);
    if (trigger === 'mount') run();
  }, [run, text, trigger]);

  useEffect(() => {
    if (trigger !== 'hover') return;
    const host = rootRef.current?.closest('[data-scramble-host]') ?? rootRef.current;
    if (!host) return;
    host.addEventListener('pointerenter', run);
    host.addEventListener('focusin', run);
    return () => {
      host.removeEventListener('pointerenter', run);
      host.removeEventListener('focusin', run);
    };
  }, [run, trigger]);

  useEffect(() => () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <span ref={rootRef} className={`relative inline-block whitespace-nowrap ${className}`}>
      <span className="opacity-0" aria-hidden="true">{text}</span>
      <span className="absolute left-0 top-0" aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
};

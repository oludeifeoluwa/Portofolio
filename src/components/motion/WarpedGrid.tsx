import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

/** Grid and highlight colours of the current theme. */
const readColors = () => {
  const css = getComputedStyle(document.documentElement);
  return {
    line: css.getPropertyValue('--grid-line').trim() || '#262b66',
    mark: css.getPropertyValue('--color-accent').trim() || '#ffe14d',
  };
};

/**
 * A spreadsheet grid that bulges away from the cursor like a lens pressed
 * into the page. Redraws only while the pointer moves or the bulge settles.
 */
export const WarpedGrid: React.FC<{ className?: string; cell?: number }> = ({ className = '', cell = 56 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = prefersReducedMotion();

    let w = 0;
    let h = 0;
    let raf = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, s: 0, ts: 0 };
    let colors = readColors();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const warp = (x: number, y: number): [number, number] => {
      if (mouse.s < 0.001) return [x, y];
      const dx = x - mouse.x;
      const dy = y - mouse.y;
      const d2 = dx * dx + dy * dy;
      const sigma = 170;
      const f = Math.exp(-d2 / (2 * sigma * sigma)) * mouse.s;
      const d = Math.sqrt(d2) || 1;
      const push = f * 46;
      return [x + (dx / d) * push, y + (dy / d) * push];
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const seg = cell / 4;
      const offsetX = (w % cell) / 2;
      const offsetY = (h % cell) / 2;

      const strokeLine = (points: [number, number][]) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      };

      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.line;
      for (let x = offsetX; x <= w; x += cell) {
        const pts: [number, number][] = [];
        for (let y = -cell; y <= h + cell; y += seg) pts.push(warp(x, y));
        strokeLine(pts);
      }
      for (let y = offsetY; y <= h; y += cell) {
        const pts: [number, number][] = [];
        for (let x = -cell; x <= w + cell; x += seg) pts.push(warp(x, y));
        strokeLine(pts);
      }

      // A highlighted cell under the cursor, like a selected spreadsheet cell.
      if (mouse.s > 0.02) {
        const cx = Math.floor((mouse.x - offsetX) / cell) * cell + offsetX;
        const cy = Math.floor((mouse.y - offsetY) / cell) * cell + offsetY;
        const corners = [warp(cx, cy), warp(cx + cell, cy), warp(cx + cell, cy + cell), warp(cx, cy + cell)];
        ctx.globalAlpha = Math.min(1, mouse.s);
        ctx.strokeStyle = colors.mark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        corners.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const tick = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.16;
      mouse.y += (mouse.ty - mouse.y) * 0.16;
      mouse.s += (mouse.ts - mouse.s) * 0.1;
      draw();
      const moving = Math.abs(mouse.tx - mouse.x) > 0.3 || Math.abs(mouse.ty - mouse.y) > 0.3 || Math.abs(mouse.ts - mouse.s) > 0.004;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const r = host.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
      if (mouse.s < 0.01) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.ts = 1;
      kick();
    };
    const onLeave = () => {
      mouse.ts = 0;
      kick();
    };

    const onTheme = () => {
      colors = readColors();
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('themechange', onTheme);
    return () => {
      ro.disconnect();
      window.removeEventListener('themechange', onTheme);
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [cell]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};

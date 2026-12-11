import React, { useEffect, useId, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

interface LiquidImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Ripple while the pointer is over the image. */
  rippleOnHover?: boolean;
}

/**
 * Liquid distortion: the image arrives warped, like a reflection in water,
 * and settles flat. Hovering stirs it again. Built on an SVG displacement
 * filter that only animates while something is happening.
 */
export const LiquidImage: React.FC<LiquidImageProps> = ({ src, alt, className = '', imgClassName = '', rippleOnHover = true }) => {
  const id = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const state = useRef({ scale: 90, target: 90, phase: 0, raf: 0, hovering: false });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const s = state.current;

    if (prefersReducedMotion()) {
      s.scale = 0;
      s.target = 0;
      dispRef.current?.setAttribute('scale', '0');
      wrap.style.filter = 'none';
      return;
    }

    const step = () => {
      s.scale += (s.target - s.scale) * 0.06;
      s.phase += 0.012;
      const f = 0.008 + Math.sin(s.phase) * 0.003;
      turbRef.current?.setAttribute('baseFrequency', `${f.toFixed(4)} ${(f * 1.6).toFixed(4)}`);
      dispRef.current?.setAttribute('scale', s.scale.toFixed(2));
      wrap.style.filter = s.scale < 0.3 && !s.hovering ? 'none' : `url(#${id})`;
      if (Math.abs(s.target - s.scale) > 0.2 || s.hovering) s.raf = requestAnimationFrame(step);
      else s.raf = 0;
    };
    const kick = () => {
      if (!s.raf) s.raf = requestAnimationFrame(step);
    };

    // Settle once the image scrolls into view.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        s.target = 0;
        kick();
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(wrap);

    const enter = () => {
      if (!rippleOnHover) return;
      s.hovering = true;
      s.target = 18;
      kick();
    };
    const leave = () => {
      s.hovering = false;
      s.target = 0;
      kick();
    };
    wrap.addEventListener('pointerenter', enter);
    wrap.addEventListener('pointerleave', leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(s.raf);
      wrap.removeEventListener('pointerenter', enter);
      wrap.removeEventListener('pointerleave', leave);
    };
  }, [id, rippleOnHover]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`} style={{ filter: `url(#${id})` }}>
      <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.008 0.013" numOctaves={2} seed={4} />
          <feDisplacementMap ref={dispRef} in="SourceGraphic" scale="90" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <img src={src} alt={alt} className={`block h-full w-full object-cover ${imgClassName}`} draggable={false} />
    </div>
  );
};

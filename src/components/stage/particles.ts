import * as THREE from 'three';

/*
 * One field of particles that morphs between targets: scattered dust, a name
 * written in dots, or a project screenshot rebuilt as a dot matrix.
 * Every target uses the same particle count; unused particles become dust.
 */

export interface ParticleTarget {
  positions: Float32Array; // x, y in stage pixels, origin at centre, y up
  colors: Float32Array; // r, g, b in 0..1 (sRGB)
  sizes: Float32Array; // point diameter in CSS pixels
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const DELAY_SPREAD = 0.35;

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aColorFrom;
  attribute vec3 aColorTo;
  attribute float aSizeFrom;
  attribute float aSizeTo;
  attribute float aSeed;

  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMotion;
  uniform float uScatter;
  uniform vec2 uMouse;
  uniform float uMouseStrength;
  uniform vec3 uAccent;

  varying vec3 vColor;

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float delay = aSeed * ${DELAY_SPREAD.toFixed(2)};
    float t = clamp((uProgress - delay) / (1.0 - ${DELAY_SPREAD.toFixed(2)}), 0.0, 1.0);
    float e = easeInOutCubic(t);
    vec3 pos = mix(aFrom, aTo, e);

    // Particles fan out mid-flight, so a morph reads as a swirl, not a slide.
    float arc = sin(e * 3.14159265) * uMotion;
    pos.x += sin(aSeed * 40.0 + uTime * 0.6) * 70.0 * arc;
    pos.y += cos(aSeed * 31.0 + uTime * 0.5) * 70.0 * arc;

    // A slow breath while at rest.
    pos.x += sin(uTime * 0.8 + aSeed * 12.0) * 0.7 * uMotion;
    pos.y += cos(uTime * 0.7 + aSeed * 9.0) * 0.7 * uMotion;

    // Scroll-driven drift on the opening screen.
    pos.x += sin(aSeed * 91.0) * uScatter * 46.0 * (0.4 + aSeed);
    pos.y += (cos(aSeed * 57.0) * 0.6 + 0.8) * uScatter * 60.0 * (0.4 + aSeed);

    // The cursor pushes particles aside and highlights them.
    vec2 d = pos.xy - uMouse;
    float dist = length(d);
    float force = (1.0 - smoothstep(0.0, 130.0, dist)) * uMouseStrength;
    pos.xy += normalize(d + vec2(0.0001)) * force * 38.0;

    vColor = mix(aColorFrom, aColorTo, e);
    float glow = (1.0 - smoothstep(10.0, 170.0, dist)) * uMouseStrength;
    vColor = mix(vColor, uAccent, glow * 0.9);

    float size = mix(aSizeFrom, aSizeTo, e) * (1.0 + force * 0.55);
    gl_PointSize = size * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, 1.0 - smoothstep(0.36, 0.5, d));
  }
`;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function allocate(count: number): ParticleTarget {
  return {
    positions: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    sizes: new Float32Array(count),
  };
}

export class ParticleEngine {
  readonly count: number;
  onSettled: (() => void) | null = null;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  private geometry = new THREE.BufferGeometry();
  private material: THREE.ShaderMaterial;
  private from: ParticleTarget;
  private to: ParticleTarget;
  private seeds: Float32Array;
  private progress = 1;
  private duration = 1.7;
  private morphStart = 0;
  private settled = true;
  private raf = 0;
  private visible = false; // allowed to draw: the stage is on screen
  private looping = false;
  private lastBusy = 0;
  private mouseTarget = 0;
  private scatter = 0;
  private startTime = performance.now();

  constructor(canvas: HTMLCanvasElement, count: number, private reduced: boolean) {
    this.count = count;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.from = allocate(count);
    this.to = allocate(count);
    this.seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) this.seeds[i] = Math.random();

    const g = this.geometry;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('aFrom', new THREE.BufferAttribute(this.from.positions, 3));
    g.setAttribute('aTo', new THREE.BufferAttribute(this.to.positions, 3));
    g.setAttribute('aColorFrom', new THREE.BufferAttribute(this.from.colors, 3));
    g.setAttribute('aColorTo', new THREE.BufferAttribute(this.to.colors, 3));
    g.setAttribute('aSizeFrom', new THREE.BufferAttribute(this.from.sizes, 1));
    g.setAttribute('aSizeTo', new THREE.BufferAttribute(this.to.sizes, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(this.seeds, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uProgress: { value: 1 },
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uMotion: { value: reduced ? 0 : 1 },
        uScatter: { value: 0 },
        uMouse: { value: new THREE.Vector2(99999, 99999) },
        uMouseStrength: { value: 0 },
        uAccent: { value: new THREE.Color().setRGB(...(readStagePalette().accent as [number, number, number])) },
      },
    });

    const points = new THREE.Points(g, this.material);
    points.frustumCulled = false;
    this.scene.add(points);
  }

  setSize(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    this.camera.left = -w / 2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = -h / 2;
    this.camera.updateProjectionMatrix();
    this.material.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    this.render();
  }

  /** The colour particles take near the cursor. */
  setAccent(rgb: number[]) {
    (this.material.uniforms.uAccent.value as THREE.Color).setRGB(rgb[0], rgb[1], rgb[2]);
  }

  /** Jump straight to a target with no animation. */
  set(target: ParticleTarget) {
    this.from.positions.set(target.positions);
    this.from.colors.set(target.colors);
    this.from.sizes.set(target.sizes);
    this.to.positions.set(target.positions);
    this.to.colors.set(target.colors);
    this.to.sizes.set(target.sizes);
    this.progress = 1;
    this.markDirty();
    this.render();
  }

  /** Morph from wherever the particles are now toward a new target. */
  morphTo(target: ParticleTarget, duration = 1.7) {
    const p = this.progress;
    const { from, to, seeds } = this;
    for (let i = 0; i < this.count; i++) {
      const t = Math.min(1, Math.max(0, (p - seeds[i] * DELAY_SPREAD) / (1 - DELAY_SPREAD)));
      const e = easeInOutCubic(t);
      for (let k = 0; k < 3; k++) {
        const j = i * 3 + k;
        from.positions[j] += (to.positions[j] - from.positions[j]) * e;
        from.colors[j] += (to.colors[j] - from.colors[j]) * e;
      }
      from.sizes[i] += (to.sizes[i] - from.sizes[i]) * e;
    }
    to.positions.set(target.positions);
    to.colors.set(target.colors);
    to.sizes.set(target.sizes);
    this.markDirty();

    this.duration = this.reduced ? 0 : duration;
    this.progress = this.reduced ? 1 : 0;
    this.morphStart = performance.now();
    this.settled = false;
    if (this.reduced) this.render();
    this.wake();
  }

  setPointer(x: number, y: number, inside: boolean) {
    (this.material.uniforms.uMouse.value as THREE.Vector2).set(x, y);
    this.mouseTarget = inside && !this.reduced ? 1 : 0;
    this.wake();
  }

  setScatter(value: number) {
    const next = this.reduced ? 0 : value;
    if (next === this.scatter) return;
    this.scatter = next;
    this.material.uniforms.uScatter.value = next;
    this.wake();
  }

  /** The stage is on screen: drawing is allowed. */
  start() {
    this.visible = true;
    this.wake();
  }

  /** The stage is off screen: stop drawing entirely. */
  stop() {
    this.visible = false;
    this.looping = false;
    cancelAnimationFrame(this.raf);
  }

  /*
   * Draw continuously only while something moves: a morph, the cursor, or
   * scroll drift. Once everything has been still for a moment the loop sleeps,
   * so a settled page costs nothing.
   */
  private wake() {
    this.lastBusy = performance.now();
    if (!this.visible || this.looping) return;
    this.looping = true;
    const tick = () => {
      if (!this.looping) return;
      this.update();
      this.render();
      const u = this.material.uniforms;
      const busy = this.progress < 1 || this.mouseTarget > 0 || u.uMouseStrength.value > 0.01;
      const now = performance.now();
      if (busy) this.lastBusy = now;
      if (now - this.lastBusy > 900) {
        this.looping = false;
        return;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  dispose() {
    this.stop();
    this.onSettled = null;
    this.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }

  private update() {
    const u = this.material.uniforms;
    if (this.progress < 1) {
      this.progress = this.duration <= 0 ? 1 : Math.min(1, (performance.now() - this.morphStart) / (this.duration * 1000));
    }
    if (this.progress >= 1 && !this.settled) {
      this.settled = true;
      this.onSettled?.();
    }
    u.uProgress.value = this.progress;
    u.uTime.value = this.reduced ? 0 : (performance.now() - this.startTime) / 1000;
    u.uMouseStrength.value += (this.mouseTarget - u.uMouseStrength.value) * 0.08;
  }

  private render() {
    if (this.reduced && this.progress < 1) this.progress = 1;
    if (this.reduced && !this.settled) {
      this.settled = true;
      this.material.uniforms.uProgress.value = 1;
      this.onSettled?.();
    }
    this.renderer.render(this.scene, this.camera);
  }

  private markDirty() {
    for (const name of ['aFrom', 'aTo', 'aColorFrom', 'aColorTo', 'aSizeFrom', 'aSizeTo']) {
      (this.geometry.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
    }
  }
}

/* ---------------- Palette ---------------- */

/** Stage colours as 0 to 1 RGB, taken from the page's colour roles so the dots follow the theme. */
export interface StagePalette {
  stage: number[]; // the page colour behind the canvas
  text: number[]; // main text
  soft: number[]; // secondary text
  accent: number[]; // the glow under the cursor
  light: boolean;
}

const DARK_PALETTE: StagePalette = {
  stage: [0.063, 0.075, 0.227],
  text: [0.933, 0.941, 1],
  soft: [0.62, 0.64, 0.83],
  accent: [1, 0.882, 0.302],
  light: false,
};

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour to 0 to 1 RGB, letting the canvas do the parsing. */
function cssColorToRgb(value: string): number[] | null {
  const color = value.trim();
  if (!color) return null;
  probe ??= document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  probe.fillStyle = '#000000';
  probe.fillStyle = color;
  const out = String(probe.fillStyle);
  const hex = /^#([0-9a-f]{6})$/i.exec(out);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16) / 255);
  const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(out);
  return rgb ? [rgb[1], rgb[2], rgb[3]].map((n) => Number(n) / 255) : null;
}

export function readStagePalette(): StagePalette {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: number[]) => cssColorToRgb(css.getPropertyValue(name)) ?? fallback;
  const stage = read('--color-night', DARK_PALETTE.stage);
  return {
    stage,
    text: read('--color-paper', DARK_PALETTE.text),
    soft: read('--color-haze', DARK_PALETTE.soft),
    accent: read('--color-accent', DARK_PALETTE.accent),
    light: 0.2126 * stage[0] + 0.7152 * stage[1] + 0.0722 * stage[2] > 0.5,
  };
}

/* ---------------- Target builders ---------------- */

/** Fill particles from `start` onward with faint dust spread across the stage. */
function fillDust(t: ParticleTarget, start: number, w: number, h: number, palette: StagePalette) {
  const { stage, soft, light } = palette;
  for (let i = start; i < t.sizes.length; i++) {
    t.positions[i * 3] = (Math.random() - 0.5) * w * 1.05;
    t.positions[i * 3 + 1] = (Math.random() - 0.5) * h * 1.05;
    t.positions[i * 3 + 2] = 0;
    const dim = 0.25 + Math.random() * 0.25;
    // Dark: dim specks of the secondary colour. Light: the same, faded into the paper.
    for (let k = 0; k < 3; k++) t.colors[i * 3 + k] = light ? stage[k] + (soft[k] - stage[k]) * dim : soft[k] * dim;
    t.sizes[i] = 0.9 + Math.random() * 1.1;
  }
}

function shuffleInPlace<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

export function buildDust(count: number, w: number, h: number, palette = readStagePalette()): ParticleTarget {
  const t = allocate(count);
  fillDust(t, 0, w, h, palette);
  return t;
}

/**
 * Lines of text written in particles. Returns the target and the block's
 * measured height so the layout can place copy underneath.
 */
export function buildText(
  lines: string[],
  box: { x: number; y: number; width: number; maxHeight: number },
  count: number,
  w: number,
  h: number,
  palette = readStagePalette(),
): { target: ParticleTarget; height: number } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const font = (size: number) => {
    ctx.font = `800 ${size}px Archivo, sans-serif`;
    (ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'expanded';
  };

  font(100);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const lineFactor = 0.9;
  const size = Math.max(24, Math.min((100 * box.width) / widest, box.maxHeight / (lines.length * lineFactor)));
  const lineHeight = size * lineFactor;
  const height = Math.ceil(lineHeight * lines.length + size * 0.12);

  canvas.width = Math.ceil(box.width);
  canvas.height = height;
  font(size);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, i) => ctx.fillText(line, 0, (i + 1) * lineHeight - size * 0.08));

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++;

  const budget = Math.floor(count * 0.82);
  const spacing = Math.max(1.6, Math.sqrt(filled / budget));
  const picks: number[] = [];
  for (let y = spacing / 2; y < canvas.height; y += spacing) {
    for (let x = spacing / 2; x < canvas.width; x += spacing) {
      const jx = x + (Math.random() - 0.5) * spacing * 0.5;
      const jy = y + (Math.random() - 0.5) * spacing * 0.5;
      const px = Math.min(canvas.width - 1, Math.max(0, Math.round(jx)));
      const py = Math.min(canvas.height - 1, Math.max(0, Math.round(jy)));
      if (data[(py * canvas.width + px) * 4 + 3] > 128) picks.push(jx, jy);
    }
  }

  const points = picks.length / 2;
  const used = Math.min(points, budget);
  const order = Array.from({ length: points }, (_, i) => i);
  if (points > budget) shuffleInPlace(order);

  const t = allocate(count);
  const dot = Math.max(1.6, spacing * 1.05);
  for (let i = 0; i < used; i++) {
    const k = order[i];
    t.positions[i * 3] = box.x + picks[k * 2] - w / 2;
    t.positions[i * 3 + 1] = h / 2 - (box.y + picks[k * 2 + 1]);
    const tint = Math.random() < 0.1 ? palette.soft : palette.text;
    t.colors[i * 3] = tint[0];
    t.colors[i * 3 + 1] = tint[1];
    t.colors[i * 3 + 2] = tint[2];
    t.sizes[i] = dot * (0.8 + Math.random() * 0.35);
  }
  fillDust(t, used, w, h, palette);
  return { target: t, height };
}

/** A screenshot rebuilt as a dot matrix, each dot carrying the pixel's colour. */
export function buildImage(
  img: HTMLImageElement,
  rect: Rect,
  count: number,
  w: number,
  h: number,
  palette = readStagePalette(),
): ParticleTarget {
  const { stage } = palette;
  const spacing = Math.max(2.5, Math.sqrt((rect.w * rect.h) / (count * 0.9)));
  const cols = Math.max(1, Math.floor(rect.w / spacing));
  const rows = Math.max(1, Math.floor(rect.h / spacing));
  const stepX = rect.w / cols;
  const stepY = rect.h / rows;

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, cols, rows);
  const data = ctx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    lum[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
  }
  // The most common brightness is the page background; dots that differ from it carry the content.
  const sorted = Float32Array.from(lum).sort();
  const bg = sorted[Math.floor(n / 2)];
  let spread = 0;
  for (let i = 0; i < n; i++) spread = Math.max(spread, Math.abs(lum[i] - bg));
  spread = Math.max(spread, 0.15);

  const t = allocate(count);
  const used = Math.min(n, count);
  for (let i = 0; i < used; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    t.positions[i * 3] = rect.x + (c + 0.5) * stepX - w / 2;
    t.positions[i * 3 + 1] = h / 2 - (rect.y + (r + 0.5) * stepY);
    const ink = Math.min(1, Math.abs(lum[i] - bg) / spread);
    // Background dots sink toward the stage colour; content dots keep their own.
    const sink = (1 - Math.pow(ink, 0.5)) * 0.62;
    for (let k = 0; k < 3; k++) t.colors[i * 3 + k] = (data[i * 4 + k] / 255) * (1 - sink) + stage[k] * sink;
    t.sizes[i] = spacing * (0.4 + 0.58 * Math.pow(ink, 0.55));
  }
  fillDust(t, used, w, h, palette);
  return t;
}

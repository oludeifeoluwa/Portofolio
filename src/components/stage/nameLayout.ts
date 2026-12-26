const LINE_FACTOR = 0.9;

export interface NameBox {
  x: number;
  y: number;
  width: number;
  maxHeight: number;
}

export function setNameFont(ctx: CanvasRenderingContext2D, size: number) {
  ctx.font = `700 ${size}px Archivo, sans-serif`;
  (ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'expanded';
}

/** Type size and block height for the name. Kept apart from the particles so the copy below can be placed before they load. */
export function measureName(lines: string[], box: NameBox) {
  const ctx = document.createElement('canvas').getContext('2d')!;
  setNameFont(ctx, 100);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const size = Math.max(24, Math.min((100 * box.width) / widest, box.maxHeight / (lines.length * LINE_FACTOR)));
  const lineHeight = size * LINE_FACTOR;
  return { size, lineHeight, height: Math.ceil(lineHeight * lines.length + size * 0.12) };
}

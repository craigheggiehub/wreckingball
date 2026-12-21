import { shade, type Blueprint, type TextLayout, type TextPalette } from '../core/blueprints';

function prepCanvas(canvas: HTMLCanvasElement, fallbackW: number, fallbackH: number): { ctx: CanvasRenderingContext2D; w: number; h: number } | null {
  const w = canvas.clientWidth || fallbackW;
  const h = canvas.clientHeight || fallbackH;
  if (w <= 0 || h <= 0) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

const COS = 0.8660254;
const SIN = 0.5;

/**
 * Draws a crisp isometric voxel thumbnail of a blueprint.
 * Only faces that point toward the viewer (+x, +y, +z) and are not hidden
 * by a neighbour are painted, so thick buildings stay light to draw.
 */
export function drawBlueprintThumb(canvas: HTMLCanvasElement, bp: Blueprint): void {
  const setup = prepCanvas(canvas, 286, 136);
  if (!setup) return;
  const { ctx, w, h } = setup;
  if (!bp.cells.length) return;

  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const set = new Set<string>();
  for (const c of bp.cells) set.add(key(c.x, c.y, c.z));

  type Face = { pts: [number, number][]; color: string; depth: number };
  const faces: Face[] = [];
  const rawPts: [number, number][][] = [];

  const project = (x: number, y: number, z: number): [number, number] => [(x - z) * COS, (x + z) * SIN - y];

  for (const c of bp.cells) {
    const { x, y, z, color } = c;
    const depth = x + y + z + (x + z) * 0.011 + y * 0.0001;
    const topVisible = !set.has(key(x, y + 1, z));
    const frontVisible = !set.has(key(x, y, z + 1));
    const rightVisible = !set.has(key(x + 1, y, z));

    if (topVisible) {
      const pts: [number, number][] = [
        project(x, y + 1, z),
        project(x + 1, y + 1, z),
        project(x + 1, y + 1, z + 1),
        project(x, y + 1, z + 1),
      ];
      rawPts.push(pts);
      faces.push({ pts, color: shade(color, 0.2), depth });
    }
    if (frontVisible) {
      const pts: [number, number][] = [
        project(x, y, z + 1),
        project(x + 1, y, z + 1),
        project(x + 1, y + 1, z + 1),
        project(x, y + 1, z + 1),
      ];
      rawPts.push(pts);
      faces.push({ pts, color: shade(color, -0.06), depth: depth + 0.00005 });
    }
    if (rightVisible) {
      const pts: [number, number][] = [
        project(x + 1, y, z),
        project(x + 1, y, z + 1),
        project(x + 1, y + 1, z + 1),
        project(x + 1, y + 1, z),
      ];
      rawPts.push(pts);
      faces.push({ pts, color: shade(color, -0.24), depth: depth + 0.0001 });
    }
  }
  if (!faces.length) return;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pts of rawPts) {
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }
  const padX = 18;
  const padTop = 14;
  const padBottom = 12;
  const availW = Math.max(1, w - padX * 2);
  const availH = Math.max(1, h - padTop - padBottom);
  const scale = Math.min(availW / Math.max(0.1, maxX - minX), availH / Math.max(0.1, maxY - minY));
  const modelW = (maxX - minX) * scale;
  const modelH = (maxY - minY) * scale;
  const ox = (w - modelW) / 2 - minX * scale;
  const oy = padTop + (availH - modelH) / 2 - minY * scale;

  // Soft contact shadow under the model.
  ctx.save();
  const midX = ox + ((minX + maxX) / 2) * scale;
  const baseY = oy + maxY * scale - 5;
  const shadowW = Math.min(w * 0.38, modelW * 0.48);
  const g = ctx.createRadialGradient(midX, baseY, 0, midX, baseY, shadowW);
  g.addColorStop(0, 'rgba(0,0,0,0.42)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(midX, baseY, shadowW, Math.max(5, shadowW * 0.22), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  faces.sort((a, b) => a.depth - b.depth);

  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.75;
  for (const f of faces) {
    ctx.beginPath();
    ctx.moveTo(ox + f.pts[0][0] * scale, oy + f.pts[0][1] * scale);
    for (let i = 1; i < f.pts.length; i++) {
      ctx.lineTo(ox + f.pts[i][0] * scale, oy + f.pts[i][1] * scale);
    }
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.fill();
    if (scale > 3.2) {
      ctx.strokeStyle = 'rgba(10,14,18,0.16)';
      ctx.stroke();
    }
  }
}

function rgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/** Draws the live 2D block preview of the typed sentence. */
export function drawTextPreview(canvas: HTMLCanvasElement, layout: TextLayout, palette: TextPalette): void {
  const setup = prepCanvas(canvas, 300, 188);
  if (!setup) return;
  const { ctx, w, h } = setup;

  if (!layout.rawCells.length) {
    ctx.save();
    // Ghost blocks hint at what will appear.
    const s = 15;
    const rows = [3, 1, 3];
    const totalW = 5 * s + 4 * 6;
    let gx = (w - totalW) / 2;
    const gy = h / 2 - 58;
    rows.forEach((count, r) => {
      for (let c = 0; c < 5; c++) {
        const on = r === 0 || c === 0 || c === 4 || (r === 1 && (c === 1 || c === 3));
        ctx.fillStyle = on ? 'rgba(255,179,71,0.16)' : 'rgba(255,255,255,0.035)';
        roundRect(ctx, gx + c * (s + 6), gy + r * (s + 6), s, s, 3.5);
        ctx.fill();
      }
    });
    ctx.fillStyle = '#7f90a2';
    ctx.font = '600 13px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Type a word or sentence to see its blocks', w / 2, h / 2 + 22);
    ctx.font = '500 11px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = '#596b7c';
    ctx.fillText('I = 5 blocks tall  ·  W = 5 stepped columns  ·  max 32 characters', w / 2, h / 2 + 42);
    ctx.restore();
    return;
  }

  const cols = layout.cols;
  const rows = layout.rows;
  const padX = 16;
  const padY = 14;
  const cell = Math.min((w - padX * 2) / cols, (h - padY * 2) / rows);
  const gridW = cell * cols;
  const gridH = cell * rows;
  const ox = (w - gridW) / 2;
  const oy = (h - gridH) / 2;
  const gap = Math.max(0.8, cell * 0.13);
  const radius = Math.max(1.2, cell * 0.18);

  ctx.save();
  // Baseline ruler under the plinth.
  ctx.strokeStyle = 'rgba(130,170,200,0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(ox - 4, oy + gridH + 2);
  ctx.lineTo(ox + gridW + 4, oy + gridH + 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const c of layout.rawCells) {
    const px = ox + c.x * cell + gap / 2;
    const py = oy + (rows - 1 - c.y) * cell + gap / 2;
    const size = cell - gap;
    if (c.base) {
      ctx.fillStyle = rgba(palette.base, 0.95);
      roundRect(ctx, px, py, size, size, radius);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      // Faint glow under the lettering.
      ctx.shadowColor = rgba(palette.color, 0.36);
      ctx.shadowBlur = Math.min(14, cell * 0.55);
      ctx.fillStyle = palette.color;
      roundRect(ctx, px, py, size, size, radius);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Soft top highlight so each block reads as a small cube.
      const g = ctx.createLinearGradient(px, py, px, py + size);
      g.addColorStop(0, 'rgba(255,255,255,0.27)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.04)');
      g.addColorStop(1, 'rgba(0,0,0,0.14)');
      ctx.fillStyle = g;
      roundRect(ctx, px, py, size, size, radius);
      ctx.fill();
    }
  }
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

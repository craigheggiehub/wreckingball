import { famousBuildings } from './famous-buildings';
import { commonBuildings } from './common-buildings';
import { moreObjects } from './more-objects';
import { moreVehicles } from './more-vehicles';
import { buildingsExtra1 } from './buildings-extra-1';
import { buildingsExtra2 } from './buildings-extra-2';
import { buildingsExtra3 } from './buildings-extra-3';
import { buildingsExtra4 } from './buildings-extra-4';
import { buildingsExtra5 } from './buildings-extra-5';
import { objectsExtra1 } from './objects-extra-1';
import { objectsExtra2 } from './objects-extra-2';
import { objectsExtra3 } from './objects-extra-3';
import { objectsExtra4 } from './objects-extra-4';
import { vehiclesExtra1 } from './vehicles-extra-1';
import { vehiclesExtra2 } from './vehicles-extra-2';
import { vehiclesExtra3 } from './vehicles-extra-3';
import { buildingsExtra6 } from './buildings-extra-6';
import { animalsExtra } from './animals';
import { peopleExtra } from './people';
import { charactersExtra } from './characters';
import { toysExtra } from './toys';
import { randomItemsExtra } from './random-items';
import { autoTag } from './tags';

export type Category = 'building' | 'object' | 'vehicle';

export type MatKey =
  | 'concrete'
  | 'brick'
  | 'glass'
  | 'steel'
  | 'wood'
  | 'paint'
  | 'roof'
  | 'dark'
  | 'rubber';

export interface Cell {
  x: number;
  y: number;
  z: number;
  mat: MatKey;
  color: string;
}

export interface Blueprint {
  id: string;
  name: string;
  category: Category;
  description: string;
  unit: number;
  cells: Cell[];
  size: [number, number, number];
  custom?: boolean;
  target?: number;
  tags?: string[];
  /** Block density multiplier (1 = normal). Scaled-up copies of objects keep the original block masses. */
  densityScale?: number;
}

export const MAT_KEYS: MatKey[] = [
  'concrete',
  'brick',
  'glass',
  'steel',
  'wood',
  'paint',
  'roof',
  'dark',
  'rubber',
];

export const MAT_COLORS: Record<MatKey, string> = {
  concrete: '#c9c3b6',
  brick: '#b85f3d',
  glass: '#3f8fa3',
  steel: '#8b959c',
  wood: '#a06d40',
  paint: '#efe5cf',
  roof: '#737a80',
  dark: '#363c42',
  rubber: '#1f2327',
};

export const MAT_LABELS: Record<MatKey, string> = {
  concrete: 'concrete',
  brick: 'brick',
  glass: 'glass',
  steel: 'steel',
  wood: 'wood',
  paint: 'painted block',
  roof: 'roof',
  dark: 'charcoal block',
  rubber: 'rubber',
};

/* ------------------------------------------------------------------ */
/* Colour helpers                                                      */
/* ------------------------------------------------------------------ */

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function shade(hex: string, percent: number): string {
  const [r, g, b] = parseHex(hex);
  const f = 1 + percent;
  return toHex(r * f, g * f, b * f);
}

export function mixHex(a: string, b: string, t: number): string {
  const A = parseHex(a);
  const B = parseHex(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

export function hash01(x: number, y: number, z: number, salt = 0): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + salt * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

export function tone(color: string, x: number, y: number, z: number, amount = 0.045, salt = 0): string {
  return shade(color, (hash01(x, y, z, salt) - 0.5) * 2 * amount);
}

/* ------------------------------------------------------------------ */
/* Voxel grid helper                                                   */
/* ------------------------------------------------------------------ */

export class Vox {
  private map = new Map<string, Cell>();

  set(x: number, y: number, z: number, mat: MatKey, color: string): void {
    const key = `${x},${y},${z}`;
    this.map.set(key, { x, y, z, mat, color });
  }

  remove(x: number, y: number, z: number): void {
    this.map.delete(`${x},${y},${z}`);
  }

  has(x: number, y: number, z: number): boolean {
    return this.map.has(`${x},${y},${z}`);
  }

  cells(): Cell[] {
    return Array.from(this.map.values()).sort(
      (a, b) => a.y - b.y || a.z - b.z || a.x - b.x,
    );
  }

  count(): number {
    return this.map.size;
  }
}

function normalizeCells(raw: Cell[]): { cells: Cell[]; size: [number, number, number] } {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const c of raw) {
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    minZ = Math.min(minZ, c.z);
    maxX = Math.max(maxX, c.x);
    maxY = Math.max(maxY, c.y);
    maxZ = Math.max(maxZ, c.z);
  }
  if (!raw.length) {
    return { cells: [], size: [0, 0, 0] };
  }
  const cells = raw
    .map((c) => ({
      ...c,
      x: c.x - minX,
      y: c.y - minY,
      z: c.z - minZ,
    }))
    .sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);
  return { cells, size: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1] };
}

export function finalize(
  id: string,
  name: string,
  category: Category,
  description: string,
  unit: number,
  raw: Cell[],
  custom = false,
): Blueprint {
  const { cells, size } = normalizeCells(raw);
  return { id, name, category, description, unit, cells, size, custom };
}

/* ------------------------------------------------------------------ */
/* 5-row block font                                                    */
/* ------------------------------------------------------------------ */

// Every letter is five blocks tall. Width varies per glyph.
// W uses five columns of blocks: tall outer stems, stepped inner strokes.
const RAW_GLYPHS: Record<string, string[]> = {
  A: ['.XX.', 'X..X', 'XXXX', 'X..X', 'X..X'],
  B: ['XXX.', 'X..X', 'XXX.', 'X..X', 'XXX.'],
  C: ['.XX', 'X..', 'X..', 'X..', '.XX'],
  D: ['XXX.', 'X..X', 'X..X', 'X..X', 'XXX.'],
  E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'],
  F: ['XXX', 'X..', 'XX.', 'X..', 'X..'],
  G: ['.XXX', 'X...', 'X.XX', 'X..X', '.XXX'],
  H: ['X..X', 'X..X', 'XXXX', 'X..X', 'X..X'],
  I: ['X', 'X', 'X', 'X', 'X'],
  J: ['..X', '..X', '..X', 'X.X', '.X.'],
  K: ['X..X', 'X.X.', 'XX..', 'X.X.', 'X..X'],
  L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
  M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'],
  N: ['X..X', 'XX.X', 'X.XX', 'X..X', 'X..X'],
  O: ['.XX.', 'X..X', 'X..X', 'X..X', '.XX.'],
  P: ['XXX.', 'X..X', 'XXX.', 'X...', 'X...'],
  Q: ['.XX.', 'X..X', 'X..X', 'X.XX', '.XXX'],
  R: ['XXX.', 'X..X', 'XXX.', 'X.X.', 'X..X'],
  S: ['.XXX', 'X...', '.XX.', '...X', 'XXX.'],
  T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
  U: ['X..X', 'X..X', 'X..X', 'X..X', '.XX.'],
  V: ['X..X', 'X..X', 'X..X', '.XX.', '.XX.'],
  // W: 5 vertical strokes -> 5, 2, 1, 2, 5 blocks when read as a stepped W.
  W: ['X.....X', 'X.....X', 'X..X..X', 'X.X.X.X', '.X.X.X.'],
  X: ['X...X', '.X.X.', '..X..', '.X.X.', 'X...X'],
  Y: ['X...X', 'X...X', '.X.X.', '..X..', '..X..'],
  Z: ['XXXX', '...X', '.XX.', 'X...', 'XXXX'],
  '0': ['.XX.', 'X..X', 'X..X', 'X..X', '.XX.'],
  '1': ['.X.', 'XX.', '.X.', '.X.', 'XXX'],
  '2': ['XXX.', '...X', '.XX.', 'X...', 'XXXX'],
  '3': ['XXX.', '...X', '.XX.', '...X', 'XXX.'],
  '4': ['X..X', 'X..X', 'XXXX', '...X', '...X'],
  '5': ['XXXX', 'X...', 'XXX.', '...X', 'XXXX'],
  '6': ['.XXX', 'X...', 'XXX.', 'X..X', '.XX.'],
  '7': ['XXXX', '...X', '..X.', '.X..', '.X..'],
  '8': ['.XX.', 'X..X', '.XX.', 'X..X', '.XX.'],
  '9': ['.XX.', 'X..X', '.XXX', '...X', 'XXX.'],
  '!': ['X', 'X', 'X', '.', 'X'],
  '?': ['XXX', '...X', '.XX.', '...', '.X.'],
  '.': ['.', '.', '.', '.', 'X'],
  ',': ['.', '.', '.', '.', 'X', 'X'],
  '-': ['...', '...', 'XXX', '...', '...'],
  "'": ['X', 'X', '.', '.', '.'],
  ':': ['.', 'X', '.', '.', 'X'],
  '/': ['..X', '..X', '.X.', 'X..', 'X..'],
  '&': ['.XX.', 'X.X.', '.X..', 'X.XX', '.XX.'],
  '+': ['...', '.X.', 'XXX', '.X.', '...'],
  '#': ['X.X.X', 'XXXXX', 'X.X.X', 'XXXXX', 'X.X.X'],
};

export const GLYPHS: Record<string, string[]> = {};
for (const [ch, rows] of Object.entries(RAW_GLYPHS)) {
  GLYPHS[ch] = rows;
}

function glyphFor(ch: string): string[] {
  return GLYPHS[ch] ?? GLYPHS['?'];
}

function glyphWidth(ch: string): number {
  return glyphFor(ch)[0].length;
}

function measureLine(tokens: string[]): number {
  if (!tokens.length) return 0;
  let w = 0;
  tokens.forEach((tok, i) => {
    if (i > 0) w += tok === ' ' ? 2 : 1;
    w += tok === ' ' ? 0 : glyphWidth(tok);
  });
  return w;
}

export const TEXT_MAX_CHARS = 32;
export const TEXT_MAX_COLS = 30;

export interface TextLayout {
  input: string;
  lines: string[];
  cols: number;
  rows: number;
  rawCells: Array<{ x: number; y: number; z: number; base: boolean }>;
  letterBlocks: number;
  baseBlocks: number;
}

export function cleanText(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/[^A-Z0-9 !?.,\-'':/&+#]/g, '')
    .slice(0, TEXT_MAX_CHARS);
}

export function wrapText(raw: string, maxCols = TEXT_MAX_COLS): string[][] {
  const text = cleanText(raw).trim();
  if (!text) return [];
  const words = text.split(' ').filter(Boolean);
  type Tok = { ch: string; space: boolean };
  const lines: Tok[][] = [];
  let current: Tok[] = [];
  let width = 0;
  const gapAfter = (prev: Tok | undefined) => (prev ? (prev.space ? 2 : 1) : 0);

  const pushLine = () => {
    // Trim a trailing space token.
    while (current.length && current[current.length - 1].space) current.pop();
    if (current.length) lines.push(current);
    current = [];
    width = 0;
  };
  const pushChar = (ch: string) => {
    const gw = ch === ' ' ? 0 : glyphWidth(ch);
    const need = gapAfter(current[current.length - 1]) + gw;
    if (current.length && width + need > maxCols) pushLine();
    const gap = gapAfter(current[current.length - 1]);
    width += gap + gw;
    current.push({ ch, space: ch === ' ' });
  };

  words.forEach((word, wi) => {
    const wordWidth = measureLine(word.split(''));
    const prev = current[current.length - 1];
    const gap = prev ? 2 : 0;
    if (current.length && width + gap + wordWidth > maxCols) {
      pushLine();
    }
    if (wordWidth <= maxCols) {
      if (current.length) {
        width += 2;
        current.push({ ch: ' ', space: true });
      }
      for (const ch of word) pushChar(ch);
    } else {
      // Very long word: split it across lines.
      if (current.length) {
        width += 2;
        current.push({ ch: ' ', space: true });
      }
      for (const ch of word) pushChar(ch);
    }
    if (wi < words.length - 1) {
      // Keep a pending space in width calculations only; it is added before the next word.
    }
  });
  pushLine();

  return lines.map((line) => {
    const out: string[] = [];
    for (const t of line) out.push(t.ch);
    return out;
  });
}

export function layoutText(raw: string): TextLayout {
  const input = cleanText(raw).trim();
  const wrapped = wrapText(input);
  const lines = wrapped.map((l) => l.join(''));
  if (!wrapped.length) {
    return { input, lines: [], cols: 0, rows: 0, rawCells: [], letterBlocks: 0, baseBlocks: 0 };
  }
  const lineWidths = wrapped.map((l) => measureLine(l));
  const cols = Math.max(1, ...lineWidths);
  const rows = wrapped.length * 6;
  const rawCells: Array<{ x: number; y: number; z: number; base: boolean }> = [];
  let letterBlocks = 0;

  wrapped.forEach((line, li) => {
    const lineW = lineWidths[li];
    let cursor = Math.floor((cols - lineW) / 2);
    const yBase = rows - 5 - li * 6;
    line.forEach((ch) => {
      if (ch === ' ') {
        cursor += 2;
        return;
      }
      const rowsG = glyphFor(ch);
      for (let r = 0; r < 5; r++) {
        const pattern = rowsG[r];
        for (let c = 0; c < pattern.length; c++) {
          if (pattern[c] === 'X') {
            rawCells.push({ x: cursor + c, y: yBase + (4 - r), z: 0, base: false });
            letterBlocks++;
          }
        }
      }
      cursor += glyphWidth(ch) + 1;
    });
  });

  // A solid one-block plinth row under the lettering.
  for (let x = 0; x < cols; x++) {
    rawCells.push({ x, y: 0, z: 0, base: true });
  }

  return { input, lines, cols, rows, rawCells, letterBlocks, baseBlocks: cols };
}

export interface TextPalette {
  id: string;
  name: string;
  color: string;
  base: string;
}

export const TEXT_PALETTES: TextPalette[] = [
  { id: 'ivory', name: 'Ivory', color: '#efe4cb', base: '#3d444b' },
  { id: 'ember', name: 'Ember', color: '#f08a45', base: '#3b3430' },
  { id: 'mint', name: 'Mint', color: '#58c7af', base: '#263c3b' },
  { id: 'harbor', name: 'Harbor', color: '#5b9fe3', base: '#263544' },
  { id: 'rose', name: 'Rose', color: '#e66d82', base: '#3f2c35' },
];

export function textUnitFor(layout: TextLayout): number {
  if (!layout.cols || !layout.rows) return 0.6;
  return Math.min(0.84, 13.4 / layout.cols, 13.2 / layout.rows);
}

export function buildTextBlueprint(raw: string, paletteId = 'ivory'): Blueprint | null {
  const layout = layoutText(raw);
  if (!layout.rawCells.length) return null;
  const palette = TEXT_PALETTES.find((p) => p.id === paletteId) ?? TEXT_PALETTES[0];
  const unit = textUnitFor(layout);
  const cells: Cell[] = layout.rawCells.map((c) => ({
    x: c.x,
    y: c.y,
    z: c.z,
    mat: c.base ? 'concrete' : 'paint',
    color: c.base
      ? tone(palette.base, c.x, c.y, c.z, 0.09, 3)
      : tone(palette.color, c.x, c.y, c.z, 0.035, 5),
  }));
  const bp = finalize(
    'text',
    layout.lines.join(' / '),
    'building',
    'Sentence structure',
    unit,
    cells,
  );
  bp.id = 'text-structure';
  bp.target = 0.65;
  return bp;
}

/* ------------------------------------------------------------------ */
/* Building blueprints                                                 */
/* ------------------------------------------------------------------ */

export const C = {
  cream: '#eadfc9',
  creamLight: '#f3ebda',
  sand: '#d3c2a4',
  terracotta: '#b75c3d',
  brickRed: '#974733',
  brickWarm: '#c47a4d',
  brickDark: '#7e3b2d',
  concrete: '#c2bdb1',
  concreteLight: '#d9d4c8',
  concreteDark: '#7c7d7b',
  roof: '#70777d',
  roofWarm: '#857b72',
  charcoal: '#2f363c',
  glassTeal: '#3d8fa3',
  glassBlue: '#4d83ac',
  glassLight: '#8fcbd3',
  glassDark: '#2b6079',
  glassWarm: '#f1c36a',
  accent: '#f2a83a',
  orange: '#ec7c36',
  coral: '#e98670',
  gold: '#f4b84b',
  wood: '#9a6a3f',
  woodDark: '#67452b',
  steel: '#99a2a8',
  steelDark: '#515a61',
  steelBlue: '#5d7786',
  green: '#3f7b63',
  greenDark: '#2f5a49',
};

export function glassPick(x: number, y: number, z: number, salt = 0): string {
  const h = hash01(x, y, z, salt);
  if (h > 0.86) return glassTone(C.glassWarm, x, y, z);
  if (h > 0.5) return glassTone(C.glassTeal, x, y, z);
  return glassTone(C.glassBlue, x, y, z);
}

export function glassTone(base: string, x: number, y: number, z: number): string {
  return shade(base, (hash01(x, y, z, 9) - 0.5) * 0.14);
}

export type Paint = string | ((x: number, y: number, z: number) => string);

export function paintBox(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: MatKey,
  color: Paint,
): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        v.set(x, y, z, mat, typeof color === 'function' ? color(x, y, z) : color);
      }
    }
  }
}

/** Paints only the outside walls of a rectangle at one height level. */
export function paintShell(
  v: Vox,
  x0: number,
  x1: number,
  y: number,
  z0: number,
  z1: number,
  mat: MatKey,
  color: Paint,
): void {
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      if (x !== x0 && x !== x1 && z !== z0 && z !== z1) continue;
      v.set(x, y, z, mat, typeof color === 'function' ? color(x, y, z) : color);
    }
  }
}

function heliosTower(): Blueprint {
  const v = new Vox();
  const W = 5;
  const D = 5;
  const H = 4;
  const FLOORS = 5;
  const FRONT = D - 1;

  for (let y = 0; y < FLOORS * H; y++) {
    const floor = Math.floor(y / H);
    const local = y % H;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === D - 1;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;

        if (corner) {
          v.set(x, y, z, 'concrete', local === 0 ? C.creamLight : tone(C.cream, x, y, z, 0.035));
          continue;
        }

        if (floor === 0) {
          // Terracotta base with a glazed entrance.
          if (front && x === 2 && local <= 2) {
            v.set(x, y, z, 'glass', local === 2 ? C.glassWarm : C.glassDark);
          } else if (front && (x === 1 || x === 3) && local === 1) {
            v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          } else if (local === 1 && !front) {
            v.set(x, y, z, 'glass', glassTone(x === 0 || x === W - 1 ? C.glassDark : C.glassBlue, x, y, z));
          } else if (local === 3) {
            v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.03));
          } else {
            v.set(x, y, z, 'brick', tone(C.terracotta, x, y, z, 0.09, 2));
          }
          continue;
        }

        // Upper floors: spandrel bands, glazing and cornice strips.
        if (local === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteLight, x, y, z, 0.04));
        } else if (local === 3) {
          const accentBand = front && (floor === 2 || floor === FLOORS - 1);
          v.set(
            x,
            y,
            z,
            accentBand ? 'paint' : 'concrete',
            tone(accentBand ? C.accent : C.cream, x, y, z, 0.035),
          );
        } else {
          const reflectStrip = front && x === 2 && floor % 2 === 1;
          const color = reflectStrip ? glassTone(C.glassLight, x, y, z) : glassPick(x, y, z, floor);
          v.set(x, y, z, 'glass', color);
        }
      }
    }
  }

  // Floor slabs (inside the perimeter shell).
  for (const sy of [4, 8, 12, 16]) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 3; z++) {
        v.set(x, sy, z, 'concrete', tone(C.concrete, x, sy, z, 0.05));
      }
    }
  }

  // Roof slab and parapet.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 20, z, 'roof', tone(C.roof, x, 20, z, 0.06));
    }
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === D - 1) {
        v.set(x, 21, z, 'concrete', tone(z === FRONT ? C.cream : C.concreteLight, x, 21, z, 0.035));
      }
    }
  }

  // Rooftop plant, antenna and entrance canopy.
  for (let y = 21; y <= 22; y++) {
    for (let x = 1; x <= 2; x++) {
      for (let z = 1; z <= 2; z++) {
        v.set(x, y, z, 'steel', tone(y === 22 ? C.steel : C.steelBlue, x, y, z, 0.06));
      }
    }
  }
  v.set(1, 23, 1, 'steel', C.steelDark);
  v.set(2, 23, 1, 'steel', C.steel);
  for (let y = 22; y <= 24; y++) v.set(3, y, 3, 'steel', y === 24 ? C.steelDark : C.steel);
  v.set(3, 25, 3, 'paint', C.orange);
  for (let x = 1; x <= 3; x++) v.set(x, 3, D, 'paint', C.accent);

  return finalize(
    'helios-tower',
    'Helios Tower',
    'building',
    'A five-storey terracotta and glass tower with a planted roof and long jib reach.',
    0.78,
    v.cells(),
  );
}

function mercerLoft(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const H = 3;
  const FLOORS = 4;
  const FRONT = D - 1;
  const BACK = 0;

  for (let y = 0; y < FLOORS * H; y++) {
    const floor = Math.floor(y / H);
    const local = y % H;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === D - 1;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;

        if (corner) {
          v.set(x, y, z, 'brick', tone(C.brickDark, x, y, z, 0.08));
          continue;
        }

        if (floor === 0) {
          if (front && x === 3 && local <= 1) {
            v.set(x, y, z, 'wood', local === 1 ? C.woodDark : C.wood);
          } else if (front && x === 3 && local === 2) {
            v.set(x, y, z, 'glass', C.glassWarm);
          } else if (local === 1) {
            v.set(x, y, z, 'glass', front ? glassTone(C.glassWarm, x, y, z) : glassTone(C.glassDark, x, y, z));
          } else {
            v.set(x, y, z, 'brick', tone(hash01(x, y, z, 4) > 0.5 ? C.terracotta : C.brickWarm, x, y, z, 0.08, 2));
          }
          continue;
        }

        // Upper floors: brick piers, big windows, pale lintel bands.
        if (local === 0) {
          v.set(x, y, z, 'brick', tone(hash01(x, y, z, 4) > 0.5 ? C.terracotta : C.brickWarm, x, y, z, 0.08, 2));
        } else if (local === 2) {
          v.set(x, y, z, 'concrete', tone(floor === FLOORS - 1 ? C.creamLight : C.sand, x, y, z, 0.045));
        } else {
          const pilaster = x === 3 && (front || z === BACK);
          if (pilaster) {
            v.set(x, y, z, 'brick', tone(C.terracotta, x, y, z, 0.07));
          } else {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 12));
          }
        }
      }
    }
  }

  for (const sy of [3, 6, 9]) {
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        v.set(x, sy, z, 'concrete', tone(C.concreteDark, x, sy, z, 0.06));
      }
    }
  }

  // Roof, parapet and water tank.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 12, z, 'roof', tone(C.roofWarm, x, 12, z, 0.06));
      const edge = x === 0 || x === W - 1 || z === 0 || z === D - 1;
      if (edge) v.set(x, 13, z, 'concrete', tone(z === FRONT ? C.cream : C.sand, x, 13, z, 0.04));
    }
  }
  for (let y = 13; y <= 15; y++) {
    for (let x = 4; x <= 5; x++) {
      for (let z = 1; z <= 2; z++) {
        const band = y === 15 ? C.steelDark : y === 14 ? shade(C.wood, -0.06) : C.wood;
        v.set(x, y, z, y === 15 ? 'steel' : 'wood', tone(band, x, y, z, 0.06));
      }
    }
  }
  // Striped awning over the loading door.
  for (let x = 0; x < W; x++) {
    v.set(x, 3, D, 'paint', x % 2 === 0 ? C.green : C.creamLight);
  }
  v.set(1, 13, 2, 'paint', C.orange);

  return finalize(
    'mercer-loft',
    'Mercer Brick Loft',
    'building',
    'A warm brick warehouse with tall windows, a striped awning and a rooftop water tank.',
    0.72,
    v.cells(),
  );
}

function asterHotel(): Blueprint {
  const v = new Vox();
  const W = 5;
  const D = 4;
  const H = 4;
  const FLOORS = 5;
  const FRONT = D - 1;

  for (let y = 0; y < FLOORS * H; y++) {
    const floor = Math.floor(y / H);
    const local = y % H;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === D - 1;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;

        if (corner) {
          v.set(x, y, z, 'concrete', local === 0 ? C.creamLight : tone(C.cream, x, y, z, 0.03));
          continue;
        }

        if (floor === 0) {
          if (front && x === 2 && local <= 2) {
            v.set(x, y, z, 'glass', local === 0 ? C.glassWarm : C.glassDark);
          } else if (local === 1) {
            v.set(x, y, z, 'glass', glassTone(front ? C.glassTeal : C.glassBlue, x, y, z));
          } else if (local === 3) {
            v.set(x, y, z, 'concrete', tone(C.sand, x, y, z, 0.04));
          } else {
            v.set(x, y, z, 'paint', tone('#345f63', x, y, z, 0.06));
          }
          continue;
        }

        if (local === 0) {
          v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.035));
        } else if (local === 3) {
          v.set(x, y, z, 'paint', tone(C.coral, x, y, z, 0.045));
        } else {
          const strip = front && x === 2 && local === 1;
          v.set(x, y, z, 'glass', strip ? glassTone(C.glassLight, x, y, z) : glassPick(x, y, z, 21 + floor));
        }
      }
    }
  }

  // Balconies with coral posts.
  for (let f = 1; f <= 4; f++) {
    const lb = f * 4;
    for (let x = 1; x <= 3; x++) {
      v.set(x, lb, D, 'concrete', tone(C.creamLight, x, lb, D, 0.035));
    }
    v.set(1, lb + 1, D, 'paint', C.coral);
    v.set(3, lb + 1, D, 'paint', C.coral);
  }

  for (const sy of [4, 8, 12, 16]) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 2; z++) {
        v.set(x, sy, z, 'concrete', tone(C.sand, x, sy, z, 0.05));
      }
    }
  }

  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 20, z, 'roof', tone(C.roofWarm, x, 20, z, 0.06));
      const edge = x === 0 || x === W - 1 || z === 0 || z === D - 1;
      if (edge) v.set(x, 21, z, 'concrete', tone(z === FRONT ? C.coral : C.cream, x, 21, z, 0.04));
    }
  }

  // Rooftop neon "A".
  const letterA = ['.XX.', 'X..X', 'XXXX', 'X..X', 'X..X'];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      if (letterA[r][c] === 'X') {
        v.set(c, 21 + (4 - r), 2, 'paint', tone(C.gold, c, r, 2, 0.05));
      }
    }
  }
  v.set(1, 21, 1, 'steel', C.steelDark);
  v.set(2, 21, 1, 'steel', C.steel);

  return finalize(
    'aster-hotel',
    'Aster Hotel',
    'building',
    'A slender deco hotel with coral balconies and a golden rooftop letter A.',
    0.7,
    v.cells(),
  );
}

function civicCarPark(): Blueprint {
  const v = new Vox();
  const W = 6;
  const D = 5;
  const FRONT = D - 1;

  // Ground slab.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.07));
    }
  }
  // Structural columns.
  const colXs = [0, 3, 5];
  const colZs = [0, 4];
  for (let y = 1; y <= 11; y++) {
    for (const x of colXs) {
      for (const z of colZs) {
        v.set(x, y, z, 'concrete', tone(C.concreteLight, x, y, z, 0.045));
      }
    }
  }
  // Three deck slabs.
  for (const sy of [4, 8, 12]) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        v.set(x, sy, z, 'concrete', tone(C.concrete, x, sy, z, 0.055));
      }
    }
  }
  // Painted railings on the upper decks.
  for (const ry of [5, 9]) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        if (x === 0 || x === W - 1 || z === 0 || z === FRONT) {
          v.set(x, ry, z, 'paint', tone(C.accent, x, ry, z, 0.04));
        }
      }
    }
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) {
        v.set(x, 13, z, 'steel', tone(C.steel, x, 13, z, 0.05));
      }
    }
  }
  // Stair and lift core on the roof.
  for (let y = 13; y <= 15; y++) {
    for (let x = 4; x <= 5; x++) {
      for (let z = 0; z <= 1; z++) {
        if (x === 5 && z === 0) continue;
        v.set(x, y, z, y === 15 ? 'concrete' : 'brick', tone(y === 15 ? C.cream : C.terracotta, x, y, z, 0.06));
      }
    }
  }
  // Parking bay lines on the ground slab.
  for (const x of [1, 2, 4]) {
    for (let z = 1; z <= 3; z++) v.set(x, 0, z, 'paint', tone(C.accent, x, 0, z, 0.03));
  }

  return finalize(
    'civic-car-park',
    'Civic Car Park',
    'building',
    'An open concrete frame with three decks and bright safety railings. Easy to pancake.',
    0.72,
    v.cells(),
  );
}

function juniperLibrary(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const FRONT = D - 1;
  const FLOORS = 4;
  const FH = 3;

  for (let y = 0; y < FLOORS * FH; y++) {
    const floor = Math.floor(y / FH);
    const loc = y % FH;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(loc === 0 ? C.creamLight : C.cream, x, y, z, 0.04));
          continue;
        }
        if (floor === 0) {
          if (front && x === 3 && loc <= 1) {
            v.set(x, y, z, 'wood', tone(loc === 1 ? C.woodDark : C.wood, x, y, z, 0.05));
          } else if (front && x === 3) {
            v.set(x, y, z, 'glass', C.glassWarm);
          } else if (loc === 1) {
            v.set(x, y, z, 'glass', front ? glassTone(C.glassWarm, x, y, z) : glassTone(C.glassDark, x, y, z));
          } else {
            v.set(x, y, z, 'brick', tone(hash01(x, y, z, 4) > 0.5 ? C.terracotta : C.brickWarm, x, y, z, 0.08, 2));
          }
          continue;
        }
        if (loc === 0 || loc === 2) {
          v.set(x, y, z, 'concrete', tone(floor === FLOORS - 1 ? C.creamLight : C.sand, x, y, z, 0.04));
          continue;
        }
        const pier = (edgeZ && x === 3) || (edgeX && z === 2);
        if (pier) {
          v.set(x, y, z, 'brick', tone(C.terracotta, x, y, z, 0.07));
        } else if (front && x === 3 && floor % 2 === 0) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 90 + floor));
        }
      }
    }
  }

  for (const sy of [3, 6, 9]) {
    paintBox(v, 1, W - 2, sy, sy, 1, D - 2, 'concrete', (x, y, z) => tone(C.concreteDark, x, y, z, 0.05));
  }

  // Roof slab, cornice and entrance steps.
  paintBox(v, 0, W - 1, 12, 12, 0, D - 1, 'roof', (x, y, z) => tone(C.roofWarm, x, y, z, 0.06));
  paintShell(v, 0, W - 1, 13, 0, D - 1, 'concrete', (x, y, z) => tone(z === FRONT ? C.cream : C.sand, x, y, z, 0.04));
  paintBox(v, 2, 4, 0, 0, D, D + 1, 'concrete', (x, y, z) => tone(C.concreteLight, x, y, z, 0.05));
  for (const x of [2, 4]) {
    v.set(x, 1, D, 'concrete', tone(C.creamLight, x, 1, D, 0.04));
    v.set(x, 2, D, 'concrete', tone(C.creamLight, x, 2, D, 0.04));
  }
  paintBox(v, 1, 5, 3, 3, D, D, 'paint', (x, y, z) => tone(C.creamLight, x, y, z, 0.03));
  paintBox(v, 2, 4, 4, 4, D, D, 'concrete', (x, y, z) => tone(C.cream, x, y, z, 0.03));

  // Clock tower over the entrance.
  for (let y = 13; y <= 21; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edgeX = x === 2 || x === 4;
        const edgeZ = z === 1 || z === 3;
        if (!edgeX && !edgeZ) continue;
        if (edgeX && edgeZ) {
          v.set(x, y, z, 'concrete', tone(y === 21 ? C.creamLight : C.cream, x, y, z, 0.04));
        } else if (y === 13 || y === 21) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
        } else {
          v.set(x, y, z, 'brick', tone(hash01(x, y, z, 15) > 0.5 ? C.terracotta : C.brickWarm, x, y, z, 0.07, 2));
        }
      }
    }
  }
  // Clock face on the front of the tower.
  for (let dy = 0; dy <= 2; dy++) {
    for (let dx = 0; dx <= 2; dx++) {
      const center = dx === 1 && dy === 1;
      v.set(2 + dx, 17 + dy, 3, center ? 'glass' : 'paint', center ? C.glassWarm : tone(C.steelDark, dx, dy, 3, 0.04));
    }
  }
  // Tower cap and finial.
  paintBox(v, 2, 4, 22, 22, 1, 3, 'roof', (x, y, z) => tone(C.roofWarm, x, y, z, 0.05));
  v.set(2, 22, 1, 'paint', C.gold);
  v.set(4, 22, 1, 'paint', C.gold);
  v.set(2, 22, 3, 'paint', C.gold);
  v.set(4, 22, 3, 'paint', C.gold);
  v.set(3, 23, 2, 'steel', C.steelDark);
  v.set(3, 24, 2, 'paint', C.orange);

  return finalize(
    'juniper-library',
    'Juniper Library',
    'building',
    'A brick civic library with tall windows, a columned entrance and a clock tower.',
    0.74,
    v.cells(),
  );
}

function beaconOffices(): Blueprint {
  const v = new Vox();
  const W = 6;
  const D = 5;
  const FRONT = D - 1;
  const FLOORS = 7;
  const FH = 3;

  for (let y = 0; y < FLOORS * FH; y++) {
    const floor = Math.floor(y / FH);
    const loc = y % FH;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(loc === 0 ? C.concreteLight : C.cream, x, y, z, 0.035));
          continue;
        }
        if (floor === 0) {
          if (front && (x === 2 || x === 3) && loc <= 1) {
            v.set(x, y, z, 'glass', loc === 1 ? C.glassWarm : C.glassDark);
          } else if (loc === 1) {
            v.set(x, y, z, 'glass', front ? glassTone(C.glassTeal, x, y, z) : glassTone(C.glassDark, x, y, z));
          } else {
            v.set(x, y, z, 'paint', tone('#2f5f6a', x, y, z, 0.05));
          }
          continue;
        }
        if (loc === 0) {
          v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.035));
        } else if (loc === 2) {
          v.set(x, y, z, 'paint', tone(floor % 2 === 0 ? C.glassLight : C.creamLight, x, y, z, 0.04));
        } else {
          const mullion = edgeZ ? x === 2 || x === 3 : z === 2;
          if (mullion) {
            v.set(x, y, z, 'paint', tone('#3d7f8a', x, y, z, 0.05));
          } else {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 110 + floor));
          }
        }
      }
    }
  }

  for (const sy of [3, 6, 9, 12, 15, 18]) {
    paintBox(v, 1, W - 2, sy, sy, 1, D - 2, 'concrete', (x, y, z) => tone(C.concrete, x, y, z, 0.05));
  }

  // Planted balconies on the front.
  for (const f of [1, 3, 5]) {
    const by = f * FH;
    paintBox(v, 1, W - 2, by, by, D, D, 'concrete', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));
    for (const x of [1, W - 2]) {
      v.set(x, by + 1, D, 'glass', glassTone(C.glassLight, x, by + 1, D));
      v.set(x, by + 2, D, 'steel', C.steelDark);
    }
    for (let x = 2; x <= W - 3; x++) v.set(x, by + 1, D, 'paint', tone(C.accent, x, by + 1, D, 0.04));
    v.set(1, by + 1, D - 1, 'paint', '#4f7d5a');
    v.set(W - 2, by + 1, D - 1, 'paint', '#4f7d5a');
  }

  // Roof slab, parapet, stair core and pergola.
  paintBox(v, 0, W - 1, 21, 21, 0, D - 1, 'roof', (x, y, z) => tone(C.roof, x, y, z, 0.06));
  paintShell(v, 0, W - 1, 22, 0, D - 1, 'concrete', (x, y, z) => tone(C.cream, x, y, z, 0.04));
  for (let y = 22; y <= 24; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 2; z++) {
        const edge = x === 1 || x === 3 || z === 1 || z === 2;
        if (!edge) continue;
        v.set(x, y, z, 'paint', tone((x + y + z) % 2 === 0 ? C.cream : C.creamLight, x, y, z, 0.035));
      }
    }
  }
  paintBox(v, 1, 3, 25, 25, 1, 2, 'roof', (x, y, z) => tone(C.roofWarm, x, y, z, 0.05));
  for (const z of [1, 3]) {
    for (let y = 22; y <= 24; y++) v.set(4, y, z, 'steel', tone(C.steelDark, 4, y, z, 0.05));
  }
  for (let x = 4; x <= 5; x++) for (let z = 1; z <= 3; z++) v.set(x, 25, z, 'steel', tone((x + z) % 2 === 0 ? C.steel : C.wood, x, 25, z, 0.05));
  for (let x = 1; x <= 3; x++) v.set(x, 22, 3, 'paint', tone(x === 2 ? '#5c8f5a' : '#3f7b63', x, 22, 3, 0.07));

  return finalize(
    'beacon-offices',
    'Beacon Offices',
    'building',
    'A modern seven-storey office block with teal spandrels, planted balconies and a roof pergola.',
    0.72,
    v.cells(),
  );
}

function meridianSpire(): Blueprint {
  const v = new Vox();
  const W = 8;
  const D = 6;

  // Main shaft: 8 storeys of 3 cells.
  for (let y = 0; y <= 23; y++) {
    const floor = Math.floor(y / 3);
    const loc = y % 3;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === D - 1;
        if (!edgeX && !edgeZ) continue;
        if (edgeX && edgeZ) {
          v.set(x, y, z, 'steel', tone(loc === 0 ? C.steelBlue : C.steel, x, y, z, 0.06));
          continue;
        }
        const front = z === D - 1;
        if (floor === 0) {
          if (loc === 0) {
            v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
          } else if (front && x >= 2 && x <= 5) {
            v.set(x, y, z, 'glass', glassTone(x === 3 || x === 4 ? C.glassWarm : C.glassDark, x, y, z));
          } else {
            v.set(x, y, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassTeal : C.glassDark, x, y, z));
          }
          continue;
        }
        if (loc === 0) {
          v.set(x, y, z, 'concrete', tone(floor === 7 ? C.creamLight : C.cream, x, y, z, 0.035));
        } else if (loc === 2 && floor % 2 === 1) {
          v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.035));
        } else {
          const reflect = front && (x === 3 || x === 4) && loc === 1;
          v.set(x, y, z, 'glass', reflect ? glassTone(C.glassLight, x, y, z) : glassPick(x, y, z, 40 + floor));
        }
      }
    }
  }

  for (const sy of [3, 6, 9, 12, 15, 18, 21]) {
    paintBox(v, 1, 6, sy, sy, 1, 4, 'concrete', (x, y, z) => tone(C.concrete, x, y, z, 0.05));
  }
  // Entrance canopy.
  paintBox(v, 2, 5, 3, 3, D, D, 'paint', (x, y, z) => tone(C.accent, x, y, z, 0.04));
  v.set(2, 2, D, 'steel', C.steelDark);
  v.set(5, 2, D, 'steel', C.steelDark);

  // First setback tier.
  for (let y = 24; y <= 29; y++) {
    const loc = (y - 24) % 3;
    for (let x = 1; x <= 6; x++) {
      for (let z = 1; z <= 4; z++) {
        const edgeX = x === 1 || x === 6;
        const edgeZ = z === 1 || z === 4;
        if (!edgeX && !edgeZ) continue;
        if (edgeX && edgeZ) {
          v.set(x, y, z, 'steel', tone(loc === 0 ? C.steelBlue : C.steel, x, y, z, 0.06));
        } else if (loc === 0) {
          v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.035));
        } else if (loc === 2) {
          v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.035));
        } else {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 52));
        }
      }
    }
  }
  paintBox(v, 1, 6, 30, 30, 1, 4, 'concrete', (x, y, z) => tone(C.concreteLight, x, y, z, 0.05));

  // Crown block, roof and spire.
  for (let y = 31; y <= 33; y++) {
    for (let x = 2; x <= 5; x++) {
      for (let z = 2; z <= 3; z++) {
        if (x === 2 || x === 5 || z === 2 || z === 3) {
          v.set(x, y, z, 'glass', glassTone(y === 33 ? C.glassDark : C.glassTeal, x, y, z));
        }
      }
    }
  }
  paintBox(v, 2, 5, 34, 34, 2, 3, 'roof', (x, y, z) => tone(C.roof, x, y, z, 0.05));
  v.set(3, 35, 2, 'steel', C.steel);
  v.set(4, 35, 2, 'steel', C.steelDark);
  v.set(3, 36, 2, 'paint', C.orange);

  const bp = finalize(
    'meridian-spire',
    'Meridian Spire',
    'building',
    'A tall glass-and-steel skyscraper with stepped setbacks, a crown and a long spire.',
    0.74,
    v.cells(),
  );
  bp.target = 0.5;
  return bp;
}

function colossusArena(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 7;
  const FRONT = D - 1;

  // Concourse floor and painted pitch.
  paintBox(v, 0, W - 1, 0, 0, 0, D - 1, 'concrete', (x, y, z) => tone(C.concreteDark, x, y, z, 0.06));
  paintBox(v, 4, 10, 0, 0, 2, 4, 'paint', (x, y, z) => tone('#4d8a62', x, y, z, 0.07));
  for (let x = 4; x <= 10; x++) v.set(x, 0, 3, 'paint', tone('#f0e8d6', x, 0, 3, 0.02));

  // Outer walls: brick base, glazed middle, painted ribbons and steel top.
  for (let y = 1; y <= 10; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
        } else if (y <= 2) {
          if (front && x >= 5 && x <= 9) {
            v.set(x, y, z, 'glass', glassTone(y === 2 ? C.glassWarm : C.glassDark, x, y, z));
          } else {
            v.set(x, y, z, 'brick', tone(y === 2 ? C.terracotta : C.brickWarm, x, y, z, 0.08, 2));
          }
        } else if (y === 3) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
        } else if (y <= 6) {
          const fin = edgeZ ? x % 3 === 0 : z % 3 === 0;
          if (fin) {
            v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
          } else {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 70));
          }
        } else if (y === 7) {
          v.set(x, y, z, 'paint', tone('#2f7f86', x, y, z, 0.05));
        } else if (y === 8) {
          v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.03));
        } else if (y === 9) {
          v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.04));
        } else {
          v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        }
      }
    }
  }

  // Stepped seating tiers inside the bowl.
  paintShell(v, 1, W - 2, 2, 1, D - 2, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? '#2f7f86' : C.creamLight, x, y, z, 0.04));
  paintShell(v, 2, W - 3, 3, 2, D - 3, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? C.creamLight : C.accent, x, y, z, 0.04));
  paintBox(v, 3, W - 4, 4, 4, 3, 3, 'concrete', (x, y, z) => tone(C.concrete, x, y, z, 0.05));

  // Roof canopy ring with an open centre.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const inner = x >= 3 && x <= W - 4 && z >= 2 && z <= D - 3;
      if (!inner) v.set(x, 11, z, 'roof', tone((x + z) % 2 === 0 ? C.roof : C.steel, x, 11, z, 0.06));
    }
  }
  paintShell(v, 0, W - 1, 12, 0, D - 1, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? C.creamLight : C.accent, x, y, z, 0.035));
  for (const x of [3, 7, 11]) {
    paintBox(v, x, x, 12, 12, 0, D - 1, 'steel', (px, py, pz) => tone(pz % 2 === 0 ? C.steel : C.steelDark, px, py, pz, 0.05));
  }

  // Floodlight pylons.
  for (const [px, pz] of [[1, 1], [W - 2, 1], [1, D - 2], [W - 2, D - 2]]) {
    for (let y = 12; y <= 15; y++) {
      v.set(px, y, pz, 'steel', y === 15 ? C.steelDark : tone(C.steel, px, y, pz, 0.05));
    }
    v.set(px, 16, pz, 'paint', C.accent);
    v.set(px, 15, pz + (pz < 3 ? 1 : -1), 'glass', C.glassWarm);
  }

  const bp = finalize(
    'colossus-arena',
    'Colossus Arena',
    'building',
    'A wide open-roof stadium with seating tiers, painted roof ribs and four floodlight pylons.',
    0.68,
    v.cells(),
  );
  bp.target = 0.25;
  return bp;
}

/* ------------------------------------------------------------------ */
/* Object blueprints                                                   */
/* ------------------------------------------------------------------ */

function timberCrates(): Blueprint {
  const v = new Vox();
  const crate = (ox: number, oy: number, oz: number, base: string, salt: number) => {
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        for (let z = 0; z < 2; z++) {
          v.set(ox + x, oy + y, oz + z, 'wood', tone(base, ox + x, oy + y, oz + z, 0.09, salt));
        }
      }
    }
  };
  crate(0, 0, 0, C.wood, 1);
  crate(2, 0, 0, C.woodDark, 2);
  crate(1, 2, 0, C.wood, 3);
  return finalize('timber-crates', 'Timber Crates', 'object', 'Three stacked wooden crates. Light, loose and satisfying to scatter.', 0.58, v.cells());
}

function dumpster(): Blueprint {
  const v = new Vox();
  const body = '#3f7c61';
  const lid = '#2d5a47';
  for (const x of [0, 4]) {
    for (const z of [0, 1]) v.set(x, 0, z, 'rubber', C.charcoal);
  }
  for (let y = 1; y <= 2; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 1; z++) {
        let color = tone(body, x, y, z, 0.07);
        if (z === 1 && y === 2 && (x === 1 || x === 3)) color = C.accent;
        v.set(x, y, z, 'steel', color);
      }
    }
  }
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 1; z++) {
      v.set(x, 3, z, 'steel', tone(lid, x, 3, z, 0.06));
    }
  }
  return finalize('dumpster', 'Site Dumpster', 'object', 'A steel dumpster on rubber wheels. Good for a close-range blast.', 0.55, v.cells());
}

function concreteBarrier(): Blueprint {
  const v = new Vox();
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 1; z++) {
      v.set(x, 0, z, 'concrete', tone(C.concrete, x, 0, z, 0.07));
    }
    const stripe = x === 1 || x === 4;
    v.set(x, 1, 0, stripe ? 'paint' : 'concrete', stripe ? C.accent : tone(C.concreteLight, x, 1, 0, 0.05));
  }
  return finalize('concrete-barrier', 'Concrete Barrier', 'object', 'A heavy jersey barrier with amber hazard stripes.', 0.52, v.cells());
}

function trafficCones(): Blueprint {
  const v = new Vox();
  for (let i = 0; i < 3; i++) {
    const ox = i * 3;
    const cross = [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
    ];
    for (const [x, z] of cross) v.set(ox + x, 0, z, 'paint', tone(C.orange, ox + x, 0, z, 0.06));
    v.set(ox + 1, 1, 1, 'paint', C.orange);
    v.set(ox + 1, 2, 1, 'paint', C.creamLight);
    v.set(ox + 1, 3, 1, 'paint', C.orange);
  }
  return finalize('traffic-cones', 'Traffic Cones', 'object', 'Three stackable traffic cones for the edge of the site.', 0.3, v.cells());
}

function streetLamp(): Blueprint {
  const v = new Vox();
  const cross = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ];
  for (const [x, z] of cross) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.06));
  for (let y = 1; y <= 8; y++) v.set(1, y, 1, 'steel', tone(C.steel, 1, y, 1, 0.05));
  v.set(2, 8, 1, 'steel', C.steel);
  v.set(3, 8, 1, 'steel', C.steelDark);
  v.set(3, 7, 1, 'glass', C.glassWarm);
  return finalize('street-lamp', 'Street Lamp', 'object', 'A tall steel lamp post with a warm glowing lantern.', 0.42, v.cells());
}

function steelDrums(): Blueprint {
  const v = new Vox();
  const drum = (ox: number, oy: number, oz: number, base: string, band: string, salt: number) => {
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 2; x++) {
        for (let z = 0; z < 2; z++) {
          const lip = y === 2;
          const isBand = y === 1;
          const mat: MatKey = lip || isBand ? 'steel' : 'paint';
          const col = lip ? C.steelDark : isBand ? band : base;
          v.set(ox + x, oy + y, oz + z, mat, tone(col, ox + x, oy + y, oz + z, 0.07, salt));
        }
      }
    }
  };
  drum(0, 0, 0, '#3f6f9a', '#d8d2c2', 1);
  drum(3, 0, 0, '#c9503a', '#e8dcc6', 2);
  drum(0, 0, 3, '#d8a132', '#4a5158', 3);
  drum(3, 0, 3, '#5a8a5f', '#d8d2c2', 4);
  drum(2, 3, 2, '#3f6f9a', '#d8d2c2', 5);
  return finalize('steel-drums', 'Steel Drums', 'object', 'Five painted oil drums, four on the ground and one balanced on top.', 0.34, v.cells());
}

function shippingContainer(): Blueprint {
  const v = new Vox();
  const L = 6;
  const H = 3;
  const D = 3;
  const paint = '#2f7f86';
  for (let x = 0; x < L; x++) {
    for (let y = 0; y < H; y++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === L - 1;
        const edgeZ = z === 0 || z === D - 1;
        if (edgeX && edgeZ) {
          v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.06));
        } else if (y === H - 1) {
          v.set(x, y, z, 'steel', tone('#6d8f95', x, y, z, 0.06));
        } else if (y === 0) {
          v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.06));
        } else if (edgeZ) {
          const rib = x % 2 === 0;
          v.set(x, y, z, 'steel', tone(rib ? shade(paint, 0.09) : shade(paint, -0.1), x, y, z, 0.04));
        } else if (edgeX) {
          const door = x === L - 1;
          const color = door ? (z === 1 ? C.steelDark : shade(paint, 0.14)) : shade(paint, -0.06);
          v.set(x, y, z, 'steel', tone(color, x, y, z, 0.04));
        }
      }
    }
  }
  for (const y of [1, 2]) v.set(L - 1, y, 1, 'steel', tone(y === 2 ? C.steel : C.steelDark, L - 1, y, 1, 0.05));
  return finalize('shipping-container', 'Shipping Container', 'object', 'A corrugated teal shipping container with steel corner posts and double doors.', 0.46, v.cells());
}

function scaffoldTower(): Blueprint {
  const v = new Vox();
  for (const x of [0, 2]) {
    for (const z of [0, 1]) {
      for (let y = 0; y <= 4; y++) v.set(x, y, z, 'steel', tone(y % 2 === 0 ? C.steel : C.steelDark, x, y, z, 0.05));
    }
  }
  for (const y of [1, 3]) {
    for (let x = 0; x <= 2; x++) {
      v.set(x, y, 0, 'paint', tone(C.accent, x, y, 0, 0.04));
      v.set(x, y, 1, 'paint', tone(C.accent, x, y, 1, 0.04));
    }
  }
  for (let x = 0; x <= 2; x++) {
    for (let z = 0; z <= 1; z++) {
      v.set(x, 2, z, 'wood', tone((x + z) % 2 === 0 ? C.wood : C.woodDark, x, 2, z, 0.06));
      v.set(x, 4, z, 'wood', tone((x + z) % 2 === 0 ? shade(C.wood, 0.12) : C.wood, x, 4, z, 0.06));
    }
  }
  // Ladder hung on the right side.
  for (let y = 0; y <= 4; y++) v.set(3, y, 1, 'steel', tone(C.steelDark, 3, y, 1, 0.05));
  v.set(3, 4, 0, 'steel', tone(C.steel, 3, 4, 0, 0.05));
  v.set(3, 2, 0, 'steel', tone(C.steel, 3, 2, 0, 0.05));
  return finalize('scaffold-tower', 'Scaffold Tower', 'object', 'A steel scaffold frame with timber planks, amber braces and a side ladder.', 0.42, v.cells());
}

function waterTank(): Blueprint {
  const v = new Vox();
  for (const [x, z] of [[0, 0], [3, 0], [0, 3], [3, 3]]) {
    for (let y = 0; y <= 1; y++) v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.06));
  }
  for (const z of [0, 3]) {
    v.set(1, 1, z, 'steel', C.steel);
    v.set(2, 1, z, 'steel', C.steel);
  }
  for (const x of [0, 3]) {
    v.set(x, 1, 1, 'steel', C.steel);
    v.set(x, 1, 2, 'steel', C.steel);
  }
  for (let y = 2; y <= 5; y++) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 0; z <= 3; z++) {
        const corner = (x === 0 || x === 3) && (z === 0 || z === 3);
        if (corner) continue;
        const band = y === 3 || y === 5;
        const stave = (x + z) % 2 === 0;
        v.set(x, y, z, band ? 'steel' : 'wood', tone(band ? C.steel : stave ? C.wood : C.woodDark, x, y, z, 0.06));
      }
    }
  }
  paintBox(v, 1, 2, 6, 6, 1, 2, 'roof', (x, y, z) => tone(C.roofWarm, x, y, z, 0.05));
  v.set(1, 7, 1, 'steel', C.steelDark);
  return finalize('water-tank', 'Water Tank', 'object', 'A timber rooftop water tank with steel bands, a roof cap and four steel legs.', 0.46, v.cells());
}

function brickPallet(): Blueprint {
  const v = new Vox();
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'wood', tone(x % 2 === 0 ? C.wood : C.woodDark, x, 0, z, 0.07));
  }
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        if (y === 3 && ((x === 0 && z === 2) || (x === 4 && z === 0) || (x === 4 && z === 2))) continue;
        const pick = (x + y + z) % 3;
        const base = pick === 0 ? C.terracotta : pick === 1 ? C.brickWarm : C.brickRed;
        v.set(x, y, z, 'brick', tone(base, x, y, z, 0.07, 3));
      }
    }
  }
  for (const z of [0, 2]) {
    for (let y = 1; y <= 3; y++) v.set(2, y, z, 'paint', tone(C.accent, 2, y, z, 0.03));
  }
  v.set(2, 3, 1, 'paint', tone(C.accent, 2, 3, 1, 0.03));
  return finalize('brick-pallet', 'Brick Pallet', 'object', 'A strapped pallet of fresh bricks on a timber base.', 0.34, v.cells());
}

function siteGenerator(): Blueprint {
  const v = new Vox();
  for (const x of [0, 4]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
  const body = '#e3a32f';
  paintBox(v, 0, 4, 1, 3, 0, 2, 'paint', (x, y, z) => {
    if (y === 1) return tone('#c8841f', x, y, z, 0.05);
    if (y === 3 && x >= 1 && x <= 3 && z === 1) return tone(C.steelDark, x, y, z, 0.05);
    if (z === 2 && (x === 1 || x === 3) && y >= 2) return tone(C.steelDark, x, y, z, 0.05);
    if (z === 2 && x === 2 && y === 2) return tone(C.glassBlue, x, y, z, 0.05);
    return tone(body, x, y, z, 0.05);
  });
  v.set(4, 2, 2, 'paint', tone(C.orange, 4, 2, 2, 0.04));
  v.set(1, 4, 1, 'steel', C.steelDark);
  v.set(1, 5, 1, 'steel', C.steelDark);
  return finalize('site-generator', 'Site Generator', 'object', 'A yellow diesel generator on wheels with vents, a control panel and an exhaust stack.', 0.36, v.cells());
}

function stoneFountain(): Blueprint {
  const v = new Vox();
  for (const y of [0, 1]) {
    paintShell(v, 0, 4, y, 0, 4, 'concrete', (x, py, z) => tone(py === 1 ? C.creamLight : C.concrete, x, py, z, 0.05));
  }
  paintBox(v, 1, 3, 1, 1, 1, 3, 'paint', (x, y, z) => glassTone((x + z) % 2 === 0 ? C.glassLight : C.glassTeal, x, y, z));
  v.set(2, 2, 2, 'concrete', tone(C.concreteLight, 2, 2, 2, 0.04));
  v.set(2, 3, 2, 'concrete', tone(C.cream, 2, 3, 2, 0.04));
  paintBox(v, 1, 3, 4, 4, 1, 3, 'concrete', (x, y, z) => tone(x === 2 && z === 2 ? C.glassLight : C.creamLight, x, y, z, 0.05));
  v.set(2, 5, 2, 'concrete', tone(C.creamLight, 2, 5, 2, 0.04));
  v.set(2, 6, 2, 'paint', tone(C.gold, 2, 6, 2, 0.04));
  return finalize('stone-fountain', 'Stone Fountain', 'object', 'A square stone fountain with pale water, a centre bowl and a gold spout.', 0.42, v.cells());
}

function planterBox(): Blueprint {
  const v = new Vox();
  paintBox(v, 0, 4, 0, 1, 0, 1, 'wood', (x, y, z) => tone(y === 1 && x % 2 === 0 ? C.wood : C.woodDark, x, y, z, 0.06));
  for (const x of [0, 2, 4]) {
    for (let y = 0; y <= 1; y++) {
      v.set(x, y, 0, 'steel', tone(C.steelDark, x, y, 0, 0.05));
      v.set(x, y, 1, 'steel', tone(C.steelDark, x, y, 1, 0.05));
    }
  }
  const leaf = (x: number, y: number, z: number) => {
    const pick = hash01(x, y, z, 7);
    const base = pick > 0.66 ? '#5c8f5a' : pick > 0.33 ? '#3f7b63' : '#2f5a49';
    return tone(base, x, y, z, 0.09, 6);
  };
  paintBox(v, 0, 4, 2, 3, 0, 1, 'paint', leaf);
  v.set(1, 4, 0, 'paint', leaf(1, 4, 0));
  v.set(2, 4, 0, 'paint', leaf(2, 4, 0));
  v.set(3, 4, 1, 'paint', leaf(3, 4, 1));
  return finalize('planter-box', 'Planter Box', 'object', 'A timber planter with steel straps and a thick clipped hedge.', 0.42, v.cells());
}

function steelBarricade(): Blueprint {
  const v = new Vox();
  for (const x of [0, 6]) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.06));
  }
  for (const x of [0, 6]) {
    for (let y = 1; y <= 4; y++) v.set(x, y, 1, 'steel', tone(C.steelDark, x, y, 1, 0.05));
  }
  for (const y of [1, 2, 3]) {
    for (let x = 1; x <= 5; x++) v.set(x, y, 1, 'steel', tone(x % 2 === 0 ? C.steel : C.concreteLight, x, y, 1, 0.05));
  }
  for (let x = 0; x <= 6; x++) v.set(x, 4, 1, 'paint', tone(x % 2 === 0 ? C.accent : C.creamLight, x, 4, 1, 0.04));
  return finalize('steel-barricades', 'Steel Barricade', 'object', 'A welded steel crowd barrier with a striped top rail and wide feet.', 0.4, v.cells());
}

function siteToilet(): Blueprint {
  const v = new Vox();
  const blue = '#2f7fae';
  const blueDark = '#256684';
  paintBox(v, 0, 2, 0, 0, 0, 2, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 2;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        const front = z === 2;
        if (front && x === 1) {
          v.set(x, y, z, y === 2 ? 'glass' : 'paint', tone(y === 2 ? '#9fd3e0' : blueDark, x, y, z, 0.05));
        } else if (front && x === 2 && y === 2) {
          v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.03));
        } else {
          v.set(x, y, z, 'paint', tone(y === 4 ? blueDark : blue, x, y, z, 0.05));
        }
      }
    }
  }
  paintBox(v, 0, 2, 5, 5, 0, 2, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? C.creamLight : C.cream, x, y, z, 0.04));
  v.set(1, 6, 1, 'steel', C.steelDark);
  v.set(1, 6, 0, 'steel', C.steelDark);
  return finalize('site-toilet', 'Site Toilet', 'object', 'A blue portable site cabin with a cream roof, a door handle and a vent pipe.', 0.42, v.cells());
}

/* ------------------------------------------------------------------ */
/* Vehicle blueprints                                                  */
/* ------------------------------------------------------------------ */

function coralCoupe(): Blueprint {
  const v = new Vox();
  const body = '#e2604d';
  const bodyDark = '#c74436';
  const roof = '#f0e4cd';
  for (const x of [1, 6]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  // Lower body: bumpers and a cream side stripe.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      const stripe = x >= 2 && x <= 6;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : stripe ? tone(roof, x, 1, z, 0.04) : tone(body, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Belt line: trunk, doors, hood, lights and grille.
  for (let x = 0; x <= 8; x++) {
    const cabin = x >= 2 && x <= 6;
    for (let z = 0; z <= 2; z++) {
      if (cabin && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = tone(cabin ? bodyDark : body, x, 2, z, 0.05);
      if (x === 8 && z !== 1) { mat = 'glass'; color = C.glassWarm; }
      if (x === 8 && z === 1) { mat = 'steel'; color = C.steelDark; }
      if (x === 0 && z !== 1) color = '#c74436';
      if (x === 0 && z === 1) color = tone(roof, x, 2, z, 0.04);
      v.set(x, 2, z, mat, color);
    }
  }
  // Hood scoop and racing stripe.
  v.set(7, 2, 1, 'paint', tone(roof, 7, 2, 1, 0.04));
  v.set(7, 3, 1, 'paint', tone(roof, 7, 3, 1, 0.04));
  // Glasshouse with body-coloured door pillars.
  for (let x = 2; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      if (!(x === 2 || x === 6 || z === 0 || z === 2)) continue;
      if ((z === 0 || z === 2) && (x === 3 || x === 5)) {
        v.set(x, 3, z, 'paint', tone(bodyDark, x, 3, z, 0.05));
        continue;
      }
      const glassCol = x === 6 ? C.glassLight : x === 2 ? C.glassDark : glassTone(C.glassTeal, x, 3, z);
      v.set(x, 3, z, 'glass', glassCol);
    }
  }
  // Roof with a centre stripe, plus rear spoiler.
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(z === 1 ? C.accent : roof, x, 4, z, 0.04));
  }
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'paint', tone(bodyDark, 0, 3, z, 0.05));
  return finalize('coral-coupe', 'Coral Coupe', 'vehicle', 'A chunky coral coupe with a cream racing stripe, hood scoop and rear spoiler. It will not survive a direct hit.', 0.54, v.cells());
}

function courierVan(): Blueprint {
  const v = new Vox();
  const cargo = '#e9e2d2';
  const stripe = '#2f7f86';
  const stripeDark = '#256a70';
  const roofWhite = '#f4eedf';
  for (const x of [1, 6]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  // Cargo box shell x=0..3, y=1..4.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 3;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(cargo, x, y, z, 0.04);
        if (y === 1) color = tone(stripe, x, y, z, 0.05);
        else if (y === 2 && edgeZ && (x === 1 || x === 2)) color = tone(C.orange, x, y, z, 0.04);
        else if (y === 4) color = tone(roofWhite, x, y, z, 0.035);
        if (x === 0 && z === 1 && (y === 2 || y === 3)) {
          mat = 'steel';
          color = tone(y === 2 ? C.steel : C.steelDark, x, y, z, 0.05);
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Roof rack and vent.
  for (let x = 0; x <= 3; x++) {
    v.set(x, 5, 0, 'steel', tone(C.steelDark, x, 5, 0, 0.05));
    v.set(x, 5, 2, 'steel', tone(C.steelDark, x, 5, 2, 0.05));
  }
  v.set(0, 5, 1, 'steel', tone(C.steelDark, 0, 5, 1, 0.05));
  v.set(3, 5, 1, 'steel', tone(C.steel, 3, 5, 1, 0.05));
  v.set(1, 5, 1, 'steel', tone(C.steel, 1, 5, 1, 0.05));
  v.set(2, 5, 1, 'steel', tone(C.steelDark, 2, 5, 1, 0.05));
  // Cab x=4..5.
  for (let x = 4; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(stripeDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(z === 1 ? C.creamLight : cargo, x, 2, z, 0.04));
      v.set(x, 4, z, 'paint', tone(roofWhite, x, 4, z, 0.035));
    }
  }
  for (const z of [0, 2]) {
    v.set(4, 3, z, 'glass', glassTone(C.glassBlue, 4, 3, z));
    v.set(5, 3, z, 'glass', glassTone(C.glassTeal, 5, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(5, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 5, 3, z));
  // Hood and front face x=6..7.
  for (let x = 6; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      let mat: MatKey = 'paint';
      let color = tone(stripe, x, 2, z, 0.05);
      if (x === 7 && z !== 1) { mat = 'glass'; color = C.glassWarm; }
      if (x === 7 && z === 1) { mat = 'steel'; color = C.steelDark; }
      v.set(x, 2, z, mat, color);
      v.set(x, 1, z, 'paint', tone(x === 7 && z === 1 ? C.steelDark : stripeDark, x, 1, z, 0.05));
    }
  }
  return finalize('courier-van', 'Courier Van', 'vehicle', 'A teal-and-cream delivery van with a tall cargo box, roof rack and orange side stripes.', 0.56, v.cells());
}

function cityBus(): Blueprint {
  const v = new Vox();
  const body = '#2f7f86';
  const band = '#f2e6cf';
  const roof = '#f4eedf';
  for (const x of [1, 4, 7]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  // Body shell x=0..8, y=1..3, z=0..2 (hollow interior).
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 8;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        const front = x === 8;
        if (y === 1) {
          if (front && z !== 1) { v.set(x, y, z, 'glass', C.glassWarm); continue; }
          if (front) { v.set(x, y, z, 'steel', C.steelDark); continue; }
          v.set(x, y, z, 'paint', tone(body, x, y, z, 0.05));
          continue;
        }
        if (y === 2) {
          if (edgeZ) {
            if (x >= 1 && x <= 7 && x !== 4 && x !== 6) {
              v.set(x, y, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z));
            } else if (x === 6) {
              v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
            } else {
              v.set(x, y, z, 'paint', tone(body, x, y, z, 0.05));
            }
          } else {
            v.set(x, y, z, 'glass', glassTone(front ? C.glassLight : C.glassDark, x, y, z));
          }
          continue;
        }
        if (edgeZ) {
          v.set(x, y, z, 'paint', tone(band, x, y, z, 0.035));
        } else {
          v.set(x, y, z, 'glass', glassTone(front ? C.glassLight : C.glassDark, x, y, z));
        }
      }
    }
  }
  // Solid roof, front cap, destination board and roof air-conditioning pods.
  paintBox(v, 0, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 && x > 0 && x < 8 ? shade(roof, -0.05) : roof, x, y, z, 0.03));
  for (let z = 0; z <= 2; z++) v.set(8, 4, z, 'paint', tone(body, 8, 4, z, 0.05));
  v.set(8, 4, 1, 'paint', tone(C.accent, 8, 4, 1, 0.03));
  for (const [x0, x1] of [[1, 2], [4, 5]] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(z === 1 ? C.steelDark : C.steel, x, 5, z, 0.05));
    }
  }
  return finalize('city-bus', 'City Bus', 'vehicle', 'A cream-roofed city bus with teal windows, roof air-conditioning pods and a lit destination board.', 0.56, v.cells());
}

function cityTaxi(): Blueprint {
  const v = new Vox();
  const yellow = '#f2b632';
  const yellowDark = '#d99a1f';
  const roof = '#f7e7bf';
  for (const x of [1, 6]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(yellowDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Belt line with a checker stripe on the doors.
  for (let x = 0; x <= 8; x++) {
    const cabin = x >= 2 && x <= 6;
    for (let z = 0; z <= 2; z++) {
      if (cabin && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = cabin ? tone(yellow, x, 2, z, 0.05) : tone(yellowDark, x, 2, z, 0.05);
      if (cabin && z !== 1 && (x + z) % 2 === 0) color = tone(C.charcoal, x, 2, z, 0.05);
      if (x === 8 && z !== 1) { mat = 'glass'; color = C.glassWarm; }
      if (x === 8 && z === 1) { mat = 'steel'; color = C.steelDark; }
      if (x === 0 && z !== 1) color = '#c74436';
      v.set(x, 2, z, mat, color);
    }
  }
  // Glasshouse.
  for (let x = 2; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      if (!(x === 2 || x === 6 || z === 0 || z === 2)) continue;
      if ((z === 0 || z === 2) && (x === 3 || x === 5)) {
        v.set(x, 3, z, 'paint', tone(yellowDark, x, 3, z, 0.05));
        continue;
      }
      const col = x === 6 ? C.glassLight : x === 2 ? C.glassDark : glassTone(C.glassBlue, x, 3, z);
      v.set(x, 3, z, 'glass', col);
    }
  }
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(z === 1 ? C.accent : roof, x, 4, z, 0.04));
  }
  // Roof sign and antenna.
  v.set(3, 5, 1, 'paint', tone(C.creamLight, 3, 5, 1, 0.03));
  v.set(4, 5, 1, 'paint', tone(C.accent, 4, 5, 1, 0.03));
  v.set(0, 3, 1, 'steel', C.steelDark);
  return finalize('city-taxi', 'City Taxi', 'vehicle', 'A yellow checker cab with a cream roof, lit taxi sign and a rear antenna.', 0.54, v.cells());
}

function fireEngine(): Blueprint {
  const v = new Vox();
  const red = '#c8372d';
  const redDark = '#9e2a22';
  const white = '#f0e7d6';
  for (const x of [1, 2, 7]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  // Rear equipment body: x=0..6, y=1..4 shell, with a white roof slab at y=5.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 6;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(red, x, y, z, 0.05);
        if (y === 2 && edgeZ) color = tone(white, x, y, z, 0.035);
        if (y === 3 && edgeZ && (x === 1 || x === 2 || x === 4 || x === 5)) {
          mat = 'steel';
          color = tone(C.steel, x, y, z, 0.05);
        }
        if (x === 0 && z === 1 && y >= 2) {
          mat = 'steel';
          color = tone(y === 3 ? C.steel : C.steelDark, x, y, z, 0.05);
        }
        if (y === 4) color = tone(white, x, y, z, 0.035);
        v.set(x, y, z, mat, color);
      }
    }
  }
  paintBox(v, 0, 6, 5, 5, 0, 2, 'paint', (x, y, z) => tone(white, x, y, z, 0.035));
  // Roof ladder.
  for (const z of [0, 2]) for (let x = 0; x <= 6; x++) v.set(x, 6, z, 'steel', tone(C.steel, x, 6, z, 0.05));
  for (const x of [1, 3, 5]) for (let z = 0; z <= 2; z++) v.set(x, 6, z, 'steel', tone(C.steelDark, x, 6, z, 0.05));
  // Cab x=7..9: bumper, headlights, grille and body.
  for (let x = 7; x <= 9; x++) {
    for (let z = 0; z <= 2; z++) {
      let y1Mat: MatKey = 'paint';
      let y1Col = tone(x === 9 ? redDark : red, x, 1, z, 0.05);
      if (x === 9 && z === 1) { y1Mat = 'steel'; y1Col = C.steelDark; }
      v.set(x, 1, z, y1Mat, y1Col);
      let y2Mat: MatKey = 'paint';
      let y2Col = tone(x === 7 ? redDark : red, x, 2, z, 0.05);
      if (x === 9 && z !== 1) { y2Mat = 'glass'; y2Col = C.glassWarm; }
      if (x === 9 && z === 1) { y2Mat = 'steel'; y2Col = C.steelDark; }
      v.set(x, 2, z, y2Mat, y2Col);
    }
  }
  // Cab glasshouse y=3: front windscreen and side windows.
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'paint', tone(redDark, 7, 3, z, 0.05));
    v.set(8, 3, z, 'glass', glassTone(C.glassBlue, 8, 3, z));
    v.set(9, 3, z, 'glass', glassTone(C.glassBlue, 9, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(9, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 9, 3, z));
  // Cab roof and emergency light bar.
  paintBox(v, 7, 9, 4, 4, 0, 2, 'paint', (x, y, z) => tone(x === 9 ? redDark : red, x, y, z, 0.05));
  for (let z = 0; z <= 2; z++) v.set(8, 5, z, 'glass', z === 1 ? C.glassWarm : C.glassBlue);
  v.set(7, 5, 0, 'glass', C.glassBlue);
  v.set(7, 5, 2, 'glass', C.glassBlue);
  v.set(7, 5, 1, 'paint', C.accent);
  return finalize('fire-engine', 'Fire Engine', 'vehicle', 'A long red fire engine with equipment lockers, a white roof, a ladder and an emergency light bar.', 0.56, v.cells());
}

function cementMixer(): Blueprint {
  const v = new Vox();
  const cab = '#e9dfc8';
  const cabDark = '#c9bca2';
  const stripe = '#2f7f86';
  const drum = '#e07b39';
  const drumDark = '#c9642a';
  const cream = '#f4ead6';
  for (const x of [1, 2, 7]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  // Chassis rail and drum supports.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const x of [1, 5]) for (const z of [0, 2]) v.set(x, 2, z, 'steel', tone(C.steel, x, 2, z, 0.05));
  // Tapered mixing drum along x=1..5, y=2..5.
  for (let x = 1; x <= 5; x++) {
    const end = x === 1 || x === 5;
    for (let y = 2; y <= 5; y++) {
      for (let z = 0; z <= 2; z++) {
        if (end && (y === 2 || y === 5)) continue;
        if (!end && (y === 2 || y === 5) && (z === 0 || z === 2)) continue;
        const col = x === 2 || x === 4 ? cream : end ? drumDark : drum;
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.06));
      }
    }
  }
  // Discharge chute and hopper.
  v.set(0, 2, 1, 'steel', C.steelDark);
  v.set(0, 3, 1, 'steel', C.steel);
  v.set(0, 3, 0, 'paint', tone(drumDark, 0, 3, 0, 0.05));
  v.set(5, 5, 1, 'steel', C.steelDark);
  v.set(5, 6, 1, 'steel', C.steel);
  // Cab x=6..9.
  for (let z = 0; z <= 2; z++) {
    v.set(6, 1, z, 'paint', tone(stripe, 6, 1, z, 0.05));
    v.set(6, 2, z, 'paint', tone(cabDark, 6, 2, z, 0.05));
    v.set(6, 3, z, z === 1 ? 'glass' : 'paint', z === 1 ? glassTone(C.glassDark, 6, 3, 1) : tone(cabDark, 6, 3, z, 0.05));
  }
  for (let x = 7; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(stripe, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(z === 1 ? stripe : cab, x, 2, z, 0.045));
    }
  }
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  // Front face x=9.
  for (let z = 0; z <= 2; z++) {
    v.set(9, 1, z, z === 1 ? 'steel' : 'paint', tone(z === 1 ? C.steelDark : stripe, 9, 1, z, 0.05));
    v.set(9, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
    v.set(9, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 9, 3, z));
  }
  // Cab roof and rotating beacon.
  paintBox(v, 7, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(cab, x, y, z, 0.035));
  v.set(9, 4, 0, 'paint', tone(cabDark, 9, 4, 0, 0.05));
  v.set(9, 4, 2, 'paint', tone(cabDark, 9, 4, 2, 0.05));
  v.set(9, 4, 1, 'paint', tone(C.accent, 9, 4, 1, 0.04));
  v.set(8, 5, 1, 'glass', C.glassWarm);
  return finalize('cement-mixer', 'Cement Mixer', 'vehicle', 'A cream-and-teal mixer truck with a striped orange drum, discharge chute and rotating beacon.', 0.56, v.cells());
}

function rangerPickup(): Blueprint {
  const v = new Vox();
  const blue = '#3e7ca6';
  const blueDark = '#2f6488';
  const roof = '#f0e6d2';
  for (const x of [1, 6]) for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(blueDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  for (let x = 1; x <= 3; x++) v.set(x, 1, 1, 'paint', tone(C.charcoal, x, 1, 1, 0.05));
  // Belt line: tailgate, bed sides, cab sides and hood.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x >= 1 && x <= 3 && z === 1) continue;
      if (x >= 4 && x <= 6 && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = tone(blue, x, 2, z, 0.05);
      if (x === 8 && z !== 1) { mat = 'glass'; color = C.glassWarm; }
      if (x === 8 && z === 1) { mat = 'steel'; color = C.steelDark; }
      if (x === 0 && z !== 1) color = '#c74436';
      v.set(x, 2, z, mat, color);
    }
  }
  // Wooden crates in the bed and cream bed rails.
  v.set(2, 2, 1, 'wood', tone(C.wood, 2, 2, 1, 0.07));
  v.set(3, 2, 1, 'wood', tone(C.woodDark, 3, 2, 1, 0.07));
  v.set(2, 3, 1, 'wood', tone(C.woodDark, 2, 3, 1, 0.07));
  v.set(3, 3, 1, 'wood', tone(C.wood, 3, 3, 1, 0.07));
  for (let x = 1; x <= 3; x++) {
    v.set(x, 3, 0, 'paint', tone(roof, x, 3, 0, 0.04));
    v.set(x, 3, 2, 'paint', tone(roof, x, 3, 2, 0.04));
  }
  // Cab glasshouse, roof, roll bar and hood stripe.
  for (let x = 4; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      if (!(x === 4 || x === 6 || z === 0 || z === 2)) continue;
      if ((z === 0 || z === 2) && x === 5) {
        v.set(x, 3, z, 'paint', tone(blueDark, x, 3, z, 0.05));
        continue;
      }
      const col = x === 6 ? C.glassLight : x === 4 ? C.glassDark : glassTone(C.glassTeal, x, 3, z);
      v.set(x, 3, z, 'glass', col);
    }
  }
  for (let x = 4; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(roof, x, 4, z, 0.04));
  }
  for (let z = 0; z <= 2; z++) v.set(4, 5, z, 'steel', tone(C.steelDark, 4, 5, z, 0.05));
  v.set(7, 2, 1, 'paint', tone(roof, 7, 2, 1, 0.04));
  return finalize('ranger-pickup', 'Ranger Pickup', 'vehicle', 'A blue pickup truck with a cream roof, roll bar, bed rails and two wooden crates.', 0.56, v.cells());
}

/* ------------------------------------------------------------------ */
/* Built-in building size and density pass                             */
/* ------------------------------------------------------------------ */

// Buildings are authored on small voxel grids, so on the site pad many of
// them read as small, thin towers. This pass makes every built-in building
// larger and denser without editing its hand-made voxel layout:
//  - the cell grid is copied x2 along width, depth and height where the pad,
//    the crane and the block budget allow, so walls thicken, details grow
//    and the block count rises;
//  - a small unit boost then fills the room left on the pad.
// The limits keep each building on the 27.4 x 11.4 m pad, clear of the
// parked vehicle spots and safe under the crane jib.
const BULK_MAX_W = 13.6;
const BULK_MAX_D = 9.0;
const BULK_MAX_H = 36;
const BULK_MAX_CELLS = 3200;
const BULK_MAX_UNIT_BOOST = 1.3;

function copyCells(cells: Cell[], kx: number, ky: number, kz: number): Cell[] {
  if (kx === 1 && ky === 1 && kz === 1) return cells;
  const out: Cell[] = [];
  for (const c of cells) {
    for (let ix = 0; ix < kx; ix++) {
      for (let iy = 0; iy < ky; iy++) {
        for (let iz = 0; iz < kz; iz++) {
          out.push({ x: c.x * kx + ix, y: c.y * ky + iy, z: c.z * kz + iz, mat: c.mat, color: c.color });
        }
      }
    }
  }
  return out;
}

/** Enlarges and thickens one built-in building. Non-buildings pass through unchanged. */
export function bulkUpBuilding(bp: Blueprint): Blueprint {
  if (bp.category !== 'building' || bp.cells.length === 0) return bp;
  const u = bp.unit;
  const W = bp.size[0] * u;
  const H = bp.size[1] * u;
  const D = bp.size[2] * u;
  const base = bp.cells.length;
  // Never shrink a building that already reaches past a limit on its own.
  const limW = Math.max(BULK_MAX_W, W);
  const limD = Math.max(BULK_MAX_D, D);
  const limH = Math.max(BULK_MAX_H, H);
  // Try every 1x/2x copy pattern and keep the one with the biggest presence on site.
  // Front elevation (width x height) counts most, then footprint depth. A factor
  // discourages leaving a tower narrow or paper thin when a wider shape is possible.
  let best = { kx: 1, ky: 1, kz: 1, boost: 1, score: -Infinity };
  for (let kx = 1; kx <= 2; kx++) {
    for (let ky = 1; ky <= 2; ky++) {
      for (let kz = 1; kz <= 2; kz++) {
        if (W * kx > limW || D * kz > limD || H * ky > limH) continue;
        if (base * kx * ky * kz > BULK_MAX_CELLS) continue;
        const boost = Math.min(
          BULK_MAX_UNIT_BOOST,
          limW / (W * kx),
          limD / (D * kz),
          limH / (H * ky),
        );
        const w = W * kx * boost;
        const h = H * ky * boost;
        const d = D * kz * boost;
        const shape = Math.min(1, w / 9) * Math.min(1, d / 6);
        const score = (w * h + 0.6 * w * d + 0.001 * base * kx * ky * kz) * shape;
        if (score > best.score) best = { kx, ky, kz, boost, score };
      }
    }
  }
  const unit = Math.round(u * best.boost * 1000) / 1000;
  const { cells, size } = normalizeCells(copyCells(bp.cells, best.kx, best.ky, best.kz));
  return { ...bp, unit, cells, size };
}

/* ------------------------------------------------------------------ */
/* Libraries                                                           */
/* ------------------------------------------------------------------ */

export const BUILTIN_BUILDINGS: Blueprint[] = [
  heliosTower(),
  mercerLoft(),
  asterHotel(),
  civicCarPark(),
  juniperLibrary(),
  beaconOffices(),
  meridianSpire(),
  colossusArena(),
  ...buildingsExtra6(),
  ...famousBuildings(),
  ...commonBuildings(),
  ...buildingsExtra1(),
  ...buildingsExtra2(),
  ...buildingsExtra3(),
  ...buildingsExtra4(),
  ...buildingsExtra5(),
].map(bulkUpBuilding).map(autoTag);

export const BUILTIN_OBJECTS: Blueprint[] = [
  ...animalsExtra(),
  ...peopleExtra(),
  ...charactersExtra(),
  ...toysExtra(),
  ...randomItemsExtra(),
  timberCrates(),
  dumpster(),
  concreteBarrier(),
  trafficCones(),
  streetLamp(),
  steelDrums(),
  shippingContainer(),
  scaffoldTower(),
  waterTank(),
  brickPallet(),
  siteGenerator(),
  stoneFountain(),
  planterBox(),
  steelBarricade(),
  siteToilet(),
  ...moreObjects(),
  ...objectsExtra1(),
  ...objectsExtra2(),
  ...objectsExtra3(),
  ...objectsExtra4(),
].map(autoTag);

export const BUILTIN_VEHICLES: Blueprint[] = [
  coralCoupe(),
  courierVan(),
  cityBus(),
  cityTaxi(),
  fireEngine(),
  cementMixer(),
  rangerPickup(),
  ...moreVehicles(),
  ...vehiclesExtra1(),
  ...vehiclesExtra2(),
  ...vehiclesExtra3(),
];

export const BUILTIN_LIBRARY: Blueprint[] = [
  ...BUILTIN_BUILDINGS,
  ...BUILTIN_OBJECTS,
  ...BUILTIN_VEHICLES,
];

export function defaultTargetFor(bp: Blueprint): number {
  // Every site must reach 85% demolition progress before the job counts as done.
  return Math.max(0.85, bp.target ?? 0);
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

const CATEGORY_SET: Category[] = ['building', 'object', 'vehicle'];

export function blueprintFromJSON(raw: unknown, index = 0): Blueprint {
  if (!raw || typeof raw !== 'object') throw new Error('The file must contain a JSON object.');
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim().slice(0, 48) : 'Imported Blueprint';
  const category = (typeof obj.category === 'string' ? obj.category : 'building') as Category;
  if (!CATEGORY_SET.includes(category)) {
    throw new Error('"category" must be "building", "object" or "vehicle".');
  }
  const rawUnit = typeof obj.unit === 'number' && Number.isFinite(obj.unit) ? obj.unit : 0.7;
  const unit = Math.max(0.3, Math.min(1.25, rawUnit));
  const description =
    typeof obj.description === 'string' && obj.description.trim()
      ? obj.description.trim().slice(0, 160)
      : 'Custom blueprint';
  const rawCells = Array.isArray(obj.cells) ? obj.cells : null;
  if (!rawCells || rawCells.length === 0) throw new Error('"cells" must be a non-empty array.');
  if (rawCells.length > 900) throw new Error('A blueprint can hold at most 900 blocks.');

  const cells: Cell[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < rawCells.length; i++) {
    const rc = rawCells[i] as Record<string, unknown>;
    if (!rc || typeof rc !== 'object') throw new Error(`Cell ${i + 1} is not an object.`);
    const x = Number(rc.x);
    const y = Number(rc.y);
    const z = Number(rc.z);
    if (![x, y, z].every((n) => Number.isFinite(n) && Math.abs(n) <= 80)) {
      throw new Error(`Cell ${i + 1} needs numeric x, y and z between -80 and 80.`);
    }
    const matCandidate = typeof rc.mat === 'string' ? rc.mat : 'concrete';
    const mat = (MAT_KEYS as string[]).includes(matCandidate) ? (matCandidate as MatKey) : 'concrete';
    const colorCandidate = typeof rc.color === 'string' && /^#?[0-9a-fA-F]{6}$/.test(rc.color) ? rc.color : null;
    const color = colorCandidate
      ? colorCandidate.startsWith('#')
        ? colorCandidate.toLowerCase()
        : `#${colorCandidate.toLowerCase()}`
      : MAT_COLORS[mat];
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cells.push({ x: ix, y: iy, z: iz, mat, color });
  }
  const norm = normalizeCells(cells);
  if (norm.size[0] > 64 || norm.size[1] > 64 || norm.size[2] > 64) {
    throw new Error('Blueprint dimensions must stay within 64 x 64 x 64 cells.');
  }
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24) || 'blueprint';
  return {
    id: `custom-${slug}-${Date.now().toString(36)}-${index}`,
    name,
    category,
    description,
    unit,
    cells: norm.cells,
    size: norm.size,
    custom: true,
  };
}

export function blueprintTemplate(): Record<string, unknown> {
  return {
    name: 'My Block Tower',
    category: 'building',
    description: 'A small custom tower. Add as many cells as you like (max 900).',
    unit: 0.7,
    cells: [
      { x: 0, y: 0, z: 0, mat: 'brick', color: '#b75c3d' },
      { x: 1, y: 0, z: 0, mat: 'brick', color: '#c47a4d' },
      { x: 2, y: 0, z: 0, mat: 'brick', color: '#b75c3d' },
      { x: 0, y: 1, z: 0, mat: 'glass', color: '#3d8fa3' },
      { x: 1, y: 1, z: 0, mat: 'glass', color: '#8fcbd3' },
      { x: 2, y: 1, z: 0, mat: 'glass', color: '#3d8fa3' },
      { x: 0, y: 2, z: 0, mat: 'concrete', color: '#eadfc9' },
      { x: 1, y: 2, z: 0, mat: 'concrete', color: '#f3ebda' },
      { x: 2, y: 2, z: 0, mat: 'concrete', color: '#eadfc9' },
    ],
  };
}

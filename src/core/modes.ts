import { MAT_COLORS, mixHex, type MatKey } from './blueprints';

export type ModeId =
  | 'cubes'
  | 'realistic'
  | 'materials'
  | 'bricks'
  | 'cardboard'
  | 'glass'
  | 'cartoon'
  | 'lego'
  | 'paper'
  | 'concrete'
  | 'rubber'
  | 'space'
  | 'ice'
  | 'foam';
export type BlockShapeId = 'rounded' | 'crisp' | 'toon' | 'stud' | 'sharp' | 'soft';

export interface ModePhysics {
  /** Multiplier on every material's base density. */
  density: number;
  friction: number;
  restitution: number;
  linearDamping: number;
  angularDamping: number;
  /** Glue strength: higher values hold blocks until faster debris reaches them. */
  hold: number;
}

export interface BuildMode {
  id: ModeId;
  name: string;
  kind: string;
  description: string;
  toast: string;
  glueNote: string;
  accent: string;
  shape: BlockShapeId;
  traits: { weight: string; bounce: string; grip: string };
  physics: ModePhysics;
  /** Single-material modes use one absolute density for every block. */
  densityOverride?: number;
  /** Per-material changes merged over the base physics (Real Materials mode). */
  matPhysics?: Partial<Record<MatKey, Partial<ModePhysics>>>;
}

export const BUILD_MODES: BuildMode[] = [
  {
    id: 'cubes',
    name: 'Cubes',
    kind: 'Classic blocks',
    description: 'The original mixed-material cubes. Normal weight, normal grip, normal bounce.',
    toast: 'Classic blocks are back: stone, brick, glass, steel and wood.',
    glueNote: 'Glue holds each block until it is hit.',
    accent: '#ffb347',
    shape: 'rounded',
    traits: { weight: 'Medium', bounce: 'Low', grip: 'Medium' },
    physics: { density: 1, friction: 0.88, restitution: 0.02, linearDamping: 0, angularDamping: 0, hold: 1 },
  },
  {
    id: 'realistic',
    name: 'Realistic',
    kind: 'Weathered real materials',
    description: 'Natural, dusty colours with weathered surfaces and crisp edges. Heavy blocks with firm grip and solid, steady falls.',
    toast: 'Realistic materials: weathered surfaces, natural colours and solid weight.',
    glueNote: 'Mortar and fixings hold each block until debris hits it.',
    accent: '#a9b7c2',
    shape: 'crisp',
    traits: { weight: 'Heavy', bounce: 'Low', grip: 'High' },
    physics: { density: 1.3, friction: 0.93, restitution: 0.03, linearDamping: 0.01, angularDamping: 0.04, hold: 1.08 },
  },
  {
    id: 'materials',
    name: 'Real Materials',
    kind: 'Steel frame · brick · timber · glass',
    description: 'Every block keeps its blueprint material and gets a real shape. Steel becomes an open frame, glass becomes a thin pane, timber becomes planks and brick becomes brickwork. Each material has its own weight, grip and glue strength.',
    toast: 'Real Materials: steel frames, glass panes, timber planks and brickwork, each with real weight and glue.',
    glueNote: 'Steel frames hold the longest. Glass breaks free first.',
    accent: '#9fd9e8',
    shape: 'crisp',
    traits: { weight: 'Mixed', bounce: 'Low', grip: 'Mixed' },
    physics: { density: 1, friction: 0.82, restitution: 0.05, linearDamping: 0.01, angularDamping: 0.05, hold: 1 },
    matPhysics: {
      concrete: { density: 1.25, friction: 0.95, restitution: 0.01, hold: 1.12 },
      brick: { density: 0.9, friction: 0.9, restitution: 0.02, hold: 1.02 },
      glass: { density: 0.55, friction: 0.32, restitution: 0.12, linearDamping: 0.03, angularDamping: 0.18, hold: 0.5 },
      steel: { density: 1.08, friction: 0.66, restitution: 0.06, hold: 1.32 },
      wood: { density: 0.72, friction: 0.8, restitution: 0.14, linearDamping: 0.02, angularDamping: 0.12, hold: 0.76 },
      paint: { density: 0.78, friction: 0.82, restitution: 0.04, hold: 0.72 },
      roof: { density: 0.95, friction: 0.88, restitution: 0.03, hold: 0.9 },
      dark: { density: 0.95, friction: 0.7, restitution: 0.05, hold: 1.2 },
      rubber: { density: 0.7, friction: 1.1, restitution: 0.48, hold: 0.8 },
    },
  },
  {
    id: 'bricks',
    name: 'Bricks',
    kind: 'Clay brickwork',
    description: 'Every block is a clay brick with a recessed mortar joint. Heavy, brittle and low bounce, with mortar glue that grips well and then cracks in chunks.',
    toast: 'Bricks: clay brickwork with mortar joints. Heavy and brittle.',
    glueNote: 'Mortar grips well, then cracks all at once.',
    accent: '#c96743',
    shape: 'crisp',
    traits: { weight: 'Heavy', bounce: 'Low', grip: 'High' },
    physics: { density: 1, friction: 0.92, restitution: 0.02, linearDamping: 0.02, angularDamping: 0.1, hold: 0.94 },
    densityOverride: 1.9,
  },
  {
    id: 'cardboard',
    name: 'Cardboard',
    kind: 'Kraft boxes',
    description: 'Folded cardboard boxes with open flaps and corrugated walls. Very light, with strong air drag so the stack flutters, tumbles and drifts down.',
    toast: 'Cardboard boxes. Feather-light with slow, tumbling falls.',
    glueNote: 'Tape and glue give way with very little force.',
    accent: '#c9955d',
    shape: 'sharp',
    traits: { weight: 'Feather', bounce: 'Low', grip: 'Medium' },
    physics: { density: 1, friction: 0.72, restitution: 0.04, linearDamping: 0.95, angularDamping: 1.5, hold: 0.5 },
    densityOverride: 0.12,
  },
  {
    id: 'glass',
    name: 'Glass',
    kind: 'Clear panes',
    description: 'Thin clear glass panes with polished edges. Light and brittle: seals crack early, smooth faces slide and the tower scatters in a wide spread of shards.',
    toast: 'Clear glass panes. Light, brittle and slippery.',
    glueNote: 'Glass seals crack early and let go in sheets.',
    accent: '#9fe6f5',
    shape: 'crisp',
    traits: { weight: 'Light', bounce: 'Low', grip: 'Low' },
    physics: { density: 1, friction: 0.24, restitution: 0.12, linearDamping: 0.02, angularDamping: 0.12, hold: 0.45 },
    densityOverride: 0.85,
  },
  {
    id: 'cartoon',
    name: 'Cartoon',
    kind: 'Ink-outlined toon blocks',
    description: 'Bright toon colours with thick ink outlines and banded shading. Light, bouncy and built for slapstick collapses.',
    toast: 'Cartoon blocks: bright colours, ink outlines and bouncy physics.',
    glueNote: 'Toon glue snaps when a fast block hits it.',
    accent: '#ffd23f',
    shape: 'toon',
    traits: { weight: 'Light', bounce: 'High', grip: 'Medium' },
    physics: { density: 0.62, friction: 0.72, restitution: 0.42, linearDamping: 0.03, angularDamping: 0.18, hold: 0.95 },
  },
  {
    id: 'lego',
    name: 'Lego',
    kind: 'Plastic bricks',
    description: 'Glossy toy bricks with studs on top. Light and bright, with a strong snap that holds until they are hit.',
    toast: 'Glossy toy bricks with studs. Light, bright and snapped tight.',
    glueNote: 'Clutch power holds bricks until an impact breaks them.',
    accent: '#ff6a5c',
    shape: 'stud',
    traits: { weight: 'Light', bounce: 'Low', grip: 'High' },
    physics: { density: 0.5, friction: 0.94, restitution: 0.18, linearDamping: 0, angularDamping: 0.04, hold: 1.12 },
  },
  {
    id: 'paper',
    name: 'Paper',
    kind: 'Folded card',
    description: 'Thin card and paper. Very light, with strong air drag so pieces flutter and drift down.',
    toast: 'Folded paper. Feather-light pieces flutter down.',
    glueNote: 'Weak glue lets paper tear free with little force.',
    accent: '#eadfc8',
    shape: 'sharp',
    traits: { weight: 'Feather', bounce: 'None', grip: 'Low' },
    physics: { density: 0.16, friction: 0.55, restitution: 0.05, linearDamping: 1.15, angularDamping: 1.6, hold: 0.62 },
  },
  {
    id: 'concrete',
    name: 'Concrete',
    kind: 'Heavy stone',
    description: 'Rough grey stone blocks. Very heavy and grippy, with strong glue, so it takes real force to bring down.',
    toast: 'Heavy grey stone. Strong glue makes this a tough build.',
    glueNote: 'Strong glue and heavy stone resist the ball.',
    accent: '#c7c1b4',
    shape: 'rounded',
    traits: { weight: 'Heavy', bounce: 'None', grip: 'High' },
    physics: { density: 1.9, friction: 0.96, restitution: 0, linearDamping: 0, angularDamping: 0, hold: 1.1 },
  },
  {
    id: 'rubber',
    name: 'Rubber',
    kind: 'Bouncy rubber',
    description: 'Soft rounded rubber blocks. They grip well and bounce hard off the pad and each other.',
    toast: 'Soft rounded rubber. High grip and big bounces.',
    glueNote: 'Flexible joints bend before they let go.',
    accent: '#e0567a',
    shape: 'soft',
    traits: { weight: 'Light', bounce: 'Super', grip: 'High' },
    physics: { density: 0.8, friction: 1.35, restitution: 0.82, linearDamping: 0.05, angularDamping: 0.35, hold: 0.9 },
  },
  {
    id: 'space',
    name: 'Space',
    kind: 'Alloy panels',
    description: 'Dark metal panels with a cool glow. Light alloy with low grip, so the tower slides and scatters.',
    toast: 'Dark alloy panels with a cool glow. Light and slippery.',
    glueNote: 'Magnetic clamps hold panels until they are hit.',
    accent: '#7f9bff',
    shape: 'rounded',
    traits: { weight: 'Light', bounce: 'Medium', grip: 'Low' },
    physics: { density: 0.38, friction: 0.45, restitution: 0.42, linearDamping: 0.02, angularDamping: 0.12, hold: 0.8 },
  },
  {
    id: 'ice',
    name: 'Ice',
    kind: 'Slippery ice',
    description: 'Pale glassy blocks. Very low grip and brittle glue, so the whole stack slides apart.',
    toast: 'Pale glassy ice. Almost no grip, so blocks slide apart.',
    glueNote: 'Brittle bonds crack as soon as debris reaches them.',
    accent: '#93dcff',
    shape: 'sharp',
    traits: { weight: 'Light', bounce: 'Low', grip: 'None' },
    physics: { density: 0.7, friction: 0.06, restitution: 0.3, linearDamping: 0.01, angularDamping: 0.03, hold: 0.7 },
  },
  {
    id: 'foam',
    name: 'Foam',
    kind: 'Soft foam',
    description: 'Feather-light foam cubes. Slow, floaty falls with soft bounces and weak glue.',
    toast: 'Feather-light foam. Slow, soft and floaty.',
    glueNote: 'Soft glue lets foam break away easily.',
    accent: '#ffd27a',
    shape: 'soft',
    traits: { weight: 'Feather', bounce: 'Medium', grip: 'High' },
    physics: { density: 0.09, friction: 1.1, restitution: 0.4, linearDamping: 0.7, angularDamping: 1.0, hold: 0.55 },
  },
];

export function getBuildMode(id: string | null | undefined): BuildMode {
  return BUILD_MODES.find((m) => m.id === id) ?? BUILD_MODES[0];
}

/* ------------------------------------------------------------------ */
/* Colour grading per mode                                             */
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

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [hue(h + 1 / 3) * 255, hue(h) * 255, hue(h - 1 / 3) * 255];
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Regrades a blueprint colour for the active block mode. */
export function modeColor(hex: string, mode: ModeId | BuildMode, mat?: MatKey): string {
  const id = typeof mode === 'string' ? mode : mode.id;
  if (id === 'cubes') return hex;
  const [r, g, b] = parseHex(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  // Real Materials keeps each blueprint material readable even under bold section colours.
  if (id === 'materials') {
    const base = mat ? MAT_COLORS[mat] : '#b7b0a4';
    const blend = mat === 'glass' ? 0.4 : mat === 'steel' ? 0.64 : mat === 'brick' ? 0.62 : mat === 'wood' ? 0.62 : 0.56;
    const lifted = mat === 'glass' ? mixHex(hex, '#d9f4fb', 0.35) : hex;
    return mixHex(lifted, base, blend);
  }
  if (id === 'bricks') {
    const brick = hslToRgb(0.045, clamp01(0.5 + (s - 0.5) * 0.3), clamp01(0.43 + (l - 0.5) * 0.36));
    return mixHex(toHex(...brick), '#b85f3d', 0.35);
  }
  if (id === 'cardboard') {
    const kraft = hslToRgb(0.085, clamp01(0.36 + (s - 0.5) * 0.2), clamp01(0.52 + (l - 0.5) * 0.32));
    return mixHex(toHex(...kraft), '#c18d58', 0.35);
  }
  if (id === 'glass') {
    const pane = hslToRgb(0.53, clamp01(0.5 + (s - 0.5) * 0.25), clamp01(0.72 + (l - 0.5) * 0.26));
    return mixHex(toHex(...pane), '#a9e3f2', 0.4);
  }
  let S = s;
  let L = l;
  switch (id) {
    case 'realistic':
      S = clamp01(S * 0.8 + 0.02);
      L = clamp01(L * 0.93 + 0.01);
      break;
    case 'cartoon':
      S = clamp01(S * 1.35 + 0.3);
      L = clamp01(0.56 + (L - 0.5) * 0.72);
      break;
    case 'lego':
      S = clamp01(S * 1.35 + 0.08);
      L = clamp01(L * 1.05 + 0.03);
      break;
    case 'paper':
      S = clamp01(S * 0.72 + 0.04);
      L = clamp01(L * 1.02 + 0.18);
      break;
    case 'concrete':
      S = 0.04;
      L = clamp01(0.44 + (L - 0.5) * 0.42);
      break;
    case 'rubber':
      S = clamp01(S * 1.18 + 0.06);
      L = clamp01(L * 0.86);
      break;
    case 'space':
      S = clamp01(S * 0.85 + 0.18);
      L = clamp01(L * 0.72 + 0.02);
      break;
    case 'ice':
      S = clamp01(S * 0.55 + 0.12);
      L = clamp01(L * 0.9 + 0.16);
      break;
    case 'foam':
      S = clamp01(S * 0.85 + 0.05);
      L = clamp01(L * 0.98 + 0.16);
      break;
    default:
      break;
  }
  const [rr, gg, bb] = hslToRgb(h, S, L);
  let out = toHex(rr, gg, bb);
  if (id === 'realistic') out = mixHex(out, '#8f887d', 0.09);
  else if (id === 'concrete') out = mixHex(out, '#b9b3a7', 0.35);
  else if (id === 'space') out = mixHex(out, '#243a7c', 0.28);
  else if (id === 'ice') out = mixHex(out, '#cdefff', 0.38);
  else if (id === 'foam') out = mixHex(out, '#fff2d8', 0.2);
  return out;
}

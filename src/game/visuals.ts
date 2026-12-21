import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAT_KEYS, type MatKey } from '../core/blueprints';
import type { BlockShapeId, BuildMode, ModeId } from '../core/modes';

export const PAD_TOP = 0.16;
export const PAD_HALF_W = 13.7;
export const PAD_HALF_D = 5.7;
export const TOWER_X = -12.2;

/* ------------------------------------------------------------------ */
/* Canvas helpers                                                      */
/* ------------------------------------------------------------------ */

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function canvasTexture(c: HTMLCanvasElement, srgb = true, anisotropy = 8): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addNoise(ctx: CanvasRenderingContext2D, w: number, h: number, amp: number, base = 240, mono = true, rng: () => number = Math.random): void {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * 2 * amp;
    if (mono) {
      d[i] = Math.max(0, Math.min(255, base + n));
      d[i + 1] = Math.max(0, Math.min(255, base + n));
      d[i + 2] = Math.max(0, Math.min(255, base + n));
    } else {
      d[i] = Math.max(0, Math.min(255, d[i] + n));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function noiseCanvas(size: number, base: [number, number, number], spread: number, rng: () => number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const [c, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * spread;
    d[i] = base[0] + n;
    d[i + 1] = base[1] + n;
    d[i + 2] = base[2] + n;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return [c, ctx];
}

function softBlob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, alpha: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawSweep(ctx: CanvasRenderingContext2D, size: number, width: number, rgb: string, alpha: number, y0: number, y1: number, y2: number, y3: number): void {
  ctx.strokeStyle = `rgba(${rgb},${alpha})`;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(-20, size * y0);
  ctx.bezierCurveTo(size * 0.3, size * y1, size * 0.7, size * y2, size + 20, size * y3);
  ctx.stroke();
}

function drawCrack(ctx: CanvasRenderingContext2D, rng: () => number, x: number, y: number, steps: number, stepX: number, stepY: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let k = 0; k < steps; k++) {
    x += (rng() - 0.5) * stepX;
    y += (rng() - 0.5) * stepY;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}

interface SpeckTone {
  rgb: string;
  min: number;
  range: number;
}

function scatterSpecks(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  count: number,
  area: [number, number, number, number],
  light: SpeckTone,
  dark: SpeckTone,
  size: [number, number],
  lightThreshold = 0.5,
): void {
  const [ox, oy, w, h] = area;
  for (let i = 0; i < count; i++) {
    const tone = rng() > lightThreshold ? light : dark;
    ctx.fillStyle = `rgba(${tone.rgb},${tone.min + rng() * tone.range})`;
    const s = size[0] + rng() * (size[1] - size[0]);
    ctx.fillRect(ox + rng() * w, oy + rng() * h, s, s);
  }
}

/* ------------------------------------------------------------------ */
/* Instancing helpers                                                  */
/* ------------------------------------------------------------------ */

function makeInstances(geo: THREE.BufferGeometry, mat: THREE.Material, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  return mesh;
}

function setInstance(
  mesh: THREE.InstancedMesh,
  index: number,
  dummy: THREE.Object3D,
  position: [number, number, number],
  scale: [number, number, number] = [1, 1, 1],
): void {
  dummy.position.set(position[0], position[1], position[2]);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.set(scale[0], scale[1], scale[2]);
  dummy.updateMatrix();
  mesh.setMatrixAt(index, dummy.matrix);
}

function commitInstances(mesh: THREE.InstancedMesh, parent: THREE.Object3D): void {
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  parent.add(mesh);
}

/* ------------------------------------------------------------------ */
/* Procedural textures                                                 */
/* ------------------------------------------------------------------ */

export function makeBlockTextures(): Record<MatKey, THREE.CanvasTexture> {
  const out = {} as Record<MatKey, THREE.CanvasTexture>;
  const S = 128;

  // Concrete: pale, pitted, with fine cracks.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 9, 240);
    for (let i = 0; i < 230; i++) {
      ctx.fillStyle = `rgba(60,55,50,${0.04 + Math.random() * 0.1})`;
      const r = Math.random() * 1.8 + 0.4;
      ctx.beginPath();
      ctx.arc(Math.random() * S, Math.random() * S, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,62,55,0.18)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      let x = Math.random() * S;
      let y = Math.random() * S;
      ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x += (Math.random() - 0.5) * 26;
        y += Math.random() * 16;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    out.concrete = canvasTexture(c);
  }

  // Brick: two courses with staggered joints per cube face.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 7, 242);
    const row = S / 2;
    for (let r = 0; r < 2; r++) {
      // Tone each brick slightly.
      for (let b = 0; b < 2; b++) {
        const off = r === 0 ? 0 : S / 4;
        ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 40},${Math.random() > 0.5 ? 255 : 40},255,${0.03 + Math.random() * 0.05})`;
        ctx.fillRect(off + b * (S / 2), r * row, S / 2, row);
      }
    }
    ctx.strokeStyle = 'rgba(72,54,48,0.42)';
    ctx.lineWidth = 4;
    for (const y of [0, row, S]) {
      ctx.beginPath();
      ctx.moveTo(0, y + 1);
      ctx.lineTo(S, y + 1);
      ctx.stroke();
    }
    for (let r = 0; r < 2; r++) {
      const off = r === 0 ? 0 : S / 4;
      for (let x = off; x <= S + 1; x += S / 2) {
        ctx.beginPath();
        ctx.moveTo(x + 1, r * row);
        ctx.lineTo(x + 1, (r + 1) * row);
        ctx.stroke();
      }
    }
    out.brick = canvasTexture(c);
  }

  // Glass: bright panes with crisp diagonal reflections.
  {
    const [c, ctx] = makeCanvas(S, S);
    const g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, '#fbfdfe');
    g.addColorStop(0.45, '#e4edf2');
    g.addColorStop(1, '#c9d9e2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    const streak = (x0: number, w: number, alpha: number) => {
      const lg = ctx.createLinearGradient(x0, 0, x0 + w, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + w, 0);
      ctx.lineTo(x0 + w - 42, S);
      ctx.lineTo(x0 - 42, S);
      ctx.closePath();
      ctx.fill();
    };
    streak(44, 16, 0.75);
    streak(70, 7, 0.5);
    streak(104, 20, 0.32);
    // Subtle pane frame.
    ctx.strokeStyle = 'rgba(35,55,70,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, S - 2, S - 2);
    out.glass = canvasTexture(c);
  }

  // Steel: brushed horizontal streaks.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 5, 243);
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * S;
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(40,45,50,0.12)';
      ctx.lineWidth = Math.random() * 1.4 + 0.3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }
    out.steel = canvasTexture(c);
  }

  // Wood: planks with seams and grain.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 8, 240);
    const rows = 3;
    const rh = S / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = `rgba(${r % 2 === 0 ? 40 : 255},${r % 2 === 0 ? 24 : 255},${r % 2 === 0 ? 10 : 255},0.05)`;
      ctx.fillRect(0, r * rh, S, rh);
      ctx.strokeStyle = 'rgba(55,34,18,0.38)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, r * rh + 1);
      ctx.lineTo(S, r * rh + 1);
      ctx.stroke();
      for (let gLine = 0; gLine < 7; gLine++) {
        ctx.strokeStyle = `rgba(60,36,18,${0.06 + Math.random() * 0.08})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const y0 = r * rh + 7 + Math.random() * (rh - 14);
        ctx.moveTo(0, y0);
        for (let x = 0; x <= S; x += 16) ctx.lineTo(x, y0 + (Math.random() - 0.5) * 3.5);
        ctx.stroke();
      }
      if (r === 1) {
        ctx.fillStyle = 'rgba(55,34,18,0.22)';
        ctx.beginPath();
        ctx.ellipse(88, r * rh + rh * 0.55, 5, 8, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    out.wood = canvasTexture(c);
  }

  // Paint: smooth with faint orange-peel texture.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#f7f7f7';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 4, 247);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(40,40,40,${0.02 + Math.random() * 0.04})`;
      ctx.fillRect(Math.random() * S, Math.random() * S, 1.5, 1.5);
    }
    out.paint = canvasTexture(c);
  }

  // Roof: gritty bitumen.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#ececec';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 14, 236);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(30,30,30,0.16)';
      ctx.fillRect(Math.random() * S, Math.random() * S, 1.5, 1.5);
    }
    out.roof = canvasTexture(c);
  }

  // Dark metal / charcoal.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#efefef';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 10, 239);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = 'rgba(20,20,20,0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const x = Math.random() * S;
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (Math.random() - 0.5) * 20, S);
      ctx.stroke();
    }
    out.dark = canvasTexture(c);
  }

  // Rubber: fine speckle.
  {
    const [c, ctx] = makeCanvas(S, S);
    ctx.fillStyle = '#ebebeb';
    ctx.fillRect(0, 0, S, S);
    addNoise(ctx, S, S, 7, 235);
    for (let y = 8; y < S; y += 16) {
      for (let x = 8; x < S; x += 16) {
        ctx.fillStyle = 'rgba(20,20,20,0.12)';
        ctx.beginPath();
        ctx.arc(x + ((y / 16) % 2) * 8, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    out.rubber = canvasTexture(c);
  }

  return out;
}

export function createBlockMaterials(maps: Record<MatKey, THREE.CanvasTexture>): Record<MatKey, THREE.Material> {
  const std = (mat: MatKey, opts: Partial<THREE.MeshStandardMaterialParameters>, bump = 0.018): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: maps[mat],
      bumpMap: maps[mat],
      bumpScale: bump,
      roughnessMap: maps[mat],
      ...opts,
    });

  const mats: Record<MatKey, THREE.Material> = {
    concrete: std('concrete', { roughness: 0.88, metalness: 0.02, envMapIntensity: 0.55 }, 0.024),
    brick: std('brick', { roughness: 0.92, metalness: 0.0, envMapIntensity: 0.5 }, 0.036),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: maps.glass,
      roughness: 0.04,
      metalness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.35,
      emissive: new THREE.Color('#2a1808'),
      emissiveIntensity: 0.5,
      emissiveMap: maps.glass,
    }),
    steel: std('steel', { roughness: 0.3, metalness: 0.82, envMapIntensity: 1.75 }, 0.008),
    wood: std('wood', { roughness: 0.78, metalness: 0.0, envMapIntensity: 0.5 }, 0.036),
    paint: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: maps.paint,
      bumpMap: maps.paint,
      bumpScale: 0.004,
      roughnessMap: maps.paint,
      roughness: 0.48,
      metalness: 0.06,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.25,
    }),
    roof: std('roof', { roughness: 0.86, metalness: 0.03, envMapIntensity: 0.5 }, 0.04),
    dark: std('dark', { roughness: 0.72, metalness: 0.38, envMapIntensity: 0.85 }, 0.014),
    rubber: std('rubber', { roughness: 0.95, metalness: 0.0, envMapIntensity: 0.35 }, 0.024),
  };
  return mats;
}

/* ------------------------------------------------------------------ */
/* Block mode shapes and materials                                     */
/* ------------------------------------------------------------------ */

/** Rounded toon block with an inverted-hull ink outline baked into the same geometry. */
function createToonGeometry(): THREE.BufferGeometry {
  const source = new RoundedBoxGeometry(0.93, 0.93, 0.93, 3, 0.11);
  const base = source.index ? source.toNonIndexed() : source;
  if (base !== source) source.dispose();
  const pos = base.getAttribute('position') as THREE.BufferAttribute;
  const nor = base.getAttribute('normal') as THREE.BufferAttribute;
  const n = pos.count;
  const positions = new Float32Array(n * 6);
  const normals = new Float32Array(n * 6);
  const colors = new Float32Array(n * 6);
  const ink = 0.045;
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = nor.getX(i);
    const ny = nor.getY(i);
    const nz = nor.getZ(i);
    // Lit block surface: white vertex colour keeps the instance colour.
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    normals[i * 3] = nx;
    normals[i * 3 + 1] = ny;
    normals[i * 3 + 2] = nz;
    colors[i * 3] = 1;
    colors[i * 3 + 1] = 1;
    colors[i * 3 + 2] = 1;
  }
  // Ink shell: offset along the normals, wind each triangle backwards, and tint it near-black.
  for (let t = 0; t < n; t += 3) {
    for (let k = 0; k < 3; k++) {
      const src = t + (k === 1 ? 2 : k === 2 ? 1 : 0);
      const dst = n + t + k;
      const nx = nor.getX(src);
      const ny = nor.getY(src);
      const nz = nor.getZ(src);
      positions[dst * 3] = pos.getX(src) + nx * ink;
      positions[dst * 3 + 1] = pos.getY(src) + ny * ink;
      positions[dst * 3 + 2] = pos.getZ(src) + nz * ink;
      normals[dst * 3] = -nx;
      normals[dst * 3 + 1] = -ny;
      normals[dst * 3 + 2] = -nz;
      colors[dst * 3] = 0.035;
      colors[dst * 3 + 1] = 0.035;
      colors[dst * 3 + 2] = 0.06;
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  out.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  out.computeBoundingSphere();
  return out;
}

export function createBlockGeometry(shape: BlockShapeId): THREE.BufferGeometry {
  switch (shape) {
    case 'crisp':
      return new RoundedBoxGeometry(0.99, 0.99, 0.99, 2, 0.018);
    case 'toon':
      return createToonGeometry();
    case 'stud': {
      // Toy brick: a slightly smaller base block with four round studs on top.
      const base = new THREE.BoxGeometry(0.97, 0.93, 0.97);
      base.translate(0, -0.035, 0);
      const parts: THREE.BufferGeometry[] = [base];
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const stud = new THREE.CylinderGeometry(0.185, 0.185, 0.14, 14);
          stud.translate(sx * 0.235, 0.48, sz * 0.235);
          parts.push(stud);
        }
      }
      return mergeGeometries(parts, false) ?? base;
    }
    case 'sharp':
      return new THREE.BoxGeometry(0.975, 0.975, 0.975);
    case 'soft':
      return new RoundedBoxGeometry(1, 1, 1, 4, 0.16);
    case 'rounded':
    default:
      return new RoundedBoxGeometry(1, 1, 1, 2, 0.045);
  }
}

function createBrickGeometry(): THREE.BufferGeometry {
  // Solid brick block with narrow recessed mortar joints around every cell.
  return new RoundedBoxGeometry(0.995, 0.955, 0.955, 2, 0.035);
}

function createGlassPaneGeometry(): THREE.BufferGeometry {
  // Thin glazed pane instead of a solid cube.
  return new RoundedBoxGeometry(0.98, 0.96, 0.22, 2, 0.035);
}

function createSteelFrameGeometry(): THREE.BufferGeometry {
  // Open steel frame module: four posts, top and bottom rings, plus diagonal bracing.
  const parts: THREE.BufferGeometry[] = [];
  const c = 0.43;
  const beam = 0.14;
  for (const a of [-c, c]) for (const b of [-c, c]) {
    parts.push(new THREE.BoxGeometry(beam, 0.98, beam).translate(a, 0, b));
    parts.push(new THREE.BoxGeometry(0.98, beam, beam).translate(0, a, b));
    parts.push(new THREE.BoxGeometry(beam, beam, 0.98).translate(a, b, 0));
  }
  const brace = 1.16;
  for (const z of [-c, c]) {
    parts.push(new THREE.BoxGeometry(brace, 0.07, 0.07).rotateZ(Math.PI / 4).translate(0, 0, z));
    parts.push(new THREE.BoxGeometry(brace, 0.07, 0.07).rotateZ(-Math.PI / 4).translate(0, 0, z));
  }
  for (const x of [-c, c]) {
    parts.push(new THREE.BoxGeometry(0.07, brace, 0.07).rotateX(Math.PI / 4).translate(x, 0, 0));
    parts.push(new THREE.BoxGeometry(0.07, brace, 0.07).rotateX(-Math.PI / 4).translate(x, 0, 0));
  }
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return merged ?? new THREE.BoxGeometry(0.975, 0.975, 0.975);
}

function createWoodPlankGeometry(): THREE.BufferGeometry {
  // Three stacked timber boards with narrow gaps.
  const parts: THREE.BufferGeometry[] = [];
  for (const y of [-0.33, 0, 0.33]) {
    parts.push(new THREE.BoxGeometry(0.98, 0.29, 0.95).translate(0, y, 0));
  }
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return merged ?? new THREE.BoxGeometry(0.975, 0.975, 0.975);
}

function createCardboardBoxGeometry(): THREE.BufferGeometry {
  // Carton body with four open flaps folded up at the top.
  const parts: THREE.BufferGeometry[] = [new THREE.BoxGeometry(0.92, 0.78, 0.92).translate(0, -0.09, 0)];
  for (const sx of [-1, 1]) {
    parts.push(new THREE.BoxGeometry(0.34, 0.035, 0.86).rotateZ(sx * 0.62).translate(sx * 0.34, 0.335, 0));
  }
  for (const sz of [-1, 1]) {
    parts.push(new THREE.BoxGeometry(0.84, 0.035, 0.34).rotateX(-sz * 0.62).translate(0, 0.335, sz * 0.34));
  }
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return merged ?? new THREE.BoxGeometry(0.975, 0.975, 0.975);
}

/** Per-material geometry sets used by material-aware block modes. */
export function createModeBlockGeometries(mode: BuildMode): Record<MatKey, THREE.BufferGeometry> {
  const share = (geo: THREE.BufferGeometry): Record<MatKey, THREE.BufferGeometry> => {
    const out = {} as Record<MatKey, THREE.BufferGeometry>;
    for (const key of MAT_KEYS) out[key] = geo;
    return out;
  };
  if (mode.id === 'materials') {
    const solid = createBlockGeometry('crisp');
    const brick = createBrickGeometry();
    const steel = createSteelFrameGeometry();
    const wood = createWoodPlankGeometry();
    const glass = createGlassPaneGeometry();
    return {
      concrete: solid,
      brick,
      glass,
      steel,
      wood,
      paint: createBlockGeometry('crisp'),
      roof: createBlockGeometry('crisp'),
      dark: steel,
      rubber: createBlockGeometry('rounded'),
    };
  }
  if (mode.id === 'bricks') return share(createBrickGeometry());
  if (mode.id === 'cardboard') return share(createCardboardBoxGeometry());
  if (mode.id === 'glass') return share(createGlassPaneGeometry());
  return share(createBlockGeometry(mode.shape));
}

function makeCardboardTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#d2a06a';
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 8, 244);
  // Fine corrugation flutes and horizontal board seams.
  for (let x = 0; x < S; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(92,60,30,0.12)' : 'rgba(255,235,200,0.12)';
    ctx.fillRect(x, 0, 2, S);
  }
  for (let y = 0; y < S; y += 32) {
    ctx.fillStyle = 'rgba(80,50,24,0.1)';
    ctx.fillRect(0, y, S, 2);
  }
  // Worn edges, a tape strip and a light scuff.
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, 'rgba(255,230,190,0.2)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(60,35,15,0.18)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = 'rgba(238,214,168,0.55)';
  ctx.fillRect(S * 0.4, 0, S * 0.2, S);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, S - 1, S - 1);
  return canvasTexture(c);
}

function makePaperTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 4, 247);
  // Fine paper fibres.
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(120,105,85,0.10)' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    const x = Math.random() * S;
    const y = Math.random() * S;
    const a = Math.random() * Math.PI;
    const len = 4 + Math.random() * 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  // Soft fold lines.
  ctx.strokeStyle = 'rgba(110,95,75,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, S * 0.5);
  ctx.lineTo(S, S * 0.5);
  ctx.moveTo(S * 0.5, 0);
  ctx.lineTo(S * 0.5, S);
  ctx.stroke();
  return canvasTexture(c);
}

function makePanelTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#fbfcff');
  g.addColorStop(0.55, '#e2e7ef');
  g.addColorStop(1, '#c9d1de');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 4, 238);
  // Two-by-two hull panels with dark seams and corner rivets.
  ctx.strokeStyle = 'rgba(26,34,52,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, S - 3, S - 3);
  ctx.beginPath();
  ctx.moveTo(S / 2, 0);
  ctx.lineTo(S / 2, S);
  ctx.moveTo(0, S / 2);
  ctx.lineTo(S, S / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(S / 2 + 3, 4);
  ctx.lineTo(S / 2 + 3, S / 2 - 3);
  ctx.moveTo(4, S / 2 + 3);
  ctx.lineTo(S / 2 - 3, S / 2 + 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(30,38,58,0.45)';
  for (const [px, py] of [[10, 10], [S - 10, 10], [10, S - 10], [S - 10, S - 10], [S / 2 + 8, S / 2 + 8], [S / 2 - 8, S / 2 - 8]]) {
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(c);
}

function makeIceTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#e9f7ff');
  g.addColorStop(1, '#d2eefc');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 4, 240);
  // Frosted streaks and hairline cracks.
  for (let i = 0; i < 7; i++) {
    const x0 = Math.random() * S;
    ctx.fillStyle = `rgba(255,255,255,${0.18 + Math.random() * 0.22})`;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 14 + Math.random() * 18, 0);
    ctx.lineTo(x0 + 46 + Math.random() * 22, S);
    ctx.lineTo(x0 + 26 + Math.random() * 14, S);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,150,190,0.28)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    let x = Math.random() * S;
    let y = Math.random() * S;
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (Math.random() - 0.5) * 30;
      y += Math.random() * 20;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, S - 4, S - 4);
  return canvasTexture(c);
}

function makeFoamTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#fbfaf5';
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 5, 246);
  // Small round foam pores.
  for (let i = 0; i < 260; i++) {
    const r = 0.8 + Math.random() * 1.8;
    ctx.fillStyle = `rgba(70,62,48,${0.06 + Math.random() * 0.1})`;
    ctx.beginPath();
    ctx.arc(Math.random() * S, Math.random() * S, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(Math.random() * S, Math.random() * S, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(c);
}

/** Grime, rain streaks and stains used as a roughness and bump map for realistic blocks. */
function makeWeatherTexture(): THREE.CanvasTexture {
  const S = 128;
  const rng = seeded(811);
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#d6d6d6';
  ctx.fillRect(0, 0, S, S);
  addNoise(ctx, S, S, 16, 208, true, rng);
  for (let i = 0; i < 26; i++) {
    const x = rng() * S;
    const w = 1 + rng() * 4;
    const g = ctx.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, `rgba(64,60,54,${0.16 + rng() * 0.28})`);
    g.addColorStop(0.7, `rgba(64,60,54,${0.05 + rng() * 0.12})`);
    g.addColorStop(1, 'rgba(64,60,54,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, rng() * S * 0.4, w, S);
  }
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle =
      rng() > 0.55
        ? `rgba(58,54,48,${0.08 + rng() * 0.16})`
        : `rgba(255,255,255,${0.1 + rng() * 0.2})`;
    const r = 1 + rng() * 5;
    ctx.beginPath();
    ctx.arc(rng() * S, rng() * S, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(c);
}

/** Weathered, physically tuned materials for the Realistic mode. */
function createRealisticMaterials(maps: Record<MatKey, THREE.CanvasTexture>): Record<MatKey, THREE.Material> {
  const weather = makeWeatherTexture();
  const mats: Record<MatKey, THREE.Material> = {
    concrete: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.concrete, bumpMap: maps.concrete, bumpScale: 0.045,
      roughnessMap: weather, roughness: 1, metalness: 0, envMapIntensity: 0.42,
    }),
    brick: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.brick, bumpMap: maps.brick, bumpScale: 0.055,
      roughnessMap: weather, roughness: 1, metalness: 0, envMapIntensity: 0.42,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: maps.glass, roughness: 0.02, metalness: 0, ior: 1.52, reflectivity: 0.62,
      clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.55,
      emissive: new THREE.Color('#140d07'), emissiveIntensity: 0.3, emissiveMap: maps.glass,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.steel, bumpMap: maps.steel, bumpScale: 0.006,
      roughnessMap: weather, roughness: 0.48, metalness: 0.94, envMapIntensity: 1.65,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.wood, bumpMap: maps.wood, bumpScale: 0.05,
      roughnessMap: weather, roughness: 1, metalness: 0, envMapIntensity: 0.42,
    }),
    paint: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, map: maps.paint, bumpMap: maps.paint, bumpScale: 0.004,
      roughnessMap: weather, roughness: 0.62, metalness: 0.04, clearcoat: 0.45,
      clearcoatRoughness: 0.22, envMapIntensity: 1.05,
    }),
    roof: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.roof, bumpMap: maps.roof, bumpScale: 0.055,
      roughnessMap: weather, roughness: 1, metalness: 0.02, envMapIntensity: 0.32,
    }),
    dark: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.dark, bumpMap: maps.dark, bumpScale: 0.012,
      roughnessMap: weather, roughness: 0.72, metalness: 0.55, envMapIntensity: 1.0,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0xffffff, map: maps.rubber, bumpMap: maps.rubber, bumpScale: 0.03,
      roughnessMap: weather, roughness: 1, metalness: 0, envMapIntensity: 0.26,
    }),
  };
  return mats;
}

/** Hard four-band cel shading ramp for the Cartoon mode. */
function makeToonGradient(): THREE.DataTexture {
  const bands = new Uint8Array([96, 156, 212, 255]);
  const tex = new THREE.DataTexture(bands, bands.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** Flat toon materials for the Cartoon mode. Vertex colours carry the ink outline. */
function createToonMaterials(): Record<MatKey, THREE.Material> {
  const gradientMap = makeToonGradient();
  const out = {} as Record<MatKey, THREE.Material>;
  for (const key of MAT_KEYS) {
    out[key] = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap, vertexColors: true });
  }
  return out;
}

/** Builds the material set for one block mode. Cubes use the original materials. */
export function createModeBlockMaterials(
  maps: Record<MatKey, THREE.CanvasTexture>,
  mode: ModeId,
): Record<MatKey, THREE.Material> {
  if (mode === 'cubes') return createBlockMaterials(maps);
  if (mode === 'realistic') return createRealisticMaterials(maps);
  if (mode === 'cartoon') return createToonMaterials();
  const out = {} as Record<MatKey, THREE.Material>;
  const fill = (make: (key: MatKey) => THREE.Material): Record<MatKey, THREE.Material> => {
    for (const key of MAT_KEYS) out[key] = make(key);
    return out;
  };
  // Base material for most keys, with distinct glass and metal so windows and fittings stay readable.
  const shaped = (
    makeBase: () => THREE.Material,
    glass: THREE.Material,
    steel: THREE.Material,
  ): Record<MatKey, THREE.Material> => fill((key) => (key === 'glass' ? glass : key === 'steel' ? steel : makeBase()));
  const modeGlass = (roughness: number, envMapIntensity: number): THREE.MeshPhysicalMaterial =>
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: maps.glass,
      roughness,
      metalness: 0,
      clearcoat: 0.8,
      clearcoatRoughness: 0.08,
      envMapIntensity,
    });

  switch (mode) {
    case 'materials': {
      const base = createRealisticMaterials(maps);
      base.glass = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, map: maps.glass, roughness: 0.04, metalness: 0, clearcoat: 1,
        clearcoatRoughness: 0.02, envMapIntensity: 2.3, transparent: true, opacity: 0.62, depthWrite: false,
      });
      base.steel = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: maps.steel, bumpMap: maps.steel, bumpScale: 0.008,
        roughness: 0.36, metalness: 0.92, envMapIntensity: 1.7,
      });
      return base;
    }
    case 'bricks': {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: maps.brick, bumpMap: maps.brick, bumpScale: 0.065,
        roughness: 0.95, metalness: 0, envMapIntensity: 0.4,
      });
      return fill(() => mat);
    }
    case 'cardboard': {
      const tex = makeCardboardTexture();
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.03,
        roughness: 0.97, metalness: 0, envMapIntensity: 0.22,
      });
      return fill(() => mat);
    }
    case 'glass': {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, map: maps.glass, roughness: 0.03, metalness: 0, clearcoat: 1,
        clearcoatRoughness: 0.02, envMapIntensity: 2.45, transparent: true, opacity: 0.5, depthWrite: false,
      });
      return fill(() => mat);
    }
    case 'lego':
      return fill((key) => {
        if (key === 'glass') {
          return new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            map: maps.glass,
            roughness: 0.08,
            metalness: 0,
            clearcoat: 1,
            clearcoatRoughness: 0.08,
            envMapIntensity: 1.7,
          });
        }
        const metal = key === 'steel';
        return new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: maps[key],
          roughness: metal ? 0.24 : 0.28,
          metalness: metal ? 0.45 : 0,
          envMapIntensity: metal ? 1.15 : 0.95,
        });
      });
    case 'paper': {
      const tex = makePaperTexture();
      return shaped(
        () =>
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: tex,
            bumpMap: tex,
            bumpScale: 0.006,
            roughness: 0.97,
            metalness: 0,
            envMapIntensity: 0.35,
          }),
        modeGlass(0.12, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.006, roughness: 0.34, metalness: 0.4, envMapIntensity: 0.95 }),
      );
    }
    case 'concrete': {
      const tex = maps.concrete;
      return shaped(
        () =>
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: tex,
            bumpMap: tex,
            bumpScale: 0.04,
            roughness: 0.98,
            metalness: 0,
            envMapIntensity: 0.4,
          }),
        modeGlass(0.1, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.04, roughness: 0.36, metalness: 0.5, envMapIntensity: 1.0 }),
      );
    }
    case 'rubber': {
      const tex = maps.rubber;
      return shaped(
        () =>
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: tex,
            bumpMap: tex,
            bumpScale: 0.015,
            roughness: 0.93,
            metalness: 0,
            envMapIntensity: 0.35,
          }),
        modeGlass(0.16, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.015, roughness: 0.42, metalness: 0.3, envMapIntensity: 0.9 }),
      );
    }
    case 'space': {
      const tex = makePanelTexture();
      return fill((key) => {
        if (key === 'glass') {
          return new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            map: tex,
            roughness: 0.1,
            metalness: 0.6,
            clearcoat: 1,
            clearcoatRoughness: 0.08,
            envMapIntensity: 1.9,
            emissive: new THREE.Color('#1b3fd0'),
            emissiveIntensity: 1.15,
          });
        }
        const steel = key === 'steel';
        const dark = key === 'dark';
        return new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          roughness: steel ? 0.22 : dark ? 0.46 : 0.32,
          metalness: steel ? 0.92 : dark ? 0.62 : 0.78,
          envMapIntensity: steel ? 1.65 : 1.45,
          emissive: new THREE.Color('#173070'),
          emissiveIntensity: steel ? 1.05 : dark ? 0.5 : 0.85,
        });
      });
    }
    case 'ice': {
      const tex = makeIceTexture();
      return shaped(
        () =>
          new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            map: tex,
            bumpMap: tex,
            bumpScale: 0.01,
            roughness: 0.05,
            metalness: 0.08,
            clearcoat: 1,
            clearcoatRoughness: 0.03,
            envMapIntensity: 2.1,
            emissive: new THREE.Color('#123a4d'),
            emissiveIntensity: 0.25,
          }),
        modeGlass(0.04, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.01, roughness: 0.24, metalness: 0.45, envMapIntensity: 1.5 }),
      );
    }
    case 'foam': {
      const tex = makeFoamTexture();
      return shaped(
        () =>
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: tex,
            bumpMap: tex,
            bumpScale: 0.025,
            roughness: 0.99,
            metalness: 0,
            envMapIntensity: 0.28,
          }),
        modeGlass(0.18, 1.05),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 0.025, roughness: 0.46, metalness: 0.35, envMapIntensity: 0.9 }),
      );
    }
    default:
      return createBlockMaterials(maps);
  }
}

/* ------------------------------------------------------------------ */
/* Lighting, sky and environment                                       */
/* ------------------------------------------------------------------ */

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_Position.z = gl_Position.w;
  }
`;

const SKY_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vDir;
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform vec3 uSunColor;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;

    // Vertical gradient: warm horizon, dusty mid sky, deep zenith.
    vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.26, h));
    col = mix(col, uZenith, smoothstep(0.14, 0.72, h));

    // Soft golden-hour cloud banks.
    vec2 cuv = dir.xz / (max(h, 0.0) + 0.32);
    cuv = cuv * 0.75 + vec2(uTime * 0.004, 0.0);
    float n = fbm(cuv * 1.35 + 3.1);
    float n2 = fbm(cuv * 3.4 - 1.7 + vec2(uTime * 0.006, 0.0));
    float cloud = smoothstep(0.47, 0.8, n + n2 * 0.22);
    cloud *= smoothstep(0.035, 0.2, h) * (1.0 - smoothstep(0.5, 0.92, h) * 0.45);
    float sunSide = pow(max(dot(dir, uSun), 0.0), 3.0);
    vec3 cloudDark = mix(vec3(0.52, 0.44, 0.5), vec3(0.62, 0.48, 0.46), smoothstep(0.1, 0.55, h));
    vec3 cloudLit = mix(uSunColor, vec3(1.0, 0.86, 0.74), 0.45);
    vec3 cloudCol = mix(cloudDark, cloudLit, 0.35 + sunSide * 0.55 + n2 * 0.25);
    col = mix(col, cloudCol, cloud * 0.72);

    // Sun disc and wide glow.
    float sd = max(dot(dir, uSun), 0.0);
    col += uSunColor * (pow(sd, 900.0) * 2.2 + pow(sd, 60.0) * 0.45 + pow(sd, 8.0) * 0.18);
    col = mix(col, uSunColor * 1.05, pow(sd, 900.0) * 0.85);

    // Warm belt right at the horizon.
    float belt = exp(-abs(h) * 16.0);
    col = mix(col, vec3(1.0, 0.63, 0.4), belt * 0.22);

    // Below the horizon, fall back to ground haze.
    if (h < 0.0) {
      col = mix(uHorizon * 0.8, vec3(0.22, 0.24, 0.28), smoothstep(0.0, -0.22, h));
    }

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createLightingAndSky(scene: THREE.Scene, renderer: THREE.WebGLRenderer): { sunDir: THREE.Vector3 } {
  scene.fog = new THREE.Fog(new THREE.Color('#e2a985'), 70, 260);

  const sunDir = new THREE.Vector3(-0.42, 0.07, -0.9).normalize();
  const makeSkyMat = (forEnv: boolean): THREE.ShaderMaterial =>
    new THREE.ShaderMaterial({
      uniforms: {
        uZenith: { value: new THREE.Color('#163f73') },
        uMid: { value: new THREE.Color('#6fa4c9') },
        uHorizon: { value: new THREE.Color('#ffb377') },
        uSun: { value: sunDir.clone() },
        uSunColor: { value: new THREE.Color('#ffd394') },
        uTime: { value: 0 },
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: !forEnv,
    });

  // Image-based lighting from the same sunset sky, so glass, steel and the ball reflect the scene.
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), makeSkyMat(true));
    envScene.add(envSky);
    const envGround = new THREE.Mesh(
      new THREE.CircleGeometry(38, 32),
      new THREE.MeshBasicMaterial({ color: 0x635043 }),
    );
    envGround.rotation.x = -Math.PI / 2;
    envGround.position.y = -1.6;
    envScene.add(envGround);
    const envRT = pmrem.fromScene(envScene, 0.03);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.88;
    envSky.geometry.dispose();
    (envSky.material as THREE.Material).dispose();
    envGround.geometry.dispose();
    (envGround.material as THREE.Material).dispose();
    pmrem.dispose();
  }

  // Sky dome.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 48, 24), makeSkyMat(false));
  sky.name = 'sky';
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // Warm key light, cool sky fill and a golden back rim.
  const hemi = new THREE.HemisphereLight(0xa9ccff, 0x7a5a42, 0.84);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffd29c, 3.6);
  sun.position.set(-26, 27, 21);
  sun.target.position.set(0, 4.5, 0);
  sun.castShadow = true;
  const shadowRes = Math.min(4096, renderer.capabilities.maxTextureSize);
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -38;
  sun.shadow.camera.right = 38;
  sun.shadow.camera.top = 44;
  sun.shadow.camera.bottom = -28;
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.022;
  sun.shadow.radius = 2.4;
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0x86b8ef, 0.58);
  fill.position.set(24, 12, 18);
  fill.target.position.set(0, 5, 0);
  scene.add(fill, fill.target);

  const rim = new THREE.DirectionalLight(0xffa25e, 1.35);
  rim.position.set(-11, 13, -27);
  rim.target.position.set(0, 7, 0);
  scene.add(rim, rim.target);

  return { sunDir };
}

export function updateSky(scene: THREE.Scene, time: number): void {
  const sky = scene.getObjectByName('sky') as THREE.Mesh | undefined;
  if (sky) {
    const mat = sky.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = time;
  }
}

/* ------------------------------------------------------------------ */
/* Ground, lot, street and site dressing                               */
/* ------------------------------------------------------------------ */

function makeGroundTexture(): THREE.CanvasTexture {
  const S = 512;
  const rng = seeded(4102);
  const [c, ctx] = noiseCanvas(S, [97, 89, 80], 22, rng);
  // Dusty earth mottling.
  for (let i = 0; i < 46; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 28 + rng() * 90;
    const dark = rng() > 0.45;
    softBlob(ctx, x, y, r, dark ? '44,38,32' : '196,176,148', dark ? 0.08 + rng() * 0.1 : 0.05 + rng() * 0.07);
  }
  // Gravel and sparse dry grass.
  scatterSpecks(
    ctx,
    rng,
    9000,
    [0, 0, S, S],
    { rgb: '205,193,175', min: 0.05, range: 0.12 },
    { rgb: '28,24,20', min: 0.06, range: 0.14 },
    [0.5, 2.3],
    0.48,
  );
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = `rgba(128,116,78,${0.1 + rng() * 0.14})`;
    ctx.fillRect(rng() * S, rng() * S, 1 + rng() * 1.5, 3 + rng() * 5);
  }
  // Faint service tracks and tar seams.
  drawSweep(ctx, S, 18, '34,30,26', 0.15, 0.3, 0.2, 0.42, 0.3);
  drawSweep(ctx, S, 18, '34,30,26', 0.15, 0.8, 0.68, 0.86, 0.8);
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(26,24,22,0.24)';
    ctx.lineWidth = 1.5 + rng() * 2;
    drawCrack(ctx, rng, rng() * S, rng() * S, 4, 80, 80);
  }
  const tex = canvasTexture(c);
  tex.repeat.set(42, 42);
  return tex;
}

function makeYardTexture(): THREE.CanvasTexture {
  const S = 512;
  const rng = seeded(8841);
  const [c, ctx] = noiseCanvas(S, [85, 83, 79], 20, rng);
  // Damp patches and old oil stains on the yard hardstand.
  for (let i = 0; i < 30; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 18 + rng() * 70;
    const dark = rng() > 0.5;
    softBlob(ctx, x, y, r, dark ? '32,30,28' : '152,144,132', dark ? 0.08 + rng() * 0.1 : 0.05 + rng() * 0.06);
  }
  scatterSpecks(
    ctx,
    rng,
    16000,
    [0, 0, S, S],
    { rgb: '188,180,166', min: 0.04, range: 0.1 },
    { rgb: '24,22,20', min: 0.05, range: 0.12 },
    [0.5, 2.3],
  );
  // Faint vehicle sweep marks.
  drawSweep(ctx, S, 30, '28,26,24', 0.14, 0.35, 0.25, 0.48, 0.35);
  drawSweep(ctx, S, 30, '28,26,24', 0.14, 0.82, 0.72, 0.9, 0.82);
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(22,20,18,0.24)';
    ctx.lineWidth = 1.5 + rng() * 2.5;
    drawCrack(ctx, rng, rng() * S, rng() * S, 4, 70, 70);
  }
  const tex = canvasTexture(c);
  tex.repeat.set(6, 1.5);
  return tex;
}

function makeAsphaltTexture(): THREE.CanvasTexture {
  const S = 512;
  const rng = seeded(5207);
  const [c, ctx] = noiseCanvas(S, [49, 52, 57], 15, rng);
  // Polished wheel paths.
  const wear = (cy: number, w: number, a: number): void => {
    const g = ctx.createLinearGradient(0, cy - w / 2, 0, cy + w / 2);
    g.addColorStop(0, 'rgba(138,142,148,0)');
    g.addColorStop(0.5, `rgba(138,142,148,${a})`);
    g.addColorStop(1, 'rgba(138,142,148,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, cy - w / 2, S, w);
  };
  wear(S * 0.21, 38, 0.09);
  wear(S * 0.37, 34, 0.065);
  wear(S * 0.64, 38, 0.09);
  wear(S * 0.8, 34, 0.065);
  // Aggregate and binder flecks.
  scatterSpecks(
    ctx,
    rng,
    18000,
    [0, 0, S, S],
    { rgb: '186,190,194', min: 0.05, range: 0.12 },
    { rgb: '14,15,18', min: 0.06, range: 0.14 },
    [0.5, 2.2],
    0.52,
  );
  // Repair patches and sealed cracks.
  for (let i = 0; i < 4; i++) {
    const x = 30 + rng() * (S - 160);
    const y = 20 + rng() * (S - 100);
    const w = 50 + rng() * 90;
    const h = 30 + rng() * 60;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(24,25,28,0.18)' : 'rgba(86,88,92,0.1)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(18,19,22,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = `rgba(16,17,20,${0.22 + rng() * 0.14})`;
    ctx.lineWidth = 1.2 + rng() * 1.8;
    drawCrack(ctx, rng, rng() * S, rng() * S, 4, 86, 60);
  }
  const tex = canvasTexture(c);
  tex.repeat.set(20, 1);
  return tex;
}

function makePavementCanvas(): HTMLCanvasElement {
  const W = 1024;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H);
  const rng = seeded(31337);
  ctx.fillStyle = '#777268';
  ctx.fillRect(0, 0, W, H);
  const cols = 4;
  const rows = 2;
  const cw = W / cols;
  const rh = H / rows;
  const gap = 2.5;
  const yPad = 2;
  const drawSlab = (x: number, y: number, w: number, h: number): void => {
    const tone = 186 + Math.floor(rng() * 18);
    ctx.fillStyle = `rgb(${tone},${tone - 5},${tone - 14})`;
    ctx.fillRect(x, y, w, h);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(255,250,240,0.1)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(40,32,24,0.1)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    scatterSpecks(
      ctx,
      rng,
      150,
      [x, y, w, h],
      { rgb: '245,236,220', min: 0.04, range: 0.08 },
      { rgb: '50,44,38', min: 0.04, range: 0.1 },
      [0.6, 2.4],
    );
    for (let i = 0; i < 2; i++) {
      const sx = x + rng() * w;
      const sy = y + rng() * h;
      softBlob(ctx, sx, sy, 14 + rng() * 36, '56,48,40', 0.05 + rng() * 0.06);
    }
    if (rng() > 0.55) {
      ctx.strokeStyle = 'rgba(60,52,44,0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      let cx = x + rng() * w;
      let cy = y;
      ctx.moveTo(cx, cy);
      for (let k = 0; k < 3; k++) {
        cx += (rng() - 0.5) * 22;
        cy += h / 3;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,250,238,0.22)';
    ctx.fillRect(x, y, w, 1.5);
    ctx.fillRect(x, y, 1.5, h);
    ctx.fillStyle = 'rgba(30,26,20,0.24)';
    ctx.fillRect(x, y + h - 1.5, w, 1.5);
    ctx.fillRect(x + w - 1.5, y, 1.5, h);
  };
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      drawSlab(col * cw + gap, r * rh + yPad, cw - gap * 2, rh - yPad * 2);
    }
  }
  return c;
}

function makeCurbTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 64;
  const [c, ctx] = makeCanvas(W, H);
  const rng = seeded(717);
  ctx.fillStyle = '#cbc4b8';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,250,240,0.28)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(40,34,28,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  scatterSpecks(
    ctx,
    rng,
    900,
    [0, 0, W, H],
    { rgb: '250,244,232', min: 0.08, range: 0.12 },
    { rgb: '52,48,42', min: 0.08, range: 0.14 },
    [0.6, 2.6],
  );
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = 'rgba(58,52,46,0.22)';
    ctx.fillRect(rng() * W, H - 6, 4 + rng() * 12, 6);
  }
  return canvasTexture(c);
}

function makeTactileTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 72;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#c9932f';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(70,46,12,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);
  for (let y = 10; y < H; y += 16) {
    for (let x = 10; x < W; x += 16) {
      ctx.fillStyle = 'rgba(70,42,10,0.38)';
      ctx.beginPath();
      ctx.arc(x + 0.8, y + 1.1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(x - 1.4, y - 1.4, 0.5, x, y, 4.4);
      g.addColorStop(0, '#f0c35d');
      g.addColorStop(0.55, '#dba63c');
      g.addColorStop(1, '#9a6a1e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const rng = seeded(909);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(52,38,18,${0.08 + rng() * 0.1})`;
    ctx.fillRect(rng() * W, rng() * H, 1 + rng() * 3, 1 + rng() * 2);
  }
  return canvasTexture(c);
}

function makeDrainTexture(): THREE.CanvasTexture {
  const W = 128;
  const H = 64;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#2d3135';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#676c72';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);
  ctx.fillStyle = '#171a1d';
  ctx.fillRect(7, 7, W - 14, H - 14);
  ctx.fillStyle = '#090b0d';
  for (let i = 0; i < 7; i++) {
    const x = 15 + i * 16.5;
    ctx.beginPath();
    ctx.roundRect(x, 13, 8, 38, 3);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const x = 15 + i * 16.5;
    ctx.beginPath();
    ctx.moveTo(x + 1, 15);
    ctx.lineTo(x + 1, 48);
    ctx.stroke();
  }
  return canvasTexture(c);
}

function makeManholeTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  const cx = S / 2;
  ctx.fillStyle = '#3c4146';
  ctx.beginPath();
  ctx.arc(cx, cx, 61, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(cx - 16, cx - 18, 4, cx, cx, 56);
  g.addColorStop(0, '#646b72');
  g.addColorStop(0.55, '#484e55');
  g.addColorStop(1, '#2f3439');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cx, 53, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,22,25,0.55)';
  for (const r of [45, 33, 20]) {
    ctx.lineWidth = r === 45 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(18,20,23,0.55)';
  for (let y = -38; y <= 38; y += 13) {
    for (let x = -38; x <= 38; x += 13) {
      if (x * x + y * y > 42 * 42) continue;
      ctx.beginPath();
      ctx.roundRect(cx + x - 4, cx + y - 4, 8, 8, 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(126,86,58,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 22, cx + 26, 17, 9, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,206,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cx, 60, Math.PI * 1.05, Math.PI * 1.65);
  ctx.stroke();
  return canvasTexture(c);
}

function makePadTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const img = ctx.createImageData(S, S);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    const blotch = Math.sin((i / 4 / S) * 0.08) * 4;
    d[i] = 198 + n + blotch;
    d[i + 1] = 193 + n + blotch;
    d[i + 2] = 183 + n + blotch;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // Expansion joints.
  ctx.strokeStyle = 'rgba(62,58,52,0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(S, 2);
  ctx.moveTo(2, 0);
  ctx.lineTo(2, S);
  ctx.moveTo(S / 2, 0);
  ctx.lineTo(S / 2, S);
  ctx.moveTo(0, S / 2);
  ctx.lineTo(S, S / 2);
  ctx.stroke();
  // Scuffs and oil stains.
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const r = 8 + Math.random() * 34;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(52,48,44,${0.05 + Math.random() * 0.08})`);
    g.addColorStop(1, 'rgba(52,48,44,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(70,64,58,${0.05 + Math.random() * 0.1})`;
    ctx.fillRect(Math.random() * S, Math.random() * S, 1.2, 1.2);
  }
  const tex = canvasTexture(c);
  tex.repeat.set(4, 2);
  return tex;
}

function makeHazardTexture(repeatX: number, repeatY = 1): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 32);
  ctx.fillStyle = '#f1ae36';
  ctx.fillRect(0, 0, 64, 32);
  ctx.fillStyle = '#20262c';
  for (let x = -32; x < 96; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x + 14, 0);
    ctx.lineTo(x + 30, 0);
    ctx.lineTo(x + 16, 32);
    ctx.closePath();
    ctx.fill();
  }
  const tex = canvasTexture(c);
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function makeLotDecalTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 256);
  ctx.strokeStyle = 'rgba(245,236,220,0.42)';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 996, 228);
  ctx.fillStyle = 'rgba(245,236,220,0.56)';
  ctx.font = '800 138px "Arial Narrow", "Arial", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('LOT 07', 46, 132);
  ctx.font = '700 46px "Arial", sans-serif';
  ctx.fillText('DEMOLITION ZONE', 530, 106);
  ctx.font = '600 28px "Arial", sans-serif';
  ctx.fillStyle = 'rgba(241,174,54,0.8)';
  ctx.fillText('HELIOS CIVIC WORKS  ·  KEEP CLEAR', 532, 164);
  // Corner ticks.
  ctx.strokeStyle = 'rgba(241,174,54,0.85)';
  ctx.lineWidth = 8;
  const tick = (x: number, y: number, sx: number, sy: number) => {
    ctx.beginPath();
    ctx.moveTo(x + 34 * sx, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + 34 * sy);
    ctx.stroke();
  };
  tick(14, 14, 1, 1);
  tick(1010, 14, -1, 1);
  tick(14, 242, 1, -1);
  tick(1010, 242, -1, -1);
  return canvasTexture(c);
}

function makeBoardTexture(title: string, sub: string, bg: string, fg: string, accent: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 256);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 768, 18);
  ctx.fillRect(0, 238, 768, 18);
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  const titleFont = '"Arial Narrow", "Arial", sans-serif';
  ctx.font = `800 92px ${titleFont}`;
  const titleWidth = ctx.measureText(title).width;
  const maxTitleWidth = 696;
  if (titleWidth > maxTitleWidth) {
    const size = Math.floor((92 * maxTitleWidth) / titleWidth);
    ctx.font = `800 ${size}px ${titleFont}`;
  }
  ctx.fillText(title, 36, 100);
  ctx.font = '600 34px "Arial", sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(sub, 38, 188);
  return canvasTexture(c);
}

export interface EnvironmentHandle {
  backdrop: THREE.Group;
  setScale(scale: number): void;
}

export function createEnvironment(scene: THREE.Scene): EnvironmentHandle {
  const addFlat = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number): void => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  /* Ground plane */
  const groundMat = new THREE.MeshStandardMaterial({
    map: makeGroundTexture(),
    roughness: 0.96,
    metalness: 0.0,
    color: 0xf2eee8,
    envMapIntensity: 0.25,
  });
  addFlat(new THREE.PlaneGeometry(520, 520), groundMat, 0, 0, 0);

  /* Compacted yard hardstand inside the hoarding */
  addFlat(
    new THREE.PlaneGeometry(60, 13.5),
    new THREE.MeshStandardMaterial({
      map: makeYardTexture(),
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.25,
      color: 0xd8d3cb,
    }),
    0,
    0.008,
    -0.97,
  );

  /* Demolition pad */
  const padMat = new THREE.MeshStandardMaterial({
    map: makePadTexture(),
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.35,
  });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(PAD_HALF_W * 2, 0.24, PAD_HALF_D * 2), padMat);
  pad.position.set(0, PAD_TOP - 0.12, 0);
  pad.receiveShadow = true;
  pad.castShadow = true;
  scene.add(pad);

  // Hazard border strips around the pad.
  const hazFrontMat = new THREE.MeshStandardMaterial({ map: makeHazardTexture(22, 1), roughness: 0.7, metalness: 0.05 });
  const hazSideMat = new THREE.MeshStandardMaterial({ map: makeHazardTexture(9, 1), roughness: 0.7, metalness: 0.05 });
  const front = new THREE.Mesh(new THREE.BoxGeometry(PAD_HALF_W * 2 - 0.1, 0.018, 0.3), hazFrontMat);
  front.position.set(0, PAD_TOP + 0.006, PAD_HALF_D - 0.16);
  front.receiveShadow = true;
  scene.add(front);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.018, PAD_HALF_D * 2 - 0.6), hazSideMat);
    side.position.set(sx * (PAD_HALF_W - 0.16), PAD_TOP + 0.006, -0.15);
    side.receiveShadow = true;
    scene.add(side);
  }
  // Inner white guide line.
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.75, transparent: true, opacity: 0.55 });
  for (const [w, d, x, z] of [
    [PAD_HALF_W * 2 - 1.0, 0.05, 0, -PAD_HALF_D + 0.5],
    [PAD_HALF_W * 2 - 1.0, 0.05, 0, PAD_HALF_D - 0.55],
  ]) {
    const ln = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), lineMat);
    ln.position.set(x, PAD_TOP + 0.004, z);
    scene.add(ln);
  }

  // Lot marking decal.
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 2.15),
    new THREE.MeshBasicMaterial({
      map: makeLotDecalTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      toneMapped: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  decal.rotation.x = -Math.PI / 2;
  decal.position.set(0, PAD_TOP + 0.016, 4.35);
  decal.renderOrder = 1;
  scene.add(decal);

  // Corner bolts on the pad.
  const boltGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.5, metalness: 0.6 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const b = new THREE.Mesh(boltGeo, boltMat);
      b.position.set(sx * (PAD_HALF_W - 0.9), PAD_TOP + 0.02, sz * (PAD_HALF_D - 0.85));
      scene.add(b);
    }
  }

  /* Road, kerbs, pavements and crossing */
  const dummy = new THREE.Object3D();
  const roadMat = new THREE.MeshStandardMaterial({
    map: makeAsphaltTexture(),
    roughness: 0.88,
    metalness: 0.03,
    envMapIntensity: 0.42,
  });
  addFlat(new THREE.PlaneGeometry(160, 7.38), roadMat, 0, 0.012, 10.67);

  // Concrete gutter strips along the kerbs.
  const gutterMat = new THREE.MeshStandardMaterial({ color: 0x515459, roughness: 0.82, metalness: 0.02, envMapIntensity: 0.3 });
  for (const z of [7.14, 14.2]) addFlat(new THREE.PlaneGeometry(160, 0.3), gutterMat, 0, 0.018, z);

  // Worn white edge lines.
  const paintWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe9e1cf, roughness: 0.8, transparent: true, opacity: 0.72 });
  for (const z of [7.38, 13.96]) addFlat(new THREE.PlaneGeometry(160, 0.085), paintWhiteMat, 0, 0.021, z);

  // Dashed centre line.
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xe6c373, roughness: 0.78, transparent: true, opacity: 0.9 });
  const dashes = makeInstances(new THREE.BoxGeometry(2.6, 0.012, 0.15), dashMat, 32);
  for (let i = 0; i < 32; i++) setInstance(dashes, i, dummy, [-77.5 + i * 5, 0.022, 10.67]);
  dashes.receiveShadow = true;
  commitInstances(dashes, scene);

  // Zebra crossing and stop line off to the left.
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf1e8d5, roughness: 0.8, transparent: true, opacity: 0.85 });
  const zebraGeo = new THREE.BoxGeometry(0.46, 0.012, 6.8);
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(zebraGeo, stripeMat);
    stripe.position.set(-23.5 + i * 0.88, 0.020, 10.67);
    stripe.receiveShadow = true;
    scene.add(stripe);
  }
  const stopLine = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 3.1), stripeMat);
  stopLine.position.set(-17.9, 0.020, 8.83);
  stopLine.receiveShadow = true;
  scene.add(stopLine);

  // Storm drains in the near gutter and two manhole covers.
  const drainMat = new THREE.MeshStandardMaterial({ map: makeDrainTexture(), roughness: 0.55, metalness: 0.45, envMapIntensity: 0.5 });
  const drainGeo = new THREE.PlaneGeometry(0.6, 0.26);
  for (const x of [-31.5, -7.5, 11.5, 31.5]) addFlat(drainGeo, drainMat, x, 0.024, 7.16);
  const manholeMat = new THREE.MeshStandardMaterial({
    map: makeManholeTexture(),
    transparent: true,
    depthWrite: false,
    roughness: 0.5,
    metalness: 0.45,
    envMapIntensity: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const manholeGeo = new THREE.CircleGeometry(0.42, 28);
  for (const [x, z] of [[5.6, 12.3], [-8.2, 9.1]]) addFlat(manholeGeo, manholeMat, x, 0.023, z);

  // Paved sidewalks with textured slabs.
  const pavementTex = canvasTexture(makePavementCanvas());
  pavementTex.repeat.set(20, 1);
  const walkTopMat = new THREE.MeshStandardMaterial({
    map: pavementTex,
    bumpMap: pavementTex,
    bumpScale: 0.018,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.24,
    color: 0xf2ece2,
  });
  const walkSideMat = new THREE.MeshStandardMaterial({ color: 0xa39d93, roughness: 0.95 });
  const walkMats = (top: THREE.Material): THREE.Material[] => [walkSideMat, walkSideMat, top, walkSideMat, walkSideMat, walkSideMat];
  const walk = new THREE.Mesh(new THREE.BoxGeometry(160, 0.11, 1.15), walkMats(walkTopMat));
  walk.position.set(0, 0.045, 6.3);
  walk.receiveShadow = true;
  scene.add(walk);
  const farWalk = new THREE.Mesh(new THREE.BoxGeometry(160, 0.12, 2.0), walkMats(walkTopMat));
  farWalk.position.set(0, 0.06, 15.4);
  farWalk.receiveShadow = true;
  scene.add(farWalk);

  // Segmented stone kerbs on both sides of the road.
  const curbMat = new THREE.MeshStandardMaterial({ map: makeCurbTexture(), roughness: 0.86, envMapIntensity: 0.26 });
  const curbGeo = new THREE.BoxGeometry(1.94, 0.18, 0.24);
  const curbRng = seeded(303);
  const col = new THREE.Color();
  const addCurbRow = (z: number): void => {
    const row = makeInstances(curbGeo, curbMat, 80);
    for (let i = 0; i < 80; i++) {
      setInstance(row, i, dummy, [-79 + i * 2, 0.09, z]);
      const v = 0.9 + curbRng() * 0.14;
      col.setRGB(v, v, v);
      row.setColorAt(i, col);
    }
    row.receiveShadow = true;
    row.castShadow = true;
    commitInstances(row, scene);
  };
  addCurbRow(6.86);
  addCurbRow(14.48);

  // Yellow tactile paving pads at the crossing.
  const tactileMat = new THREE.MeshStandardMaterial({
    map: makeTactileTexture(),
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 0.24,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const tactileGeo = new THREE.PlaneGeometry(2.5, 0.7);
  for (const [y, z] of [[0.104, 6.28], [0.124, 14.98]]) addFlat(tactileGeo, tactileMat, -21.3, y, z);

  /* Site hoarding behind the lot */
  const fenceRng = seeded(1337);
  const panelGeo = new THREE.BoxGeometry(2.05, 2.25, 0.12);
  const panelColors = [0x2f6f7a, 0xd8ccb5, 0x2f6f7a, 0xcf6b46, 0xd8ccb5, 0x3b5564];
  const postGeo = new THREE.BoxGeometry(0.14, 2.55, 0.2);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x2a3036, roughness: 0.6, metalness: 0.4 });
  const fence = new THREE.Group();
  const panelMats = panelColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0.04 }));
  for (let i = 0; i < 24; i++) {
    const x = -27 + i * 2.35;
    const p = new THREE.Mesh(panelGeo, panelMats[Math.floor(fenceRng() * panelMats.length)]);
    p.position.set(x, 1.22 + (fenceRng() - 0.5) * 0.04, -7.6);
    p.castShadow = true;
    p.receiveShadow = true;
    fence.add(p);
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x - 1.175, 1.28, -7.62);
    post.castShadow = true;
    fence.add(post);
  }
  scene.add(fence);
  // Fence top rail.
  const rail = new THREE.Mesh(new THREE.BoxGeometry(56, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: 0xe6a43a, roughness: 0.55, metalness: 0.15 }));
  rail.position.set(0.2, 2.4, -7.55);
  rail.castShadow = true;
  scene.add(rail);

  // Fence boards.
  const board1 = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 1.93),
    new THREE.MeshStandardMaterial({
      map: makeBoardTexture('HELIOS WORKS', 'SITE 07  ·  DEMOLITION LAB', '#17333d', '#f4ead6', '#f2ac3c'),
      roughness: 0.7,
    }),
  );
  board1.position.set(-10.2, 1.3, -7.52);
  scene.add(board1);
  const board2 = new THREE.Mesh(
    new THREE.PlaneGeometry(4.7, 1.57),
    new THREE.MeshStandardMaterial({
      map: makeBoardTexture('HARD HAT AREA', 'AUTHORISED CREW ONLY', '#e9a63a', '#1e252b', '#1e252b'),
      roughness: 0.72,
    }),
  );
  board2.position.set(10.4, 1.3, -7.52);
  scene.add(board2);

  /* Backdrop: trees, workshops and skyline scale together with the target size. */
  const backdrop = new THREE.Group();
  backdrop.name = 'skyline-backdrop';
  scene.add(backdrop);

  /* A few low-poly trees behind the hoarding */
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4633, roughness: 0.9 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x3c6a50, roughness: 0.82, envMapIntensity: 0.35, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x4d7854, roughness: 0.82, envMapIntensity: 0.35, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x30594a, roughness: 0.82, envMapIntensity: 0.35, flatShading: true }),
  ];
  const treePositions: Array<[number, number, number]> = [
    [-19, -13, 2.05],
    [-23.5, -11.5, 1.8],
    [17, -13.5, 2.1],
    [22.5, -12, 1.8],
    [-33, -16, 2.2],
    [32, -16.5, 1.95],
  ];
  const treeRng = seeded(77);
  for (const [x, z, s] of treePositions) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 2.2 * s, 7), trunkMat);
    trunk.position.set(x, 1.1 * s, z);
    trunk.castShadow = true;
    backdrop.add(trunk);
    for (let i = 0; i < 3; i++) {
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 + treeRng() * 0.4) * s, 1), leafMats[Math.floor(treeRng() * leafMats.length)]);
      blob.position.set(x + (treeRng() - 0.5) * 1.1 * s, (2.6 + i * 0.62 + treeRng() * 0.3) * s, z + (treeRng() - 0.5) * 1.0 * s);
      blob.rotation.set(treeRng() * 3, treeRng() * 3, treeRng() * 3);
      blob.castShadow = true;
      backdrop.add(blob);
    }
  }

  /* Low workshops between the hoarding and the towers */
  createBackRow(backdrop);

  /* Distant skyline */
  createSkyline(backdrop);

  return {
    backdrop,
    setScale(scale: number): void {
      // Scale height and width for the size effect, but keep the city behind the crane's full swing and rope range.
      backdrop.scale.set(scale, scale, 1);
      backdrop.position.z = -44;
    },
  };
}

function makeFacadeTexture(seed: number): THREE.CanvasTexture {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const wall = ctx.createLinearGradient(0, 0, 0, S);
  wall.addColorStop(0, '#f7f3ea');
  wall.addColorStop(0.55, '#e9e2d7');
  wall.addColorStop(1, '#d5ccbf');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, S, S);
  const rng = seeded(seed);
  const cols = 5;
  const rows = 11;
  const cw = S / cols;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    // Storey band and sill highlight.
    ctx.fillStyle = 'rgba(54,52,58,0.17)';
    ctx.fillRect(0, r * rh + rh - 2.2, S, 2.2);
    ctx.fillStyle = 'rgba(255,248,238,0.26)';
    ctx.fillRect(0, r * rh, S, 1.2);
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = r * rh;
      const px = x + cw * 0.16;
      const py = y + rh * 0.2;
      const ww = cw * 0.68;
      const wh = rh * 0.58;
      ctx.fillStyle = 'rgba(38,40,48,0.56)';
      ctx.fillRect(px - 1.5, py - 1.5, ww + 3, wh + 3);
      const shade = rng();
      const lit = rng() > 0.82;
      const g = ctx.createLinearGradient(0, py, 0, py + wh);
      if (lit) {
        g.addColorStop(0, `rgb(255,${198 + Math.floor(shade * 36)},${118 + Math.floor(shade * 42)})`);
        g.addColorStop(1, `rgb(${226 + Math.floor(shade * 20)},${154 + Math.floor(shade * 30)},${86 + Math.floor(shade * 24)})`);
      } else {
        const b = 36 + Math.floor(shade * 34);
        g.addColorStop(0, `rgb(${b + 24},${b + 46},${b + 72})`);
        g.addColorStop(0.55, `rgb(${b + 8},${b + 24},${b + 44})`);
        g.addColorStop(1, `rgb(${b},${b + 14},${b + 28})`);
      }
      ctx.fillStyle = g;
      ctx.fillRect(px, py, ww, wh);
      // Mullion frame and glass glint.
      ctx.fillStyle = 'rgba(24,28,36,0.5)';
      ctx.fillRect(px + ww / 2 - 0.8, py, 1.6, wh);
      ctx.fillRect(px, py + wh * 0.52, ww, 1.5);
      ctx.fillStyle = 'rgba(255,240,214,0.18)';
      ctx.beginPath();
      ctx.moveTo(px + ww * 0.12, py + wh);
      ctx.lineTo(px + ww * 0.36, py);
      ctx.lineTo(px + ww * 0.5, py);
      ctx.lineTo(px + ww * 0.26, py + wh);
      ctx.closePath();
      ctx.fill();
      if (rng() > 0.78) {
        ctx.fillStyle = 'rgba(88,88,92,0.5)';
        ctx.fillRect(px + ww * 0.25, py + wh + 2, ww * 0.5, Math.max(2, rh * 0.12));
      }
      ctx.fillStyle = 'rgba(255,246,232,0.25)';
      ctx.fillRect(px - 1, py + wh + 1.4, ww + 2, 1.4);
    }
  }
  for (let col = 0; col <= cols; col++) {
    ctx.fillStyle = 'rgba(255,250,240,0.22)';
    ctx.fillRect(col * cw - 1, 0, 2, S);
    ctx.fillStyle = 'rgba(40,38,42,0.08)';
    ctx.fillRect(col * cw + 1, 0, 1.5, S);
  }
  // Weather streaks.
  for (let i = 0; i < 18; i++) {
    const x = rng() * S;
    const y = rng() * S * 0.7;
    const g = ctx.createLinearGradient(0, y, 0, y + S * 0.3);
    g.addColorStop(0, 'rgba(48,42,38,0)');
    g.addColorStop(0.3, `rgba(48,42,38,${0.04 + rng() * 0.05})`);
    g.addColorStop(1, 'rgba(48,42,38,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 2 + rng() * 5, S * 0.3);
  }
  // Parapet band at the top of the facade.
  ctx.fillStyle = 'rgba(42,42,50,0.5)';
  ctx.fillRect(0, 0, S, 5);
  ctx.fillStyle = 'rgba(255,248,236,0.35)';
  ctx.fillRect(0, 5, S, 2);
  return canvasTexture(c, true, 4);
}

function makeWorkshopTexture(seed: number): THREE.CanvasTexture {
  const W = 256;
  const H = 128;
  const [c, ctx] = makeCanvas(W, H);
  const rng = seeded(seed);
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#dccdb9');
  wall.addColorStop(0.55, '#c1b09c');
  wall.addColorStop(1, '#9a8a79');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Brick courses.
  ctx.strokeStyle = 'rgba(64,54,46,0.1)';
  ctx.lineWidth = 1;
  for (let y = 10; y < H; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = rng() > 0.5 ? `rgba(244,232,214,${0.05 + rng() * 0.1})` : `rgba(52,44,38,${0.05 + rng() * 0.12})`;
    ctx.fillRect(rng() * W, rng() * H, 1 + rng() * 2, 1 + rng() * 2);
  }
  // High strip windows.
  for (let col = 0; col < 5; col++) {
    const x = 13 + col * 48;
    const y = 22;
    ctx.fillStyle = 'rgba(38,40,46,0.6)';
    ctx.fillRect(x - 2, y - 2, 38, 24);
    const lit = rng() > 0.74;
    const g = ctx.createLinearGradient(0, y, 0, y + 20);
    if (lit) {
      g.addColorStop(0, '#ffd58d');
      g.addColorStop(1, '#d6964f');
    } else {
      const b = 34 + Math.floor(rng() * 26);
      g.addColorStop(0, `rgb(${b + 20},${b + 38},${b + 58})`);
      g.addColorStop(1, `rgb(${b},${b + 14},${b + 28})`);
    }
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 34, 20);
    ctx.fillStyle = 'rgba(24,28,36,0.5)';
    ctx.fillRect(x + 16, y, 1.6, 20);
  }
  // Roller shutter doors.
  const door = (x: number, w: number): void => {
    ctx.fillStyle = 'rgba(30,30,34,0.5)';
    ctx.fillRect(x - 3, 59, w + 6, 63);
    const g = ctx.createLinearGradient(0, 62, 0, 118);
    g.addColorStop(0, '#6a6e74');
    g.addColorStop(0.5, '#565a60');
    g.addColorStop(1, '#3f4348');
    ctx.fillStyle = g;
    ctx.fillRect(x, 63, w, 55);
    ctx.strokeStyle = 'rgba(20,22,25,0.35)';
    ctx.lineWidth = 1.5;
    for (let y = 68; y < 118; y += 6) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#d79b36';
    ctx.fillRect(x, 56, w, 4);
  };
  door(24, 68);
  door(156, 72);
  // Louver vents and a downpipe.
  ctx.fillStyle = 'rgba(40,42,46,0.5)';
  for (let y = 64; y < 84; y += 5) ctx.fillRect(111, y, 26, 2.4);
  ctx.fillStyle = 'rgba(50,46,44,0.44)';
  ctx.fillRect(243, 8, 4, 108);
  // Concrete plinth and parapet.
  ctx.fillStyle = 'rgba(66,62,56,0.5)';
  ctx.fillRect(0, H - 10, W, 10);
  ctx.fillStyle = 'rgba(42,42,48,0.48)';
  ctx.fillRect(0, 0, W, 6);
  ctx.fillStyle = 'rgba(255,246,232,0.3)';
  ctx.fillRect(0, 6, W, 2);
  for (let i = 0; i < 9; i++) {
    const x = rng() * W;
    const y = 8 + rng() * 28;
    const g = ctx.createLinearGradient(0, y, 0, y + 44);
    g.addColorStop(0, 'rgba(48,42,36,0)');
    g.addColorStop(0.3, 'rgba(48,42,36,0.1)');
    g.addColorStop(1, 'rgba(48,42,36,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 3 + rng() * 6, 44);
  }
  return canvasTexture(c, true, 4);
}

function createBackRow(parent: THREE.Object3D): void {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const group = new THREE.Group();
  const rng = seeded(4477);
  interface Shed {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
  }
  const variants: Shed[][] = [[], [], []];
  const all: Shed[] = [];
  for (let i = 0; i < 15; i++) {
    const shed: Shed = {
      x: -88.2 + i * 12.6 + (rng() - 0.5) * 3.0,
      z: -24 - rng() * 8.5,
      w: 7.6 + rng() * 3.8,
      d: 6.2 + rng() * 2.8,
      h: 3.2 + rng() * 2.8,
    };
    all.push(shed);
    variants[i % 3].push(shed);
  }
  const dummy = new THREE.Object3D();
  const colors = [new THREE.Color(1.0, 0.95, 0.89), new THREE.Color(0.93, 0.95, 0.94), new THREE.Color(0.97, 0.9, 0.85)];
  for (let v = 0; v < 3; v++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: makeWorkshopTexture(310 + v * 13),
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.3,
    });
    const mesh = makeInstances(geometry, mat, variants[v].length);
    variants[v].forEach((b, i) => {
      setInstance(mesh, i, dummy, [b.x, b.h / 2, b.z], [b.w, b.h, b.d]);
      mesh.setColorAt(i, colors[v]);
    });
    commitInstances(mesh, group);
  }
  // Flat dark roofs cap the sheds and hide their top faces.
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4d4e55, roughness: 0.85, metalness: 0.06, envMapIntensity: 0.35 });
  const roofs = makeInstances(geometry, roofMat, all.length);
  all.forEach((b, i) => setInstance(roofs, i, dummy, [b.x, b.h + 0.14, b.z], [b.w + 0.35, 0.28, b.d + 0.35]));
  commitInstances(roofs, group);
  parent.add(group);
}

function createSkyline(parent: THREE.Object3D): void {
  const tints = ['#5d7c9f', '#946a86', '#b57b56', '#4c7793'];
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const group = new THREE.Group();
  const rng = seeded(2026);
  const meshes: THREE.InstancedMesh[] = [];
  const counts = [0, 0, 0, 0];
  interface Bld {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    g: number;
    tint: THREE.Color;
  }
  const buildings: Bld[] = [];
  for (let i = 0; i < 78; i++) {
    const x = -116 + i * 3.02 + (rng() - 0.5) * 2.4;
    const z = -44 - rng() * 56;
    let h = 6 + Math.pow(rng(), 1.85) * 24;
    if (Math.abs(x) < 10) h *= 0.52;
    if (Math.abs(x) > 38) h *= 1.08;
    const w = 4.2 + rng() * 4.8;
    const d = 4.2 + rng() * 4.2;
    const g = i % 4;
    // Per-building tint variation keeps the distant blocks from looking cloned.
    const tint = new THREE.Color(tints[g]);
    tint.offsetHSL((rng() - 0.5) * 0.035, (rng() - 0.5) * 0.12, (rng() - 0.5) * 0.14);
    buildings.push({ x, z, w, d, h, g, tint });
    counts[g]++;
  }
  for (let g = 0; g < 4; g++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: makeFacadeTexture(100 + g * 17),
      roughness: 0.84,
      metalness: 0.04,
      envMapIntensity: 0.42,
    });
    meshes.push(makeInstances(geometry, mat, counts[g]));
  }
  const idx = [0, 0, 0, 0];
  const dummy = new THREE.Object3D();
  for (const b of buildings) {
    const i = idx[b.g]++;
    setInstance(meshes[b.g], i, dummy, [b.x, b.h / 2, b.z], [b.w, b.h, b.d]);
    meshes[b.g].setColorAt(i, b.tint);
  }
  for (const m of meshes) commitInstances(m, group);
  // Dark parapet caps give the skyline roofs a readable edge in the low sun.
  const capMat = new THREE.MeshStandardMaterial({ color: 0x4a4f5c, roughness: 0.8, metalness: 0.08, envMapIntensity: 0.4 });
  const caps = makeInstances(geometry, capMat, buildings.length);
  buildings.forEach((b, i) => setInstance(caps, i, dummy, [b.x, b.h + 0.22, b.z], [b.w + 0.3, 0.44, b.d + 0.3]));
  commitInstances(caps, group);

  // Rooftop plant rooms break up the flat skyline silhouettes.
  const units = buildings.filter(() => rng() > 0.22);
  const unitMat = new THREE.MeshStandardMaterial({ color: 0x686d77, roughness: 0.8, metalness: 0.1, envMapIntensity: 0.35 });
  const unitMesh = makeInstances(geometry, unitMat, units.length);
  units.forEach((b, i) => {
    const uw = b.w * (0.24 + rng() * 0.22);
    const uh = 0.7 + rng() * Math.min(2.0, b.h * 0.07);
    const ud = b.d * (0.24 + rng() * 0.22);
    const x = b.x + (rng() - 0.5) * b.w * 0.28;
    const z = b.z + (rng() - 0.5) * b.d * 0.28;
    setInstance(unitMesh, i, dummy, [x, b.h + 0.44 + uh / 2, z], [uw, uh, ud]);
  });
  commitInstances(unitMesh, group);

  // Radio masts and warm beacons on the tallest roofs.
  const tall = buildings.filter((b) => b.h > 18 && rng() > 0.3);
  const mastGeo = new THREE.CylinderGeometry(0.055, 0.085, 1, 5);
  const masts = makeInstances(mastGeo, capMat, tall.length);
  const mastTops: Array<{ x: number; y: number; z: number }> = [];
  tall.forEach((b, i) => {
    const mh = 2 + rng() * 2.8;
    const x = b.x + (rng() - 0.5) * b.w * 0.3;
    const z = b.z + (rng() - 0.5) * b.d * 0.3;
    setInstance(masts, i, dummy, [x, b.h + 0.44 + mh / 2, z], [1, mh, 1]);
    mastTops.push({ x, y: b.h + 0.44 + mh, z });
  });
  commitInstances(masts, group);
  const beaconCount = Math.min(7, mastTops.length);
  const beacons = makeInstances(
    new THREE.SphereGeometry(0.12, 6, 4),
    new THREE.MeshBasicMaterial({ color: 0xff7248, toneMapped: false }),
    beaconCount,
  );
  for (let i = 0; i < beaconCount; i++) {
    const m = mastTops[i];
    setInstance(beacons, i, dummy, [m.x, m.y + 0.1, m.z]);
  }
  commitInstances(beacons, group);

  // Hazy second layer of distant towers for depth.
  const farCount = 54;
  const farMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: makeFacadeTexture(900),
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.2,
  });
  const far = makeInstances(geometry, farMat, farCount);
  const farTints = ['#8c7f8c', '#7d8496', '#9a857a', '#76817c'];
  for (let i = 0; i < farCount; i++) {
    const x = -150 + rng() * 300;
    const z = -124 - rng() * 52;
    const h = 12 + Math.pow(rng(), 1.55) * 26;
    const w = 5 + rng() * 5.5;
    const d = 5 + rng() * 5;
    setInstance(far, i, dummy, [x, h / 2, z], [w, h, d]);
    const tint = new THREE.Color(farTints[i % 4]);
    tint.offsetHSL((rng() - 0.5) * 0.03, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.1);
    far.setColorAt(i, tint);
  }
  commitInstances(far, group);

  // A low horizon strip of land behind the city.
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(460, 3.0, 40),
    new THREE.MeshStandardMaterial({ color: 0x565c6b, roughness: 1 }),
  );
  ridge.position.set(0, 1.2, -112);
  group.add(ridge);
  parent.add(group);
}

/* ------------------------------------------------------------------ */
/* Lattice tower crane                                                 */
/* ------------------------------------------------------------------ */

function beamGeo(a: THREE.Vector3, b: THREE.Vector3, thickness: number, depth = thickness): THREE.BufferGeometry {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const geo = new THREE.BoxGeometry(thickness, len, depth);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
  geo.applyMatrix4(m);
  return geo;
}

export type CranePartKey = 'base' | 'verticals' | 'cockpit' | 'horizontal';

export interface CraneBuild {
  group: THREE.Group;
  /** Rotating upper works: jib, cab, counter-jib and weights. Pivot sits on the mast axis. */
  slew: THREE.Group;
  /** Separate part groups so the crew can raise the crane one piece at a time. */
  parts: Record<CranePartKey, THREE.Group>;
  anchor: THREE.Vector3;
  jibY: number;
  jibEnd: number;
  beacons: THREE.Mesh[];
}

export function createCrane(jibY: number, anchorX: number): CraneBuild {
  const group = new THREE.Group();
  group.name = 'crane';
  // Slewing assembly: rotates around the mast axis at (TOWER_X, 0, 0).
  const slew = new THREE.Group();
  slew.name = 'crane-slew';
  slew.position.set(TOWER_X, 0, 0);
  const inner = new THREE.Group();
  inner.position.set(-TOWER_X, 0, 0);
  slew.add(inner);
  group.add(slew);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const mastYellow: THREE.BufferGeometry[] = [];
  const jibYellow: THREE.BufferGeometry[] = [];
  const tieGeos: THREE.BufferGeometry[] = [];
  const partGroup = (parent: THREE.Group, key: CranePartKey): THREE.Group => {
    const g = new THREE.Group();
    g.name = `crane-part-${key}`;
    g.userData.cranePart = key;
    parent.add(g);
    return g;
  };
  // Separate part groups so the crew can raise the crane one piece at a time.
  const parts: Record<CranePartKey, THREE.Group> = {
    base: partGroup(group, 'base'),
    verticals: partGroup(inner, 'verticals'),
    cockpit: partGroup(inner, 'cockpit'),
    horizontal: partGroup(inner, 'horizontal'),
  };
  const tx = TOWER_X;
  const baseY = PAD_TOP;

  /* Base and tower */
  const towerBot = baseY + 0.52;
  const hw = 0.62;
  const corners: Array<[number, number]> = [
    [tx - hw, -hw],
    [tx + hw, -hw],
    [tx + hw, hw],
    [tx - hw, hw],
  ];
  for (const [cx, cz] of corners) {
    mastYellow.push(beamGeo(V(cx, towerBot, cz), V(cx, jibY, cz), 0.095));
  }
  const segH = 1.32;
  let lvl = 0;
  for (let y = towerBot; y < jibY - 0.5; y += segH, lvl++) {
    const y1 = Math.min(jibY, y + segH);
    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      mastYellow.push(beamGeo(V(a[0], y, a[1]), V(b[0], y, b[1]), 0.05));
      if (lvl % 2 === 0) {
        mastYellow.push(beamGeo(V(a[0], y, a[1]), V(b[0], y1, b[1]), 0.048));
      } else {
        mastYellow.push(beamGeo(V(b[0], y, b[1]), V(a[0], y1, a[1]), 0.048));
      }
    }
  }
  // Tower top cross frame.
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    mastYellow.push(beamGeo(V(a[0], jibY, a[1]), V(b[0], jibY, b[1]), 0.07));
  }

  /* Jib: triangular lattice from the tower to just past the ball anchor */
  const jibStart = tx + 0.7;
  const jibEnd = anchorX + 1.55;
  const topH = 1.04;
  const bz = 0.42;
  const jibLen = jibEnd - jibStart;
  const nSeg = Math.max(6, Math.ceil(jibLen / 1.18));
  const stepX = jibLen / nSeg;
  for (let i = 0; i < nSeg; i++) {
    const x0 = jibStart + i * stepX;
    const x1 = x0 + stepX;
    for (const z of [-bz, bz]) {
      jibYellow.push(beamGeo(V(x0, jibY, z), V(x1, jibY, z), 0.075));
      jibYellow.push(beamGeo(V(x0, jibY, z), V(x1, jibY + topH, 0), 0.05));
      jibYellow.push(beamGeo(V(x1, jibY, z), V(x0, jibY + topH, 0), 0.05));
    }
    jibYellow.push(beamGeo(V(x0, jibY + topH, 0), V(x1, jibY + topH, 0), 0.075));
    jibYellow.push(beamGeo(V(x1, jibY, -bz), V(x1, jibY, bz), 0.05));
  }
  // Jib end frame and cap.
  jibYellow.push(beamGeo(V(jibEnd, jibY, -bz), V(jibEnd, jibY + topH, 0), 0.065));
  jibYellow.push(beamGeo(V(jibEnd, jibY, bz), V(jibEnd, jibY + topH, 0), 0.065));
  jibYellow.push(beamGeo(V(jibEnd, jibY, -bz), V(jibEnd, jibY, bz), 0.065));

  /* Counter-jib */
  const cjEnd = tx - 4.35;
  for (const z of [-bz, bz]) {
    jibYellow.push(beamGeo(V(tx - 0.65, jibY, z), V(cjEnd, jibY, z), 0.085));
    jibYellow.push(beamGeo(V(tx - 0.65, jibY + 0.42, z), V(cjEnd, jibY + 0.08, z), 0.06));
  }
  for (let x = tx - 0.8; x > cjEnd; x -= 0.9) {
    jibYellow.push(beamGeo(V(x, jibY, -bz), V(x, jibY, bz), 0.05));
  }
  jibYellow.push(beamGeo(V(cjEnd, jibY, -bz), V(cjEnd, jibY, bz), 0.065));

  /* A-frame and tie bars */
  const apex = V(tx, jibY + 3.05, 0);
  mastYellow.push(beamGeo(V(tx - 0.55, jibY + 0.95, -bz), apex, 0.095));
  mastYellow.push(beamGeo(V(tx + 0.55, jibY + 0.95, bz), apex, 0.095));
  mastYellow.push(beamGeo(V(tx - 0.55, jibY + 0.95, bz), apex, 0.075));
  mastYellow.push(beamGeo(V(tx + 0.55, jibY + 0.95, -bz), apex, 0.075));
  const jibTie = V(jibEnd - 0.45, jibY + topH, 0);
  const jibMidTie = V((jibStart + jibEnd) * 0.5, jibY + topH, 0);
  tieGeos.push(beamGeo(apex, jibTie, 0.036));
  tieGeos.push(beamGeo(apex, jibMidTie, 0.032));
  tieGeos.push(beamGeo(apex, V(cjEnd + 0.12, jibY + 0.12, 0), 0.036));
  // Pendants left and right of the apex.
  tieGeos.push(beamGeo(V(tx, jibY + 2.35, 0), V(jibStart + jibLen * 0.25, jibY + topH, 0), 0.026));

  /* Materials */
  const yellowMat = new THREE.MeshPhysicalMaterial({ color: 0xf1a52f, roughness: 0.42, metalness: 0.25, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 1.05 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2e353c, roughness: 0.46, metalness: 0.68, envMapIntensity: 1.0 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x262c32, roughness: 0.4, metalness: 0.72, envMapIntensity: 1.0 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xb8b3a8, roughness: 0.9, metalness: 0.02 });
  const weightMat = new THREE.MeshStandardMaterial({ color: 0x8d9092, roughness: 0.86, metalness: 0.05 });
  // Cab side window: tinted glass, transparent enough to see the site through it from the cockpit.
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x3d6b80, roughness: 0.06, metalness: 0.08, clearcoat: 1, envMapIntensity: 1.3, transparent: true, opacity: 0.26, depthWrite: false });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff5a36, toneMapped: false });

  const merged = (geos: THREE.BufferGeometry[], mat: THREE.Material, name: string, parent: THREE.Group): void => {
    if (!geos.length) return;
    const g = mergeGeometries(geos, false);
    for (const geo of geos) geo.dispose();
    if (!g) return;
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
  };
  merged(mastYellow, yellowMat, 'crane-yellow', parts.verticals);
  merged(jibYellow, yellowMat, 'crane-yellow', parts.horizontal);
  merged(tieGeos, tieMat, 'crane-ties', parts.horizontal);

  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, name: string, parent: THREE.Group = inner): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  };

  // Concrete foundation (stays fixed on the pad while the upper crane slews).
  addBox(2.9, 0.5, 2.9, tx, baseY + 0.25, 0, concreteMat, 'crane-base', parts.base);
  addBox(2.2, 0.2, 2.2, tx, towerBot - 0.1, 0, darkMat, 'crane-slew-base', parts.base);
  addBox(1.7, 0.34, 1.7, tx, jibY + 0.17, 0, darkMat, 'crane-head', parts.verticals);
  addBox(1.42, 1.62, 1.22, tx + 1.3, jibY - 1.6, 0.78, yellowMat, 'crane-cab', parts.cockpit);
  addBox(1.5, 0.1, 1.3, tx + 1.3, jibY - 0.77, 0.78, darkMat, 'crane-cab-roof', parts.cockpit);
  addBox(0.96, 0.68, 0.05, tx + 1.3, jibY - 1.56, 1.41, glassMat, 'crane-cab-glass', parts.cockpit);
  // Side cab glazing and frames.
  for (const side of [-1, 1]) {
    const xSide = tx + 1.3 + side * 0.71;
    addBox(0.04, 0.78, 0.94, xSide, jibY - 1.56, 0.78, darkMat, `crane-cab-side-frame-${side}`, parts.cockpit);
    addBox(0.025, 0.66, 0.8, xSide + side * 0.02, jibY - 1.56, 0.78, glassMat, `crane-cab-side-glass-${side}`, parts.cockpit);
  }
  // Trolley and sheave.
  addBox(1.05, 0.24, 0.98, anchorX, jibY - 0.07, 0, darkMat, 'crane-trolley', parts.horizontal);
  const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.15, 20), darkMat);
  sheave.rotation.x = Math.PI / 2;
  sheave.position.set(anchorX, jibY - 0.34, 0);
  sheave.castShadow = true;
  parts.horizontal.add(sheave);
  // Counter-jib deck and weights.
  addBox(3.55, 0.12, 1.02, tx - 2.5, jibY + 0.06, 0, darkMat, 'crane-deck', parts.horizontal);
  for (let i = 0; i < 3; i++) {
    addBox(1.78, 0.5, 1.3, tx - 3.1, jibY + 0.38 + i * 0.55, 0, weightMat, `crane-weight-${i}`, parts.horizontal);
  }
  addBox(1.8, 0.1, 1.32, tx - 3.1, jibY + 0.655, 0, yellowMat, 'crane-weight-band', parts.horizontal);
  for (const side of [-1, 1]) {
    addBox(0.18, 0.14, 0.2, tx - 3.1 + side * 0.5, jibY + 1.8, 0, darkMat, `crane-weight-eye-${side}`, parts.horizontal);
  }
  // Warning beacons: one on the mast apex, one at the jib tip.
  const beacons: THREE.Mesh[] = [];
  const beaconGeo = new THREE.SphereGeometry(0.1, 10, 8);
  [
    [tx, jibY + 3.12, parts.verticals],
    [jibEnd, jibY + topH + 0.15, parts.horizontal],
  ].forEach(([bx, by, parent], i) => {
    const b = new THREE.Mesh(beaconGeo, beaconMat);
    b.position.set(bx as number, by as number, 0);
    b.name = `crane-beacon-${i}`;
    (parent as THREE.Group).add(b);
    beacons.push(b);
  });

  const anchor = new THREE.Vector3(anchorX, jibY - 0.58, 0);
  return { group, slew, parts, anchor, jibY, jibEnd, beacons };
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

/* ------------------------------------------------------------------ */
/* Ball texture                                                        */
/* ------------------------------------------------------------------ */

export function makeBallTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [c, ctx] = makeCanvas(512, 256);
  // Dark, scuffed steel base.
  ctx.fillStyle = '#586169';
  ctx.fillRect(0, 0, 512, 256);
  const rng = seeded(909);
  for (let i = 0; i < 1800; i++) {
    const g = 70 + Math.floor(rng() * 90);
    ctx.fillStyle = `rgba(${g},${g + 4},${g + 8},${0.08 + rng() * 0.22})`;
    const w = 1 + rng() * 14;
    ctx.fillRect(rng() * 512, rng() * 256, w, 1 + rng() * 2);
  }
  // Rust patches.
  for (let i = 0; i < 26; i++) {
    const x = rng() * 512;
    const y = rng() * 256;
    const r = 8 + rng() * 28;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(118,66,34,${0.18 + rng() * 0.2})`);
    g.addColorStop(1, 'rgba(118,66,34,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Hazard band running round the equator.
  const bandTop = 104;
  const bandBot = 152;
  ctx.fillStyle = '#f0b133';
  ctx.fillRect(0, bandTop, 512, bandBot - bandTop);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, bandTop, 512, bandBot - bandTop);
  ctx.clip();
  ctx.fillStyle = '#1f252b';
  for (let x = -64; x < 560; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, bandBot);
    ctx.lineTo(x + 28, bandTop);
    ctx.lineTo(x + 58, bandTop);
    ctx.lineTo(x + 30, bandBot);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(20,24,28,0.72)';
  ctx.fillRect(0, bandTop - 5, 512, 5);
  ctx.fillRect(0, bandBot, 512, 5);
  // Scuffs over the band and rivet rows beside it.
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(32,34,36,${0.08 + rng() * 0.22})`;
    ctx.fillRect(rng() * 512, bandTop + rng() * (bandBot - bandTop), 1 + rng() * 8, 1 + rng() * 2);
  }
  for (let x = 16; x < 512; x += 32) {
    for (const y of [96, 160]) {
      ctx.fillStyle = 'rgba(28,32,36,0.72)';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(240,230,210,0.32)';
      ctx.beginPath();
      ctx.arc(x - 0.7, y - 0.7, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const map = canvasTexture(c);

  const brng = seeded(910);
  const [bc, bctx] = makeCanvas(256, 128);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 320; i++) {
    const g = 70 + Math.floor(brng() * 120);
    bctx.fillStyle = `rgb(${g},${g},${g})`;
    bctx.fillRect(brng() * 256, brng() * 128, 2 + brng() * 18, 1.5);
  }
  bctx.fillStyle = '#9a9a9a';
  bctx.fillRect(0, 50, 256, 26);
  bctx.fillStyle = '#c8c8c8';
  for (let x = 8; x < 256; x += 16) {
    for (const y of [48, 80]) {
      bctx.beginPath();
      bctx.arc(x, y, 1.6, 0, Math.PI * 2);
      bctx.fill();
    }
  }
  const bump = canvasTexture(bc, false);
  return { map, bump };
}

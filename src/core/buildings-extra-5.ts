import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassTone,
  glassPick,
  paintBox,
  type Blueprint,
} from './blueprints';
import { tagged } from './tags';

/* Extra civic, leisure and landmark buildings. */

/** Pitched roof with the ridge along x. */
function gableX(v: Vox, x0: number, x1: number, z0: number, z1: number, y: number, color: string, trim: string): void {
  for (let z = z0; z <= z1; z++) {
    const r = Math.min(z - z0, z1 - z);
    for (let x = x0; x <= x1; x++) {
      const edgeX = x === x0 || x === x1;
      v.set(x, y + r, z, edgeX ? 'concrete' : 'roof', tone(edgeX ? trim : color, x, y + r, z, 0.06));
    }
  }
}

/** Pitched roof with the ridge along z. */
function gableZ(v: Vox, x0: number, x1: number, z0: number, z1: number, y: number, color: string, trim: string): void {
  for (let x = x0; x <= x1; x++) {
    const r = Math.min(x - x0, x1 - x);
    for (let z = z0; z <= z1; z++) {
      const edgeZ = z === z0 || z === z1;
      v.set(x, y + r, z, edgeZ ? 'concrete' : 'roof', tone(edgeZ ? trim : color, x, y + r, z, 0.06));
    }
  }
}

/** Flat roof slab at y with a low concrete parapet at y+1. */
function flatCap(v: Vox, x0: number, x1: number, z0: number, z1: number, y: number, color: string, trim: string): void {
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      v.set(x, y, z, 'roof', tone(edge ? shade(color, -0.14) : color, x, y, z, 0.05));
      if (edge) v.set(x, y + 1, z, 'concrete', tone(trim, x, y + 1, z, 0.04));
    }
  }
}

function airportControlTower(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 7;
  const F = D - 1;
  // Terminal base (y 0..4) with a glazed front and a flat roof.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.06));
        } else if (y === 1 || y === 2) {
          if (z === F && x >= 4 && x <= 6) v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
          else v.set(x, y, z, 'glass', glassPick(x, y, z, 2));
        } else if (y === 3) {
          v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.03));
        } else {
          v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.04));
        }
      }
    }
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) v.set(x, 4, z, 'roof', tone(C.roofWarm, x, 4, z, 0.06));
    v.set(x, 5, 0, 'concrete', tone(C.creamLight, x, 5, 0, 0.04));
    v.set(x, 5, F, 'concrete', tone(C.creamLight, x, 5, F, 0.04));
  }
  for (let z = 0; z < D; z++) {
    v.set(0, 5, z, 'concrete', tone(C.creamLight, 0, 5, z, 0.04));
    v.set(W - 1, 5, z, 'concrete', tone(C.creamLight, W - 1, 5, z, 0.04));
  }
  // Entrance canopy.
  paintBox(v, 3, 5, 3, 3, D, D, 'paint', (x, y, z) => tone(C.accent, x, y, z, 0.04));
  // Shaft (y 5..17) with steel service bands and a lift slit.
  for (let y = 5; y <= 17; y++) {
    for (let x = 3; x <= 5; x++) {
      for (let z = 2; z <= 4; z++) {
        const ex = x === 3 || x === 5;
        const ez = z === 2 || z === 4;
        if (!ex && !ez) continue;
        if (y % 4 === 0) {
          v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        } else if (z === 4 && x === 4 && y % 4 === 2) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        } else {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
        }
      }
    }
  }
  // Flared glass control cab (y 18..21) with a roof ring.
  for (let y = 18; y <= 21; y++) {
    for (let x = 1; x <= 7; x++) {
      for (let z = 0; z <= 6; z++) {
        const ex = x === 1 || x === 7;
        const ez = z === 0 || z === 6;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (corner) v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        else v.set(x, y, z, 'glass', y === 21 ? glassTone(C.glassLight, x, y, z) : glassPick(x, y, z, 8));
      }
    }
  }
  paintBox(v, 0, 8, 18, 18, 0, 6, 'concrete', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));
  for (let x = 1; x <= 7; x++) for (let z = 0; z <= 6; z++) v.set(x, 22, z, 'roof', tone(C.steelBlue, x, 22, z, 0.06));
  // Antenna mast, beacon and radar dome.
  for (let y = 23; y <= 29; y++) v.set(4, y, 3, 'steel', tone(C.steel, 4, y, 3, 0.05));
  v.set(4, 30, 3, 'glass', '#d9433a');
  for (let x = 6; x <= 7; x++) for (let z = 2; z <= 3; z++) v.set(x, 23, z, 'paint', tone(C.creamLight, x, 23, z, 0.05));
  v.set(6, 24, 2, 'paint', tone(C.creamLight, 6, 24, 2, 0.05));
  return finalize(
    'airport-control-tower',
    'Airport Control Tower',
    'building',
    'A cream airport terminal with a tall service shaft, glass control cab and antenna mast.',
    0.6,
    v.cells(),
  );
}

function aquarium(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 9;
  const F = D - 1;
  const deep = '#1f5f7a';
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (corner) {
          v.set(x, y, z, 'concrete', tone('#e6e0d3', x, y, z, 0.04));
          continue;
        }
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
          continue;
        }
        if (y === 7) {
          v.set(x, y, z, 'paint', tone('#e9e3d6', x, y, z, 0.04));
          continue;
        }
        if (z === F && y >= 1 && y <= 5 && x >= 1 && x <= 13) {
          if (x === 7 && y <= 2) {
            v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
          } else {
            const wave = Math.abs(x - 7) + (y === 3 ? 1 : 0);
            const base = wave % 3 === 0 ? C.glassLight : wave % 3 === 1 ? '#2e8fb3' : C.glassBlue;
            v.set(x, y, z, 'glass', glassTone(base, x, y, z));
          }
          continue;
        }
        if (y <= 5 && ((ex && (z === 3 || z === 5)) || (z === 0 && x % 4 === 2))) {
          v.set(x, y, z, 'glass', glassTone('#3a9db8', x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y >= 5 ? '#2a7896' : deep, x, y, z, 0.045));
      }
    }
  }
  flatCap(v, 0, W - 1, 0, D - 1, 8, C.roof, C.creamLight);
  // Giant wave crest on the roof and a fin sign.
  for (let x = 2; x <= 11; x++) {
    const h = (x <= 4 ? x - 2 : x <= 8 ? 2 : 11 - x) + 1;
    for (let k = 0; k < h; k++) v.set(x, 10 + k, 2, 'paint', tone(k === h - 1 ? C.glassLight : '#2e8fb3', x, 10 + k, 2, 0.06));
  }
  for (let y = 10; y <= 14; y++) {
    v.set(12, y, 6, 'paint', tone(C.orange, 12, y, 6, 0.05));
    if (y >= 11 && y <= 13) v.set(11, y, 6, 'paint', tone(C.accent, 11, y, 6, 0.05));
  }
  // Entrance canopy and rooftop chiller boxes.
  paintBox(v, 5, 9, 3, 3, D, D, 'paint', (x, y, z) => tone('#e9e3d6', x, y, z, 0.04));
  for (const x of [3, 10]) {
    for (let dx = 0; dx <= 1; dx++) for (let dz = 0; dz <= 1; dz++) v.set(x + dx, 10, 6 + dz, 'steel', tone(C.steel, x + dx, 10, 6 + dz, 0.05));
  }
  return finalize(
    'aquarium',
    'Aquarium',
    'building',
    'A deep-blue aquarium with a wave of glass viewing windows, roof wave crest and fin sign.',
    0.7,
    v.cells(),
  );
}

function planetarium(): Blueprint {
  const v = new Vox();
  const cx = 6;
  const cz = 5;
  // Round base hall (y 0..4).
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 12; x++) {
      for (let z = 0; z <= 10; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const r2 = (dx / 6.2) ** 2 + (dz / 5.2) ** 2;
        if (r2 > 1 || r2 < 0.62) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (y === 3) v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.05));
        else if (y === 4) v.set(x, y, z, 'roof', tone(C.roofWarm, x, y, z, 0.06));
        else if (z >= cz && Math.abs(x - cx) <= 1 && y <= 2) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else if (y === 1 || y === 2) v.set(x, y, z, 'glass', glassPick(x, y, z, 4));
        else v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
      }
    }
  }
  // Entrance portal.
  for (let x = 5; x <= 7; x++) {
    v.set(x, 5, 10, 'dark', C.charcoal);
    v.set(x, 4, 10, 'paint', tone(C.creamLight, x, 4, 10, 0.04));
  }
  // Silver dome with a dark observation slit (y 5..11).
  const radii = [4.9, 4.3, 3.6, 2.9, 2.1, 1.3, 0.55];
  radii.forEach((R, k) => {
    const y = 5 + k;
    for (let x = 0; x <= 12; x++) {
      for (let z = 0; z <= 10; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > R + 0.05) continue;
        if (Math.abs(dx) <= 0.5 && z <= cz + R) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.05));
        else v.set(x, y, z, 'paint', tone(k % 2 === 0 ? '#c3ccd2' : '#aeb9c1', x, y, z, 0.04));
      }
    }
  });
  // Small telescope on top.
  v.set(cx, 12, cz, 'steel', C.steel);
  v.set(cx, 13, cz, 'steel', C.steelDark);
  v.set(cx, 13, cz + 1, 'glass', C.glassDark);
  return finalize(
    'planetarium',
    'Planetarium',
    'building',
    'A round hall with a glowing accent band, silver dome and a dark slit for the telescope.',
    0.68,
    v.cells(),
  );
}

function observatory(): Blueprint {
  const v = new Vox();
  const cx = 5;
  const cz = 5;
  // Stone drum base (y 0..4).
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 10; x++) {
      for (let z = 0; z <= 10; z++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d < 3.6 || d > 5.2) continue;
        if (y === 0) v.set(x, y, z, 'brick', tone(C.brickRed, x, y, z, 0.07, 2));
        else if (y === 4) v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
        else if (z > cz && Math.abs(dx) <= 1.2 && y <= 2) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
        else if (y === 2 && (Math.abs(dx) === 3 || Math.abs(dx) === 4) && dz >= 1) v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        else v.set(x, y, z, 'paint', tone('#ded6c5', x, y, z, 0.04));
      }
    }
  }
  // Steps and door frame at the front.
  for (let x = 3; x <= 7; x++) {
    v.set(x, 0, 10, 'concrete', tone(C.concreteLight, x, 0, 10, 0.04));
    v.set(x, 4, 10, 'paint', tone(C.creamLight, x, 4, 10, 0.04));
  }
  // White dome with an open shutter (y 5..10).
  const radii = [4.7, 4.2, 3.6, 2.9, 2.1, 1.2];
  radii.forEach((R, k) => {
    const y = 5 + k;
    for (let x = 0; x <= 10; x++) {
      for (let z = 0; z <= 10; z++) {
        const dx = x - cx;
        const dz = z - cz;
        if (Math.hypot(dx, dz) > R + 0.05) continue;
        if (Math.abs(dx) <= 0.5 && dz >= 0) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.05));
        else v.set(x, y, z, 'paint', tone('#eef0ea', x, y, z, 0.035));
      }
    }
  });
  // Telescope tube poking out of the shutter.
  const tube: Array<[number, number, number]> = [
    [cx, 11, cz + 1],
    [cx, 11, cz + 2],
    [cx, 12, cz + 3],
    [cx, 12, cz + 4],
  ];
  for (const [x, y, z] of tube) v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
  v.set(cx, 12, cz + 4, 'glass', C.glassWarm);
  return finalize(
    'observatory',
    'Observatory',
    'building',
    'A round brick observatory with a white dome, open shutter and a steel telescope.',
    0.62,
    v.cells(),
  );
}

function grandCathedral(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 15;
  const F = D - 1;
  const stone = '#d6c8b0';
  // Nave walls (y 0..12), z 0..11; twin towers occupy z 12..14.
  for (let y = 0; y <= 12; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= 11; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0;
        if (!ex && !ez) continue;
        if (z === 11 && (x === 0 || x === W - 1)) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        } else if (ex && (z === 1 || z === 4 || z === 7 || z === 10)) {
          v.set(x, y, z, 'concrete', tone(shade(stone, -0.1), x, y, z, 0.04));
        } else if (ex && z >= 2 && z <= 9 && (z % 3 === 0 || z % 3 === 2) && y >= 3 && y <= 9) {
          const base = z % 3 === 0 ? C.glassWarm : C.glassTeal;
          v.set(x, y, z, 'glass', glassTone(base, x, y, z));
        } else if (z === 0 && (x === 4 || x === 2 || x === 6) && y >= 3 && y <= 8) {
          v.set(x, y, z, 'glass', glassTone(x === 4 ? C.glassWarm : C.glassBlue, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone(stone, x, y, z, 0.045));
        }
      }
    }
  }
  // Slate nave roof (ridge along z).
  gableZ(v, 0, W - 1, 0, 11, 13, '#48525e', stone);
  // Front gable and rose window at z = 11.
  for (let x = 0; x < W; x++) {
    for (let y = 11; y <= 15; y++) {
      if (y > 11 + Math.min(x, W - 1 - x) + 2) continue;
      v.set(x, y, 11, 'paint', tone(stone, x, y, 11, 0.04));
    }
  }
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (dx * dx + dy * dy > 4.4) continue;
      const x = 4 + dx;
      const y = 9 + dy;
      const ring = dx * dx + dy * dy >= 2.2;
      const col = ring ? C.glassWarm : dx === 0 || dy === 0 ? C.glassTeal : C.glassLight;
      v.set(x, y, 12, 'glass', glassTone(col, x, y, 12));
    }
  }
  // Twin square towers (x 0..2 and 6..8, z 12..14) with spires.
  for (const [x0, x1] of [
    [0, 2],
    [6, 8],
  ] as Array<[number, number]>) {
    for (let y = 0; y <= 18; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 12; z <= 14; z++) {
          const ex = x === x0 || x === x1;
          const ez = z === 12 || z === 14;
          if (!ex && !ez) continue;
          if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
          else if (y % 5 === 4) v.set(x, y, z, 'concrete', tone(shade(stone, -0.08), x, y, z, 0.04));
          else if (z === 14 && y >= 15 && y <= 17 && Math.abs(x - (x0 + 1)) <= 0) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          else if (z === 14 && y <= 3 && x === x0 + 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
          else v.set(x, y, z, 'brick', tone(shade(stone, -0.04), x, y, z, 0.06, 3));
        }
      }
    }
    for (let k = 0; k <= 4; k++) {
      const a = x0 + Math.floor(k / 2);
      const b = x1 - Math.floor(k / 2);
      const za = 12 + Math.floor(k / 2);
      const zb = 14 - Math.floor(k / 2);
      for (let x = a; x <= b; x++) {
        for (let z = za; z <= zb; z++) {
          if (a === b && za === zb) v.set(x, 19 + k, z, 'steel', tone(C.gold, x, 19 + k, z, 0.05));
          else v.set(x, 19 + k, z, 'roof', tone('#3c4652', x, 19 + k, z, 0.06));
        }
      }
    }
  }
  // Central door and steps.
  for (let x = 3; x <= 5; x++) {
    for (let y = 0; y <= 3; y++) {
      if (y === 3 && x !== 4) continue;
      v.set(x, y, 12, 'wood', tone(C.woodDark, x, y, 12, 0.05));
    }
    v.set(x, 0, 15, 'concrete', tone(C.concreteLight, x, 0, 15, 0.04));
  }
  v.set(4, 16, 11, 'steel', tone(C.gold, 4, 16, 11, 0.05));
  v.set(4, 17, 11, 'steel', tone(C.gold, 4, 17, 11, 0.05));
  return finalize(
    'grand-cathedral',
    'Grand Cathedral',
    'building',
    'A sand-stone Gothic cathedral with twin spired towers, a rose window and a slate nave roof.',
    0.62,
    v.cells(),
  );
}

function clockTower(): Blueprint {
  const v = new Vox();
  const W = 5;
  const D = 5;
  const F = D - 1;
  for (let y = 0; y <= 23; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        } else if (corner || y % 6 === 5) {
          v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
        } else if (y >= 19 && y <= 21 && !corner) {
          // Clock dials on all four faces.
          const isCentre = (y === 20 && (x === 2 || z === 2)) || (x === 1 && y === 20) || (y === 19 && z === 2);
          const dial = (!ex || !ez) && (ez || ex);
          if (dial) {
            const cx = Math.abs(x - 2);
            const cz = Math.abs(z - 2);
            const inner = (ez ? cx : cz) === 0;
            if (inner && y === 20) v.set(x, y, z, 'dark', C.charcoal);
            else if (isCentre && ez) v.set(x, y, z, 'dark', C.charcoal);
            else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          } else {
            v.set(x, y, z, 'brick', tone('#b06a45', x, y, z, 0.07, 3));
          }
        } else if (ez && x === 2 && y <= 2) {
          v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
        } else if ((ez && (x === 1 || x === 3) && y >= 8 && y <= 12 && y % 2 === 0) || (ex && (z === 2) && y >= 8 && y <= 12 && y % 2 === 0)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        } else {
          v.set(x, y, z, 'brick', tone('#b06a45', x, y, z, 0.07, 3));
        }
      }
    }
  }
  // Belfry openings and cornice.
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) v.set(x, 24, z, 'concrete', tone(C.creamLight, x, 24, z, 0.04));
  for (let k = 1; k <= 5; k++) {
    const a = k;
    const b = W - 1 - k;
    if (a > b) break;
    for (let x = a; x <= b; x++) {
      for (let z = a; z <= b; z++) {
        if (k === 5) v.set(x, 26 + k, z, 'steel', tone(C.gold, x, 26 + k, z, 0.05));
        else v.set(x, 25 + k, z, 'roof', tone('#3f4a56', x, 25 + k, z, 0.06));
      }
    }
  }
  for (let y = 26; y <= 29; y++) v.set(2, y, 2, 'steel', tone(C.gold, 2, y, 2, 0.05));
  return finalize(
    'clock-tower',
    'Clock Tower',
    'building',
    'A warm brick clock tower with four golden dials, a slate spire and a gold finial.',
    0.58,
    v.cells(),
  );
}

function arcade(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 8;
  const F = D - 1;
  const neon = ['#ff4f8b', '#ffd23f', '#35d6c8', '#7a5cff'];
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (y >= 5 && y <= 7 && z === F) {
          const c = neon[(x + y) % neon.length];
          v.set(x, y, z, 'paint', tone(c, x, y, z, 0.05));
        } else if (z === F && y >= 1 && y <= 4 && x >= 1 && x <= 10) {
          if ((x === 4 || x === 7) && y <= 4) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.05));
          else v.set(x, y, z, 'glass', glassPick(x, y, z, 6));
        } else if (ex && z >= 2 && z <= 5 && y >= 2 && y <= 4) {
          v.set(x, y, z, 'glass', glassTone((z + y) % 2 ? C.glassTeal : C.glassLight, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone('#262b3a', x, y, z, 0.05));
        }
      }
    }
  }
  // Marquee canopy and a bright pixel star sign on the roof.
  for (let x = 0; x < W; x++) {
    v.set(x, 4, D, 'paint', tone(neon[x % neon.length], x, 4, D, 0.05));
    v.set(x, 3, D, 'dark', tone(C.charcoal, x, 3, D, 0.05));
  }
  flatCap(v, 0, W - 1, 0, D - 1, 8, '#3a4054', C.charcoal);
  const star = ['.X.', 'XXX', '.X.'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (star[r][c] !== 'X') continue;
      for (let dx = 0; dx <= 1; dx++) {
        v.set(4 + c * 2 + dx, 11 - r, D - 2, 'glass', glassTone(r === 1 && c === 1 ? '#ffe98a' : '#ff6aa2', 4 + c * 2 + dx, 11 - r, D - 2));
      }
    }
  }
  return finalize(
    'arcade',
    'Arcade',
    'building',
    'A dark arcade hall with a rainbow neon sign band, striped canopy and a glowing pixel star.',
    0.66,
    v.cells(),
  );
}

function bowlingAlley(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 8;
  const F = D - 1;
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'brick', tone(C.brickDark, x, y, z, 0.06, 2));
        else if (y === 7) v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
        else if (z === F && y >= 1 && y <= 3 && x >= 1 && x <= 13) {
          if (x === 4 || x === 7 || x === 10) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.05));
          else v.set(x, y, z, 'glass', glassTone(y === 1 ? C.glassWarm : C.glassBlue, x, y, z));
        } else if (ex && (z === 2 || z === 4) && y >= 2 && y <= 4) {
          v.set(x, y, z, 'glass', glassTone(C.glassTeal, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone(y >= 5 ? '#f0e4cc' : '#e7d9bf', x, y, z, 0.035));
        }
      }
    }
  }
  // Striped canopy and a lit sign band.
  for (let x = 0; x < W; x++) {
    v.set(x, 4, D, 'paint', tone(x % 2 === 0 ? '#c73e34' : C.creamLight, x, 4, D, 0.04));
    if ((x + 1) % 3 !== 0) v.set(x, 8, D, 'paint', tone('#1f3a5c', x, 8, D, 0.05));
  }
  flatCap(v, 0, W - 1, 0, D - 1, 8, '#5a3f38', C.cream);
  // Giant bowling pin on the roof.
  const px = 11;
  const pz = 3;
  paintBox(v, px - 1, px + 1, 10, 10, pz - 1, pz + 1, 'paint', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));
  v.set(px, 11, pz, 'paint', tone(C.creamLight, px, 11, pz, 0.04));
  v.set(px - 1, 11, pz, 'paint', tone(C.creamLight, px - 1, 11, pz, 0.04));
  v.set(px + 1, 11, pz, 'paint', tone(C.creamLight, px + 1, 11, pz, 0.04));
  for (let y = 12; y <= 13; y++) v.set(px, y, pz, 'paint', tone(y === 12 ? '#d23b32' : C.creamLight, px, y, pz, 0.04));
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) v.set(px + dx, 14, pz + dz, 'paint', tone(C.creamLight, px + dx, 14, pz + dz, 0.04));
  v.set(px, 15, pz, 'paint', tone('#d23b32', px, 15, pz, 0.04));
  for (let x = 1; x <= 3; x++) for (let z = 1; z <= 3; z++) v.set(x, 10, z, 'glass', glassTone('#2c4b78', x, 10, z));
  v.set(2, 11, 2, 'glass', glassTone('#2c4b78', 2, 11, 2));
  return finalize(
    'bowling-alley',
    'Bowling Alley',
    'building',
    'A cream bowling hall with a red striped canopy, pin sign and giant rooftop bowling pin and ball.',
    0.66,
    v.cells(),
  );
}

function carWash(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 7;
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 0, z, 'concrete', tone(z % 2 === 0 ? C.concreteDark : C.concrete, x, 0, z, 0.06));
    }
  }
  // Back wall with blue-white stripes.
  for (let y = 1; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      v.set(x, y, 0, 'paint', tone(y % 2 === 0 ? '#1c72b8' : '#f1f2ee', x, y, 0, 0.04));
    }
  }
  for (let z = 1; z <= D - 1; z++) {
    for (const x of [1, 8]) {
      for (let y = 1; y <= 6; y++) v.set(x, y, z, 'steel', tone(y % 3 === 0 ? C.accent : C.steel, x, y, z, 0.05));
    }
  }
  // Roof and front sign arch.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) v.set(x, 7, z, 'paint', tone(x < 3 || x > 6 ? '#1c72b8' : '#f1f2ee', x, 7, z, 0.04));
  }
  paintBox(v, 2, 7, 8, 9, D, D, 'paint', (x, y, z) => tone(y === 8 ? '#1c72b8' : '#f1f2ee', x, y, z, 0.04));
  for (let x = 3; x <= 6; x++) v.set(x, 9, D, 'paint', tone(C.glassLight, x, 9, D, 0.05));
  // Spinning brush curtains.
  for (const z of [3, 5]) {
    for (const bx of [3, 6]) {
      for (let y = 1; y <= 4; y++) {
        v.set(bx, y, z, 'paint', tone(y % 2 === 0 ? '#2bb3c7' : '#8fe0ea', bx, y, z, 0.06));
        v.set(bx, y, z - 1, 'paint', tone(y % 2 === 0 ? '#2bb3c7' : '#8fe0ea', bx, y, z - 1, 0.06));
      }
      v.set(bx, 5, z, 'dark', C.charcoal);
    }
  }
  // Control pump and hose on the right.
  paintBox(v, 8, 9, 1, 3, 4, 5, 'paint', (x, y, z) => tone(C.accent, x, y, z, 0.05));
  v.set(9, 3, 6, 'dark', C.charcoal);
  return finalize(
    'car-wash',
    'Car Wash',
    'building',
    'A blue and white car wash bay with steel frames, spinning brush curtains and a glowing sign arch.',
    0.6,
    v.cells(),
  );
}

function tollBooth(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 9;
  // Dark asphalt apron.
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) v.set(x, 0, z, 'dark', tone('#3d434a', x, 0, z, 0.06));
  // Three concrete islands with barrier posts.
  for (const x of [0, 8]) {
    for (let z = 1; z <= 7; z++) v.set(x, 1, z, 'concrete', tone(C.concreteLight, x, 1, z, 0.05));
  }
  // Canopy on four steel posts.
  for (const [x, z] of [
    [1, 1],
    [7, 1],
    [1, 7],
    [7, 7],
  ] as Array<[number, number]>) {
    for (let y = 1; y <= 4; y++) v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const edge = x === 0 || x === W - 1 || z === 0 || z === D - 1;
      v.set(x, 5, z, 'paint', tone(C.orange, x, 5, z, 0.045));
      if (edge || (x + z) % 2 === 0) v.set(x, 6, z, 'paint', tone(edge ? '#f4eee0' : C.accent, x, 6, z, 0.04));
    }
  }
  // Central booth (x 3..5, z 3..5, y 1..3).
  paintBox(v, 3, 5, 1, 3, 3, 5, 'paint', (x, y, z) => tone(y === 3 ? '#2b4d6b' : '#f0e6d2', x, y, z, 0.04));
  for (const z of [3, 5]) {
    for (let y = 1; y <= 2; y++) {
      v.set(4, y, z, 'glass', glassTone(C.glassWarm, 4, y, z));
    }
  }
  for (const y of [1, 2]) v.set(5, y, 4, 'glass', glassTone(C.glassBlue, 5, y, 4));
  // Red and white barrier arms stretching across the lanes.
  for (const [x0, x1] of [
    [1, 2],
    [6, 7],
  ] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) v.set(x, 2, 4, 'paint', tone(x % 2 === 0 ? '#d23b32' : C.creamLight, x, 2, 4, 0.04));
  }
  for (const x of [1, 7]) v.set(x, 2, 4, 'steel', tone(C.steelDark, x, 2, 4, 0.05));
  // Lane markings.
  for (const x of [2, 6]) for (let z = 1; z <= 7; z += 2) v.set(x, 1, z, 'paint', tone(C.creamLight, x, 1, z, 0.05));
  return finalize(
    'toll-booth',
    'Toll Booth',
    'building',
    'An orange toll plaza with a striped canopy, glass booth, islands and red-white barrier arms.',
    0.56,
    v.cells(),
  );
}

function boathouse(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 7;
  const F = D - 1;
  const red = '#a8472f';
  for (let y = 0; y <= 5; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        } else if (corner) {
          v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
        } else if (z === F) {
          if (x >= 2 && x <= 7 && y >= 1 && y <= 4) {
            v.set(x, y, z, 'wood', tone(y === 4 ? C.woodDark : '#8f3b27', x, y, z, 0.06));
          } else if (x >= 3 && x <= 6 && y >= 1 && y <= 3) {
            v.set(x, y, z, 'dark', tone('#1f2830', x, y, z, 0.05));
          } else {
            v.set(x, y, z, 'paint', tone('#efe6d2', x, y, z, 0.04));
          }
        } else if (ex && (z === 2 || z === 4) && (y === 2 || y === 3)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone(y === 1 ? '#f0e7d4' : red, x, y, z, 0.05));
        }
      }
    }
  }
  // Front door frame, open water gap and a life ring.
  for (let y = 1; y <= 4; y++) {
    v.set(1, y, F, 'wood', tone(C.woodDark, 1, y, F, 0.05));
    v.set(8, y, F, 'wood', tone(C.woodDark, 8, y, F, 0.05));
  }
  v.set(2, 3, F, 'paint', tone(C.orange, 2, 3, F, 0.05));
  v.set(5, 5, F, 'paint', tone(C.creamLight, 5, 5, F, 0.05));
  v.set(4, 5, F, 'paint', tone(C.orange, 4, 5, F, 0.05));
  v.set(6, 5, F, 'paint', tone(C.orange, 6, 5, F, 0.05));
  gableX(v, 0, W - 1, 0, F, 6, '#586972', C.woodDark);
  // Small roof cupola with weather vane.
  paintBox(v, 4, 5, 9, 9, 3, 3, 'paint', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));
  paintBox(v, 4, 5, 10, 10, 3, 3, 'roof', (x, y, z) => tone('#586972', x, y, z, 0.05));
  v.set(4, 11, 3, 'steel', tone(C.steelDark, 4, 11, 3, 0.05));
  return finalize(
    'boathouse',
    'Boathouse',
    'building',
    'A red timber boathouse with a tall open boat door, slate roof, cupola and life ring.',
    0.6,
    v.cells(),
  );
}

function hangar(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 12;
  const F = D - 1;
  const sheet = '#8d9aa3';
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (z === F && x >= 2 && x <= 12 && y <= 5) {
          if (x === 2 || x === 12 || y === 5) v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.04));
          else if (x === 4 || x === 7 || x === 10) v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
          else v.set(x, y, z, 'dark', tone('#33424d', x, y, z, 0.05));
        } else if (y === 5 && (ex || ez)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        } else if (y % 3 === 0) {
          v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        } else {
          v.set(x, y, z, 'paint', tone(sheet, x, y, z, 0.04));
        }
      }
    }
  }
  // Stepped barrel roof shell with steel ribs (front and back arches are solid).
  const insets = [0, 0, 0, 1, 1, 2, 3, 4];
  insets.forEach((inset, k) => {
    const y = 7 + k;
    const last = k === insets.length - 1;
    const nextInset = last ? inset : insets[k + 1];
    const a = inset;
    const b = W - 1 - inset;
    for (let x = a; x <= b; x++) {
      const rib = x % 3 === 0;
      for (const z of [0, F]) {
        v.set(x, y, z, rib || z === 0 || z === F ? 'steel' : 'paint', tone(rib ? C.steel : '#a8b4bb', x, y, z, 0.05));
      }
      // Visible tread strips catch the sun between steps.
      const tread = last || x < a + (nextInset - inset) || x > b - (nextInset - inset);
      if (tread) {
        for (let z = 1; z < F; z++) {
          v.set(x, y, z, rib ? 'steel' : 'paint', tone(rib ? C.steel : '#a8b4bb', x, y, z, 0.05));
        }
      }
    }
    for (let z = 1; z < F; z++) {
      v.set(a, y, z, 'steel', tone(C.steel, a, y, z, 0.05));
      v.set(b, y, z, 'steel', tone(C.steel, b, y, z, 0.05));
    }
  });
  // Roof skylight strip.
  for (let z = 2; z <= 9; z += 2) v.set(7, 14, z, 'glass', glassTone(C.glassLight, 7, 14, z));
  // Side control room with glowing windows.
  paintBox(v, 11, 13, 7, 9, 8, 10, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  for (let x = 11; x <= 13; x++) v.set(x, 10, 8, 'glass', glassTone(C.glassWarm, x, 10, 8));
  for (let y = 6; y <= 8; y++) v.set(12, y, F, 'glass', glassTone(C.glassWarm, 12, y, F));
  return finalize(
    'hangar',
    'Hangar',
    'building',
    'A wide blue-grey aircraft hangar with a ribbed arched roof, yellow door frame and side control room.',
    0.66,
    v.cells(),
  );
}

function casino(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 8;
  const F = D - 1;
  const gold = '#d9a441';
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (y === 0) v.set(x, y, z, 'brick', tone(C.brickDark, x, y, z, 0.06, 2));
        else if (corner) v.set(x, y, z, 'paint', tone('#f0e4c8', x, y, z, 0.04));
        else if (z === F && x >= 5 && x <= 7 && y <= 3) {
          v.set(x, y, z, y === 3 ? 'paint' : 'glass', y === 3 ? tone(gold, x, y, z, 0.05) : glassTone(C.glassWarm, x, y, z));
        } else if (z === F && y >= 1 && y <= 2 && (x === 2 || x === 3 || x === 9 || x === 10)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else if (ex && (z === 2 || z === 5) && y >= 2 && y <= 5) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 5));
        } else if (y === 8) {
          v.set(x, y, z, 'paint', tone(gold, x, y, z, 0.04));
        } else {
          v.set(x, y, z, 'paint', tone(y >= 4 ? '#c9973c' : '#e4bd69', x, y, z, 0.05));
        }
      }
    }
  }
  // Grand marquee with bulbs and red carpet.
  for (let x = 0; x < W; x++) {
    v.set(x, 4, D, 'paint', tone(gold, x, 4, D, 0.04));
    v.set(x, 3, D, 'dark', tone(C.charcoal, x, 3, D, 0.05));
    if (x % 2 === 0) v.set(x, 5, D, 'paint', tone(C.creamLight, x, 5, D, 0.03));
    else v.set(x, 5, D, 'paint', tone('#c73e34', x, 5, D, 0.04));
  }
  for (let x = 5; x <= 7; x++) v.set(x, 1, D, 'paint', tone('#b3262e', x, 1, D, 0.05));
  flatCap(v, 0, W - 1, 0, D - 1, 8, '#6c4a2c', '#f0e4c8');
  // Corner towers with glass lanterns.
  for (const x0 of [0, 11]) {
    for (let y = 9; y <= 10; y++) {
      for (let x = x0; x <= x0 + 1; x++) {
        for (let z = 0; z <= 1; z++) v.set(x, y, z, 'paint', tone(gold, x, y, z, 0.05));
      }
    }
    for (let x = x0; x <= x0 + 1; x++) for (let z = 0; z <= 1; z++) v.set(x, 11, z, 'glass', glassTone(C.glassWarm, x, 11, z));
  }
  // Central gold dome and rooftop neon sign.
  const dome = ['.XXX.', 'XXXXX', '.XXX.'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      if (dome[r][c] !== 'X') continue;
      v.set(4 + c, 12 - r, 3, 'paint', tone(r === 1 ? '#ffe08a' : gold, 4 + c, 12 - r, 3, 0.05));
      v.set(4 + c, 12 - r, 4, 'paint', tone(r === 1 ? '#ffe08a' : gold, 4 + c, 12 - r, 4, 0.05));
    }
  }
  v.set(6, 13, 3, 'steel', tone(C.gold, 6, 13, 3, 0.05));
  for (let x = 3; x <= 9; x++) {
    const col = x % 2 === 0 ? '#ff4f8b' : '#35d6c8';
    v.set(x, 10, F - 1, 'glass', glassTone(col, x, 10, F - 1));
  }
  return finalize(
    'casino',
    'Casino',
    'building',
    'A gold casino with a bulb-lit marquee, red carpet, corner lantern towers and a gold roof dome.',
    0.66,
    v.cells(),
  );
}

function resortHotel(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 9;
  const F = D - 1;
  const white = '#f3ead9';
  for (let y = 0; y <= 11; y++) {
    const fy = y % 3;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (y <= 2 && z === F && x >= 4 && x <= 10) {
          v.set(x, y, z, y === 2 ? 'paint' : 'glass', y === 2 ? tone(C.accent, x, y, z, 0.04) : glassTone(y === 1 ? C.glassWarm : C.glassBlue, x, y, z));
        } else if (ex && (z === 2 || z === 4 || z === 6) && fy !== 0) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, y));
        } else if (z === F && fy !== 0 && x >= 2 && x <= 12 && x % 2 === 1) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        } else if (fy === 0) {
          v.set(x, y, z, 'concrete', tone(white, x, y, z, 0.035));
        } else {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.03));
        }
      }
    }
  }
  // Balconies with teal rails on each upper floor.
  for (const fy of [3, 6, 9]) {
    for (let x = 1; x <= 13; x++) {
      v.set(x, fy, D, 'concrete', tone(white, x, fy, D, 0.04));
      if (x % 2 === 0) v.set(x, fy + 1, D, 'paint', tone('#3c9aa0', x, fy + 1, D, 0.05));
    }
  }
  // Entrance canopy with striped trim.
  for (let x = 3; x <= 11; x++) {
    v.set(x, 3, D, 'paint', tone(x % 2 === 0 ? '#3c9aa0' : C.creamLight, x, 3, D, 0.04));
    v.set(x, 4, D, 'paint', tone(x % 2 === 0 ? '#3c9aa0' : C.creamLight, x, 4, D, 0.04));
  }
  // Roof deck, pool, parasols and planters.
  flatCap(v, 0, W - 1, 0, D - 1, 12, '#d8c7a8', white);
  for (let x = 3; x <= 8; x++) {
    for (let z = 2; z <= 5; z++) v.set(x, 12, z, 'glass', glassTone(z === 2 || z === 5 ? '#63c3d6' : '#8fe0ea', x, 12, z));
  }
  for (const px of [10, 12]) {
    v.set(px, 13, 3, 'wood', tone(C.wood, px, 13, 3, 0.05));
    v.set(px, 14, 3, 'paint', tone(C.accent, px, 14, 3, 0.05));
    v.set(px - 1, 14, 3, 'paint', tone(C.creamLight, px - 1, 14, 3, 0.04));
    v.set(px + 1, 14, 3, 'paint', tone(C.orange, px + 1, 14, 3, 0.05));
  }
  for (const px of [1, 13]) {
    v.set(px, 13, D - 1, 'wood', tone(C.woodDark, px, 13, D - 1, 0.05));
    v.set(px, 13, D - 2, 'wood', tone(C.woodDark, px, 13, D - 2, 0.05));
    paintBox(v, px, px, 14, 15, D - 2, D - 1, 'paint', (x, y, z) => tone(y === 15 ? '#4f8a5b' : '#3f7b63', x, y, z, 0.06));
  }
  return finalize(
    'resort-hotel',
    'Resort Hotel',
    'building',
    'A white four-storey resort with teal-railed balconies, a rooftop pool, parasols and palm planters.',
    0.64,
    v.cells(),
  );
}

function embassy(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 9;
  const F = D - 1;
  const stone = '#e6dcc8';
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y <= 1) v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.04));
        else if (y === 8) v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
        else if (z === F && x === 5 && y <= 6) v.set(x, y, z, y >= 4 ? 'glass' : 'wood', y >= 4 ? glassTone(C.glassWarm, x, y, z) : tone(C.woodDark, x, y, z, 0.05));
        else if (ex && (z === 2 || z === 4 || z === 6) && y >= 3 && y <= 6) v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
        else if (z === F && (x === 2 || x === 8) && y >= 3 && y <= 6) v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        else v.set(x, y, z, 'paint', tone(stone, x, y, z, 0.04));
      }
    }
  }
  // Front portico columns, steps and triangular pediment.
  for (const x of [2, 4, 6, 8]) {
    for (let y = 2; y <= 7; y++) v.set(x, y, F + 1, 'concrete', tone(C.creamLight, x, y, F + 1, 0.04));
  }
  for (let x = 1; x <= 9; x++) {
    v.set(x, 8, F + 1, 'concrete', tone(C.creamLight, x, 8, F + 1, 0.04));
    v.set(x, 0, D, 'concrete', tone(C.concreteLight, x, 0, D, 0.04));
  }
  for (let k = 0; k <= 4; k++) {
    for (let x = 2 + k; x <= 8 - k; x++) v.set(x, 9 + k, F, 'concrete', tone(C.creamLight, x, 9 + k, F, 0.04));
  }
  v.set(5, 13, F, 'paint', tone(C.gold, 5, 13, F, 0.05));
  // Roof, parapet, lanterns and flagpoles.
  flatCap(v, 0, W - 1, 0, D - 1, 9, C.roof, C.creamLight);
  for (const x of [0, W - 1]) {
    v.set(x, 3, F, 'glass', glassTone(C.glassWarm, x, 3, F));
    v.set(x, 2, F, 'dark', tone(C.charcoal, x, 2, F, 0.05));
  }
  for (const x of [1, 9]) {
    for (let y = 10; y <= 13; y++) v.set(x, y, 1, 'steel', tone(C.steel, x, y, 1, 0.05));
    paintBox(v, x, x + 1, 13, 13, 1, 2, 'paint', (xx, yy, zz) => tone(x === 1 ? '#2e5f9e' : '#c73e34', xx, yy, zz, 0.04));
  }
  // Front gate posts and railings.
  for (let x = 0; x <= W - 1; x++) {
    if (x === 5) continue;
    if (x === 0 || x === W - 1 || x % 2 === 0) v.set(x, 1, D, 'concrete', tone(C.concreteDark, x, 1, D, 0.05));
    else v.set(x, 1, D, 'steel', tone(C.steelDark, x, 1, D, 0.05));
  }
  return finalize(
    'embassy',
    'Embassy',
    'building',
    'A formal cream embassy with a columned portico, pediment, railings, lanterns and two flags.',
    0.64,
    v.cells(),
  );
}

function medicalCentre(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 9;
  const F = D - 1;
  const white = '#f1f2ee';
  for (let y = 0; y <= 10; y++) {
    const fy = y % 3;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (y >= 10) continue;
        else if (z === F && x >= 5 && x <= 7 && y <= 2) v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        else if (y === 4 || y === 7 || y === 10) v.set(x, y, z, 'concrete', tone('#e3e7e5', x, y, z, 0.04));
        else if (z === F && (x === 2 || x === 3 || x === 9 || x === 10) && y % 3 !== 0) v.set(x, y, z, 'glass', glassPick(x, y, z, y));
        else if (ex && (z === 2 || z === 4 || z === 6) && y % 3 !== 0) v.set(x, y, z, 'glass', glassTone('#3b9bb0', x, y, z));
        else if (z === F && (x === 1 || x === 11) && y >= 1 && y <= 9) v.set(x, y, z, 'paint', tone('#2f8f9c', x, y, z, 0.05));
        else v.set(x, y, z, 'paint', tone(white, x, y, z, 0.03));
      }
    }
  }
  // Red cross on the front facade.
  for (let x = 5; x <= 7; x++) for (let y = 5; y <= 6; y++) v.set(x, y, F, 'paint', tone('#d2382f', x, y, F, 0.04));
  for (let y = 7; y <= 8; y++) v.set(6, y, F, 'paint', tone('#d2382f', 6, y, F, 0.04));
  // Entrance canopy and roof helipad.
  for (let x = 3; x <= 9; x++) {
    v.set(x, 3, D, 'paint', tone('#2f8f9c', x, 3, D, 0.04));
    v.set(x, 4, D, 'paint', tone('#e6e9e6', x, 4, D, 0.04));
  }
  flatCap(v, 0, W - 1, 0, D - 1, 11, '#8b949a', white);
  for (let x = 3; x <= 9; x++) {
    for (let z = 1; z <= 7; z++) v.set(x, 11, z, 'dark', tone('#3a4148', x, 11, z, 0.05));
  }
  for (let x = 4; x <= 8; x++) {
    v.set(x, 11, 4, 'paint', tone(C.creamLight, x, 11, 4, 0.03));
    if (x === 4 || x === 8) {
      for (let z = 3; z <= 5; z++) v.set(x, 11, z, 'paint', tone(C.creamLight, x, 11, z, 0.03));
    }
  }
  return finalize(
    'medical-centre',
    'Medical Centre',
    'building',
    'A white medical centre with teal window bays, a red cross sign and a rooftop helipad.',
    0.64,
    v.cells(),
  );
}

function highSchool(): Blueprint {
  const v = new Vox();
  const W = 17;
  const D = 9;
  const F = D - 1;
  const brick = '#b0684a';
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.05));
        else if (y === 7) v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
        else if (z === F && (y === 2 || y === 5) && x >= 1 && x <= 15) {
          v.set(x, y, z, y === 2 ? (x % 2 === 0 ? 'glass' : 'concrete') : x % 2 === 0 ? 'glass' : 'concrete', y === 2 && x % 2 === 0 ? glassTone(C.glassBlue, x, y, z) : y === 5 && x % 2 === 0 ? glassTone(C.glassTeal, x, y, z) : tone(C.creamLight, x, y, z, 0.04));
        } else if (z === F && (y === 1 || y === 3 || y === 4 || y === 6) && x >= 1 && x <= 15 && x % 2 === 0) {
          v.set(x, y, z, 'glass', glassTone(y < 4 ? C.glassBlue : C.glassTeal, x, y, z));
        } else if (ex && (z === 2 || z === 4 || z === 6) && (y === 2 || y === 3 || y === 5 || y === 6)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, y));
        } else {
          v.set(x, y, z, 'brick', tone(brick, x, y, z, 0.06, 2));
        }
      }
    }
  }
  // Two gabled wings and the central entrance tower.
  gableZ(v, 0, 6, 0, F, 8, '#5b6670', C.creamLight);
  gableZ(v, 10, 16, 0, F, 8, '#5b6670', C.creamLight);
  for (let y = 0; y <= 11; y++) {
    for (let x = 7; x <= 9; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 7 || x === 9;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.05));
        else if (z === F && x === 8 && y <= 2) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
        else if (z === F && y === 3) v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.04));
        else if (z === F && x === 8 && y >= 8 && y <= 10) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else if (y >= 8) v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.04));
        else v.set(x, y, z, 'brick', tone(shade(brick, -0.06), x, y, z, 0.06, 4));
      }
    }
  }
  for (const [x, y] of [
    [8, 12],
    [8, 13],
  ] as Array<[number, number]>) {
    v.set(x, y, F, 'roof', tone('#3f4a56', x, y, F, 0.05));
  }
  v.set(7, 12, F, 'roof', tone('#3f4a56', 7, 12, F, 0.05));
  v.set(9, 12, F, 'roof', tone('#3f4a56', 9, 12, F, 0.05));
  // Flagpole and school sign.
  for (let y = 12; y <= 16; y++) v.set(8, y, 2, 'steel', tone(C.steel, 8, y, 2, 0.05));
  paintBox(v, 8, 9, 15, 16, 2, 2, 'paint', (x, y, z) => tone(x === 8 ? C.creamLight : '#c73e34', x, y, z, 0.04));
  paintBox(v, 5, 11, 1, 1, D, D, 'paint', (x, y, z) => tone('#2f4d6b', x, y, z, 0.04));
  paintBox(v, 6, 10, 2, 2, D, D, 'paint', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));
  return finalize(
    'high-school',
    'High School',
    'building',
    'A long red-brick high school with gabled wings, a central clock tower, flagpole and sign.',
    0.64,
    v.cells(),
  );
}

function zooPavilion(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 8;
  const F = D - 1;
  const bamboo = '#c8a66a';
  const thatch = '#b08a4f';
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const edge = x === 0 || x === W - 1 || z === 0 || z === F;
      v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.06));
      if (edge) v.set(x, 1, z, 'paint', tone(bamboo, x, 1, z, 0.05));
    }
  }
  // Bamboo posts and low railings.
  for (const x of [0, 3, 7, W - 1]) {
    for (const z of [0, F]) {
      for (let y = 2; y <= 5; y++) v.set(x, y, z, 'wood', tone(y % 2 === 0 ? C.wood : C.woodDark, x, y, z, 0.05));
    }
  }
  for (const z of [2, 5]) {
    for (const x of [0, W - 1]) {
      for (let y = 2; y <= 5; y++) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
    }
  }
  for (let x = 0; x < W; x++) {
    if (x >= 4 && x <= 6) continue;
    v.set(x, 2, F, 'paint', tone(bamboo, x, 2, F, 0.05));
  }
  // Interior enclosure walls.
  paintBox(v, 2, 2, 2, 2, 2, 5, 'paint', (x, y, z) => tone(x === 2 ? '#9c7b4a' : bamboo, x, y, z, 0.05));
  // Thatch roof (ridge along x).
  gableX(v, 0, W - 1, 0, F, 6, thatch, C.woodDark);
  // Thatched ridge cap.
  for (let x = 0; x <= W - 1; x++) {
    const mid = Math.floor(D / 2);
    v.set(x, 6 + mid, mid, 'roof', tone('#c29a5c', x, 6 + mid, mid, 0.06));
    if (x % 2 === 0) v.set(x, 7 + mid, mid, 'roof', tone(thatch, x, 7 + mid, mid, 0.06));
  }
  // Entrance arch with animal stripes.
  for (const x of [4, 6]) {
    for (let y = 2; y <= 6; y++) v.set(x, y, F, 'wood', tone(C.woodDark, x, y, F, 0.05));
  }
  for (let x = 4; x <= 6; x++) {
    v.set(x, 6, F, 'paint', tone(x % 2 === 0 ? C.accent : C.charcoal, x, 6, F, 0.05));
    v.set(x, 7, F, 'paint', tone(x % 2 === 0 ? C.accent : C.charcoal, x, 7, F, 0.05));
  }
  // Sign board and lamp.
  paintBox(v, 1, 3, 3, 4, F, F, 'paint', (x, y, z) => tone(y === 3 ? '#7a4a2c' : C.gold, x, y, z, 0.05));
  v.set(9, 3, F, 'glass', glassTone(C.glassWarm, 9, 3, F));
  return finalize(
    'zoo-pavilion',
    'Zoo Pavilion',
    'building',
    'A bamboo zoo pavilion with a thatched ridge roof, striped entrance arch and a sign board.',
    0.62,
    v.cells(),
  );
}

function skatingRink(): Blueprint {
  const v = new Vox();
  const W = 15;
  const D = 10;
  const F = D - 1;
  const ice = '#bfe9f2';
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (z === F && x >= 6 && x <= 8 && y <= 3) v.set(x, y, z, y === 3 ? 'paint' : 'glass', y === 3 ? tone('#2d5f86', x, y, z, 0.04) : glassTone(C.glassDark, x, y, z));
        else if (z === F && x >= 1 && x <= 13) {
          if (x % 2 === 1 && y <= 4) v.set(x, y, z, 'steel', tone(C.creamLight, x, y, z, 0.04));
          else v.set(x, y, z, 'glass', glassTone(y >= 5 ? C.glassLight : ice, x, y, z));
        } else if (ex && z >= 3 && z <= 6 && y >= 2) {
          if (z === 3 || z === 6) v.set(x, y, z, 'steel', tone(C.creamLight, x, y, z, 0.04));
          else v.set(x, y, z, 'glass', glassTone(ice, x, y, z));
        } else if (y >= 4) {
          v.set(x, y, z, 'paint', tone(z === 0 || ex ? '#2d5f86' : '#e9f1f3', x, y, z, 0.04));
        } else {
          v.set(x, y, z, 'paint', tone(y === 1 ? '#2d5f86' : '#e9f1f3', x, y, z, 0.04));
        }
      }
    }
  }
  // Glass gable roof with steel ribs (ridge along x).
  for (let z = 0; z < D; z++) {
    const r = Math.min(z, D - 1 - z);
    for (let x = 0; x < W; x++) {
      const rib = x % 3 === 0 || z === 0 || z === F;
      v.set(x, 7 + r, z, rib ? 'steel' : 'glass', rib ? tone(C.steel, x, 7 + r, z, 0.05) : glassTone(z < 5 ? C.glassLight : ice, x, 7 + r, z));
    }
  }
  for (let x = 0; x < W; x++) v.set(x, 12, 4, 'steel', tone(C.steelDark, x, 12, 4, 0.05));
  for (let x = 0; x < W; x += 3) {
    v.set(x, 12, 5, 'roof', tone('#8fc7d8', x, 12, 5, 0.05));
    v.set(x, 12, 3, 'roof', tone('#8fc7d8', x, 12, 3, 0.05));
  }
  // Rooftop skate sign and bunting over the entrance.
  for (let x = 0; x <= 5; x++) {
    if (x >= 2 && x <= 3) continue;
    v.set(x + 1, 8, 0, 'paint', tone('#e9f1f3', x + 1, 8, 0, 0.04));
  }
  for (let x = 2; x <= 4; x++) v.set(x, 8, 0, 'glass', glassTone(C.glassDark, x, 8, 0));
  for (let x = 0; x < W; x += 2) {
    v.set(x, 5, D, 'paint', tone(x % 4 === 0 ? '#e98670' : '#f4b84b', x, 5, D, 0.05));
  }
  return finalize(
    'skating-rink',
    'Skating Rink',
    'building',
    'A wide ice-blue skating hall with a glass gable roof, steel ribs, mural stripes and bunting.',
    0.66,
    v.cells(),
  );
}

function pagoda(): Blueprint {
  const v = new Vox();
  // Stone plinth.
  paintBox(v, 0, 8, 0, 1, 0, 8, 'concrete', (x, y, z) => tone(y === 0 ? C.concreteDark : C.concrete, x, y, z, 0.05));
  for (let x = 0; x < 9; x++) v.set(x, 1, 9, 'concrete', tone(C.concrete, x, 1, 9, 0.05));
  const tiers = [
    { half: 3, y0: 2, bodyH: 3 },
    { half: 2, y0: 6, bodyH: 3 },
    { half: 1, y0: 10, bodyH: 3 },
  ];
  const red = '#b23a2e';
  tiers.forEach((t, k) => {
    const a = 4 - t.half;
    const b = 4 + t.half;
    for (let y = t.y0; y < t.y0 + t.bodyH; y++) {
      for (let x = a; x <= b; x++) {
        for (let z = a; z <= b; z++) {
          const ex = x === a || x === b;
          const ez = z === a || z === b;
          if (!ex && !ez) continue;
          const corner = ex && ez;
          if (corner) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
          else if (y === t.y0 + t.bodyH - 1) v.set(x, y, z, 'wood', tone(red, x, y, z, 0.05));
          else if (z === b && (x === 4 || (t.half >= 2 && Math.abs(x - 4) === 1)) && (y === t.y0 || y === t.y0 + 1)) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          else v.set(x, y, z, 'paint', tone(y === t.y0 ? '#f0e2c6' : red, x, y, z, 0.05));
        }
      }
    }
    // Flared eaves, one cell wider than the body.
    const ea = Math.max(0, a - 1);
    const eb = Math.min(8, b + 1);
    const ey = t.y0 + t.bodyH;
    for (let x = ea; x <= eb; x++) {
      for (let z = ea; z <= eb; z++) {
        const edge = x === ea || x === eb || z === ea || z === eb;
        const corner = (x === ea || x === eb) && (z === ea || z === eb);
        if (corner) continue;
        v.set(x, ey, z, edge ? 'roof' : 'wood', tone(edge ? '#35414d' : red, x, ey, z, 0.06));
      }
    }
    for (const [cx, cz] of [
      [ea, ea],
      [ea, eb],
      [eb, ea],
      [eb, eb],
    ] as Array<[number, number]>) {
      v.set(cx, ey, cz, 'roof', tone('#35414d', cx, ey, cz, 0.05));
      v.set(cx, ey + 1, cz, 'roof', tone('#46535f', cx, ey + 1, cz, 0.05));
    }
    if (k < 2) {
      // Fill the roof interior so the upper tier sits on solid ground.
      for (let x = ea; x <= eb; x++) for (let z = ea; z <= eb; z++) v.set(x, ey + 1, z, 'roof', tone('#35414d', x, ey + 1, z, 0.05));
    }
  });
  // Final gold spire.
  for (let y = 14; y <= 20; y++) {
    const ring = y === 16 || y === 18;
    v.set(4, y, 4, 'paint', tone(C.gold, 4, y, 4, 0.05));
    if (ring) {
      v.set(3, y, 4, 'paint', tone(C.gold, 3, y, 4, 0.05));
      v.set(5, y, 4, 'paint', tone(C.gold, 5, y, 4, 0.05));
      v.set(4, y, 3, 'paint', tone(C.gold, 4, y, 3, 0.05));
      v.set(4, y, 5, 'paint', tone(C.gold, 4, y, 5, 0.05));
    }
  }
  v.set(4, 21, 4, 'glass', glassTone(C.glassWarm, 4, 21, 4));
  return finalize(
    'pagoda',
    'Pagoda',
    'building',
    'A five-tier red pagoda with cream panels, upturned dark eaves, warm windows and a gold spire.',
    0.58,
    v.cells(),
  );
}

function chapel(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 10;
  const F = D - 1;
  const white = '#efe9dc';
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (corner) v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.04));
        else if (ex && (z === 2 || z === 5 || z === 8) && y >= 2 && y <= 5) {
          const base = z === 2 ? C.glassWarm : z === 5 ? C.glassTeal : C.glassBlue;
          v.set(x, y, z, 'glass', glassTone(base, x, y, z));
        } else if (z === F && x === 3 && y <= 2) {
          v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
        } else if (z === F && x === 3 && y === 5) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else if (z === 0 && x === 3 && y >= 3 && y <= 5) {
          v.set(x, y, z, 'glass', glassTone(C.glassLight, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
        }
      }
    }
  }
  // Slate roof (ridge along z).
  gableZ(v, 0, W - 1, 0, F, 7, '#566b7d', C.concrete);
  // Porch arch and door step.
  paintBox(v, 2, 4, 3, 3, D, D, 'paint', (x, y, z) => tone(white, x, y, z, 0.035));
  v.set(2, 2, D, 'concrete', tone(C.concreteLight, 2, 2, D, 0.04));
  v.set(4, 2, D, 'concrete', tone(C.concreteLight, 4, 2, D, 0.04));
  paintBox(v, 2, 4, 0, 0, D, D, 'concrete', (x, y, z) => tone(C.concreteLight, x, y, z, 0.04));
  // Bellcote on the roof ridge near the front.
  for (const x of [2, 4]) {
    for (let y = 11; y <= 12; y++) v.set(x, y, 8, 'wood', tone(C.woodDark, x, y, 8, 0.05));
  }
  v.set(3, 11, 8, 'paint', tone(C.gold, 3, 11, 8, 0.05));
  v.set(3, 12, 8, 'paint', tone(C.gold, 3, 12, 8, 0.05));
  for (let x = 2; x <= 4; x++) v.set(x, 13, 8, 'roof', tone('#566b7d', x, 13, 8, 0.05));
  v.set(3, 14, 8, 'steel', tone(C.gold, 3, 14, 8, 0.05));
  // Small cross on the front gable apex.
  v.set(3, 11, 0, 'steel', tone(C.gold, 3, 11, 0, 0.05));
  v.set(2, 11, 0, 'steel', tone(C.gold, 2, 11, 0, 0.05));
  v.set(3, 12, 0, 'steel', tone(C.gold, 3, 12, 0, 0.05));
  return finalize(
    'chapel',
    'Chapel',
    'building',
    'A small white chapel with a steep slate roof, stained-glass windows, bellcote and gold cross.',
    0.6,
    v.cells(),
  );
}

function conservatory(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 9;
  const F = D - 1;
  for (let y = 0; y <= 5; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === F;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'brick', tone(C.brickRed, x, y, z, 0.07, 2));
        else if (ez && x >= 5 && x <= 7 && y <= 3) v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
        else if (ex || (z === 0 && x % 3 === 0) || (z === F && x % 3 === 0)) {
          v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        } else {
          v.set(x, y, z, 'glass', glassTone(y >= 4 ? C.glassLight : C.glassTeal, x, y, z));
        }
      }
    }
  }
  // Pitched glass roof with steel ribs (ridge along z).
  for (let x = 0; x < W; x++) {
    const r = Math.min(x, W - 1 - x);
    for (let z = 0; z < D; z++) {
      const rib = x % 3 === 0 || z === 0 || z === F || x === 6;
      v.set(x, 6 + r, z, rib ? 'steel' : 'glass', rib ? tone(C.steel, x, 6 + r, z, 0.05) : glassPick(x, 6 + r, z, 4));
    }
  }
  // Glazed lantern cupola and gold finial.
  for (let y = 12; y <= 13; y++) {
    for (let x = 5; x <= 7; x++) {
      for (let z = 3; z <= 5; z++) {
        const edge = x === 5 || x === 7 || z === 3 || z === 5;
        if (!edge) continue;
        if ((x === 5 || x === 7) && (z === 3 || z === 5)) v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        else v.set(x, y, z, 'glass', glassTone(C.glassLight, x, y, z));
      }
    }
  }
  for (let x = 5; x <= 7; x++) for (let z = 3; z <= 5; z++) v.set(x, 14, z, 'roof', tone(C.steelBlue, x, 14, z, 0.05));
  for (let y = 15; y <= 16; y++) v.set(6, y, 4, 'steel', tone(C.gold, 6, y, 4, 0.05));
  // Interior planting beds visible through the glass.
  for (let z = 1; z <= 7; z++) {
    for (const x of [1, 2, 10, 11]) {
      v.set(x, 1, z, 'paint', tone('#3f7b63', x, 1, z, 0.08));
      if ((x + z) % 2 === 0) v.set(x, 2, z, 'paint', tone((x + z) % 4 === 0 ? '#e9a63a' : '#4f9160', x, 2, z, 0.08));
    }
  }
  // Front entrance canopy and planters.
  for (let x = 4; x <= 8; x++) v.set(x, 4, D, 'steel', tone(C.steel, x, 4, D, 0.05));
  for (const x of [1, 2, 10, 11]) {
    v.set(x, 1, D, 'concrete', tone(C.concreteLight, x, 1, D, 0.04));
    v.set(x, 2, D, 'paint', tone('#4f9160', x, 2, D, 0.07));
  }
  return finalize(
    'conservatory',
    'Conservatory',
    'building',
    'A Victorian brick-and-iron conservatory with a glass roof, lantern cupola and planting beds.',
    0.62,
    v.cells(),
  );
}

function parkingGarage(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 11;
  const F = D - 1;
  const slab = C.concrete;
  // Four concrete decks with columns and low perimeter walls.
  for (let level = 0; level <= 2; level++) {
    const y = level * 3;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edge = x === 0 || x === W - 1 || z === 0 || z === F;
        v.set(x, y, z, 'concrete', tone(edge ? shade(slab, -0.08) : slab, x, y, z, 0.05));
      }
    }
    if (level < 3) {
      for (let x = 0; x < W; x++) {
        for (let z = 0; z < D; z++) {
          const ex = x === 0 || x === W - 1;
          const ez = z === 0 || z === F;
          if (!ex && !ez) continue;
          if (z === F && x >= 5 && x <= 8 && level === 0) continue;
          if ((ex && ez) || (z === F && x % 3 === 0) || (z === 0 && x % 3 === 0)) {
            for (let yy = y + 1; yy <= y + 2; yy++) v.set(x, yy, z, 'concrete', tone(C.concreteDark, x, yy, z, 0.05));
          } else if (y === 3 || y === 6) {
            v.set(x, y + 1, z, 'concrete', tone(C.cream, x, y + 1, z, 0.04));
            if (z === F && x % 2 === 0) v.set(x, y + 1, z, 'paint', tone(C.accent, x, y + 1, z, 0.05));
          }
        }
      }
      // Parked cars on two decks.
      if (level === 1 || level === 2) {
        for (const [cx, cz, col] of [
          [2, 2, '#d9534a'],
          [2, 6, '#e0b23e'],
          [9, 4, '#4d84b5'],
        ] as Array<[number, number, string]>) {
          paintBox(v, cx, cx + 2, y + 1, y + 1, cz, cz + 1, 'paint', (x, yy, z) => tone(col, x, yy, z, 0.05));
          if (level === 1) v.set(cx + 1, y + 2, cz, 'glass', glassTone(C.glassBlue, cx + 1, y + 2, cz));
        }
      }
    }
  }
  // Top deck slab and parapet.
  flatCap(v, 0, W - 1, 0, D - 1, 9, C.roofWarm, C.cream);
  // Stair and lift tower with a blue parking sign.
  for (let y = 0; y <= 9; y++) {
    for (let x = 11; x <= 12; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 11 || x === 12 || z === 0 || z === 2;
        if (!edge && y > 0) continue;
        if (y % 4 === 3) v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.05));
        else if (y > 0 && (x === 11 && z === 1)) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
      }
    }
  }
  // Support pillars for the sign.
  v.set(10, 10, 7, 'steel', tone(C.steelDark, 10, 10, 7, 0.05));
  v.set(12, 10, 7, 'steel', tone(C.steelDark, 12, 10, 7, 0.05));
  for (let y = 11; y <= 13; y++) {
    for (let x = 10; x <= 12; x++) v.set(x, y, 7, 'paint', tone('#2a6fb0', x, y, 7, 0.05));
  }
  for (let y = 11; y <= 13; y++) v.set(11, y, 7, 'paint', tone(C.creamLight, 11, y, 7, 0.04));
  v.set(11, 13, 7, 'paint', tone(C.creamLight, 11, 13, 7, 0.04));
  return finalize(
    'parking-garage',
    'Parking Garage',
    'building',
    'An open three-deck concrete parking garage with columns, parked cars, stair tower and blue P sign.',
    0.66,
    v.cells(),
  );
}

function officeCampus(): Blueprint {
  const v = new Vox();
  const W = 17;
  const D = 10;
  const F = D - 1;
  // Two three-storey wings (left x 0..5, right x 11..16).
  for (const [x0, x1] of [
    [0, 5],
    [11, 16],
  ] as Array<[number, number]>) {
    for (let y = 0; y <= 6; y++) {
      const fy = y % 3;
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z < D; z++) {
          const ex = x === x0 || x === x1;
          const ez = z === 0 || z === F;
          if (!ex && !ez) continue;
          if (y === 0) v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.05));
          else if (y === 6) v.set(x, y, z, 'roof', tone(C.roofWarm, x, y, z, 0.05));
          else if (fy === 0) v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
          else v.set(x, y, z, 'glass', glassPick(x, y, z, fy));
        }
      }
    }
    // Roof gardens and solar panels.
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      v.set(x, 6, 2, 'paint', tone('#4f8a5b', x, 6, 2, 0.07));
      if (x >= x0 + 1 && x <= x0 + 3) {
        v.set(x, 7, 6, 'dark', tone('#22364b', x, 7, 6, 0.05));
        v.set(x, 7, 7, 'dark', tone('#2c4a66', x, 7, 7, 0.05));
      }
    }
  }
  // Central four-storey glass tower (x 6..10, z 1..8).
  for (let y = 0; y <= 12; y++) {
    for (let x = 6; x <= 10; x++) {
      for (let z = 1; z <= 8; z++) {
        const ex = x === 6 || x === 10;
        const ez = z === 1 || z === 8;
        if (!ex && !ez) continue;
        if (y === 0) v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
        else if (y % 3 === 0) v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
        else if (ex && ez) v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.05));
        else v.set(x, y, z, 'glass', glassPick(x, y, z, y));
      }
    }
  }
  // Entrance canopy, roof cap and antenna.
  for (let x = 5; x <= 11; x++) {
    v.set(x, 3, D, 'paint', tone(C.accent, x, 3, D, 0.04));
    v.set(x, 2, D, 'steel', tone(C.steel, x, 2, D, 0.05));
  }
  for (let x = 6; x <= 10; x++) for (let z = 1; z <= 8; z++) v.set(x, 13, z, 'roof', tone(C.roof, x, 13, z, 0.05));
  for (let y = 14; y <= 16; y++) v.set(8, y, 4, 'steel', tone(C.steel, 8, y, 4, 0.05));
  v.set(8, 17, 4, 'glass', '#d9433a');
  // Plaza benches and planters in the forecourt.
  for (const x of [1, 3, 13, 15]) {
    v.set(x, 0, D, 'paint', tone('#4f8a5b', x, 0, D, 0.07));
    v.set(x, 1, D, 'paint', tone('#e08a4c', x, 1, D, 0.05));
  }
  return finalize(
    'office-campus',
    'Office Campus',
    'building',
    'A modern office campus with two glass wings, green roofs, solar panels and a tall central glass tower.',
    0.64,
    v.cells(),
  );
}

function heliosHouse(): Blueprint {
  const v = new Vox();
  const W = 13;
  const FRONT = 4;
  const worker = (x: number, baseY: number, z: number, vest: string, top: string): void => {
    v.set(x, baseY + 1, z, 'paint', vest);
    v.set(x, baseY + 2, z, 'paint', top);
  };

  // Car park apron in front of the head office.
  for (let x = 0; x < W; x++) {
    for (let z = 5; z <= 9; z++) {
      v.set(x, 0, z, 'dark', tone(z % 2 === 0 ? '#41474d' : '#3a4046', x, 0, z, 0.05));
    }
  }
  for (const x of [0, 2, 4, 6, 8, 10, 12]) {
    v.set(x, 0, 5, 'paint', tone('#d8d0bf', x, 0, 5, 0.04));
  }

  // Floor plates: ground, three upper floors and the roof. Orange front lips
  // frame each open cutaway floor so the plan is easy to read in game.
  for (const sy of [0, 3, 6, 9, 12]) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= FRONT; z++) {
        if (sy === 12) {
          v.set(x, sy, z, 'roof', tone(z === FRONT ? C.roofWarm : C.roof, x, sy, z, 0.06));
        } else if (z === FRONT && x > 0 && x < W - 1) {
          v.set(x, sy, z, 'paint', tone(C.orange, x, sy, z, 0.04));
        } else {
          v.set(x, sy, z, 'concrete', tone(C.concreteLight, x, sy, z, 0.045));
        }
      }
    }
  }

  // Back wall with glazed upper strips and a company-orange lobby panel.
  for (let y = 1; y <= 11; y++) {
    const local = y % 3;
    for (let x = 0; x < W; x++) {
      if (x === 0 || x === 4 || x === 8 || x === 12) {
        v.set(x, y, 0, 'paint', tone(local === 0 ? C.creamLight : C.cream, x, y, 0, 0.035));
      } else if (local === 0) {
        v.set(x, y, 0, 'concrete', tone(C.concreteLight, x, y, 0, 0.04));
      } else if (local === 1) {
        const lobbyLogo = y === 1 && x >= 5 && x <= 7;
        v.set(x, y, 0, 'paint', tone(lobbyLogo ? C.orange : '#efe7d6', x, y, 0, 0.04));
      } else {
        v.set(x, y, 0, 'glass', glassTone(x % 5 < 2 ? C.glassBlue : C.glassTeal, x, y, 0));
      }
    }
  }

  // Side walls and orange front columns around the cutaway floors.
  for (let y = 1; y <= 11; y++) {
    const local = y % 3;
    for (const x of [0, 12]) {
      for (let z = 1; z <= 4; z++) {
        if (z === 4) {
          v.set(x, y, z, 'paint', tone(C.orange, x, y, z, 0.04));
        } else if (local === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteLight, x, y, z, 0.04));
        } else if (local === 2) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
        } else {
          v.set(x, y, z, 'paint', tone('#efe7d6', x, y, z, 0.035));
        }
      }
    }
  }
  for (const x of [4, 8]) {
    for (let y = 1; y <= 11; y++) v.set(x, y, FRONT, 'paint', tone(C.orange, x, y, FRONT, 0.04));
  }

  // Roof parapet, plant, solar panels, antenna and the HDC roof sign.
  for (let x = 1; x <= 11; x++) v.set(x, 13, 0, 'concrete', tone(C.creamLight, x, 13, 0, 0.04));
  for (const x of [0, 12]) {
    for (let z = 0; z <= 3; z++) v.set(x, 13, z, 'concrete', tone(C.creamLight, x, 13, z, 0.04));
    v.set(x, 13, FRONT, 'paint', tone(C.orange, x, 13, FRONT, 0.04));
  }
  for (const [x, z] of [[2, 1], [2, 2], [3, 1], [3, 2]]) v.set(x, 13, z, 'steel', tone(C.steelDark, x, 13, z, 0.05));
  for (const [x, z] of [[2, 1], [2, 2], [3, 1], [3, 2]]) v.set(x, 14, z, 'steel', tone(C.steel, x, 14, z, 0.05));
  for (let x = 9; x <= 11; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 13, z, 'glass', glassTone(C.glassDark, x, 13, z));
  }
  for (let y = 13; y <= 16; y++) v.set(11, y, 3, 'steel', tone(C.steel, 11, y, 3, 0.05));
  v.set(11, 17, 3, 'paint', C.accent);
  for (const x of [1, 3, 5, 7, 9, 11]) v.set(x, 13, FRONT, 'steel', tone(C.steelDark, x, 13, FRONT, 0.05));
  const signRows: Array<[number, number[]]> = [
    [16, [1, 3, 5, 6, 10, 11]],
    [15, [1, 2, 3, 5, 7, 9]],
    [14, [1, 3, 5, 6, 10, 11]],
  ];
  for (const [y, xs] of signRows) {
    for (const x of xs) v.set(x, y, FRONT, 'paint', tone(C.accent, x, y, FRONT, 0.04));
  }

  // Floor 1: reception, crew desk, waiting bench and lobby plant.
  for (let x = 1; x <= 3; x++) v.set(x, 1, 2, 'wood', tone(C.woodDark, x, 1, 2, 0.06));
  worker(2, 0, 1, '#f5b53f', '#f7f1e3');
  for (let x = 9; x <= 11; x++) v.set(x, 1, 2, 'wood', tone(C.wood, x, 1, 2, 0.06));
  v.set(11, 1, 1, 'wood', tone(C.woodDark, 11, 1, 1, 0.06));
  v.set(11, 2, 1, 'paint', tone(C.green, 11, 2, 1, 0.06));
  worker(6, 0, 3, '#ff8a4c', '#f7f1e3');

  // Floor 2: operations bullpen with three desks, monitors and dispatch crew.
  for (const x of [1, 2, 3, 5, 6, 7, 9, 10, 11]) v.set(x, 4, 2, 'wood', tone(C.wood, x, 4, 2, 0.06));
  for (const x of [2, 6, 10]) v.set(x, 5, 2, 'dark', tone(C.charcoal, x, 5, 2, 0.05));
  worker(2, 3, 3, '#f5b53f', '#f7f1e3');
  worker(6, 3, 3, '#ff8a4c', '#f7f1e3');
  worker(10, 3, 3, '#58c7af', '#f7f1e3');
  for (const x of [1, 2]) v.set(x, 5, 1, 'glass', glassTone(C.glassLight, x, 5, 1));
  v.set(11, 4, 1, 'wood', tone(C.woodDark, 11, 4, 1, 0.06));
  v.set(11, 5, 1, 'paint', tone(C.green, 11, 5, 1, 0.06));

  // Floor 3: planning studio with a blueprint table, model tower and plan racks.
  for (let x = 5; x <= 7; x++) v.set(x, 7, 2, 'wood', tone(C.wood, x, 7, 2, 0.06));
  v.set(5, 8, 2, 'paint', tone(C.creamLight, 5, 8, 2, 0.04));
  v.set(6, 8, 2, 'glass', glassTone(C.glassBlue, 6, 8, 2));
  v.set(7, 8, 2, 'paint', tone(C.creamLight, 7, 8, 2, 0.04));
  for (const x of [3, 9]) v.set(x, 7, 2, 'dark', tone(C.charcoal, x, 7, 2, 0.05));
  worker(3, 6, 4, '#f5b53f', '#f7f1e3');
  worker(9, 6, 4, '#ff8a4c', '#f7f1e3');
  for (const x of [10, 11]) v.set(x, 7, 2, 'wood', tone(C.woodDark, x, 7, 2, 0.06));
  v.set(10, 8, 2, 'glass', glassTone(C.glassBlue, 10, 8, 2));
  v.set(11, 8, 2, 'paint', tone(C.accent, 11, 8, 2, 0.04));
  for (const x of [1, 2]) {
    v.set(x, 7, 1, 'paint', tone(C.steelBlue, x, 7, 1, 0.05));
    v.set(x, 8, 1, 'paint', tone(C.creamLight, x, 8, 1, 0.04));
  }

  // Floor 4: boardroom with long table, screen, wall art and two directors.
  for (let x = 3; x <= 8; x++) v.set(x, 10, 2, 'wood', tone(C.woodDark, x, 10, 2, 0.06));
  for (const x of [4, 6, 7]) v.set(x, 11, 2, 'paint', tone(C.creamLight, x, 11, 2, 0.04));
  worker(4, 9, 3, '#58c7af', '#f7f1e3');
  worker(7, 9, 3, '#f5b53f', '#f7f1e3');
  for (const x of [2, 9]) v.set(x, 10, 2, 'dark', tone(C.charcoal, x, 10, 2, 0.05));
  for (let x = 5; x <= 7; x++) v.set(x, 11, 1, 'glass', glassTone(C.glassLight, x, 11, 1));
  for (const x of [10, 11]) v.set(x, 11, 1, 'paint', tone(C.orange, x, 11, 1, 0.04));
  v.set(1, 10, 2, 'wood', tone(C.woodDark, 1, 10, 2, 0.06));
  v.set(1, 11, 2, 'paint', tone(C.green, 1, 11, 2, 0.06));

  // Company lorries in the front bays: a flatbed with crates and a box lorry.
  for (let x = 0; x <= 4; x++) {
    for (const z of [6, 7]) v.set(x, 1, z, 'dark', tone(C.charcoal, x, 1, z, 0.05));
  }
  for (let x = 0; x <= 2; x++) {
    for (const z of [6, 7]) v.set(x, 2, z, 'steel', tone(C.steel, x, 2, z, 0.05));
  }
  for (const z of [6, 7]) {
    v.set(3, 2, z, 'paint', tone(C.orange, 3, 2, z, 0.04));
    v.set(4, 2, z, 'glass', glassTone(C.glassBlue, 4, 2, z));
    v.set(1, 3, z, 'wood', tone(C.wood, 1, 3, z, 0.06));
  }
  v.set(2, 3, 6, 'paint', tone(C.accent, 2, 3, 6, 0.04));
  v.set(3, 3, 6, 'paint', tone(C.accent, 3, 3, 6, 0.04));

  for (let x = 5; x <= 9; x++) {
    for (const z of [8, 9]) v.set(x, 1, z, 'dark', tone(C.charcoal, x, 1, z, 0.05));
  }
  for (let x = 5; x <= 7; x++) {
    for (const y of [2, 3]) {
      for (const z of [8, 9]) {
        v.set(x, y, z, 'paint', tone(y === 2 ? C.orange : C.creamLight, x, y, z, 0.04));
      }
    }
  }
  for (const z of [8, 9]) {
    v.set(8, 2, z, 'paint', tone(C.orange, 8, 2, z, 0.04));
    v.set(9, 2, z, 'glass', glassTone(C.glassBlue, 9, 2, z));
  }
  v.set(8, 3, 8, 'paint', tone(C.accent, 8, 3, 8, 0.04));

  // Parked staff cars in teal, red, cream and blue.
  const car = (x0: number, z0: number, body: string, roof: string): void => {
    for (let x = x0; x <= x0 + 2; x++) {
      for (const z of [z0, z0 + 1]) v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.045));
    }
    for (const z of [z0, z0 + 1]) v.set(x0 + 1, 2, z, 'paint', tone(roof, x0 + 1, 2, z, 0.045));
  };
  car(7, 6, C.glassTeal, C.glassLight);
  car(10, 6, '#c9523f', C.creamLight);
  car(0, 8, C.cream, C.creamLight);
  car(10, 8, C.glassBlue, C.glassLight);

  // Yard crew, forecourt lamp and a few orange bollards.
  worker(5, 0, 5, '#f5b53f', '#f7f1e3');
  worker(11, 0, 5, '#ff8a4c', '#f7f1e3');
  for (let y = 1; y <= 3; y++) v.set(0, y, 5, 'steel', tone(C.steel, 0, y, 5, 0.05));
  v.set(0, 4, 5, 'glass', glassTone(C.glassWarm, 0, 4, 5));
  for (const x of [3, 9]) v.set(x, 1, 5, 'paint', tone(C.orange, x, 1, 5, 0.04));

  return finalize(
    'helios-house',
    'Helios House HQ',
    'building',
    'Head office of Helios Destruction Company plc: a cutaway four-storey office with open floor plans, working staff, a staff car park and the company lorry fleet.',
    0.6,
    v.cells(),
  );
}

function zacFigure(): Blueprint {
  const v = new Vox();
  const CX = 9;
  const skin = '#efc49a';
  const skinShade = '#e3b184';
  const blue = '#1d6f96';
  const blueDark = '#175d7f';
  const yellow = '#f4c72e';
  const shoe = '#262b30';
  const white = '#f7f2e6';
  const ink = '#22262a';

  // Black shoes with the toes turned out.
  paintBox(v, 2, 7, 0, 0, 1, 4, 'rubber', (x, y, z) => tone(shoe, x, y, z, 0.06));
  paintBox(v, 3, 7, 1, 1, 1, 3, 'rubber', (x, y, z) => tone(shoe, x, y, z, 0.06));
  paintBox(v, 11, 16, 0, 0, 1, 4, 'rubber', (x, y, z) => tone(shoe, x, y, z, 0.06));
  paintBox(v, 11, 15, 1, 1, 1, 3, 'rubber', (x, y, z) => tone(shoe, x, y, z, 0.06));

  // Thick trouser legs with the feet apart.
  for (let y = 2; y <= 10; y++) {
    const s = y <= 4 ? 0 : 1;
    for (let z = 1; z <= 3; z++) {
      for (let x = 3 + s; x <= 7 + s; x++) {
        const inner = x === 7 + s;
        v.set(x, y, z, 'paint', tone(inner ? blueDark : blue, x, y, z, 0.05));
      }
      for (let x = 11 - s; x <= 15 - s; x++) {
        const inner = x === 11 - s;
        v.set(x, y, z, 'paint', tone(inner ? blueDark : blue, x, y, z, 0.05));
      }
    }
  }
  for (let z = 1; z <= 3; z++) v.set(9, 10, z, 'paint', tone(blueDark, 9, 10, z, 0.05));

  // Yellow belt and blue jumpsuit torso.
  paintBox(v, 4, 14, 11, 12, 1, 3, 'paint', (x, y, z) => tone(yellow, x, y, z, 0.04));
  paintBox(v, 4, 14, 13, 21, 1, 3, 'paint', (x, y, z) => tone(blue, x, y, z, 0.04));
  paintBox(v, 7, 11, 21, 21, 1, 3, 'paint', (x, y, z) => tone(yellow, x, y, z, 0.04));
  for (let y = 13; y <= 15; y++) {
    for (let z = 1; z <= 3; z++) v.set(CX, y, z, 'paint', tone(yellow, CX, y, z, 0.04));
  }

  // ZAC name on the chest, front and back, in place of the number 33.
  const letters = [
    'XXX..X...XX',
    '..X.X.XX..',
    '.X..XXX.X..',
    'X...X.X.X..',
    'XXX.X.X..XX',
  ];
  for (let r = 0; r < letters.length; r++) {
    const y = 20 - r;
    for (let c = 0; c < letters[r].length; c++) {
      if (letters[r][c] !== 'X') continue;
      const x = 4 + c;
      for (const z of [1, 3]) v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.03));
    }
  }

  // Arms bent out to the hips, with bare hands at belt height.
  const armRows: Array<[number, number, number]> = [
    [21, 2, 3],
    [20, 1, 3],
    [19, 1, 2],
    [18, 1, 2],
    [17, 1, 2],
    [16, 2, 3],
    [15, 2, 3],
  ];
  for (const [y, a, b] of armRows) {
    for (let x = a; x <= b; x++) {
      for (let z = 1; z <= 3; z++) {
        v.set(x, y, z, 'paint', tone(blue, x, y, z, 0.05));
        v.set(18 - x, y, z, 'paint', tone(blue, 18 - x, y, z, 0.05));
      }
    }
  }
  for (let y = 13; y <= 14; y++) {
    for (const x of [2, 3, 15, 16]) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(skin, x, y, z, 0.04));
    }
  }

  // Large round head with ears and a nose.
  const skinPaint = (x: number, y: number, z: number) => tone(skin, x, y, z, 0.035);
  paintBox(v, 5, 13, 24, 31, 1, 3, 'paint', skinPaint);
  paintBox(v, 6, 12, 23, 23, 1, 3, 'paint', skinPaint);
  paintBox(v, 7, 11, 22, 22, 1, 3, 'paint', skinPaint);
  for (const y of [26, 27]) {
    v.set(4, y, 2, 'paint', tone(skin, 4, y, 2, 0.04));
    v.set(14, y, 2, 'paint', tone(skin, 14, y, 2, 0.04));
  }
  v.set(CX, 27, 4, 'paint', tone(skinShade, CX, 27, 4, 0.03));

  // Blond hair: sideburns, back, fringe and a swept-up quiff.
  const hairAt = (x: number, y: number, z: number) => v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.07));
  for (let y = 28; y <= 31; y++) {
    for (let z = 1; z <= 3; z++) {
      hairAt(5, y, z);
      hairAt(13, y, z);
    }
  }
  for (let y = 27; y <= 31; y++) {
    for (let x = 5; x <= 13; x++) hairAt(x, y, 1);
  }
  const hairTop: Array<[number, number, number]> = [
    [32, 5, 13],
    [33, 5, 12],
    [34, 6, 10],
    [35, 7, 9],
  ];
  for (const [y, a, b] of hairTop) {
    for (let x = a; x <= b; x++) {
      for (let z = 1; z <= 3; z++) hairAt(x, y, z);
    }
  }
  // A swept-up quiff that stands out in front of the forehead.
  for (let x = 6; x <= 9; x++) hairAt(x, 33, 4);
  for (let x = 7; x <= 9; x++) hairAt(x, 34, 4);

  // Face on the front: eyes, brows and a wide toothy grin.
  for (const x of [7, 11]) {
    for (const y of [28, 29]) v.set(x, y, 3, 'rubber', ink);
  }
  for (const x of [6, 7, 11, 12]) v.set(x, 31, 3, 'rubber', ink);
  for (const y of [24, 25]) {
    v.set(6, y, 3, 'rubber', ink);
    v.set(12, y, 3, 'rubber', ink);
    for (let x = 7; x <= 11; x++) v.set(x, y, 3, 'paint', white);
  }

  const bp = tagged(
    finalize(
      'zac',
      'Zac',
      'building',
      'A giant smiling child figure in a blue jumpsuit with a yellow stripe and belt. The chest reads ZAC.',
      0.72,
      v.cells(),
    ),
    'fun',
    'toy',
  );
  bp.target = 0.7;
  return bp;
}

export function buildingsExtra5(): Blueprint[] {
  return [
    zacFigure(),
    heliosHouse(),
    airportControlTower(),
    aquarium(),
    planetarium(),
    observatory(),
    grandCathedral(),
    clockTower(),
    arcade(),
    bowlingAlley(),
    carWash(),
    tollBooth(),
    boathouse(),
    hangar(),
    casino(),
    resortHotel(),
    embassy(),
    medicalCentre(),
    highSchool(),
    zooPavilion(),
    skatingRink(),
    pagoda(),
    chapel(),
    conservatory(),
    parkingGarage(),
    officeCampus(),
  ];
}

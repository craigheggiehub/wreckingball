import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassTone,
  glassPick,
  paintBox,
  paintShell,
  type Blueprint,
  type MatKey,
  type Paint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Fills a rounded disc of blocks at one height (used for domes and onion roofs). */
function disc(v: Vox, cx: number, y: number, cz: number, r: number, mat: MatKey, color: Paint): void {
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++) {
    for (let dz = -R; dz <= R; dz++) {
      if (dx * dx + dz * dz > r * r + 0.35) continue;
      const x = cx + dx;
      const z = cz + dz;
      const col = typeof color === 'function' ? color(x, y, z) : color;
      v.set(x, y, z, mat, col);
    }
  }
}

/** Small onion dome built from stacked discs, with a gold finial on top. */
function onionDome(
  v: Vox,
  cx: number,
  y0: number,
  cz: number,
  radii: number[],
  mat: MatKey,
  color: Paint,
  tip: string,
): number {
  let y = y0;
  for (const r of radii) {
    disc(v, cx, y, cz, r, mat, color);
    y++;
  }
  v.set(cx, y, cz, 'paint', tip);
  return y;
}

/** Elliptical distance used for oval footprints (the Colosseum ring). */
function ovalD(x: number, z: number, cx: number, cz: number, rx: number, rz: number): number {
  const ax = Math.abs(x - cx) / rx;
  const az = Math.abs(z - cz) / rz;
  return ax ** 2.2 + az ** 2.2;
}

/* ------------------------------------------------------------------ */
/* 1. Eiffel Tower                                                     */
/* ------------------------------------------------------------------ */

function eiffelTower(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const iron = '#7b5b3f';
  const ironDark = '#5d452f';
  const ironLight = '#a07c56';
  const deck = '#4b4037';

  // Ground apron.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.06));
    }
  }
  // Four splayed legs: 2x2 blocks at the corners, rising to the first platform.
  const legs: Array<[number, number]> = [
    [0, 0],
    [5, 0],
    [0, 3],
    [5, 3],
  ];
  for (let y = 1; y <= 6; y++) {
    for (const [lx, lz] of legs) {
      for (let dx = 0; dx <= 1; dx++) {
        for (let dz = 0; dz <= 1; dz++) {
          const x = lx + dx;
          const z = lz + dz;
          const edge = dx === 0 || dz === 0;
          v.set(
            x,
            y,
            z,
            'steel',
            tone(edge ? iron : ironDark, x, y, z, 0.08, 1),
          );
        }
      }
    }
  }
  // Decorative arches between the legs.
  for (const z of [0, 4]) {
    v.set(2, 2, z, 'steel', tone(ironDark, 2, 2, z, 0.05));
    v.set(4, 2, z, 'steel', tone(ironDark, 4, 2, z, 0.05));
    for (let x = 2; x <= 4; x++) v.set(x, 3, z, 'steel', tone(iron, x, 3, z, 0.05));
  }
  for (const x of [0, 6]) {
    v.set(x, 2, 2, 'steel', tone(ironDark, x, 2, 2, 0.05));
    v.set(x, 3, 2, 'steel', tone(iron, x, 3, 2, 0.05));
  }
  // Lattice belts around the base.
  for (const y of [4, 6]) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edge = x === 0 || x === W - 1 || z === 0 || z === D - 1;
        if (!edge) continue;
        if ((x + z) % 2 === 0) v.set(x, y, z, 'steel', tone(y === 6 ? ironLight : ironDark, x, y, z, 0.06));
      }
    }
  }

  // First platform.
  paintBox(v, 0, 6, 7, 7, 0, 4, 'steel', (x, y, z) => tone(z === 0 || z === 4 ? ironDark : deck, x, y, z, 0.05));
  for (let x = 0; x < W; x++) {
    for (const z of [0, 4]) if (x % 2 === 0) v.set(x, 8, z, 'paint', tone(C.gold, x, 8, z, 0.04));
  }
  for (let z = 0; z < D; z++) {
    for (const x of [0, 6]) if (z % 2 === 0) v.set(x, 8, z, 'paint', tone(C.gold, x, 8, z, 0.04));
  }

  // Middle shaft: tapering lattice of 5x3 rings.
  for (let y = 9; y <= 15; y++) {
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 5 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 1 || x === 5) && (z === 1 || z === 3);
        if (!corner && (x + y + z) % 3 === 0) continue;
        v.set(
          x,
          y,
          z,
          'steel',
          tone(corner ? ironDark : (x + y) % 2 === 0 ? iron : ironLight, x, y, z, 0.07),
        );
      }
    }
  }
  // Second platform.
  paintBox(v, 1, 5, 16, 16, 1, 3, 'steel', (x, y, z) => tone(z === 2 ? deck : ironDark, x, y, z, 0.05));
  paintShell(v, 1, 5, 17, 1, 3, 'paint', (x, y, z) => tone(C.creamLight, x, y, z, 0.035));

  // Upper shaft: narrow 3x3 lattice tower.
  for (let y = 18; y <= 28; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 2 || x === 4 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 2 || x === 4) && (z === 1 || z === 3);
        v.set(
          x,
          y,
          z,
          'steel',
          tone(corner ? ironDark : y % 2 === 0 ? iron : ironLight, x, y, z, 0.07),
        );
      }
    }
  }
  // Top deck, cabin and spire.
  paintBox(v, 2, 4, 29, 29, 1, 3, 'steel', (x, y, z) => tone(deck, x, y, z, 0.05));
  for (let x = 2; x <= 4; x++) v.set(x, 30, 2, 'steel', tone(x === 3 ? ironLight : ironDark, x, 30, 2, 0.05));
  v.set(3, 30, 1, 'steel', tone(ironDark, 3, 30, 1, 0.05));
  v.set(3, 30, 3, 'steel', tone(ironDark, 3, 30, 3, 0.05));
  v.set(3, 31, 2, 'glass', C.glassWarm);
  for (let y = 32; y <= 34; y++) v.set(3, y, 2, 'steel', tone(y % 2 === 0 ? ironLight : ironDark, 3, y, 2, 0.05));
  v.set(3, 35, 2, 'paint', C.accent);

  return finalize(
    'eiffel-tower',
    'Eiffel Tower',
    'building',
    'A tall iron lattice tower with four splayed legs, two viewing platforms and a pointed spire.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 2. Great Pyramid                                                    */
/* ------------------------------------------------------------------ */

function greatPyramid(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const cx = 5;
  const cz = 3;
  const sand = '#d8bf8e';
  const sandDark = '#bfa271';
  const sandLight = '#ead6a8';

  for (let y = 0; y <= 13; y++) {
    const rx = Math.max(0, 5 - Math.floor((y * 5) / 13));
    const rz = Math.max(0, 3 - Math.floor((y * 3) / 13));
    const band = y % 3 === 0;
    for (let x = cx - rx; x <= cx + rx; x++) {
      for (let z = cz - rz; z <= cz + rz; z++) {
        const edge = x === cx - rx || x === cx + rx || z === cz - rz || z === cz + rz;
        let col = tone(band ? sandLight : edge ? sandLight : sand, x, y, z, 0.07, 2);
        if (!edge && (x + z + y) % 5 === 0) col = tone(sandDark, x, y, z, 0.06, 2);
        v.set(x, y, z, 'concrete', col);
      }
    }
  }
  // Entrance on the front face with a dark doorway and a gold capstone.
  for (let y = 0; y <= 1; y++) {
    const rz = 3 - Math.floor((y * 3) / 13);
    const z = cz + rz;
    v.set(5, y, z, 'paint', tone(C.charcoal, 5, y, z, 0.04));
    v.set(4, y, z, 'concrete', tone(sandLight, 4, y, z, 0.04));
    v.set(6, y, z, 'concrete', tone(sandLight, 6, y, z, 0.04));
  }
  v.set(5, 2, cz + 3, 'glass', C.glassWarm);
  v.set(5, 13, cz, 'paint', C.gold);
  // A small stone causeway in front.
  for (let x = 3; x <= 7; x++) v.set(x, 0, 6, 'concrete', tone(sandDark, x, 0, 6, 0.06));

  return finalize(
    'great-pyramid',
    'Great Pyramid',
    'building',
    'A stepped desert pyramid of pale limestone blocks with a dark doorway and a gold capstone.',
    0.78,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 3. Roman Colosseum                                                  */
/* ------------------------------------------------------------------ */

function romanColosseum(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const cx = 5;
  const cz = 3;
  const rx = 5;
  const rz = 3;
  const stone = '#d6c6a4';
  const stoneLight = '#eee0c2';
  const stoneDark = '#b5a27f';

  // Oval ground ring and arena sand.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const d = ovalD(x, z, cx, cz, rx, rz);
      if (d <= 0.4) {
        v.set(x, 0, z, 'paint', tone(z % 2 === 0 ? '#dcc38f' : '#d2b883', x, 0, z, 0.06));
      } else if (d >= 0.58 && d <= 1.0) {
        v.set(x, 0, z, 'concrete', tone(stoneDark, x, 0, z, 0.07));
      }
    }
  }

  // Outer wall: four arcade tiers, an attic with windows and a broken cornice.
  for (let y = 1; y <= 12; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const d = ovalD(x, z, cx, cz, rx, rz);
        if (d < 0.62 || d > 1.0) continue;
        if (y === 12) {
          // Ruined top: only the left half still stands.
          if (x > 6) continue;
          v.set(x, y, z, 'concrete', tone(stoneDark, x, y, z, 0.07));
          continue;
        }
        if (y >= 1 && y <= 8) {
          const tier = Math.floor((y - 1) / 2);
          const loc = (y - 1) % 2;
          if (loc === 1) {
            v.set(x, y, z, 'paint', tone(tier === 3 ? stoneLight : stone, x, y, z, 0.05));
          } else {
            const pier = (x + z + tier) % 2 === 0;
            if (pier) v.set(x, y, z, 'concrete', tone(stoneLight, x, y, z, 0.06));
            else v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.06));
          }
          continue;
        }
        if (y === 9 || y === 10) {
          // Attic storey: solid wall with small windows.
          if (y === 9 && (x + z) % 3 === 0 && d < 0.92) {
            v.set(x, y, z, 'paint', tone(C.charcoal, x, y, z, 0.05));
          } else {
            v.set(x, y, z, 'concrete', tone(y === 10 ? stoneLight : stone, x, y, z, 0.05));
          }
          continue;
        }
        // y === 11: projecting cornice.
        v.set(x, y, z, 'paint', tone(stoneLight, x, y, z, 0.04));
      }
    }
  }

  // Stepped seating inside the bowl.
  for (let y = 1; y <= 3; y++) {
    const lo = 0.36 + (y - 1) * 0.08;
    const hi = lo + 0.085;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const d = ovalD(x, z, cx, cz, rx, rz);
        if (d < lo || d > hi) continue;
        v.set(
          x,
          y,
          z,
          'concrete',
          tone(y % 2 === 0 ? stone : stoneLight, x, y, z, 0.07),
        );
      }
    }
  }

  const bp = finalize(
    'roman-colosseum',
    'Roman Colosseum',
    'building',
    'An oval stone amphitheatre with open arch tiers, stepped seating and a partly ruined top wall.',
    0.74,
    v.cells(),
  );
  bp.target = 0.35;
  return bp;
}

/* ------------------------------------------------------------------ */
/* 4. Leaning Tower of Pisa                                            */
/* ------------------------------------------------------------------ */

function leaningTowerOfPisa(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const marble = C.creamLight;
  const marbleDim = C.cream;
  const stone = C.concreteLight;

  // Ground plinth.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      v.set(x, 0, z, 'concrete', tone(C.concrete, x, 0, z, 0.06));
    }
  }

  // Ground storey: blind arcade, 5x5 at x=2..6.
  for (let y = 1; y <= 4; y++) {
    for (let x = 2; x <= 6; x++) {
      for (let z = 0; z <= 4; z++) {
        const edge = x === 2 || x === 6 || z === 0 || z === 4;
        if (!edge) continue;
        if (y === 1 || y === 4) {
          v.set(x, y, z, 'paint', tone(y === 4 ? marble : marbleDim, x, y, z, 0.035));
        } else {
          const column = (x === 2 || x === 6) && (z === 0 || z === 2 || z === 4);
          const column2 = (z === 0 || z === 4) && (x === 2 || x === 4 || x === 6);
          v.set(
            x,
            y,
            z,
            'concrete',
            tone(column || column2 ? stone : marbleDim, x, y, z, 0.06),
          );
        }
      }
    }
  }
  // Front door.
  for (let y = 1; y <= 2; y++) v.set(4, y, 4, 'glass', glassTone(y === 1 ? C.glassDark : C.glassWarm, 4, y, 4));

  // Six open arcade galleries, each shifted one step further into the lean.
  for (let t = 0; t < 6; t++) {
    const y0 = 5 + t * 4;
    const lean = Math.round((t * 2) / 5);
    const x0 = 2 - lean;
    const x1 = x0 + 4;
    for (let y = y0; y <= y0 + 3; y++) {
      const loc = y - y0;
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= 4; z++) {
          const edge = x === x0 || x === x1 || z === 0 || z === 4;
          if (!edge) continue;
          const corner = (x === x0 || x === x1) && (z === 0 || z === 4);
          if (loc === 0 || loc === 3) {
            // Gallery cornice ring.
            v.set(x, y, z, 'paint', tone(loc === 3 ? marbleDim : marble, x, y, z, 0.035));
          } else {
            // Outer colonnade with gaps, and a glazed inner wall behind it.
            const along = z === 0 || z === 4 ? x - x0 : z;
            if (corner || along % 2 === 0) {
              v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.06));
            } else if (x === x0 + 1 || x === x1 - 1 || z === 1 || z === 3) {
              // Inner wall one cell back from the columns.
              const innerX = x === x0 ? x0 + 1 : x === x1 ? x1 - 1 : x;
              const innerZ = z === 0 ? 1 : z === 4 ? 3 : z;
              v.set(
                innerX,
                y,
                innerZ,
                'glass',
                glassPick(innerX, y, innerZ, 30 + t),
              );
            }
          }
        }
      }
    }
    // Inner chamber floors.
    paintBox(v, x0 + 1, x1 - 1, y0, y0, 1, 3, 'concrete', (x, y, z) => tone(C.concrete, x, y, z, 0.05));
  }

  // Bell chamber: narrower 3x3 colonnade at the top of the lean.
  for (let y = 25; y <= 28; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 3 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 1 || x === 3) && (z === 1 || z === 3);
        if (corner) v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.06));
        else if (y === 25 || y === 28) v.set(x, y, z, 'paint', tone(marble, x, y, z, 0.035));
        else if (x === 2 && z === 2) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
      }
    }
  }
  // Bell hanging in the chamber.
  for (let y = 25; y <= 28; y++) v.set(2, y, 2, 'paint', y === 25 || y === 28 ? C.gold : marbleDim);
  paintBox(v, 1, 3, 29, 29, 1, 3, 'paint', (x, y, z) => tone(marble, x, y, z, 0.035));
  // Stepped roof and cross.
  for (let x = 1; x <= 3; x++) v.set(x, 30, 2, 'roof', tone(C.roofWarm, x, 30, 2, 0.05));
  v.set(2, 30, 1, 'roof', tone(C.roofWarm, 2, 30, 1, 0.05));
  v.set(2, 30, 3, 'roof', tone(C.roofWarm, 2, 30, 3, 0.05));
  for (let x = 1; x <= 3; x++) v.set(x, 31, 2, 'roof', tone(C.roofWarm, x, 31, 2, 0.05));
  v.set(2, 32, 2, 'paint', C.gold);
  v.set(2, 33, 2, 'steel', C.steelDark);

  return finalize(
    'leaning-tower-of-pisa',
    'Leaning Tower of Pisa',
    'building',
    'A white marble bell tower with stacked open arcades that leans to one side.',
    0.7,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 5. Taj Mahal                                                        */
/* ------------------------------------------------------------------ */

function tajMahal(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const white = '#f1ece0';
  const whiteShade = '#e3dccb';
  const trim = '#c9a35a';
  const recess = '#39454c';

  // Marble terrace with a long reflecting pool along the front edge.
  paintBox(v, 0, 10, 0, 0, 0, 6, 'paint', (x, y, z) => tone(z <= 5 ? (x + z) % 2 === 0 ? white : whiteShade : C.cream, x, y, z, 0.035));
  for (let x = 3; x <= 7; x++) {
    v.set(x, 0, 6, 'glass', glassTone(x % 2 === 0 ? C.glassLight : C.glassTeal, x, 0, 6));
  }
  for (const x of [2, 8]) v.set(x, 0, 6, 'paint', tone(whiteShade, x, 0, 6, 0.04));

  // Main mausoleum block: 7x5, eight blocks tall, with corner pilasters.
  for (let y = 1; y <= 8; y++) {
    for (let x = 2; x <= 8; x++) {
      for (let z = 1; z <= 5; z++) {
        const edge = x === 2 || x === 8 || z === 1 || z === 5;
        if (!edge) continue;
        const corner = (x === 2 || x === 8) && (z === 1 || z === 5);
        let mat: MatKey = 'paint';
        let col = tone(y % 4 === 0 ? whiteShade : white, x, y, z, 0.035);
        if (corner) col = tone(C.creamLight, x, y, z, 0.03);
        if (z === 5 && x >= 4 && x <= 6 && y <= 5) {
          mat = 'paint';
          col = tone(recess, x, y, z, 0.05);
        }
        if (z === 5 && x === 5 && y <= 2) {
          mat = 'glass';
          col = y === 2 ? C.glassWarm : C.glassDark;
        }
        if (y === 5 && z === 5 && x === 4) col = tone(C.glassWarm, x, y, z, 0.03);
        // Side arched niches.
        if ((x === 2 || x === 8) && z === 3 && y >= 3 && y <= 5) {
          mat = 'paint';
          col = tone(recess, x, y, z, 0.05);
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Iwan frame and roof cornice.
  for (let y = 1; y <= 6; y++) {
    v.set(3, y, 5, 'paint', tone(trim, 3, y, 5, 0.04));
    v.set(7, y, 5, 'paint', tone(trim, 7, y, 5, 0.04));
  }
  for (let x = 3; x <= 7; x++) v.set(x, 6, 5, 'paint', tone(trim, x, 6, 5, 0.04));
  paintBox(v, 2, 8, 9, 9, 1, 5, 'paint', (x, y, z) => tone(x === 2 || x === 8 || z === 1 || z === 5 ? whiteShade : white, x, y, z, 0.03));

  // Central drum and onion dome.
  for (let y = 10; y <= 11; y++) disc(v, 5, y, 3, 1.7, 'paint', (x, y2, z) => tone(y2 === 10 ? whiteShade : white, x, y2, z, 0.03));
  onionDome(v, 5, 12, 3, [1.9, 2.2, 2.1, 1.5, 0.8], 'paint', (x, y, z) => tone(y === 14 ? whiteShade : white, x, y, z, 0.03), C.gold);

  // Two small side domes on the roof.
  for (const cx of [3, 7]) {
    disc(v, cx, 10, 3, 0.9, 'paint', (x, y, z) => tone(whiteShade, x, y, z, 0.03));
    onionDome(v, cx, 11, 3, [1.2, 0.9], 'paint', (x, y, z) => tone(white, x, y, z, 0.03), C.gold);
  }

  // Four slender corner minarets.
  for (const [mx, mz] of [[0, 0], [10, 0], [0, 6], [10, 6]] as Array<[number, number]>) {
    for (let y = 0; y <= 12; y++) {
      const band = y === 3 || y === 6 || y === 9;
      v.set(mx, y, mz, 'paint', tone(band ? C.cream : y % 2 === 0 ? white : whiteShade, mx, y, mz, 0.035));
    }
    v.set(mx, 13, mz, 'paint', tone(white, mx, 13, mz, 0.03));
    v.set(mx, 14, mz, 'paint', C.gold);
  }

  const bp = finalize(
    'taj-mahal',
    'Taj Mahal',
    'building',
    'A white marble domed tomb with a tall central onion dome, a front reflecting pool and four corner minarets.',
    0.74,
    v.cells(),
  );
  bp.target = 0.45;
  return bp;
}

/* ------------------------------------------------------------------ */
/* 6. Big Ben                                                          */
/* ------------------------------------------------------------------ */

function bigBen(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const stone = '#c9a86a';
  const stoneLight = '#e3c98f';
  const stoneDark = '#99794a';
  const slate = '#3d4b57';

  // Plinth and the Houses of Parliament wing on the left.
  paintBox(v, 1, 5, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.05));
  for (let y = 1; y <= 8; y++) {
    for (let x = 0; x <= 1; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 0 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = x === 0 && (z === 1 || z === 3);
        if (!corner && y >= 2 && y <= 5 && ((x === 0 && z === 2) || (x === 1 && (z === 1 || z === 3)))) {
          v.set(x, y, z, 'glass', glassTone((x + z + y) % 2 === 0 ? C.glassWarm : C.glassDark, x, y, z));
        } else {
          v.set(x, y, z, 'concrete', tone(corner ? stoneDark : y % 4 === 0 ? stoneLight : stone, x, y, z, 0.05));
        }
      }
    }
  }
  // Steep wing roof.
  for (let x = 0; x <= 1; x++) {
    v.set(x, 9, 2, 'roof', tone(slate, x, 9, 2, 0.06));
    v.set(x, 10, 2, 'roof', tone(slate, x, 10, 2, 0.06));
  }
  v.set(1, 11, 2, 'steel', C.steelDark);

  // Main tower shaft: 3x3 at x=2..4, z=1..3.
  for (let y = 0; y <= 23; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 2 || x === 4 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 2 || x === 4) && (z === 1 || z === 3);
        let mat: MatKey = 'concrete';
        let col = tone(y % 4 === 0 ? stoneLight : (x === 3 || z === 2) && y % 4 === 2 ? stoneLight : stone, x, y, z, 0.05);
        if (corner) col = tone(stoneDark, x, y, z, 0.05);
        else if (y % 4 === 2 && ((z === 1 || z === 3) && x === 3)) {
          mat = 'glass';
          col = glassTone(C.glassDark, x, y, z);
        } else if (y % 4 === 2 && (x === 2 || x === 4) && z === 2) {
          mat = 'glass';
          col = glassTone(C.glassDark, x, y, z);
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Gold trim band below the clock stage.
  paintBox(v, 1, 5, 24, 24, 0, 4, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.05));
  for (let x = 2; x <= 4; x++) {
    for (const z of [0, 4]) if (x % 2 === 0) v.set(x, 24, z, 'paint', tone(C.gold, x, 24, z, 0.04));
  }

  // Clock stage: 5x5 at x=1..5, z=0..4, y=25..29.
  for (let y = 25; y <= 29; y++) {
    for (let x = 1; x <= 5; x++) {
      for (let z = 0; z <= 4; z++) {
        const edge = x === 1 || x === 5 || z === 0 || z === 4;
        if (!edge) continue;
        const corner = (x === 1 || x === 5) && (z === 0 || z === 4);
        let col = tone(corner ? stoneDark : y === 29 ? stoneLight : stone, x, y, z, 0.05);
        // Clock dials on all four faces, y=26..28.
        if (y >= 26 && y <= 28) {
          const onFront = z === 4 && x >= 2 && x <= 4;
          const onBack = z === 0 && x >= 2 && x <= 4;
          const onLeft = x === 1 && z >= 1 && z <= 3;
          const onRight = x === 5 && z >= 1 && z <= 3;
          if (onFront || onBack || onLeft || onRight) {
            const along = onFront || onBack ? x - 3 : z - 2;
            const row = y - 27;
            if (Math.abs(along) + Math.abs(row) === 0) {
              col = C.charcoal;
            } else if (Math.abs(along) + Math.abs(row) === 1) {
              col = glassTone(C.glassWarm, x, y, z);
            } else {
              col = tone(C.creamLight, x, y, z, 0.02);
            }
          }
        }
        v.set(x, y, z, 'concrete', col);
      }
    }
  }
  // Belfry openings and roof cornice.
  paintBox(v, 2, 4, 30, 31, 1, 3, 'concrete', (x, y, z) => tone(y === 31 ? stoneLight : stoneDark, x, y, z, 0.05));
  for (const [ox, oz] of [[3, 1], [3, 3], [2, 2], [4, 2]] as Array<[number, number]>) {
    v.set(ox, 30, oz, 'glass', glassTone(C.glassDark, ox, 30, oz));
    v.set(ox, 31, oz, 'glass', glassTone(C.glassDark, ox, 31, oz));
  }
  paintBox(v, 1, 5, 32, 32, 0, 4, 'concrete', (x, y, z) => tone(stoneLight, x, y, z, 0.04));

  // Steep slate spire.
  for (let x = 2; x <= 4; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 33, z, 'roof', tone(slate, x, 33, z, 0.06));
  }
  v.set(2, 34, 2, 'roof', tone(slate, 2, 34, 2, 0.06));
  v.set(4, 34, 2, 'roof', tone(slate, 4, 34, 2, 0.06));
  v.set(3, 34, 1, 'roof', tone(slate, 3, 34, 1, 0.06));
  v.set(3, 34, 3, 'roof', tone(slate, 3, 34, 3, 0.06));
  v.set(3, 34, 2, 'roof', tone(slate, 3, 34, 2, 0.06));
  v.set(3, 35, 2, 'roof', tone(shade(slate, 0.08), 3, 35, 2, 0.06));
  v.set(3, 36, 2, 'steel', C.steelDark);
  v.set(3, 37, 2, 'paint', C.gold);

  return finalize(
    'big-ben',
    'Big Ben',
    'building',
    'A golden Gothic clock tower with four lit clock dials, a steep slate spire and a Parliament wing.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 7. Empire State Building                                            */
/* ------------------------------------------------------------------ */

function empireState(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const stone = '#d6c8ae';
  const stoneLight = '#ebe0c8';
  const stoneDark = '#b3a486';
  const steel = C.steelBlue;
  const steelDark = C.steelDark;

  // Podium and entrance canopy.
  paintBox(v, 0, 6, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(z === 4 && x === 3 ? C.charcoal : stoneDark, x, y, z, 0.05));
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 4; z++) {
      const edge = x === 0 || x === 6 || z === 0 || z === 4;
      if (!edge) continue;
      const corner = (x === 0 || x === 6) && (z === 0 || z === 4);
      if (!corner && z === 4 && (x === 1 || x === 2 || x === 4 || x === 5)) {
        v.set(x, 1, z, 'glass', glassTone(x < 3 ? C.glassWarm : C.glassBlue, x, 1, z));
      } else if (!corner && z === 4 && x === 3) {
        v.set(x, 1, z, 'glass', C.glassDark);
      } else {
        v.set(x, 1, z, 'concrete', tone(corner ? stoneDark : stone, x, 1, z, 0.05));
      }
    }
  }
  paintBox(v, 1, 5, 2, 4, 1, 3, 'concrete', (x, y, z) => {
    const edge = x === 1 || x === 5 || z === 1 || z === 3;
    const corner = (x === 1 || x === 5) && (z === 1 || z === 3);
    if (!edge) return tone(stoneDark, x, y, z, 0.05);
    if (y === 4) return tone(stoneLight, x, y, z, 0.04);
    if (y === 2 && ((z === 1 || z === 3) && (x === 2 || x === 4))) return glassTone(C.glassWarm, x, y, z);
    return tone(corner ? stoneDark : stone, x, y, z, 0.05);
  });

  // Main shaft: 5x3 art deco tower with vertical window strips.
  for (let y = 5; y <= 19; y++) {
    const loc = (y - 5) % 3;
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 5 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 1 || x === 5) && (z === 1 || z === 3);
        let mat: MatKey = 'concrete';
        let col = tone(corner ? stoneDark : stone, x, y, z, 0.05);
        if (loc === 0) {
          col = tone(stoneLight, x, y, z, 0.04);
        } else if (corner) {
          col = tone(stoneDark, x, y, z, 0.05);
        } else if ((z === 1 || z === 3) && (x === 2 || x === 4)) {
          mat = 'glass';
          col = glassTone(y % 6 < 3 ? C.glassBlue : C.glassTeal, x, y, z);
        } else if ((x === 1 || x === 5) && z === 2) {
          mat = 'glass';
          col = glassTone(C.glassBlue, x, y, z);
        } else {
          col = tone(x === 3 && z !== 2 ? stone : stoneLight, x, y, z, 0.05);
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  for (const fy of [8, 11, 14, 17]) {
    for (const fz of [2]) v.set(3, fy, fz, 'concrete', tone(stoneDark, 3, fy, fz, 0.05));
    v.set(2, fy, 2, 'concrete', tone(stoneDark, 2, fy, 2, 0.05));
    v.set(4, fy, 2, 'concrete', tone(stoneDark, 4, fy, 2, 0.05));
  }

  // First setback: 3x3 at x=2..4, z=1..3.
  for (let y = 20; y <= 24; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 2 || x === 4 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 2 || x === 4) && (z === 1 || z === 3);
        let mat: MatKey = 'concrete';
        let col = tone(corner ? stoneDark : stone, x, y, z, 0.05);
        if (y === 24) col = tone(stoneLight, x, y, z, 0.04);
        else if (!corner && y % 3 !== 0) {
          mat = 'glass';
          col = glassTone(y % 2 === 0 ? C.glassTeal : C.glassBlue, x, y, z);
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  v.set(3, 22, 2, 'concrete', tone(stoneDark, 3, 22, 2, 0.05));

  // Second setback: a slim 3x1 blade at z=2.
  for (let y = 25; y <= 28; y++) {
    for (let x = 2; x <= 4; x++) {
      if (x === 3 && y % 2 === 0) {
        v.set(x, y, 2, 'glass', glassTone(C.glassLight, x, y, 2));
      } else {
        v.set(x, y, 2, 'concrete', tone(x === 3 ? steel : stoneLight, x, y, 2, 0.05));
      }
    }
  }

  // Crown and mast.
  v.set(2, 29, 2, 'steel', tone(steel, 2, 29, 2, 0.05));
  v.set(3, 29, 2, 'glass', glassTone(C.glassLight, 3, 29, 2));
  v.set(4, 29, 2, 'steel', tone(steel, 4, 29, 2, 0.05));
  v.set(3, 30, 2, 'steel', tone(steelDark, 3, 30, 2, 0.05));
  v.set(3, 31, 2, 'steel', tone(steel, 3, 31, 2, 0.05));
  for (let y = 32; y <= 35; y++) v.set(3, y, 2, 'steel', tone(y % 2 === 0 ? steelDark : steel, 3, y, 2, 0.04));
  v.set(3, 36, 2, 'paint', C.accent);
  v.set(3, 37, 2, 'steel', tone(steelDark, 3, 37, 2, 0.04));

  return finalize(
    'empire-state',
    'Empire State Building',
    'building',
    'A stepped Art Deco stone skyscraper with a tall windowed shaft, a tiered crown and a slim mast.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 8. Burj Khalifa                                                     */
/* ------------------------------------------------------------------ */

function burjKhalifa(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const glassA = C.glassBlue;
  const glassB = C.glassTeal;
  const glassC = C.glassLight;
  const fin = C.steel;
  const finDark = C.steelDark;

  // Podium: wide glazed base with a stepped upper terrace.
  paintBox(v, 0, 6, 0, 0, 0, 4, 'steel', (x, y, z) => tone(z === 0 || z === 4 ? finDark : fin, x, y, z, 0.05));
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 4; z++) {
        const edge = x === 0 || x === 6 || z === 0 || z === 4;
        if (!edge) continue;
        const corner = (x === 0 || x === 6) && (z === 0 || z === 4);
        if (y === 3) {
          v.set(x, y, z, 'steel', tone(fin, x, y, z, 0.05));
        } else if (corner) {
          v.set(x, y, z, 'steel', tone(finDark, x, y, z, 0.05));
        } else if (y === 2 && z === 4 && x === 3) {
          v.set(x, y, z, 'glass', C.glassWarm);
        } else {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 8));
        }
      }
    }
  }

  // Lower main section: 5x3 glazed shell, y=4..9.
  for (let y = 4; y <= 9; y++) {
    const band = y % 3 === 0;
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 5 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 1 || x === 5) && (z === 1 || z === 3);
        if (corner) v.set(x, y, z, 'steel', tone(y % 2 === 0 ? finDark : fin, x, y, z, 0.05));
        else if (band) v.set(x, y, z, 'steel', tone(fin, x, y, z, 0.05));
        else v.set(x, y, z, 'glass', glassPick(x, y, z, 20 + y));
      }
    }
  }
  paintBox(v, 2, 4, 7, 7, 2, 2, 'steel', (x, y, z) => tone(finDark, x, y, z, 0.05));

  // Middle section: 3x3 shell, y=10..16.
  for (let y = 10; y <= 16; y++) {
    const band = y % 3 === 0;
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 2 || x === 4 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 2 || x === 4) && (z === 1 || z === 3);
        if (corner) v.set(x, y, z, 'steel', tone(finDark, x, y, z, 0.05));
        else if (band) v.set(x, y, z, 'steel', tone(fin, x, y, z, 0.05));
        else v.set(x, y, z, 'glass', glassTone(y % 2 === 0 ? glassA : glassB, x, y, z));
      }
    }
  }
  v.set(3, 13, 2, 'steel', tone(finDark, 3, 13, 2, 0.05));

  // Upper blade: 3x1, y=17..23.
  for (let y = 17; y <= 23; y++) {
    for (let x = 2; x <= 4; x++) {
      if (x === 3) {
        if (y % 2 === 0) v.set(x, y, 2, 'glass', glassTone(glassB, x, y, 2));
        else v.set(x, y, 2, 'steel', tone(fin, x, y, 2, 0.05));
      } else {
        v.set(x, y, 2, 'steel', tone(finDark, x, y, 2, 0.05));
      }
    }
  }

  // Needle section and spire.
  for (let y = 24; y <= 29; y++) {
    v.set(3, y, 2, y % 2 === 0 ? 'steel' : 'glass', y % 2 === 0 ? tone(fin, 3, y, 2, 0.05) : glassTone(glassC, 3, y, 2));
  }
  for (let y = 30; y <= 37; y++) {
    v.set(3, y, 2, 'steel', tone(y % 3 === 0 ? fin : finDark, 3, y, 2, 0.05));
  }
  v.set(3, 38, 2, 'steel', tone(fin, 3, 38, 2, 0.04));
  v.set(3, 39, 2, 'steel', tone(finDark, 3, 39, 2, 0.04));
  v.set(3, 40, 2, 'paint', C.accent);

  const bp = finalize(
    'burj-khalifa',
    'Burj Khalifa',
    'building',
    'A slender stepped glass tower with steel fins and a long needle spire.',
    0.7,
    v.cells(),
  );
  bp.target = 0.5;
  return bp;
}

/* ------------------------------------------------------------------ */
/* 9. Sydney Opera House                                              */
/* ------------------------------------------------------------------ */

function sydneyOperaHouse(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const shell = '#f4efe4';
  const shellDim = '#dfd8c8';
  const stone = '#c8b99a';

  // Podium: sandstone base, glazed foyer level and pale terrace.
  paintBox(v, 0, 10, 0, 0, 0, 6, 'concrete', (x, y, z) => tone((x + z) % 3 === 0 ? stone : C.sand, x, y, z, 0.06));
  for (let x = 1; x <= 9; x++) {
    for (let z = 1; z <= 5; z++) {
      const edge = x === 1 || x === 9 || z === 1 || z === 5;
      if (!edge) continue;
      const corner = (x === 1 || x === 9) && (z === 1 || z === 5);
      if (corner) v.set(x, 1, z, 'concrete', tone(stone, x, 1, z, 0.05));
      else if (z === 5 || z === 1) v.set(x, 1, z, 'glass', glassTone(x % 2 === 0 ? C.glassWarm : C.glassBlue, x, 1, z));
      else v.set(x, 1, z, 'paint', tone(shellDim, x, 1, z, 0.04));
    }
  }
  paintBox(v, 1, 9, 2, 2, 1, 5, 'concrete', (x, y, z) => tone(C.concreteLight, x, y, z, 0.05));
  // Broad entrance steps on the front edge.
  for (let x = 3; x <= 7; x++) {
    v.set(x, 1, 6, 'concrete', tone(C.concreteLight, x, 1, 6, 0.05));
  }

  // One white sail: a curved roof cap over glazed end walls.
  const sail = (x0: number, z0: number, z1: number, baseY: number, heights: number[]): void => {
    heights.forEach((h, i) => {
      const x = x0 + i;
      const top = baseY + h;
      for (let z = z0; z <= z1; z++) {
        v.set(x, top, z, 'paint', tone(shell, x, top, z, 0.03));
        v.set(x, top - 1, z, 'paint', tone(shellDim, x, top - 1, z, 0.03));
      }
      for (const z of [z0, z1]) {
        for (let y = baseY; y <= top - 2; y++) {
          const col = y >= top - 4 ? C.glassWarm : y % 2 === 0 ? C.glassBlue : C.glassTeal;
          v.set(x, y, z, 'glass', glassTone(col, x, y, z));
        }
      }
    });
    // Solid ribs at both ends of the shell.
    for (const end of [0, heights.length - 1]) {
      const x = x0 + end;
      const top = baseY + heights[end];
      for (let y = top - 2; y <= top; y++) {
        for (let z = z0; z <= z1; z++) {
          if (y >= baseY) v.set(x, y, z, 'paint', tone(shellDim, x, y, z, 0.03));
        }
      }
    }
  };

  // Main hall (left) and smaller hall (right), with a low rear shell.
  sail(1, 1, 4, 3, [3, 6, 8, 9, 7]);
  sail(6, 2, 5, 3, [4, 6, 8, 6]);
  sail(6, 1, 2, 3, [2, 4, 5, 3]);

  const bp = finalize(
    'sydney-opera-house',
    'Sydney Opera House',
    'building',
    'A waterfront concert hall with overlapping white sail roofs on a sandstone podium.',
    0.74,
    v.cells(),
  );
  bp.target = 0.45;
  return bp;
}

/* ------------------------------------------------------------------ */
/* 10. Parthenon                                                       */
/* ------------------------------------------------------------------ */

function parthenon(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 6;
  const marble = C.creamLight;
  const marbleDim = C.cream;
  const stone = C.concreteLight;
  const friezeBlue = '#7d9ab5';
  const roofTint = C.terracotta;

  // Stepped stone base (crepidoma).
  paintBox(v, 0, 10, 0, 0, 0, 5, 'concrete', (x, y, z) => tone(C.concrete, x, y, z, 0.06));
  paintBox(v, 1, 9, 1, 1, 1, 4, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));

  // Peristyle columns (x=1..9, z=1..4), standing on y=2..7.
  const columnXs = [1, 3, 5, 7, 9];
  const columnZs = [1, 4];
  const columns: Array<[number, number]> = [];
  for (const x of columnXs) for (const z of columnZs) columns.push([x, z]);
  for (const z of [2, 3]) {
    columns.push([1, z]);
    columns.push([9, z]);
  }
  for (const [x, z] of columns) {
    for (let y = 2; y <= 7; y++) {
      const flute = (x + z + y) % 4 === 0;
      v.set(x, y, z, 'concrete', tone(flute ? marbleDim : marble, x, y, z, 0.05));
    }
    v.set(x, 8, z, 'concrete', tone(stone, x, 8, z, 0.04));
  }

  // Inner cella walls with a doorway on the front.
  for (let y = 2; y <= 7; y++) {
    for (let x = 3; x <= 7; x++) {
      for (let z = 2; z <= 3; z++) {
        const edge = x === 3 || x === 7 || z === 2 || z === 3;
        if (!edge) continue;
        if (z === 3 && x === 5 && y <= 4) {
          v.set(x, y, z, 'glass', y === 3 ? C.glassDark : C.glassWarm);
        } else {
          v.set(x, y, z, 'concrete', tone(y % 3 === 0 ? marbleDim : marble, x, y, z, 0.04));
        }
      }
    }
  }

  // Entablature: architrave, blue-trimmed frieze and cornice.
  paintBox(v, 1, 9, 8, 8, 1, 4, 'concrete', (x, y, z) => tone(marble, x, y, z, 0.04));
  paintBox(v, 1, 9, 9, 9, 1, 4, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? friezeBlue : marble, x, y, z, 0.04));
  paintBox(v, 1, 9, 10, 10, 1, 4, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.04));

  // Stepped terracotta roof with pale pediments.
  const roofLayers: Array<[number, number, number]> = [
    [11, 1, 9],
    [12, 2, 8],
    [13, 3, 7],
    [14, 4, 6],
  ];
  for (const [y, x0, x1] of roofLayers) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 1; z <= 4; z++) {
        const edge = z === 1 || z === 4;
        if (y === 11 && edge) {
          v.set(x, y, z, 'concrete', tone(marble, x, y, z, 0.03));
        } else {
          v.set(x, y, z, 'roof', tone(roofTint, x, y, z, 0.07));
        }
      }
    }
  }
  // Small gold acroterion at the roof peak.
  v.set(5, 15, 2, 'paint', C.gold);
  v.set(5, 15, 3, 'paint', C.gold);

  return finalize(
    'parthenon',
    'Parthenon',
    'building',
    'A marble Greek temple with a ring of columns, a blue-trimmed frieze and a stepped terracotta roof.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 11. Statue of Liberty                                               */
/* ------------------------------------------------------------------ */

function statueOfLiberty(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const copper = '#4f9b86';
  const copperDark = '#3d7d6e';
  const copperLight = '#63b09b';
  const stone = '#cdbf9f';
  const stoneLight = '#e3d7ba';
  const stoneDark = '#a4977b';
  const tablet = '#9aa88f';

  // Star fort base and pedestal.
  paintBox(v, 1, 5, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  for (let y = 1; y <= 5; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 2 || x === 4 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 2 || x === 4) && (z === 1 || z === 3);
        let mat: MatKey = corner ? 'concrete' : 'paint';
        let col = tone(y === 1 || y === 5 ? stoneLight : stone, x, y, z, 0.05);
        if (z === 3 && x === 3 && y >= 2 && y <= 4) {
          mat = 'glass';
          col = glassTone(y === 2 ? C.glassDark : C.glassWarm, x, y, z);
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Pedestal balcony.
  paintBox(v, 2, 4, 6, 6, 1, 3, 'concrete', (x, y, z) => tone(C.creamLight, x, y, z, 0.04));

  // Robe (y=7..14), torso (y=15..18) and shoulders.
  for (let y = 7; y <= 14; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const pick = (x + y + z) % 3;
        const base = pick === 0 ? copperDark : pick === 1 ? copper : copperLight;
        v.set(x, y, z, 'paint', tone(base, x, y, z, 0.06));
      }
    }
  }
  for (let y = 15; y <= 16; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        const pick = (x + y + z) % 2;
        v.set(x, y, z, 'paint', tone(pick === 0 ? copper : copperDark, x, y, z, 0.06));
      }
    }
  }
  for (let y = 17; y <= 18; y++) {
    for (let x = 2; x <= 4; x++) v.set(x, y, 2, 'paint', tone(y % 2 === 0 ? copper : copperDark, x, y, 2, 0.06));
  }

  // Neck, head and crown rays.
  v.set(3, 19, 2, 'paint', tone(copperDark, 3, 19, 2, 0.05));
  v.set(3, 20, 2, 'paint', tone(copper, 3, 20, 2, 0.05));
  v.set(3, 21, 2, 'paint', tone(copperLight, 3, 21, 2, 0.05));
  for (const [cx, cz] of [[2, 2], [4, 2], [3, 1], [3, 3], [3, 2]] as Array<[number, number]>) {
    v.set(cx, 22, cz, 'paint', tone(copperDark, cx, 22, cz, 0.05));
    v.set(cx, 23, cz, 'paint', tone(copperLight, cx, 23, cz, 0.05));
  }

  // Raised right arm with torch and flame.
  for (let y = 15; y <= 24; y++) {
    v.set(1, y, 2, 'paint', tone(y % 2 === 0 ? copper : copperDark, 1, y, 2, 0.06));
  }
  v.set(1, 25, 2, 'steel', C.steelDark);
  for (const z of [1, 2, 3]) v.set(1, 26, z, 'paint', tone(C.gold, 1, 26, z, 0.04));
  v.set(1, 27, 2, 'glass', C.glassWarm);
  v.set(1, 28, 2, 'glass', glassTone(C.glassWarm, 1, 28, 2));
  v.set(1, 29, 2, 'paint', C.orange);

  // Left arm and tablet.
  v.set(5, 15, 2, 'paint', tone(copperDark, 5, 15, 2, 0.05));
  for (let y = 16; y <= 19; y++) v.set(5, y, 2, 'paint', tone(tablet, 5, y, 2, 0.05));
  v.set(5, 20, 2, 'paint', tone(copper, 5, 20, 2, 0.05));

  return finalize(
    'statue-of-liberty',
    'Statue of Liberty',
    'building',
    'A copper-green statue on a stone pedestal with a spiked crown, a raised torch and a stone tablet.',
    0.74,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 12. Saint Basil's Cathedral                                         */
/* ------------------------------------------------------------------ */

function saintBasilsCathedral(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const brick = '#b0452f';
  const brickDark = '#8a3324';
  const brickLight = '#cf6247';
  const white = C.creamLight;
  const green = '#3f8f5f';
  const blue = '#3f7fae';
  const gold = C.gold;
  const red = '#c9412f';

  // Brick podium and ground terrace.
  paintBox(v, 0, 10, 0, 0, 0, 6, 'brick', (x, y, z) => tone((x + z) % 2 === 0 ? brickDark : brick, x, y, z, 0.07, 2));
  paintBox(v, 1, 9, 1, 1, 1, 5, 'brick', (x, y, z) => tone((x + z) % 2 === 0 ? brick : brickLight, x, y, z, 0.07, 2));
  // White-trimmed walls with arched windows.
  for (let y = 2; y <= 3; y++) {
    for (let x = 1; x <= 9; x++) {
      for (let z = 1; z <= 5; z++) {
        const edge = x === 1 || x === 9 || z === 1 || z === 5;
        if (!edge) continue;
        const corner = (x === 1 || x === 9) && (z === 1 || z === 5);
        if (corner) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
        } else if (y === 2) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
        } else {
          const windowCell = (z === 1 || z === 5) ? x % 2 === 0 : z % 2 === 0;
          if (windowCell) v.set(x, y, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassWarm : C.glassDark, x, y, z));
          else v.set(x, y, z, 'brick', tone(brick, x, y, z, 0.07, 2));
        }
      }
    }
  }
  // Terrace roof.
  paintBox(v, 1, 9, 4, 4, 1, 5, 'roof', (x, y, z) => tone((x + z) % 3 === 0 ? green : brickDark, x, y, z, 0.07));

  // Four patterned corner towers with onion domes.
  const towers: Array<{ x: number; z: number; dome: string; band: string; tip: string }> = [
    { x: 2, z: 1, dome: green, band: white, tip: gold },
    { x: 8, z: 1, dome: blue, band: white, tip: gold },
    { x: 2, z: 5, dome: red, band: gold, tip: gold },
    { x: 8, z: 5, dome: gold, band: green, tip: white },
  ];
  for (const t of towers) {
    for (let y = 5; y <= 10; y++) {
      const band = y % 2 === 0;
      v.set(t.x, y, t.z, 'brick', tone(band ? t.band : brick, t.x, y, t.z, 0.05));
    }
    onionDome(
      v,
      t.x,
      11,
      t.z,
      [1.0, 1.7, 1.7, 1.1, 0.6],
      'paint',
      (x, y, z) => tone((x + y + z) % 3 === 0 ? t.band : t.dome, x, y, z, 0.06),
      t.tip,
    );
  }

  // Two smaller front and back towers.
  for (const [sx, sz, dome, band] of [[5, 1, green, gold], [5, 5, blue, white]] as Array<[number, number, string, string]>) {
    for (let y = 5; y <= 8; y++) {
      v.set(sx, y, sz, 'paint', tone(y % 2 === 0 ? band : dome, sx, y, sz, 0.05));
    }
    onionDome(
      v,
      sx,
      9,
      sz,
      [1.0, 1.5, 1.3, 0.7],
      'paint',
      (x, y, z) => tone((x + z) % 2 === 0 ? dome : band, x, y, z, 0.06),
      gold,
    );
  }

  // Central tent tower: brick drum with white bands and a green-and-gold tent roof.
  for (let y = 5; y <= 14; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 2; z <= 4; z++) {
        const edge = x === 4 || x === 6 || z === 2 || z === 4;
        if (!edge) continue;
        const corner = (x === 4 || x === 6) && (z === 2 || z === 4);
        if (y === 5 || y === 10 || y === 14) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
        } else if (y === 8 && !corner) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else if (corner) {
          v.set(x, y, z, 'brick', tone(brickDark, x, y, z, 0.07, 2));
        } else {
          v.set(x, y, z, 'brick', tone(y % 2 === 0 ? brick : brickLight, x, y, z, 0.07, 2));
        }
      }
    }
  }
  paintBox(v, 4, 6, 15, 16, 2, 4, 'roof', (x, y, z) => tone((x + z) % 2 === 0 ? green : gold, x, y, z, 0.06));
  paintBox(v, 4, 6, 17, 17, 2, 4, 'paint', (x, y, z) => tone((x + z) % 2 === 0 ? green : C.cream, x, y, z, 0.05));
  for (const [px, pz] of [[5, 2], [4, 3], [6, 3], [5, 4], [5, 3]] as Array<[number, number]>) {
    v.set(px, 18, pz, 'roof', tone(gold, px, 18, pz, 0.05));
  }
  v.set(5, 19, 3, 'paint', tone(C.cream, 5, 19, 3, 0.04));
  v.set(5, 20, 3, 'paint', tone(green, 5, 20, 3, 0.04));
  v.set(5, 21, 3, 'paint', C.gold);
  v.set(5, 22, 3, 'paint', C.accent);

  const bp = finalize(
    'saint-basils-cathedral',
    "Saint Basil's Cathedral",
    'building',
    'A red brick cathedral with a tall tent roof and a cluster of brightly patterned onion domes.',
    0.72,
    v.cells(),
  );
  bp.target = 0.4;
  return bp;
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

export function famousBuildings(): Blueprint[] {
  return [
    eiffelTower(),
    greatPyramid(),
    romanColosseum(),
    leaningTowerOfPisa(),
    tajMahal(),
    bigBen(),
    empireState(),
    burjKhalifa(),
    sydneyOperaHouse(),
    parthenon(),
    statueOfLiberty(),
    saintBasilsCathedral(),
  ];
}

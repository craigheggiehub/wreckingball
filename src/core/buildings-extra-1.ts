import {
  C,
  Vox,
  finalize,
  tone,
  glassTone,
  paintBox,
  type Blueprint,
  type MatKey,
  type Paint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Fills a rounded disc of blocks at one height (used for pods and saucers). */
function disc(v: Vox, cx: number, y: number, cz: number, r: number, mat: MatKey, color: Paint): void {
  const R = Math.ceil(r);
  for (let dx = -R; dx <= R; dx++) {
    for (let dz = -R; dz <= R; dz++) {
      if (dx * dx + dz * dz > r * r + 0.35) continue;
      const x = cx + dx;
      const z = cz + dz;
      v.set(x, y, z, mat, typeof color === 'function' ? color(x, y, z) : color);
    }
  }
}

/* ------------------------------------------------------------------ */
/* 1. Christ the Redeemer                                              */
/* ------------------------------------------------------------------ */

function christTheRedeemer(): Blueprint {
  const v = new Vox();
  const stone = '#e2ddd0';
  const stoneDim = '#c2bcab';
  const stoneDark = '#8d8779';
  // Stepped stone pedestal with a dark doorway.
  paintBox(v, 2, 8, 0, 0, 0, 2, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  paintBox(v, 3, 7, 1, 3, 0, 2, 'concrete', (x, y, z) => tone(stoneDim, x, y, z, 0.06));
  paintBox(v, 4, 6, 4, 4, 0, 2, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  v.set(5, 1, 2, 'dark', C.charcoal);
  v.set(5, 2, 2, 'dark', C.charcoal);
  // Robed body with carved folds.
  for (let y = 5; y <= 15; y++) {
    const half = y <= 6 ? 2 : 1;
    for (let x = 5 - half; x <= 5 + half; x++) {
      for (let z = 0; z <= 2; z++) {
        if (z === 1 && x !== 5) continue;
        const fold = (x + z + y) % 3 === 0;
        v.set(x, y, z, 'concrete', tone(fold ? stoneDim : stone, x, y, z, 0.04));
      }
    }
  }
  // Outstretched arms: long sleeves and open hands.
  for (let x = 0; x <= 10; x++) {
    for (let y = 13; y <= 14; y++) {
      v.set(x, y, 1, 'concrete', tone(x < 3 || x > 7 ? stone : stoneDim, x, y, 1, 0.04));
    }
  }
  v.set(0, 14, 1, 'concrete', tone(stone, 0, 14, 1, 0.03));
  v.set(10, 14, 1, 'concrete', tone(stone, 10, 14, 1, 0.03));
  // Head with a simple face and a gold halo band.
  for (let y = 16; y <= 18; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.04));
      }
    }
  }
  v.set(4, 17, 2, 'dark', C.charcoal);
  v.set(6, 17, 2, 'dark', C.charcoal);
  v.set(5, 16, 2, 'dark', tone(stoneDim, 5, 16, 2, 0.05));
  v.set(4, 19, 1, 'paint', C.gold);
  v.set(6, 19, 1, 'paint', C.gold);
  return finalize(
    'christ-the-redeemer',
    'Christ the Redeemer',
    'building',
    'A pale soapstone statue with outstretched arms standing on a stepped pedestal.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 2. Machu Picchu                                                     */
/* ------------------------------------------------------------------ */

function machuPicchu(): Blueprint {
  const v = new Vox();
  const grass = '#6f9a4e';
  const grassLight = '#8bb564';
  const stone = '#b9aa8d';
  const stoneDark = '#8c7f68';
  const thatch = '#c9a55d';
  const W = 12;
  const D = 6;
  // Stepped green terraces rising toward the back ridge.
  for (let y = 0; y <= 6; y++) {
    const inset = Math.floor(y / 2);
    const x0 = inset;
    const x1 = W - 1 - inset;
    const z1 = D - 1 - inset;
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= z1; z++) {
        const edge = x === x0 || x === x1 || z === z1;
        if (edge) v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.06));
        else v.set(x, y, z, 'paint', tone((x + z) % 3 === 0 ? grassLight : grass, x, y, z, 0.07));
      }
    }
  }
  // Long stone stairway up the front.
  for (let y = 0; y <= 6; y++) {
    const z = D - 1 - Math.floor(y / 2);
    v.set(5, y, z, 'concrete', tone(stoneDark, 5, y, z, 0.05));
    v.set(6, y, z, 'concrete', tone(stoneDark, 6, y, z, 0.05));
  }
  // Stone huts with thatched roofs on the upper terraces.
  const huts: Array<[number, number]> = [
    [3, 1],
    [7, 1],
    [3, 2],
    [7, 2],
  ];
  for (const [hx, hz] of huts) {
    paintBox(v, hx, hx + 1, 7, 8, hz, hz + 1, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.05));
    v.set(hx, 7, hz + 1, 'dark', C.charcoal);
    paintBox(v, hx, hx + 1, 9, 9, hz, hz + 1, 'roof', (x, y, z) => tone(thatch, x, y, z, 0.07));
  }
  // Central watchtower with a dark window.
  paintBox(v, 5, 6, 7, 10, 0, 1, 'concrete', (x, y, z) => tone(y === 10 ? stoneDark : stone, x, y, z, 0.05));
  v.set(5, 10, 1, 'glass', glassTone(C.glassDark, 5, 10, 1));
  // Trees on the flanking terraces.
  for (const tx of [1, 10]) {
    v.set(tx, 4, 0, 'wood', tone('#7a5a3a', tx, 4, 0, 0.05));
    v.set(tx, 5, 0, 'paint', tone(grassLight, tx, 5, 0, 0.06));
  }
  return finalize(
    'machu-picchu',
    'Machu Picchu',
    'building',
    'Green mountain terraces with stone huts, a long stairway and a ridge watchtower.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 3. Stonehenge                                                       */
/* ------------------------------------------------------------------ */

function stonehenge(): Blueprint {
  const v = new Vox();
  const grass = '#7c9a55';
  const earth = '#8b7b60';
  const sarsen = '#b8b0a0';
  const sarsenDark = '#8d8678';
  // Grassy mound.
  for (let x = 0; x <= 10; x++) {
    for (let z = 0; z <= 6; z++) {
      const dx = (x - 5) / 5.2;
      const dz = (z - 3) / 3.2;
      if (dx * dx + dz * dz <= 1.05) {
        v.set(x, 0, z, 'paint', tone(grass, x, 0, z, 0.07));
        v.set(x, 1, z, 'concrete', tone(earth, x, 1, z, 0.06));
      }
    }
  }
  // Ring of standing stones with lintels on top.
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    pts.push([Math.round(5 + Math.cos(a) * 4.2), Math.round(3 + Math.sin(a) * 2.4)]);
  }
  for (const [px, pz] of pts) {
    for (let y = 2; y <= 7; y++) {
      const col = tone((px + pz + y) % 4 === 0 ? sarsenDark : sarsen, px, y, pz, 0.06);
      v.set(px, y, pz, 'concrete', col);
    }
    // A fallen stone beside every other upright.
    if ((px + pz) % 2 === 0 && pz < 6) v.set(px, 2, pz + 1, 'concrete', tone(sarsenDark, px, 2, pz + 1, 0.05));
  }
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[(i + 1) % pts.length];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az), 1);
    if (steps > 3) continue;
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(ax + ((bx - ax) * s) / steps);
      const z = Math.round(az + ((bz - az) * s) / steps);
      v.set(x, 8, z, 'concrete', tone((x + z) % 2 === 0 ? sarsenDark : sarsen, x, 8, z, 0.06));
    }
  }
  // Altar stone in the middle.
  v.set(5, 2, 3, 'concrete', tone(sarsenDark, 5, 2, 3, 0.06));
  v.set(5, 3, 3, 'concrete', tone(sarsen, 5, 3, 3, 0.06));
  return finalize(
    'stonehenge',
    'Stonehenge',
    'building',
    'A ring of weathered standing stones with lintel stones and fallen blocks on a grassy mound.',
    0.78,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 4. Neuschwanstein Castle                                            */
/* ------------------------------------------------------------------ */

function neuschwansteinCastle(): Blueprint {
  const v = new Vox();
  const wall = '#e6e0d2';
  const wallDim = '#c7c0ae';
  const stone = '#9d988d';
  const roofBlue = '#4d6f8e';
  const roofDark = '#36536e';
  // Forested rock hill.
  paintBox(v, 0, 10, 0, 0, 0, 5, 'concrete', (x, y, z) =>
    tone(x < 2 || x > 8 || z === 0 || z === 5 ? '#5f7d4a' : stone, x, y, z, 0.07),
  );
  paintBox(v, 1, 9, 1, 1, 1, 4, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.06));
  paintBox(v, 2, 8, 2, 2, 1, 4, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.06));
  // Main palas block with lit windows and a dark doorway.
  for (let y = 3; y <= 11; y++) {
    for (let x = 2; x <= 7; x++) {
      for (let z = 1; z <= 4; z++) {
        const edge = x === 2 || x === 7 || z === 1 || z === 4;
        if (!edge) continue;
        const front = z === 4;
        const win = front && (x === 3 || x === 5 || x === 6) && y >= 5 && y <= 10 && y % 2 === 1;
        const side = (x === 2 || x === 7) && (z === 2 || z === 3) && y >= 6 && y <= 9 && y % 2 === 0;
        if (win || side) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else if (front && x === 4 && y >= 3 && y <= 5) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.04));
        else v.set(x, y, z, 'concrete', tone(y === 11 ? wallDim : wall, x, y, z, 0.04));
      }
    }
  }
  // Steep blue slate roof on the palas.
  for (let y = 12; y <= 14; y++) {
    const x0 = 2 + (y - 12);
    const x1 = 7 - (y - 12);
    for (let x = x0; x <= x1; x++) {
      v.set(x, y, 2, 'roof', tone(roofBlue, x, y, 2, 0.07));
      v.set(x, y, 3, 'roof', tone(roofBlue, x, y, 3, 0.07));
    }
  }
  // Tall round tower on the right with a blue conical roof.
  for (let y = 3; y <= 19; y++) {
    for (let x = 8; x <= 9; x++) {
      for (let z = 2; z <= 3; z++) {
        const corner = (x === 8 && z === 2) || (x === 9 && z === 3);
        if (y >= 12 && y <= 18 && y % 2 === 1 && (x === 9 || z === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
        } else {
          v.set(x, y, z, 'concrete', tone(corner ? wallDim : wall, x, y, z, 0.05));
        }
      }
    }
  }
  // Small stone tower on the left.
  for (let y = 3; y <= 14; y++) {
    for (let x = 0; x <= 1; x++) {
      for (let z = 2; z <= 3; z++) {
        const corner = (x === 0 && z === 2) || (x === 1 && z === 3);
        if (y >= 8 && y <= 13 && y % 2 === 0 && (x === 0 || z === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        } else {
          v.set(x, y, z, 'concrete', tone(corner ? wallDim : wall, x, y, z, 0.05));
        }
      }
    }
  }
  // Blue conical roofs for both towers.
  const cone = (cx: number, cz: number, y0: number): void => {
    for (let i = 0; i < 3; i++) {
      const r = 2 - i;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
          const x = cx + dx;
          const z = cz + dz;
          v.set(x, y0 + i, z, 'roof', tone((x + y0 + i) % 2 === 0 ? roofBlue : roofDark, x, y0 + i, z, 0.06));
        }
      }
    }
  };
  cone(9, 3, 20);
  cone(1, 3, 15);
  // Gatehouse on the front terrace.
  paintBox(v, 3, 5, 3, 6, 5, 5, 'concrete', (x, y, z) => tone(y === 6 ? wallDim : wall, x, y, z, 0.05));
  v.set(4, 3, 5, 'dark', tone(C.charcoal, 4, 3, 5, 0.04));
  v.set(4, 4, 5, 'dark', tone(C.charcoal, 4, 4, 5, 0.04));
  return finalize(
    'neuschwanstein-castle',
    'Neuschwanstein Castle',
    'building',
    'A white fairy-tale castle on a rock hill with tall towers, blue cone roofs and a gatehouse.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 5. Tower Bridge                                                     */
/* ------------------------------------------------------------------ */

function towerBridge(): Blueprint {
  const v = new Vox();
  const stone = '#d8d0bd';
  const stoneDim = '#b3a992';
  const steelBlue = '#6fa3c7';
  const steelLight = '#d7e7f2';
  const road = '#4b5158';
  const river = '#3f7f96';
  // River and quay.
  paintBox(v, 0, 11, 0, 0, 0, 4, 'paint', (x, y, z) =>
    tone((x + z) % 4 === 0 ? '#4c8fa6' : river, x, y, z, 0.05),
  );
  // Road deck spanning the river.
  paintBox(v, 0, 11, 1, 1, 1, 3, 'concrete', (x, y, z) => tone(z === 2 ? road : '#8f8a7f', x, y, z, 0.05));
  for (let x = 1; x <= 10; x += 2) v.set(x, 2, 2, 'paint', C.creamLight);
  // Two stone towers with corner turrets and pointed roofs.
  const tower = (x0: number, x1: number): void => {
    for (let y = 2; y <= 13; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= 4; z++) {
          const edge = x === x0 || x === x1 || z === 0 || z === 4;
          if (!edge) continue;
          const corner = (x === x0 || x === x1) && (z === 0 || z === 4);
          v.set(x, y, z, 'concrete', tone(corner ? stoneDim : y === 13 ? stoneDim : stone, x, y, z, 0.05));
        }
      }
    }
    for (const tx of [x0, x1]) {
      for (const tz of [0, 4]) {
        for (let y = 2; y <= 15; y++) v.set(tx, y, tz, 'concrete', tone(stoneDim, tx, y, tz, 0.05));
        v.set(tx, 16, tz, 'roof', tone('#3f6a86', tx, 16, tz, 0.06));
      }
    }
    const cx = x0 + 1;
    for (const [rx, yy] of [
      [1, 14],
      [1, 15],
      [0, 16],
    ] as Array<[number, number]>) {
      for (let z = 1; z <= 3; z++) {
        for (let dx = -rx; dx <= rx; dx++) {
          if ((z === 1 || z === 3) && dx !== 0) continue;
          v.set(cx + dx, yy, z, 'roof', tone('#3f6a86', cx + dx, yy, z, 0.07));
        }
      }
    }
  };
  tower(1, 3);
  tower(8, 10);
  // High-level walkways between the towers.
  for (let x = 4; x <= 7; x++) {
    for (const z of [1, 3]) v.set(x, 11, z, 'steel', tone(steelBlue, x, 11, z, 0.05));
    v.set(x, 12, 1, 'steel', tone(steelBlue, x, 12, 1, 0.05));
    v.set(x, 12, 3, 'steel', tone(steelBlue, x, 12, 3, 0.05));
    v.set(x, 11, 2, 'paint', tone(C.creamLight, x, 11, 2, 0.03));
  }
  // Suspension chains from the tower tops down to the banks.
  for (const [tx, dir] of [
    [3, -1],
    [8, 1],
  ] as Array<[number, number]>) {
    for (let i = 0; i <= 3; i++) {
      const x = tx + dir * (i + 1);
      const y = 12 - i * 2;
      for (const z of [1, 3]) {
        v.set(x, y, z, 'paint', tone(i % 2 === 0 ? steelBlue : steelLight, x, y, z, 0.04));
        v.set(x, Math.max(2, y - 1), z, 'steel', tone(steelBlue, x, y - 1, z, 0.04));
      }
    }
  }
  return finalize(
    'tower-bridge',
    'Tower Bridge',
    'building',
    'A twin-towered stone bridge with blue suspension chains, turrets and a high-level walkway.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 6. Sagrada Familia                                                  */
/* ------------------------------------------------------------------ */

function sagradaFamilia(): Blueprint {
  const v = new Vox();
  const sandstone = '#c9a97a';
  const sandstoneDim = '#a98a5e';
  const sandstoneLight = '#e0c495';
  const roof = '#b07a55';
  // Basilica body with arched windows and three front portals.
  for (let y = 0; y <= 8; y++) {
    for (let x = 1; x <= 9; x++) {
      for (let z = 1; z <= 4; z++) {
        const edge = x === 1 || x === 9 || z === 1 || z === 4;
        if (!edge) continue;
        const front = z === 4;
        const door = front && y <= 2 && (x === 2 || x === 5 || x === 8);
        const win =
          (front && y >= 4 && y <= 6 && (x === 3 || x === 4 || x === 6 || x === 7)) ||
          ((x === 1 || x === 9) && (z === 2 || z === 3) && y >= 4 && y <= 6);
        if (door) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.04));
        else if (win) v.set(x, y, z, 'glass', glassTone((x + y) % 2 === 0 ? C.glassWarm : C.glassDark, x, y, z));
        else v.set(x, y, z, 'concrete', tone(y === 8 ? sandstoneLight : sandstone, x, y, z, 0.05));
      }
    }
  }
  // Low roof between the towers.
  paintBox(v, 2, 8, 9, 9, 2, 3, 'roof', (x, y, z) => tone(roof, x, y, z, 0.06));
  // Eight tapering spires around the nave.
  const spire = (x0: number, z0: number, top: number): void => {
    for (let y = 8; y <= top; y++) {
      const narrow = y > top - 6;
      const xs = narrow ? [x0] : [x0, x0 + 1];
      const zs = narrow ? [z0] : [z0, z0 + 1];
      for (const x of xs) {
        for (const z of zs) {
          const win = y >= 10 && y <= top - 7 && y % 3 === 0;
          if (win) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          else v.set(x, y, z, 'concrete', tone(y % 5 === 0 ? sandstoneDim : sandstone, x, y, z, 0.05));
        }
      }
    }
    v.set(x0, top + 1, z0, 'paint', C.gold);
  };
  for (const [x0, top] of [
    [1, 21],
    [4, 24],
    [6, 24],
    [9, 21],
  ] as Array<[number, number]>) {
    spire(x0, 1, top);
    spire(x0, 3, top);
  }
  // Tall central tower with a gold cross.
  for (let y = 8; y <= 27; y++) {
    for (let z = 2; z <= 3; z++) {
      const win = y >= 12 && y <= 24 && y % 4 === 0;
      if (win) v.set(5, y, z, 'glass', glassTone(C.glassWarm, 5, y, z));
      else v.set(5, y, z, 'concrete', tone(y % 6 === 0 ? sandstoneDim : sandstoneLight, 5, y, z, 0.05));
    }
  }
  v.set(5, 28, 2, 'paint', C.gold);
  v.set(5, 28, 3, 'paint', C.gold);
  return finalize(
    'sagrada-familia',
    'Sagrada Familia',
    'building',
    'A sandy basilica with eight tapering spires, a tall central tower and gold cross tips.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 7. Washington Monument                                              */
/* ------------------------------------------------------------------ */

function washingtonMonument(): Blueprint {
  const v = new Vox();
  const marble = '#e9e5db';
  const marbleDim = '#cfc9ba';
  const marbleDark = '#9c968a';
  // Stepped marble base.
  paintBox(v, 0, 4, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(marbleDark, x, y, z, 0.05));
  paintBox(v, 1, 3, 1, 3, 1, 3, 'concrete', (x, y, z) => tone(y === 3 ? marbleDim : marble, x, y, z, 0.05));
  // Tall tapering obelisk shaft.
  for (let y = 4; y <= 30; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x !== 2 || z !== 2;
        if (!edge) continue;
        const slit = y === 22 && z === 3 && x === 2;
        if (slit) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.04));
        else v.set(x, y, z, 'concrete', tone(y % 8 === 0 ? marbleDim : marble, x, y, z, 0.04));
      }
    }
  }
  // Pyramidion and metal tip.
  for (let y = 31; y <= 33; y++) {
    for (let x = 1; x <= 2; x++) {
      for (let z = 1; z <= 2; z++) v.set(x, y, z, 'concrete', tone(marble, x, y, z, 0.04));
    }
  }
  for (let y = 34; y <= 36; y++) v.set(2, y, 2, 'concrete', tone(marbleDim, 2, y, 2, 0.04));
  v.set(2, 37, 2, 'paint', C.gold);
  return finalize(
    'washington-monument',
    'Washington Monument',
    'building',
    'A tall white marble obelisk with a stepped base, a narrow window slit and a gold tip.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 8. Lincoln Memorial                                                 */
/* ------------------------------------------------------------------ */

function lincolnMemorial(): Blueprint {
  const v = new Vox();
  const marble = '#ece7dc';
  const marbleDim = '#cdc6b6';
  const marbleDark = '#a39b8a';
  // Wide stepped platform.
  paintBox(v, 0, 10, 0, 0, 0, 5, 'concrete', (x, y, z) => tone(marbleDark, x, y, z, 0.05));
  paintBox(v, 1, 9, 1, 2, 1, 4, 'concrete', (x, y, z) => tone(y === 2 ? marble : marbleDim, x, y, z, 0.04));
  // Ring of Doric columns.
  for (const x of [1, 3, 5, 7, 9]) {
    for (const z of [1, 4]) {
      for (let y = 3; y <= 7; y++) v.set(x, y, z, 'concrete', tone(marble, x, y, z, 0.04));
      v.set(x, 8, z, 'concrete', tone(marbleDim, x, 8, z, 0.04));
    }
  }
  // Seated statue of Lincoln on a dark chair inside the cella.
  paintBox(v, 4, 6, 3, 3, 2, 3, 'dark', (x, y, z) => tone('#4a4640', x, y, z, 0.05));
  paintBox(v, 4, 6, 4, 6, 2, 3, 'concrete', (x, y, z) => tone('#f2efe7', x, y, z, 0.03));
  v.set(5, 7, 3, 'concrete', tone('#f2efe7', 5, 7, 3, 0.03));
  // Entablature, frieze and low roof.
  paintBox(v, 0, 10, 9, 9, 0, 5, 'concrete', (x, y, z) => tone(z === 5 ? marble : marbleDim, x, y, z, 0.04));
  paintBox(v, 1, 9, 10, 10, 1, 4, 'concrete', (x, y, z) => tone(marble, x, y, z, 0.04));
  paintBox(v, 3, 7, 11, 11, 2, 3, 'roof', (x, y, z) => tone('#8d8779', x, y, z, 0.05));
  // Inscription band on the front frieze.
  for (let x = 2; x <= 8; x += 2) v.set(x, 9, 5, 'paint', tone(C.creamLight, x, 9, 5, 0.02));
  return finalize(
    'lincoln-memorial',
    'Lincoln Memorial',
    'building',
    'A white marble temple with a ring of columns, a seated statue and a broad stepped base.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 9. Arc de Triomphe                                                  */
/* ------------------------------------------------------------------ */

function arcDeTriomphe(): Blueprint {
  const v = new Vox();
  const stone = '#d9cfb8';
  const stoneDim = '#b8ad94';
  const stoneLight = '#ece3cf';
  // Solid triumphal arch block.
  paintBox(v, 0, 8, 0, 10, 0, 4, 'concrete', (x, y, z) => tone(y === 10 ? stoneLight : stone, x, y, z, 0.05));
  // Carve the central passage through the arch.
  for (let y = 0; y <= 5; y++) {
    for (let x = 3; x <= 5; x++) {
      for (let z = 0; z <= 4; z++) v.remove(x, y, z);
    }
  }
  for (let y = 6; y <= 7; y++) {
    for (let z = 0; z <= 4; z++) v.remove(4, y, z);
  }
  // Sculpted relief panels on the front and back faces.
  for (const z of [0, 4]) {
    for (let y = 3; y <= 8; y++) {
      for (const x of [1, 2, 6, 7]) {
        v.set(x, y, z, 'concrete', tone((x + y) % 3 === 0 ? stoneLight : stoneDim, x, y, z, 0.05));
      }
    }
  }
  // Cornice and attic storey.
  paintBox(v, 0, 8, 10, 10, 0, 4, 'concrete', (x, y, z) => tone(stoneLight, x, y, z, 0.04));
  paintBox(v, 1, 7, 11, 13, 0, 4, 'concrete', (x, y, z) => tone(y === 13 ? stoneLight : stone, x, y, z, 0.05));
  for (let x = 2; x <= 6; x += 2) v.set(x, 12, 4, 'paint', tone(stoneDim, x, 12, 4, 0.04));
  // Low roof cap.
  paintBox(v, 2, 6, 14, 14, 1, 3, 'roof', (x, y, z) => tone('#8a8478', x, y, z, 0.05));
  return finalize(
    'arc-de-triomphe',
    'Arc de Triomphe',
    'building',
    'A pale limestone triumphal arch with a tall central passage, relief panels and an attic storey.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 10. Brandenburg Gate                                                */
/* ------------------------------------------------------------------ */

function brandenburgGate(): Blueprint {
  const v = new Vox();
  const stone = '#cbbd9f';
  const stoneDim = '#a99b7e';
  const stoneLight = '#e3d8be';
  const bronze = '#4f7a6a';
  // Stepped platform.
  paintBox(v, 0, 10, 0, 0, 0, 3, 'concrete', (x, y, z) => tone(stoneDim, x, y, z, 0.05));
  paintBox(v, 1, 9, 1, 1, 0, 3, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  // Side wing walls.
  for (const x of [0, 10]) {
    for (let y = 2; y <= 6; y++) {
      for (let z = 0; z <= 3; z++) {
        if (y >= 3 && y <= 5 && z === 3) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.05));
      }
    }
  }
  // Row of Doric columns.
  for (const x of [1, 3, 5, 7, 9]) {
    for (let y = 2; y <= 7; y++) {
      for (const z of [1, 2]) v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.04));
    }
    for (const z of [1, 2]) v.set(x, 8, z, 'concrete', tone(stoneLight, x, 8, z, 0.04));
  }
  // Entablature and attic.
  paintBox(v, 0, 10, 9, 10, 0, 3, 'concrete', (x, y, z) => tone(y === 10 ? stoneLight : stone, x, y, z, 0.05));
  paintBox(v, 1, 9, 11, 11, 0, 3, 'concrete', (x, y, z) => tone(stoneDim, x, y, z, 0.05));
  // Quadriga: four horses, chariot and winged figure in green patina bronze.
  for (const hx of [3, 4, 6, 7]) {
    for (let y = 12; y <= 13; y++) {
      for (const z of [1, 2]) v.set(hx, y, z, 'steel', tone(bronze, hx, y, z, 0.06));
    }
    v.set(hx, 14, 1, 'steel', tone(bronze, hx, 14, 1, 0.06));
  }
  paintBox(v, 5, 5, 12, 13, 1, 2, 'steel', (x, y, z) => tone(bronze, x, y, z, 0.05));
  v.set(5, 14, 1, 'steel', tone(bronze, 5, 14, 1, 0.05));
  v.set(5, 14, 2, 'paint', C.gold);
  return finalize(
    'brandenburg-gate',
    'Brandenburg Gate',
    'building',
    'A sandstone city gate with a row of columns, side wings and a green bronze chariot on top.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 11. Notre-Dame                                                      */
/* ------------------------------------------------------------------ */

function notreDame(): Blueprint {
  const v = new Vox();
  const stone = '#c9bfa8';
  const stoneDim = '#a79c84';
  const stoneLight = '#e0d7c2';
  const slate = '#55606c';
  // Nave walls with tall stained-glass windows.
  for (let y = 0; y <= 10; y++) {
    for (let x = 2; x <= 8; x++) {
      for (let z = 1; z <= 4; z++) {
        const edge = x === 2 || x === 8 || z === 1 || z === 4;
        if (!edge) continue;
        const sideWin = (x === 2 || x === 8) && (z === 2 || z === 3) && y >= 4 && y <= 8;
        const frontWin = z === 4 && x === 5 && y >= 5 && y <= 8;
        if (sideWin || frontWin) v.set(x, y, z, 'glass', glassTone((x + y + z) % 2 === 0 ? C.glassWarm : C.glassDark, x, y, z));
        else v.set(x, y, z, 'concrete', tone(y % 4 === 0 ? stoneDim : stone, x, y, z, 0.05));
      }
    }
  }
  // Nave roof and central spire.
  paintBox(v, 2, 8, 11, 11, 2, 3, 'roof', (x, y, z) => tone(slate, x, y, z, 0.06));
  paintBox(v, 3, 7, 12, 12, 2, 3, 'roof', (x, y, z) => tone(slate, x, y, z, 0.06));
  for (let y = 11; y <= 23; y++) v.set(5, y, 2, 'roof', tone(slate, 5, y, 2, 0.06));
  v.set(5, 24, 2, 'paint', C.gold);
  // Twin square towers with tall paired windows and crenellated tops.
  for (const [x0, x1] of [
    [2, 4],
    [6, 8],
  ] as Array<[number, number]>) {
    for (let y = 0; y <= 17; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 3; z <= 5; z++) {
          const edge = x === x0 || x === x1 || z === 3 || z === 5;
          if (!edge) continue;
          const corner = (x === x0 || x === x1) && (z === 3 || z === 5);
          const win =
            y >= 6 &&
            y <= 13 &&
            ((z === 5 && x === x0 + 1 && y % 2 === 0) || ((x === x0 || x === x1) && z === 4 && y % 2 === 0));
          if (win) v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
          else v.set(x, y, z, 'concrete', tone(corner ? stoneDim : y === 17 ? stoneLight : stone, x, y, z, 0.05));
        }
      }
    }
    // Crenellations.
    for (let x = x0; x <= x1; x++) {
      for (let z = 3; z <= 5; z++) {
        if ((x + z) % 2 === 0) v.set(x, 18, z, 'concrete', tone(stoneDim, x, 18, z, 0.05));
      }
    }
  }
  // Carved portal and rose window between the towers.
  paintBox(v, 4, 6, 0, 3, 5, 5, 'concrete', (x, y, z) => tone(stoneDim, x, y, z, 0.05));
  v.set(5, 0, 5, 'dark', tone(C.charcoal, 5, 0, 5, 0.04));
  v.set(5, 1, 5, 'dark', tone(C.charcoal, 5, 1, 5, 0.04));
  v.set(5, 2, 5, 'dark', tone(C.charcoal, 5, 2, 5, 0.04));
  for (let y = 5; y <= 8; y++) {
    for (let x = 4; x <= 6; x++) {
      if (Math.abs(x - 5) + Math.abs(y - 6.5) <= 2.2) {
        v.set(x, y, 5, 'glass', glassTone((x + y) % 2 === 0 ? C.glassWarm : C.glassDark, x, y, 5));
      }
    }
  }
  return finalize(
    'notre-dame',
    'Notre-Dame',
    'building',
    'A Gothic cathedral with twin square towers, a rose window, stained glass and a slender spire.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 12. White House                                                     */
/* ------------------------------------------------------------------ */

function whiteHouse(): Blueprint {
  const v = new Vox();
  const white = '#f3f0e8';
  const whiteDim = '#d6d1c4';
  const roofGrey = '#c9c5bb';
  // Side wings.
  for (const [x0, x1] of [
    [0, 2],
    [9, 11],
  ] as Array<[number, number]>) {
    for (let y = 0; y <= 4; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 1; z <= 3; z++) {
          const edge = x === x0 || x === x1 || z === 1 || z === 3;
          if (!edge) continue;
          const win = z === 3 && y >= 1 && y <= 2 && x === x0 + 1;
          if (win) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          else v.set(x, y, z, 'concrete', tone(y === 4 ? whiteDim : white, x, y, z, 0.04));
        }
      }
    }
    paintBox(v, x0, x1, 5, 5, 2, 2, 'roof', (x, y, z) => tone(roofGrey, x, y, z, 0.04));
  }
  // Main residence block.
  for (let y = 0; y <= 6; y++) {
    for (let x = 3; x <= 8; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 3 || x === 8 || z === 1 || z === 3;
        if (!edge) continue;
        const front = z === 3;
        const win = front && y >= 3 && y <= 4 && (x === 4 || x === 5 || x === 6 || x === 7);
        const side = (x === 3 || x === 8) && y >= 2 && y <= 4 && z === 2 && y % 2 === 0;
        if (win || side) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else v.set(x, y, z, 'concrete', tone(y === 0 ? whiteDim : white, x, y, z, 0.04));
      }
    }
  }
  // Front door and columned portico with a little pediment.
  v.set(5, 0, 3, 'dark', tone(C.charcoal, 5, 0, 3, 0.04));
  v.set(5, 1, 3, 'dark', tone(C.charcoal, 5, 1, 3, 0.04));
  for (const x of [4, 5, 6, 7]) {
    for (let y = 0; y <= 4; y++) v.set(x, y, 4, 'concrete', tone(white, x, y, 4, 0.04));
  }
  paintBox(v, 4, 7, 5, 5, 4, 4, 'concrete', (x, y, z) => tone(white, x, y, z, 0.04));
  paintBox(v, 5, 6, 6, 6, 4, 4, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.04));
  // Roof, flagpole and flag.
  paintBox(v, 4, 7, 7, 7, 2, 2, 'roof', (x, y, z) => tone(roofGrey, x, y, z, 0.04));
  for (let y = 8; y <= 10; y++) v.set(6, y, 2, 'steel', tone(C.steel, 6, y, 2, 0.03));
  v.set(7, 10, 2, 'paint', '#c8443a');
  v.set(7, 9, 2, 'paint', '#f4f1ea');
  return finalize(
    'white-house',
    'White House',
    'building',
    'A white neoclassical mansion with columned portico, low wings and a flag over the roof.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 13. Buckingham Palace                                               */
/* ------------------------------------------------------------------ */

function buckinghamPalace(): Blueprint {
  const v = new Vox();
  const cream = '#e3d7ba';
  const creamDim = '#c4b797';
  const creamLight = '#f1e8d0';
  const roofGrey = '#8a8a84';
  // Long facade with two rows of sash windows.
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 11; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 0 || x === 11 || z === 1 || z === 3;
        if (!edge) continue;
        const corner = (x === 0 || x === 11) && (z === 1 || z === 3);
        const front = z === 3;
        const win = front && (y === 2 || y === 5) && x % 2 === 1;
        const winTop = front && y === 6 && x % 2 === 1;
        if (win || winTop) v.set(x, y, z, 'glass', glassTone(y === 2 ? C.glassDark : C.glassWarm, x, y, z));
        else if (front && y <= 2 && (x === 5 || x === 6)) v.set(x, y, z, 'dark', tone('#5a4634', x, y, z, 0.05));
        else v.set(x, y, z, 'concrete', tone(corner ? creamDim : y === 7 ? creamLight : cream, x, y, z, 0.04));
      }
    }
  }
  // Central portico: four columns, entablature and pediment.
  for (const x of [4, 5, 6, 7]) {
    for (let y = 0; y <= 5; y++) v.set(x, y, 4, 'concrete', tone(creamLight, x, y, 4, 0.04));
  }
  paintBox(v, 4, 7, 6, 6, 4, 4, 'concrete', (x, y, z) => tone(cream, x, y, z, 0.04));
  paintBox(v, 5, 6, 7, 7, 4, 4, 'concrete', (x, y, z) => tone(creamLight, x, y, z, 0.04));
  // Roof slab and balustrade.
  paintBox(v, 1, 10, 8, 8, 1, 3, 'roof', (x, y, z) => tone(roofGrey, x, y, z, 0.05));
  for (let x = 1; x <= 10; x += 2) v.set(x, 9, 3, 'concrete', tone(creamLight, x, 9, 3, 0.04));
  // Royal standard on a flagpole.
  for (let y = 9; y <= 11; y++) v.set(5, y, 2, 'steel', tone(C.steel, 5, y, 2, 0.03));
  v.set(6, 11, 2, 'paint', '#c9a227');
  v.set(6, 10, 2, 'paint', '#9e3d3d');
  // Iron railings and gate posts on the forecourt.
  for (let x = 0; x <= 11; x++) {
    if (x >= 4 && x <= 7) continue;
    v.set(x, 0, 4, 'steel', tone(C.steelDark, x, 0, 4, 0.05));
    if (x % 2 === 0) v.set(x, 1, 4, 'dark', tone(C.charcoal, x, 1, 4, 0.05));
  }
  return finalize(
    'buckingham-palace',
    'Buckingham Palace',
    'building',
    'A grand cream stone palace facade with sash windows, a columned portico, railings and a flag.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 14. Tokyo Tower                                                     */
/* ------------------------------------------------------------------ */

function tokyoTower(): Blueprint {
  const v = new Vox();
  const red = '#d94f35';
  const white = '#f2efe8';
  const steel = '#4d5257';
  // Splayed corner legs with red and white bands.
  for (let y = 1; y <= 7; y++) {
    for (const [lx, lz] of [
      [0, 0],
      [5, 0],
      [0, 3],
      [5, 3],
    ] as Array<[number, number]>) {
      for (let dx = 0; dx <= 1; dx++) {
        for (let dz = 0; dz <= 1; dz++) {
          const x = lx + dx;
          const z = lz + dz;
          const band = Math.floor(y / 2) % 2 === 0;
          v.set(x, y, z, 'steel', tone(band ? red : white, x, y, z, 0.05));
        }
      }
    }
  }
  // Base arches on each face.
  for (const z of [0, 4]) {
    for (let x = 2; x <= 4; x++) v.set(x, 3, z, 'steel', tone(red, x, 3, z, 0.05));
  }
  for (const x of [0, 6]) {
    v.set(x, 3, 2, 'steel', tone(red, x, 3, 2, 0.05));
  }
  // First observation deck.
  paintBox(v, 0, 6, 8, 8, 0, 4, 'steel', (x, y, z) => tone(white, x, y, z, 0.04));
  for (let y = 9; y <= 10; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 4; z++) {
        const edge = x === 0 || x === 6 || z === 0 || z === 4;
        if (!edge) continue;
        if (y === 10) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else v.set(x, y, z, 'steel', tone(red, x, y, z, 0.05));
      }
    }
  }
  // Narrow lattice middle section.
  for (let y = 11; y <= 17; y++) {
    for (let x = 1; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 5 || z === 1 || z === 3;
        if (!edge) continue;
        const band = Math.floor(y / 2) % 2 === 0;
        v.set(x, y, z, 'steel', tone(band ? red : white, x, y, z, 0.05));
      }
    }
  }
  // Second observation deck.
  paintBox(v, 1, 5, 18, 18, 1, 3, 'steel', (x, y, z) => tone(white, x, y, z, 0.04));
  for (let x = 1; x <= 5; x++) {
    for (let z = 1; z <= 3; z++) {
      const edge = x === 1 || x === 5 || z === 1 || z === 3;
      if (edge) v.set(x, 19, z, 'glass', glassTone(C.glassWarm, x, 19, z));
    }
  }
  // Upper shaft and antenna mast.
  for (let y = 20; y <= 23; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 1; z <= 3; z++) {
        if (x === 2 || x === 4 || z === 1 || z === 3) {
          const band = y % 2 === 0;
          v.set(x, y, z, 'steel', tone(band ? red : white, x, y, z, 0.05));
        }
      }
    }
  }
  for (let y = 24; y <= 34; y++) {
    const band = y % 4 < 2;
    v.set(3, y, 2, 'steel', tone(band ? white : red, 3, y, 2, 0.04));
  }
  return finalize(
    'tokyo-tower',
    'Tokyo Tower',
    'building',
    'A tall red and white lattice tower with two glass observation decks and a long antenna.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 15. CN Tower                                                        */
/* ------------------------------------------------------------------ */

function cnTower(): Blueprint {
  const v = new Vox();
  const concrete = '#cfd2d4';
  const concreteDim = '#a9adb0';
  const podGlass = '#4f8eab';
  const red = '#d6452f';
  // Base plaza and lower shaft.
  paintBox(v, 0, 4, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(concreteDim, x, y, z, 0.05));
  paintBox(v, 1, 3, 1, 2, 1, 3, 'concrete', (x, y, z) => tone(concrete, x, y, z, 0.04));
  // Tall hollow concrete shaft.
  for (let y = 3; y <= 22; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x !== 2 || z !== 2;
        if (!edge) continue;
        const rib = y % 6 === 0;
        v.set(x, y, z, 'concrete', tone(rib ? concreteDim : concrete, x, y, z, 0.04));
      }
    }
  }
  // Observation pod: glass ring with a solid roof and belly.
  disc(v, 2, 23, 2, 2.2, 'concrete', (x, y, z) => tone(concreteDim, x, y, z, 0.05));
  for (const y of [24, 25]) {
    disc(v, 2, y, 2, 2.5, 'glass', (x, py, z) => glassTone(py === 24 ? C.glassWarm : podGlass, x, py, z));
  }
  disc(v, 2, 26, 2, 2.4, 'concrete', (x, y, z) => tone(concrete, x, y, z, 0.05));
  disc(v, 2, 27, 2, 1.4, 'concrete', (x, y, z) => tone(concreteDim, x, y, z, 0.05));
  // Upper shaft and red and white antenna.
  for (let y = 28; y <= 30; y++) v.set(2, y, 2, 'concrete', tone(concrete, 2, y, 2, 0.04));
  for (let y = 31; y <= 37; y++) {
    v.set(2, y, 2, 'steel', tone(y % 3 === 0 ? red : '#f1efe9', 2, y, 2, 0.04));
  }
  return finalize(
    'cn-tower',
    'CN Tower',
    'building',
    'A slender concrete tower with a glass observation pod, a ringed roof and a striped antenna mast.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 16. Space Needle                                                    */
/* ------------------------------------------------------------------ */

function spaceNeedle(): Blueprint {
  const v = new Vox();
  const white = '#e9e7e1';
  const whiteDim = '#c2c0ba';
  const roof = '#b8b6b0';
  // Round base plaza.
  disc(v, 3, 0, 3, 3.3, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  disc(v, 3, 1, 3, 2.7, 'concrete', (x, y, z) => tone(white, x, y, z, 0.04));
  disc(v, 3, 2, 3, 2.2, 'glass', (x, y, z) => glassTone(C.glassDark, x, y, z));
  // Three sweeping legs and the central core.
  for (let y = 2; y <= 16; y++) {
    const t = (y - 2) / 14;
    const r = 2.6 * (1 - t) + 0.4;
    for (const a of [Math.PI / 2, Math.PI * (7 / 6), Math.PI * (11 / 6)]) {
      const x = 3 + Math.round(Math.cos(a) * r);
      const z = 3 + Math.round(Math.sin(a) * r);
      v.set(x, y, z, 'concrete', tone(white, x, y, z, 0.04));
    }
  }
  for (let y = 3; y <= 16; y++) v.set(3, y, 3, 'concrete', tone(y % 4 === 0 ? whiteDim : white, 3, y, 3, 0.04));
  // Saucer with glass windows, roof and spire.
  disc(v, 3, 17, 3, 3.0, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  for (const y of [18, 19]) {
    disc(v, 3, y, 3, 3.3, 'glass', (x, py, z) => glassTone(py === 18 ? C.glassWarm : C.glassDark, x, py, z));
  }
  disc(v, 3, 20, 3, 3.1, 'concrete', (x, y, z) => tone(white, x, y, z, 0.04));
  disc(v, 3, 21, 3, 1.9, 'concrete', (x, y, z) => tone(roof, x, y, z, 0.05));
  disc(v, 3, 22, 3, 0.9, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.04));
  for (let y = 23; y <= 32; y++) {
    v.set(3, y, 3, 'steel', tone(y > 29 ? '#d6452f' : C.steel, 3, y, 3, 0.04));
  }
  return finalize(
    'space-needle',
    'Space Needle',
    'building',
    'A white tower with three curved legs, a flying-saucer glass deck and a tall spire.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 17. Golden Gate Bridge                                              */
/* ------------------------------------------------------------------ */

function goldenGateBridge(): Blueprint {
  const v = new Vox();
  const orange = '#c8502f';
  const orangeDark = '#9c3b20';
  const road = '#4b5158';
  const water = '#3f7f96';
  // Water beneath the bridge.
  paintBox(v, 0, 12, 0, 0, 0, 4, 'paint', (x, y, z) => tone((x + z) % 5 === 0 ? '#4e93aa' : water, x, y, z, 0.05));
  // Road deck with sidewalks.
  paintBox(v, 0, 12, 3, 3, 1, 3, 'concrete', (x, y, z) => tone(z === 2 ? road : '#a8a39a', x, y, z, 0.05));
  for (const [cx, col] of [
    [1, '#d7d2c4'],
    [4, '#3a6ea8'],
    [6, '#c8443a'],
    [10, '#e0b84a'],
  ] as Array<[number, string]>) {
    v.set(cx, 4, 2, 'paint', col);
  }
  // Two orange suspension towers with cross beams.
  for (const tx of [3, 8]) {
    for (let y = 1; y <= 13; y++) {
      for (let x = tx; x <= tx + 1; x++) {
        for (let z = 1; z <= 3; z++) {
          const edge = x === tx || x === tx + 1 || z === 1 || z === 3;
          if (!edge) continue;
          v.set(x, y, z, 'steel', tone(y % 4 === 0 ? orangeDark : orange, x, y, z, 0.05));
        }
      }
    }
    for (const y of [5, 9, 12]) {
      for (let z = 1; z <= 3; z++) {
        v.set(tx, y, z, 'steel', tone(orangeDark, tx, y, z, 0.05));
        v.set(tx + 1, y, z, 'steel', tone(orangeDark, tx + 1, y, z, 0.05));
      }
    }
    v.set(tx, 14, 2, 'paint', C.gold);
  }
  // Main cables and vertical suspender ropes.
  const cableY = (x: number): number => {
    if (x <= 3) return Math.round(4 + 9 * ((x / 3) ** 2));
    if (x >= 9) return Math.round(4 + 9 * (((12 - x) / 3) ** 2));
    const t = (x - 6) / 2.4;
    return Math.round(13 - 7 * (1 - t * t));
  };
  for (let x = 0; x <= 12; x++) {
    const top = Math.min(13, cableY(x));
    for (const z of [1, 3]) {
      v.set(x, top, z, 'paint', tone(orange, x, top, z, 0.05));
      for (let y = 4; y < top; y += 2) v.set(x, y, z, 'steel', tone(orangeDark, x, y, z, 0.05));
    }
  }
  return finalize(
    'golden-gate-bridge',
    'Golden Gate Bridge',
    'building',
    'An orange-red suspension bridge over blue water with two tall towers, main cables and a road deck.',
    0.72,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* Library                                                             */
/* ------------------------------------------------------------------ */

export function buildingsExtra1(): Blueprint[] {
  return [
    christTheRedeemer(),
    machuPicchu(),
    stonehenge(),
    neuschwansteinCastle(),
    towerBridge(),
    sagradaFamilia(),
    washingtonMonument(),
    lincolnMemorial(),
    arcDeTriomphe(),
    brandenburgGate(),
    notreDame(),
    whiteHouse(),
    buckinghamPalace(),
    tokyoTower(),
    cnTower(),
    spaceNeedle(),
    goldenGateBridge(),
  ];
}

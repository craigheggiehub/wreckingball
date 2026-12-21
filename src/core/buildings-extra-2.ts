import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassPick,
  glassTone,
  paintBox,
  paintShell,
  type Blueprint,
  type MatKey,
  type Paint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Fills a rounded disc of blocks at one height (used for domes). */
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

/* ------------------------------------------------------------------ */
/* 1. Great Sphinx                                                     */
/* ------------------------------------------------------------------ */

function greatSphinx(): Blueprint {
  const v = new Vox();
  const sand = '#d9b877';
  const sandLight = '#ecd29a';
  const sandDark = '#b8945a';
  const gold = '#e2b24a';
  const blue = '#3f6f8f';
  // Plinth.
  paintBox(v, 0, 8, 0, 0, 0, 5, 'concrete', (x, y, z) => tone(sandDark, x, y, z, 0.06));
  // Lion body.
  for (let y = 1; y <= 4; y++) {
    for (let x = 2; x <= 6; x++) {
      for (let z = 0; z <= 3; z++) {
        const edge = x === 2 || x === 6 || z === 0 || z === 3;
        if (!edge && y < 4) continue;
        v.set(x, y, z, 'concrete', tone(y === 4 ? sandLight : sand, x, y, z, 0.06));
      }
    }
  }
  // Haunches and tail.
  for (const x of [1, 7]) {
    for (let y = 1; y <= 2; y++) {
      for (let z = 0; z <= 2; z++) v.set(x, y, z, 'concrete', tone(sandDark, x, y, z, 0.06));
    }
  }
  v.set(1, 3, 0, 'concrete', tone(sandDark, 1, 3, 0, 0.06));
  // Front paws reaching toward +z.
  for (const x of [2, 3, 5, 6]) {
    for (let z = 4; z <= 5; z++) {
      v.set(x, 1, z, 'concrete', tone(sand, x, 1, z, 0.06));
      if (z === 5) v.set(x, 2, z, 'concrete', tone(sandLight, x, 2, z, 0.06));
    }
  }
  // Chest and shoulders.
  for (let y = 1; y <= 5; y++) {
    for (let x = 3; x <= 5; x++) v.set(x, y, 4, 'concrete', tone(y === 5 ? sandLight : sand, x, y, 4, 0.06));
  }
  // Head with striped nemes headdress.
  for (let y = 5; y <= 9; y++) {
    for (let x = 3; x <= 5; x++) {
      for (let z = 4; z <= 5; z++) {
        const headdress = x === 3 || x === 5 || y >= 8;
        const stripe = (x + y) % 2 === 0;
        const mat: MatKey = headdress ? 'paint' : 'concrete';
        const col = headdress ? tone(stripe ? gold : blue, x, y, z, 0.05) : tone(sandLight, x, y, z, 0.05);
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Face details on the front.
  v.set(4, 7, 5, 'dark', C.charcoal);
  v.set(4, 6, 5, 'concrete', tone(sandDark, 4, 6, 5, 0.05));
  v.set(4, 5, 5, 'paint', tone(gold, 4, 5, 5, 0.04));
  // Uraeus cobra on the brow.
  v.set(4, 10, 5, 'paint', C.gold);
  return finalize(
    'great-sphinx',
    'Great Sphinx',
    'building',
    'A sandstone sphinx with a striped gold-and-blue headdress, lion body and outstretched paws.',
    0.7,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 2. Petra Treasury                                                   */
/* ------------------------------------------------------------------ */

function petraTreasury(): Blueprint {
  const v = new Vox();
  const rock = '#b96a52';
  const rockLight = '#d98a6c';
  const rockDark = '#8e4c3b';
  const column = '#e3a98c';
  // Cliff face.
  for (let y = 0; y <= 27; y++) {
    for (let x = 0; x <= 12; x++) {
      const edge = x === 0 || x === 12 || y === 27;
      v.set(x, y, 0, 'concrete', tone(edge ? rockDark : (x + y) % 5 === 0 ? rockLight : rock, x, y, 0, 0.07));
    }
    for (const x of [0, 1, 11, 12]) {
      v.set(x, y, 1, 'concrete', tone(x === 0 || x === 12 ? rockDark : rock, x, y, 1, 0.07));
    }
  }
  // Recessed back wall behind the carved facade.
  paintBox(v, 2, 10, 1, 12, 2, 2, 'concrete', (x, y, z) => tone(rockDark, x, y, z, 0.06));
  // Lower portico columns.
  for (const x of [2, 4, 6, 8, 10]) {
    for (let y = 1; y <= 11; y++) v.set(x, y, 3, 'concrete', tone(column, x, y, 3, 0.05));
    v.set(x, 12, 3, 'concrete', tone(rockLight, x, 12, 3, 0.04));
  }
  // Entablature and pediment.
  paintBox(v, 1, 11, 13, 14, 2, 3, 'concrete', (x, y, z) => tone(y === 14 ? rockLight : column, x, y, z, 0.05));
  for (let i = 0; i <= 4; i++) {
    for (let x = 2 + i; x <= 10 - i; x++) v.set(x, 15 + i, 3, 'concrete', tone(rockLight, x, 15 + i, 3, 0.05));
  }
  // Doorway.
  paintBox(v, 5, 7, 1, 5, 3, 3, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  // Upper tholos.
  for (const x of [4, 6, 8]) {
    for (let y = 15; y <= 21; y++) v.set(x, y, 3, 'concrete', tone(column, x, y, 3, 0.05));
  }
  paintBox(v, 3, 9, 22, 23, 2, 3, 'concrete', (x, y, z) => tone(rockLight, x, y, z, 0.05));
  // Upper pediment and gold urn.
  for (let i = 0; i <= 2; i++) {
    for (let x = 4 + i; x <= 8 - i; x++) v.set(x, 24 + i, 3, 'concrete', tone(rockLight, x, 24 + i, 3, 0.05));
  }
  v.set(6, 27, 3, 'paint', tone(C.gold, 6, 27, 3, 0.04));
  // Rock steps at the sides.
  for (let x = 0; x <= 1; x++) for (let z = 2; z <= 4; z++) v.set(x, 0, z, 'concrete', tone(rockDark, x, 0, z, 0.06));
  for (let x = 11; x <= 12; x++) for (let z = 2; z <= 4; z++) v.set(x, 0, z, 'concrete', tone(rockDark, x, 0, z, 0.06));
  return finalize(
    'petra-treasury',
    'Petra Treasury',
    'building',
    'A rose-red rock cliff carved with a two-tier classical facade, columns, pediment and a gold urn.',
    0.7,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 3. Angkor Wat                                                       */
/* ------------------------------------------------------------------ */

function angkorWat(): Blueprint {
  const v = new Vox();
  const stone = '#8f8672';
  const stoneLight = '#b3a98f';
  const stoneDark = '#665f50';
  const moss = '#5f7a4a';
  // Tiered base.
  paintBox(v, 0, 12, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  paintBox(v, 1, 11, 1, 1, 1, 5, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.06));
  paintBox(v, 2, 10, 2, 2, 2, 4, 'concrete', (x, y, z) => tone(stoneLight, x, y, z, 0.06));
  // Galleries around the second tier.
  for (let x = 2; x <= 10; x++) {
    for (const z of [2, 4]) {
      for (let y = 3; y <= 5; y++) v.set(x, y, z, 'concrete', tone(y === 5 ? stoneLight : stone, x, y, z, 0.06));
    }
  }
  for (const x of [2, 10]) {
    for (let z = 2; z <= 4; z++) {
      for (let y = 3; y <= 5; y++) v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.06));
    }
  }
  // Central lotus tower.
  for (let y = 3; y <= 24; y++) {
    const shrink = y >= 16 ? Math.min(1, Math.floor((y - 16) / 4)) : 0;
    const x0 = 5 + shrink;
    const x1 = 7 - shrink;
    const z0 = 2 + shrink;
    const z1 = 4 - shrink;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!edge && y < 24) continue;
        v.set(x, y, z, 'concrete', tone(y % 4 === 0 ? stoneLight : (x + y) % 7 === 0 ? moss : stone, x, y, z, 0.06));
      }
    }
  }
  for (let y = 25; y <= 28; y++) v.set(6, y, 3, 'concrete', tone(stoneLight, 6, y, 3, 0.05));
  v.set(6, 29, 3, 'paint', tone(C.gold, 6, 29, 3, 0.04));
  // Four corner towers.
  for (const [cx, cz] of [[2, 1], [10, 1], [2, 5], [10, 5]] as Array<[number, number]>) {
    for (let y = 3; y <= 10; y++) {
      const r = y >= 8 ? 0 : 1;
      for (let x = cx - r; x <= cx + r; x++) {
        for (let z = cz - r; z <= cz + r; z++) {
          if (r === 1 && x !== cx && z !== cz) continue;
          v.set(x, y, z, 'concrete', tone(y % 3 === 0 ? stoneLight : stone, x, y, z, 0.06));
        }
      }
    }
    for (let y = 11; y <= 13; y++) v.set(cx, y, cz, 'concrete', tone(stoneLight, cx, y, cz, 0.05));
  }
  // Causeway to the front.
  for (let x = 5; x <= 7; x++) {
    for (let z = 5; z <= 6; z++) v.set(x, 0, z, 'concrete', tone(stoneLight, x, 0, z, 0.05));
  }
  return finalize(
    'angkor-wat',
    'Angkor Wat',
    'building',
    'A tiered sandstone temple with a tall lotus tower, four corner towers and mossy galleries.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 4. Forbidden City                                                   */
/* ------------------------------------------------------------------ */

function forbiddenCity(): Blueprint {
  const v = new Vox();
  const wall = '#a63c2e';
  const wallDark = '#7c2a20';
  const roof = '#e0a52e';
  const roofDark = '#b57c1c';
  const stone = '#d8cfbd';
  // Courtyard floor.
  paintBox(v, 0, 12, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  // Outer red walls with battlements.
  for (let y = 1; y <= 6; y++) {
    paintShell(v, 0, 12, y, 0, 6, 'paint', (x, y, z) => tone(y === 6 ? wallDark : wall, x, y, z, 0.05));
  }
  for (let x = 0; x <= 12; x++) {
    for (const z of [0, 6]) if (x % 2 === 0) v.set(x, 7, z, 'paint', tone(wallDark, x, 7, z, 0.05));
  }
  for (let z = 0; z <= 6; z++) {
    for (const x of [0, 12]) if (z % 2 === 0) v.set(x, 7, z, 'paint', tone(wallDark, x, 7, z, 0.05));
  }
  // Corner towers with golden roofs.
  for (const [cx, cz] of [[0, 0], [12, 0], [0, 6], [12, 6]] as Array<[number, number]>) {
    for (let y = 1; y <= 9; y++) v.set(cx, y, cz, 'paint', tone(wall, cx, y, cz, 0.05));
    v.set(cx, 10, cz, 'roof', tone(roof, cx, 10, cz, 0.06));
    v.set(cx, 11, cz, 'roof', tone(roofDark, cx, 11, cz, 0.06));
  }
  // Central hall.
  for (let y = 1; y <= 10; y++) {
    paintShell(v, 4, 8, y, 2, 4, 'paint', (x, y, z) => {
      const window = y >= 4 && y <= 7 && ((z === 4 && (x === 5 || x === 7)) || ((x === 4 || x === 8) && z === 3));
      return window ? glassTone(C.glassWarm, x, y, z) : tone(y === 10 ? wallDark : wall, x, y, z, 0.05);
    });
  }
  // Double-eave golden roof.
  for (let y = 11; y <= 12; y++) paintBox(v, 3, 9, y, y, 1, 5, 'roof', (x, y, z) => tone(y === 12 ? roofDark : roof, x, y, z, 0.06));
  for (let y = 13; y <= 14; y++) paintBox(v, 4, 8, y, y, 2, 4, 'roof', (x, y, z) => tone(roof, x, y, z, 0.06));
  paintBox(v, 5, 7, 15, 15, 2, 4, 'roof', (x, y, z) => tone(roofDark, x, y, z, 0.06));
  v.set(6, 16, 3, 'paint', C.gold);
  // Front gate.
  for (let y = 1; y <= 8; y++) {
    for (let x = 5; x <= 7; x++) {
      const door = y <= 4 && x === 6;
      v.set(x, y, 6, door ? 'dark' : 'paint', door ? C.charcoal : tone(wall, x, y, 6, 0.05));
    }
  }
  paintBox(v, 4, 8, 9, 9, 5, 6, 'roof', (x, y, z) => tone(roof, x, y, z, 0.06));
  paintBox(v, 5, 7, 10, 10, 5, 6, 'roof', (x, y, z) => tone(roofDark, x, y, z, 0.06));
  return finalize(
    'forbidden-city',
    'Forbidden City',
    'building',
    'A red-walled Chinese palace with golden double-eave roofs, corner towers and a central gate.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 5. Great Wall Watchtower                                            */
/* ------------------------------------------------------------------ */

function greatWallTower(): Blueprint {
  const v = new Vox();
  const stone = '#9a927f';
  const stoneLight = '#c2b8a0';
  const stoneDark = '#6c6556';
  const tile = '#5c5a55';
  // Wall wings left and right.
  for (const [x0, x1] of [[0, 2], [8, 10]] as Array<[number, number]>) {
    for (let y = 0; y <= 8; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 1; z <= 2; z++) {
          const edge = x === x0 || x === x1 || z === 1 || z === 2;
          if (!edge && y < 8) continue;
          v.set(x, y, z, 'concrete', tone(y % 3 === 0 ? stoneLight : stone, x, y, z, 0.06));
        }
      }
    }
    for (let x = x0; x <= x1; x++) {
      if (x % 2 === 0) {
        v.set(x, 9, 1, 'concrete', tone(stoneDark, x, 9, 1, 0.06));
        v.set(x, 9, 2, 'concrete', tone(stoneDark, x, 9, 2, 0.06));
      }
    }
  }
  // Tower base and shaft.
  paintBox(v, 3, 7, 0, 0, 0, 4, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  for (let y = 1; y <= 19; y++) {
    paintShell(v, 3, 7, y, 1, 3, 'concrete', (x, y, z) => {
      const front = z === 3;
      const window = front && (y === 5 || y === 6 || y === 12 || y === 13) && (x === 4 || x === 6);
      const slit = (x === 3 || x === 7) && (y === 8 || y === 15) && z === 2;
      if (window) return glassTone(C.glassDark, x, y, z);
      if (slit) return tone(C.charcoal, x, y, z, 0.04);
      return tone(y % 4 === 0 ? stoneLight : stone, x, y, z, 0.06);
    });
  }
  // Arched doorway on the front.
  for (let y = 1; y <= 3; y++) {
    for (let x = 5; x <= 6; x++) v.set(x, y, 3, 'dark', tone(C.charcoal, x, y, 3, 0.05));
  }
  v.set(5, 4, 3, 'dark', tone(C.charcoal, 5, 4, 3, 0.05));
  v.set(6, 4, 3, 'dark', tone(C.charcoal, 6, 4, 3, 0.05));
  // Crenellated parapet.
  for (let x = 3; x <= 7; x++) {
    for (const z of [1, 3]) {
      v.set(x, 20, z, 'concrete', tone(stoneDark, x, 20, z, 0.06));
      if (x % 2 === 1) v.set(x, 21, z, 'concrete', tone(stoneDark, x, 21, z, 0.06));
    }
  }
  for (const x of [3, 7]) {
    for (let z = 1; z <= 3; z++) {
      v.set(x, 20, z, 'concrete', tone(stoneDark, x, 20, z, 0.06));
      if (z % 2 === 1) v.set(x, 21, z, 'concrete', tone(stoneDark, x, 21, z, 0.06));
    }
  }
  // Small tiled watch pavilion on top.
  for (let y = 20; y <= 22; y++) {
    paintShell(v, 4, 6, y, 1, 3, 'paint', (x, y, z) => tone('#7a3b2c', x, y, z, 0.05));
  }
  paintBox(v, 3, 7, 23, 23, 1, 3, 'roof', (x, y, z) => tone(tile, x, y, z, 0.06));
  paintBox(v, 4, 6, 24, 24, 2, 2, 'roof', (x, y, z) => tone(tile, x, y, z, 0.06));
  v.set(5, 25, 2, 'paint', C.gold);
  return finalize(
    'great-wall-tower',
    'Great Wall Watchtower',
    'building',
    'A stone watchtower on the Great Wall with crenellated battlements, arrow slits and a tiled lookout.',
    0.7,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 6. Blue Mosque                                                      */
/* ------------------------------------------------------------------ */

function blueMosque(): Blueprint {
  const v = new Vox();
  const wall = '#e3ded2';
  const wallDim = '#c7c0b0';
  const dome = '#4f7f9b';
  const domeLight = '#7fa9c0';
  const domeDark = '#355f78';
  // Courtyard platform.
  paintBox(v, 0, 12, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(C.concreteLight, x, y, z, 0.05));
  // Prayer hall shell.
  for (let y = 1; y <= 9; y++) {
    paintShell(v, 2, 10, y, 1, 5, 'concrete', (x, y, z) => {
      const window =
        (y === 4 || y === 5 || y === 7) &&
        ((z === 5 && x >= 3 && x <= 9 && x % 2 === 1) || ((x === 2 || x === 10) && z >= 2 && z <= 4 && z % 2 === 1));
      if (window) return glassTone(C.glassWarm, x, y, z);
      return tone(y === 9 ? wallDim : wall, x, y, z, 0.05);
    });
  }
  // Central dome on a drum.
  for (let i = 0; i < 3; i++) disc(v, 6, 10 + i, 3, 3.4, 'concrete', (x, y, z) => tone(domeLight, x, y, z, 0.05));
  for (let i = 0; i < 3; i++) disc(v, 6, 13 + i, 3, 2.7 - i * 0.7, 'paint', (x, y, z) => tone(i === 2 ? domeDark : dome, x, y, z, 0.06));
  v.set(6, 16, 3, 'paint', C.gold);
  v.set(6, 17, 3, 'paint', C.gold);
  // Semi-domes front and back.
  for (const cz of [0, 6]) {
    for (let i = 0; i < 2; i++) disc(v, 6, 10 + i, cz === 0 ? 1 : 5, 1.6 - i * 0.5, 'paint', (x, y, z) => tone(dome, x, y, z, 0.06));
  }
  // Four minarets.
  for (const [cx, cz] of [[1, 1], [11, 1], [1, 5], [11, 5]] as Array<[number, number]>) {
    for (let y = 1; y <= 26; y++) {
      const balcony = y === 9 || y === 18;
      v.set(cx, y, cz, 'concrete', tone(y >= 19 ? wallDim : wall, cx, y, cz, 0.05));
      if (balcony) {
        v.set(cx + 1, y, cz, 'paint', tone(domeDark, cx + 1, y, cz, 0.05));
        v.set(cx - 1, y, cz, 'paint', tone(domeDark, cx - 1, y, cz, 0.05));
        v.set(cx, y, cz + 1, 'paint', tone(domeDark, cx, y, cz + 1, 0.05));
        v.set(cx, y, cz - 1, 'paint', tone(domeDark, cx, y, cz - 1, 0.05));
      }
    }
    for (let y = 27; y <= 29; y++) v.set(cx, y, cz, 'paint', tone(dome, cx, y, cz, 0.06));
    v.set(cx, 30, cz, 'paint', C.gold);
  }
  // Arched entrance on the front.
  for (let y = 1; y <= 5; y++) {
    for (let x = 5; x <= 7; x++) v.set(x, y, 5, 'dark', tone(C.charcoal, x, y, 5, 0.05));
  }
  return finalize(
    'blue-mosque',
    'Blue Mosque',
    'building',
    'A white Ottoman mosque with cascading blue domes, four balconied minarets and warm lit windows.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 7. Cologne Cathedral                                                */
/* ------------------------------------------------------------------ */

function cologneCathedral(): Blueprint {
  const v = new Vox();
  const stone = '#6f6a62';
  const stoneLight = '#8f897e';
  const stoneDark = '#4f4b45';
  const slate = '#3f4a52';
  // Nave body with gabled roof.
  for (let y = 0; y <= 14; y++) {
    paintShell(v, 2, 6, y, 0, 4, 'concrete', (x, y, z) => {
      const win =
        (y === 5 || y === 6 || y === 10 || y === 11) &&
        ((z === 4 && x === 4) || (z === 0 && x === 4) || ((x === 2 || x === 6) && z === 2));
      if (win) return glassTone(glassPick(x, y, z, 3), x, y, z);
      return tone(y % 5 === 0 ? stoneLight : stone, x, y, z, 0.06);
    });
  }
  for (let i = 0; i <= 2; i++) {
    for (let x = 2 + i; x <= 6 - i; x++) {
      for (let z = 0; z <= 4; z++) v.set(x, 15 + i, z, 'roof', tone(slate, x, 15 + i, z, 0.06));
    }
  }
  // Side aisles and flying buttresses.
  for (const [x0, x1] of [[0, 1], [7, 8]] as Array<[number, number]>) {
    for (let y = 0; y <= 6; y++) {
      paintShell(v, x0, x1, y, 1, 3, 'concrete', (x, y, z) => tone(y % 4 === 0 ? stoneLight : stone, x, y, z, 0.06));
    }
    const bx = x0 === 0 ? 1 : 7;
    for (const z of [1, 3]) {
      for (let y = 7; y <= 11; y++) v.set(bx, y, z, 'concrete', tone(stoneDark, bx, y, z, 0.05));
    }
  }
  // Twin west towers with openwork spires.
  for (const [x0, x1] of [[1, 3], [5, 7]] as Array<[number, number]>) {
    const cx = (x0 + x1) / 2;
    for (let y = 0; y <= 24; y++) {
      paintShell(v, x0, x1, y, 2, 4, 'concrete', (x, y, z) => {
        const belfry =
          y >= 18 &&
          y <= 23 &&
          (((z === 4 || z === 2) && x === cx) || ((x === x0 || x === x1) && z === 3));
        if (belfry) return glassTone(C.glassDark, x, y, z);
        return tone(y >= 24 ? stoneLight : y % 5 === 0 ? stoneDark : stone, x, y, z, 0.06);
      });
    }
    for (let i = 0; i < 9; i++) {
      const y = 25 + i;
      if (i < 4) {
        paintShell(v, cx - 1, cx + 1, y, 2, 4, 'concrete', (x, yy, z) => tone((x + yy + z) % 3 === 0 ? stoneDark : stoneLight, x, yy, z, 0.06));
      } else if (i < 7) {
        v.set(cx, y, 3, 'concrete', tone(stoneLight, cx, y, 3, 0.06));
      } else {
        v.set(cx, y, 3, 'steel', tone(stoneLight, cx, y, 3, 0.05));
      }
    }
    v.set(cx, 34, 3, 'paint', C.gold);
  }
  // Rose window and portal on the front.
  for (let y = 6; y <= 9; y++) {
    for (let x = 4; x <= 6; x++) {
      if (y === 7 && x === 5) continue;
      v.set(x, y, 4, 'glass', glassPick(x, y, 4, 5));
    }
  }
  for (let y = 0; y <= 5; y++) {
    for (let x = 4; x <= 6; x++) {
      const door = y <= 3 && x === 5;
      v.set(x, y, 4, door ? 'dark' : 'concrete', door ? C.charcoal : tone(y === 5 ? stoneLight : stone, x, y, 4, 0.05));
    }
  }
  return finalize(
    'cologne-cathedral',
    'Cologne Cathedral',
    'building',
    'A dark Gothic cathedral with twin openwork spires, a rose window, flying buttresses and a slate nave roof.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 8. US Capitol                                                       */
/* ------------------------------------------------------------------ */

function usCapitol(): Blueprint {
  const v = new Vox();
  const white = '#eae5d8';
  const whiteDim = '#cfc9ba';
  const stone = '#b9b3a5';
  // Base plinth.
  paintBox(v, 0, 12, 0, 0, 1, 5, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  // Main building shell.
  for (let y = 1; y <= 8; y++) {
    paintShell(v, 0, 12, y, 1, 5, 'concrete', (x, y, z) => {
      const col = x === 0 || x === 12;
      const win =
        !col &&
        y >= 3 &&
        y <= 6 &&
        (((z === 5 || z === 1) && x % 2 === 1) || col) &&
        (y === 3 || y === 5);
      if (win) return glassTone(C.glassDark, x, y, z);
      return tone(col ? whiteDim : white, x, y, z, 0.04);
    });
  }
  // Low wing roofs.
  paintBox(v, 1, 4, 9, 9, 2, 4, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  paintBox(v, 8, 11, 9, 9, 2, 4, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  // Portico steps and columns.
  paintBox(v, 4, 8, 0, 0, 6, 6, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  for (const x of [4, 5, 6, 7, 8]) {
    for (let y = 1; y <= 8; y++) v.set(x, y, 6, 'concrete', tone(white, x, y, 6, 0.04));
  }
  paintBox(v, 4, 8, 9, 9, 5, 6, 'concrete', (x, y, z) => tone(white, x, y, z, 0.04));
  // Triangular pediment.
  for (let i = 0; i <= 2; i++) {
    for (let x = 4 + i; x <= 8 - i; x++) v.set(x, 10 + i, 6, 'concrete', tone(white, x, 10 + i, 6, 0.04));
  }
  v.set(6, 12, 6, 'paint', C.gold);
  // Drum and dome.
  for (let y = 9; y <= 11; y++) {
    paintShell(v, 4, 8, y, 2, 4, 'concrete', (x, y, z) => tone(y % 2 === 0 ? whiteDim : white, x, y, z, 0.05));
  }
  for (let i = 0; i < 4; i++) {
    disc(v, 6, 12 + i, 3, 3.3 - i * 0.55, 'concrete', (x, y, z) => tone(i < 2 ? white : whiteDim, x, y, z, 0.05));
  }
  // Lantern cupola and statue.
  for (let y = 16; y <= 18; y++) {
    for (let x = 5; x <= 7; x++) {
      for (let z = 2; z <= 4; z++) {
        if (x === 6 && z === 3) continue;
        v.set(x, y, z, 'concrete', tone(white, x, y, z, 0.05));
      }
    }
  }
  disc(v, 6, 19, 3, 1.1, 'paint', (x, y, z) => tone(C.concreteLight, x, y, z, 0.04));
  for (let y = 20; y <= 22; y++) v.set(6, y, 3, 'paint', tone(y === 22 ? C.gold : C.concreteLight, 6, y, 3, 0.04));
  return finalize(
    'us-capitol',
    'US Capitol',
    'building',
    'A white neoclassical capitol with columned portico, low wings, a domed rotunda and gold statue.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 9. Osaka Castle                                                     */
/* ------------------------------------------------------------------ */

function osakaCastle(): Blueprint {
  const v = new Vox();
  const stone = '#8c8a82';
  const stoneDark = '#63625c';
  const plaster = '#eee9dc';
  const plasterDim = '#d2ccbd';
  const roof = '#3f7f75';
  const roofDark = '#2b5b55';
  const gold = '#e8b53e';
  // Sloped stone base.
  paintBox(v, 0, 10, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  for (let y = 1; y <= 5; y++) {
    const inset = Math.floor(y / 3);
    paintShell(v, 0 + inset, 10 - inset, y, 0 + inset, 6 - inset, 'concrete', (x, yy, z) =>
      tone(yy % 2 === 0 ? stone : stoneDark, x, yy, z, 0.06),
    );
  }
  // First keep tier.
  for (let y = 6; y <= 10; y++) {
    paintShell(v, 2, 8, y, 1, 5, 'concrete', (x, yy, z) => {
      const win = yy >= 8 && yy <= 9 && (((z === 5 || z === 1) && (x === 4 || x === 6)) || ((x === 2 || x === 8) && z === 3));
      if (win) return tone(C.charcoal, x, yy, z, 0.04);
      return tone(yy === 10 ? plasterDim : plaster, x, yy, z, 0.05);
    });
  }
  // First roof with corner ornaments.
  for (let y = 11; y <= 12; y++) paintBox(v, 1, 9, y, y, 0, 6, 'roof', (x, yy, z) => tone(yy === 12 ? roofDark : roof, x, yy, z, 0.06));
  for (const [cx, cz] of [[1, 0], [9, 0], [1, 6], [9, 6]] as Array<[number, number]>) v.set(cx, 13, cz, 'paint', gold);
  // Second keep tier.
  for (let y = 13; y <= 16; y++) {
    paintShell(v, 3, 7, y, 2, 4, 'concrete', (x, yy, z) => {
      const win = yy === 15 && ((z === 4 && x === 5) || ((x === 3 || x === 7) && z === 3));
      return win ? tone(C.charcoal, x, yy, z, 0.04) : tone(plaster, x, yy, z, 0.05);
    });
  }
  for (let y = 17; y <= 18; y++) paintBox(v, 2, 8, y, y, 1, 5, 'roof', (x, yy, z) => tone(yy === 18 ? roofDark : roof, x, yy, z, 0.06));
  // Top keep tier and gable roof.
  for (let y = 19; y <= 22; y++) {
    paintShell(v, 4, 6, y, 2, 4, 'concrete', (x, yy, z) => tone(yy === 21 && z === 4 && x === 5 ? C.charcoal : plaster, x, yy, z, 0.05));
  }
  paintBox(v, 3, 7, 23, 23, 2, 4, 'roof', (x, yy, z) => tone(roof, x, yy, z, 0.06));
  paintBox(v, 4, 6, 24, 24, 3, 3, 'roof', (x, yy, z) => tone(roofDark, x, yy, z, 0.06));
  v.set(4, 25, 3, 'paint', gold);
  v.set(6, 25, 3, 'paint', gold);
  // Golden shachihoko on the ridge.
  v.set(4, 26, 3, 'paint', tone(gold, 4, 26, 3, 0.04));
  v.set(6, 26, 3, 'paint', tone(gold, 6, 26, 3, 0.04));
  return finalize(
    'osaka-castle',
    'Osaka Castle',
    'building',
    'A white Japanese keep on a sloped stone base with layered teal roofs and golden roof ornaments.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 10. Mont Saint-Michel                                               */
/* ------------------------------------------------------------------ */

function montSaintMichel(): Blueprint {
  const v = new Vox();
  const rock = '#7f7a6d';
  const rockDark = '#5d594f';
  const wall = '#cfc5ad';
  const wallDim = '#aaa18c';
  const slate = '#4a525c';
  const spire = '#3d444d';
  // Rocky island base.
  for (let y = 0; y <= 3; y++) {
    const inset = y === 3 ? 1 : 0;
    paintBox(v, 0 + inset, 10 - inset, y, y, 0 + inset, 6 - inset, 'concrete', (x, yy, z) =>
      tone((x + z + yy) % 4 === 0 ? rockDark : rock, x, yy, z, 0.07),
    );
  }
  // Abbey walls.
  for (let y = 4; y <= 13; y++) {
    paintShell(v, 2, 8, y, 1, 5, 'concrete', (x, yy, z) => {
      const win =
        yy >= 6 &&
        yy <= 11 &&
        yy % 2 === 0 &&
        ((z === 5 && (x === 3 || x === 5 || x === 7)) || ((x === 2 || x === 8) && z === 3));
      if (win) return glassTone(C.glassDark, x, yy, z);
      return tone(yy === 13 ? wallDim : yy % 3 === 0 ? wallDim : wall, x, yy, z, 0.05);
    });
  }
  // Pitched slate roofs.
  for (let i = 0; i <= 2; i++) {
    for (let x = 2 + i; x <= 8 - i; x++) {
      for (let z = 1; z <= 5; z++) v.set(x, 14 + i, z, 'roof', tone(slate, x, 14 + i, z, 0.06));
    }
  }
  // Central abbey tower.
  for (let y = 14; y <= 24; y++) {
    paintShell(v, 4, 6, y, 2, 4, 'concrete', (x, yy, z) => {
      const win = yy >= 17 && yy <= 21 && yy % 2 === 1 && ((z === 4 && x === 5) || ((x === 4 || x === 6) && z === 3));
      return win ? glassTone(C.glassWarm, x, yy, z) : tone(yy % 4 === 0 ? wallDim : wall, x, yy, z, 0.05);
    });
  }
  for (let y = 25; y <= 28; y++) {
    const inset = y - 25 < 2 ? 0 : 1;
    paintShell(v, 4 - inset, 6 + inset, y, 2 - inset, 4 + inset, 'concrete', (x, yy, z) => tone(wall, x, yy, z, 0.05));
  }
  // Tall spire.
  for (let y = 29; y <= 36; y++) {
    if (y < 32) {
      for (let x = 4; x <= 6; x++) for (let z = 2; z <= 4; z++) v.set(x, y, z, 'roof', tone(spire, x, y, z, 0.06));
    } else {
      v.set(5, y, 3, 'roof', tone(spire, 5, y, 3, 0.06));
    }
  }
  v.set(5, 37, 3, 'paint', C.gold);
  // Corner turrets.
  for (const [cx, cz] of [[2, 1], [8, 1], [2, 5], [8, 5]] as Array<[number, number]>) {
    for (let y = 14; y <= 17; y++) v.set(cx, y, cz, 'concrete', tone(wallDim, cx, y, cz, 0.05));
    v.set(cx, 18, cz, 'roof', tone(slate, cx, 18, cz, 0.06));
  }
  // Gatehouse and ramp at the front.
  for (let y = 4; y <= 8; y++) {
    for (let x = 4; x <= 6; x++) {
      const door = y <= 6 && x === 5;
      v.set(x, y, 5, door ? 'dark' : 'concrete', door ? C.charcoal : tone(wallDim, x, y, 5, 0.05));
    }
  }
  for (let z = 4; z <= 6; z++) for (let x = 4; x <= 6; x++) v.set(x, 4, z, 'concrete', tone(rockDark, x, 4, z, 0.06));
  return finalize(
    'mont-saint-michel',
    'Mont Saint-Michel',
    'building',
    'A fortified tidal island abbey with stone walls, slate roofs, corner turrets and a tall central spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 11. Hallgrimskirkja                                                 */
/* ------------------------------------------------------------------ */

function hallgrimskirkja(): Blueprint {
  const v = new Vox();
  const concrete = '#b9bdc0';
  const concreteLight = '#d5d8da';
  const concreteDark = '#8d9296';
  // Base floor.
  paintBox(v, 0, 8, 0, 0, 1, 5, 'concrete', (x, y, z) => tone(concreteDark, x, y, z, 0.05));
  // Stepped wings.
  for (const [x0, x1] of [[0, 2], [6, 8]] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) {
      const dist = x0 === 0 ? 2 - x : x - 6;
      const top = 10 - dist * 3;
      for (let y = 1; y <= top; y++) {
        for (let z = 2; z <= 5; z++) {
          const edge = z === 2 || z === 5 || x === x0 || x === x1;
          if (!edge && y < top) continue;
          const win = z === 5 && y >= 3 && y <= top - 2 && y % 3 === 1 && x === (x0 + x1) / 2;
          v.set(
            x,
            y,
            z,
            win ? 'glass' : 'concrete',
            win ? glassTone(C.glassDark, x, y, z) : tone((x + z) % 3 === 0 ? concreteLight : y === top ? concreteLight : concrete, x, y, z, 0.05),
          );
        }
      }
    }
  }
  // Central tower.
  for (let y = 1; y <= 26; y++) {
    paintShell(v, 3, 5, y, 2, 5, 'concrete', (x, yy, z) => {
      const win =
        yy >= 8 &&
        yy <= 22 &&
        yy % 4 === 1 &&
        ((z === 5 && x === 4) || ((x === 3 || x === 5) && z === 4));
      if (win) return glassTone(C.glassWarm, x, yy, z);
      return tone(yy % 5 === 0 ? concreteDark : yy > 23 ? concreteLight : concrete, x, yy, z, 0.05);
    });
  }
  // Tall tapered spire.
  for (let i = 0; i < 12; i++) {
    const y = 27 + i;
    if (i < 3) {
      const w = i < 2 ? 1 : 0;
      paintShell(v, 4 - w, 4 + w, y, 4 - w, 4 + w, 'concrete', (x, yy, z) => tone(concreteLight, x, yy, z, 0.05));
    } else if (i < 6) {
      for (let x = 3; x <= 5; x++) {
        for (let z = 3; z <= 5; z++) {
          if (x === 4 && z === 4) continue;
          v.set(x, y, z, 'concrete', tone(i < 4 ? concreteLight : concrete, x, y, z, 0.05));
        }
      }
    } else if (i < 9) {
      v.set(4, y, 4, 'concrete', tone(concrete, 4, y, 4, 0.05));
      if (i < 7) {
        v.set(4, y, 3, 'concrete', tone(concrete, 4, y, 3, 0.05));
        v.set(4, y, 5, 'concrete', tone(concrete, 4, y, 5, 0.05));
        v.set(3, y, 4, 'concrete', tone(concrete, 3, y, 4, 0.05));
        v.set(5, y, 4, 'concrete', tone(concrete, 5, y, 4, 0.05));
      }
    } else {
      v.set(4, y, 4, 'steel', tone(concreteDark, 4, y, 4, 0.05));
    }
  }
  v.set(4, 39, 4, 'paint', C.gold);
  // Stepped front facade with a dark doorway.
  for (let x = 2; x <= 6; x++) {
    const top = 5 + (2 - Math.abs(x - 4)) * 2;
    for (let y = 1; y <= top; y++) v.set(x, y, 6, 'concrete', tone((x + y) % 2 === 0 ? concreteLight : concrete, x, y, 6, 0.05));
  }
  for (let y = 1; y <= 5; y++) v.set(4, y, 6, 'dark', tone(C.charcoal, 4, y, 6, 0.05));
  return finalize(
    'hallgrimskirkja',
    'Hallgrimskirkja',
    'building',
    'A grey concrete church with stepped basalt-like wings, a tall central tower and a tapered spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 12. Burj Al Arab                                                    */
/* ------------------------------------------------------------------ */

function burjAlArab(): Blueprint {
  const v = new Vox();
  const white = '#eef1f2';
  const whiteDim = '#cfd6da';
  const glass = '#3f7fa6';
  const glassLight = '#6fb1d0';
  // Island base.
  paintBox(v, 0, 6, 0, 0, 1, 5, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  // Mast spine at x=3, z=2..4.
  for (let y = 1; y <= 37; y++) {
    for (let z = 2; z <= 4; z++) {
      const edge = z === 2 || z === 4 || y % 6 === 0;
      v.set(3, y, z, 'steel', tone(edge ? white : whiteDim, 3, y, z, 0.05));
    }
  }
  // Sail-shaped glass front, widening with height.
  for (let y = 2; y <= 33; y++) {
    const w = Math.min(4, 1 + Math.floor((y - 2) / 7));
    for (let x = 4; x <= 3 + w; x++) {
      for (let z = 2; z <= 4; z++) {
        const frame = x === 3 + w || z === 2 || z === 4 || y % 5 === 0;
        const mat: MatKey = frame ? 'concrete' : 'glass';
        const col = frame
          ? tone(x === 3 + w ? white : whiteDim, x, y, z, 0.04)
          : glassTone((x + y) % 3 === 0 ? glassLight : glass, x, y, z);
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Curved white sail edge at the back.
  for (let y = 2; y <= 34; y++) {
    const x = Math.max(4, 3 + Math.min(4, 1 + Math.floor((y - 2) / 7)));
    v.set(x, y, 3, 'concrete', tone(white, x, y, 3, 0.04));
  }
  // Helipad and spire.
  disc(v, 5, 34, 3, 2.2, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.04));
  disc(v, 5, 35, 3, 1.6, 'paint', (x, y, z) => tone('#3f6f8f', x, y, z, 0.05));
  v.set(5, 35, 3, 'paint', C.gold);
  for (let y = 36; y <= 39; y++) v.set(3, y, 3, 'steel', tone(white, 3, y, 3, 0.04));
  v.set(3, 39, 3, 'paint', C.gold);
  return finalize(
    'burj-al-arab',
    'Burj Al Arab',
    'building',
    'A white sail-shaped hotel tower with a blue glass front, helipad and tall mast spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 13. Taipei 101                                                      */
/* ------------------------------------------------------------------ */

function taipei101(): Blueprint {
  const v = new Vox();
  const glass = '#4f9b8a';
  const glassLight = '#7fc4b2';
  const frame = '#c9d3d2';
  const frameDark = '#8fa09e';
  // Podium base.
  paintBox(v, 1, 5, 0, 0, 1, 5, 'concrete', (x, y, z) => tone(frameDark, x, y, z, 0.05));
  for (let y = 1; y <= 3; y++) {
    paintShell(v, 1, 5, y, 1, 5, 'concrete', (x, yy, z) => {
      const win = yy === 2 && ((z === 5 && x === 3) || ((x === 1 || x === 5) && z === 3));
      return win ? glassTone(C.glassWarm, x, yy, z) : tone(frame, x, yy, z, 0.05);
    });
  }
  // Eight flared bamboo-like segments.
  for (let s = 0; s < 8; s++) {
    const y0 = 4 + s * 4;
    for (let dy = 0; dy < 4; dy++) {
      const y = y0 + dy;
      const wide = dy >= 2;
      const x0 = wide ? 1 : 2;
      const x1 = wide ? 5 : 4;
      const z0 = wide ? 1 : 2;
      const z1 = wide ? 5 : 4;
      paintShell(v, x0, x1, y, z0, z1, 'concrete', (x, yy, z) => {
        const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
        const band = dy === 0 || dy === 3;
        if (band || corner) return tone(dy === 3 ? frame : frameDark, x, yy, z, 0.05);
        return glassTone((x + yy + z) % 4 === 0 ? glassLight : glass, x, yy, z);
      });
    }
  }
  // Crown and spire.
  paintBox(v, 2, 4, 36, 36, 2, 4, 'concrete', (x, y, z) => tone(frame, x, y, z, 0.05));
  for (let y = 37; y <= 39; y++) v.set(3, y, 3, 'steel', tone(frame, 3, y, 3, 0.04));
  v.set(3, 39, 3, 'paint', C.gold);
  return finalize(
    'taipei-101',
    'Taipei 101',
    'building',
    'A green glass skyscraper of eight flared bamboo-like segments topped by a slender spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 14. Chrysler Building                                               */
/* ------------------------------------------------------------------ */

function chryslerBuilding(): Blueprint {
  const v = new Vox();
  const stone = '#d7d3c8';
  const stoneDim = '#b3aea2';
  const steel = '#c9d1d6';
  const steelLight = '#eef2f4';
  const steelDark = '#8f989e';
  // Base block.
  paintBox(v, 0, 6, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(stoneDim, x, y, z, 0.05));
  for (let y = 1; y <= 8; y++) {
    paintShell(v, 0, 6, y, 0, 6, 'concrete', (x, yy, z) => {
      const win =
        yy >= 2 &&
        yy <= 7 &&
        yy % 2 === 0 &&
        (((z === 6 || z === 0) && x % 2 === 1) || ((x === 0 || x === 6) && z % 2 === 1));
      return win ? glassTone(C.glassDark, x, yy, z) : tone(yy === 8 ? stone : stoneDim, x, yy, z, 0.05);
    });
  }
  // Shaft with vertical window stripes.
  for (let y = 9; y <= 27; y++) {
    paintShell(v, 2, 4, y, 2, 4, 'concrete', (x, yy, z) => {
      const corner = (x === 2 || x === 4) && (z === 2 || z === 4);
      if (corner) return tone(stone, x, yy, z, 0.05);
      return yy % 3 === 0 ? tone(stone, x, yy, z, 0.05) : glassTone(C.glassDark, x, yy, z);
    });
  }
  // Art deco sunburst crown.
  for (let i = 0; i < 6; i++) {
    const y = 28 + i;
    const w = i < 2 ? 2 : i < 4 ? 1 : 0;
    const x0 = 3 - w;
    const x1 = 3 + w;
    const z0 = 3 - w;
    const z1 = 3 + w;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!edge && i < 5) continue;
        const col = (x + y + z) % 2 === 0 ? steelLight : steel;
        v.set(x, y, z, 'steel', tone(i === 5 ? steelDark : col, x, y, z, 0.05));
      }
    }
  }
  // Needle spire.
  for (let y = 34; y <= 39; y++) v.set(3, y, 3, 'steel', tone(y > 37 ? steelLight : steel, 3, y, 3, 0.04));
  return finalize(
    'chrysler-building',
    'Chrysler Building',
    'building',
    'An Art Deco stone tower with vertical window stripes, a silver sunburst crown and needle spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 15. Flatiron Building                                               */
/* ------------------------------------------------------------------ */

function flatironBuilding(): Blueprint {
  const v = new Vox();
  const stone = '#d9cbb0';
  const stoneLight = '#efe4cd';
  const stoneDark = '#b09f82';
  const roof = '#7c7f7c';
  // Wedge footprint: wide at the back (z=0), narrow prow at the front (z=6).
  const spans: Array<[number, number]> = [[0, 6], [0, 6], [1, 5], [1, 5], [2, 4], [2, 4], [3, 3]];
  // Ground floor.
  for (let z = 0; z <= 6; z++) {
    const [x0, x1] = spans[z];
    for (let x = x0; x <= x1; x++) v.set(x, 0, z, 'concrete', tone(stoneDark, x, 0, z, 0.05));
  }
  // Limestone shaft with window grid.
  for (let y = 1; y <= 25; y++) {
    for (let z = 0; z <= 6; z++) {
      const [x0, x1] = spans[z];
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || z === 0 || z === 6;
        if (!edge) continue;
        const corner = (x === x0 || x === x1) && (z === 0 || z === 6);
        const win = !corner && y % 3 !== 0 && (x === x0 || x === x1 ? z % 2 === 0 : x % 2 === 0);
        if (win) v.set(x, y, z, 'glass', glassTone((x + y + z) % 3 === 0 ? C.glassWarm : C.glassDark, x, y, z));
        else v.set(x, y, z, 'concrete', tone(corner ? stoneDark : y % 5 === 0 ? stoneLight : stone, x, y, z, 0.05));
      }
    }
  }
  // Cornice and roof.
  for (let z = 0; z <= 6; z++) {
    const [x0, x1] = spans[z];
    for (let x = x0; x <= x1; x++) {
      v.set(x, 26, z, 'concrete', tone(stoneLight, x, 26, z, 0.04));
      v.set(x, 27, z, 'roof', tone(roof, x, 27, z, 0.06));
    }
  }
  // Rooftop water tank.
  for (let y = 28; y <= 30; y++) v.set(3, y, 2, 'steel', tone(C.steelDark, 3, y, 2, 0.05));
  v.set(3, 31, 2, 'steel', tone(C.steel, 3, 31, 2, 0.05));
  return finalize(
    'flatiron-building',
    'Flatiron Building',
    'building',
    'A narrow triangular limestone tower with a grid of windows, a heavy cornice and a rooftop water tank.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 16. The Shard                                                       */
/* ------------------------------------------------------------------ */

function theShard(): Blueprint {
  const v = new Vox();
  const glass = '#7fa9c4';
  const glassLight = '#b7d3e2';
  const glassDark = '#4f7b96';
  const steel = '#d7e0e5';
  // Base.
  paintBox(v, 0, 8, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(C.concreteDark, x, y, z, 0.05));
  // Tapering glass shard.
  for (let y = 1; y <= 38; y++) {
    const t = y / 38;
    const hx = Math.max(0, Math.round(4 * (1 - t)));
    const hz = Math.max(0, Math.round(3 * (1 - t)));
    const x0 = 4 - hx;
    const x1 = 4 + hx;
    const z0 = 3 - hz;
    const z1 = 3 + hz;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (!edge && y < 38) continue;
        const mullion = (x + z + y) % 4 === 0 || y % 6 === 0;
        const mat: MatKey = mullion ? 'steel' : 'glass';
        const col = mullion
          ? tone(steel, x, y, z, 0.04)
          : glassTone((x + y) % 3 === 0 ? glassLight : (x + z) % 3 === 0 ? glassDark : glass, x, y, z);
        v.set(x, y, z, mat, col);
      }
    }
  }
  // Spire tip.
  v.set(4, 39, 3, 'steel', tone(steel, 4, 39, 3, 0.04));
  return finalize(
    'the-shard',
    'The Shard',
    'building',
    'A tall glass pyramid shard with a steel mullion grid, tapering to a sharp spire.',
    0.68,
    v.cells(),
  );
}

/* ------------------------------------------------------------------ */
/* 17. Marina Bay Sands                                                */
/* ------------------------------------------------------------------ */

function marinaBaySands(): Blueprint {
  const v = new Vox();
  const glass = '#4f8fb0';
  const glassLight = '#86bdd6';
  const white = '#eef0ee';
  const whiteDim = '#c9cfcd';
  const green = '#4f8a5b';
  // Podium.
  paintBox(v, 0, 12, 0, 0, 0, 6, 'concrete', (x, y, z) => tone(whiteDim, x, y, z, 0.05));
  // Three hotel towers.
  for (const x0 of [1, 5, 9]) {
    const x1 = x0 + 1;
    for (let y = 1; y <= 22; y++) {
      paintShell(v, x0, x1, y, 1, 4, 'concrete', (x, yy, z) => {
        const corner = (x === x0 || x === x1) && (z === 1 || z === 4);
        const band = yy % 4 === 0;
        if (corner || band) return tone(white, x, yy, z, 0.04);
        return glassTone((x + yy + z) % 4 === 0 ? glassLight : glass, x, yy, z);
      });
    }
  }
  // SkyPark boat-shaped deck.
  paintBox(v, 0, 12, 23, 23, 0, 6, 'concrete', (x, y, z) => tone((x + z) % 5 === 0 ? whiteDim : white, x, y, z, 0.04));
  paintBox(v, 0, 12, 24, 24, 1, 5, 'concrete', (x, y, z) => tone(white, x, y, z, 0.04));
  // Curved raised ends.
  for (let x = 0; x <= 1; x++) {
    for (let z = 0; z <= 6; z++) {
      v.set(x, 25, z, 'concrete', tone(white, x, 25, z, 0.04));
      if (z >= 1 && z <= 5) v.set(x, 26, z, 'concrete', tone(white, x, 26, z, 0.04));
    }
  }
  for (let x = 11; x <= 12; x++) {
    for (let z = 0; z <= 6; z++) {
      v.set(x, 25, z, 'concrete', tone(white, x, 25, z, 0.04));
      if (z >= 1 && z <= 5) v.set(x, 26, z, 'concrete', tone(white, x, 26, z, 0.04));
    }
  }
  // Rooftop garden and infinity pool.
  for (let x = 2; x <= 10; x++) {
    for (let z = 1; z <= 5; z++) {
      if (x >= 4 && x <= 8 && z >= 2 && z <= 4) {
        v.set(x, 25, z, 'glass', glassTone(glassLight, x, 25, z));
      } else if ((x + z) % 2 === 0) {
        v.set(x, 25, z, 'paint', tone(green, x, 25, z, 0.06));
      }
    }
  }
  return finalize(
    'marina-bay-sands',
    'Marina Bay Sands',
    'building',
    'Three blue glass hotel towers joined by a boat-shaped SkyPark with a rooftop garden and infinity pool.',
    0.68,
    v.cells(),
  );
}

export function buildingsExtra2(): Blueprint[] {
  return [
    greatSphinx(),
    petraTreasury(),
    angkorWat(),
    forbiddenCity(),
    greatWallTower(),
    blueMosque(),
    cologneCathedral(),
    usCapitol(),
    osakaCastle(),
    montSaintMichel(),
    hallgrimskirkja(),
    burjAlArab(),
    taipei101(),
    chryslerBuilding(),
    flatironBuilding(),
    theShard(),
    marinaBaySands(),
  ];
}

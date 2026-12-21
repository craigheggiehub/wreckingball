import {
  C,
  Vox,
  finalize,
  tone,
  glassTone,
  paintBox,
  paintShell,
  type Blueprint,
  type MatKey,
} from './blueprints';

/* More common buildings: homes, farm, industry, roadside and shops. */

function cottage(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const FRONT = D - 1;
  const wall = '#efe4cf';
  const beam = '#7a5236';
  // Stone plinth and timber-framed plaster walls (y = 0..4).
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if ((ex && ez) || y === 4) {
          v.set(x, y, z, 'wood', tone(beam, x, y, z, 0.06));
          continue;
        }
        if (z === FRONT && x === 3 && y <= 2) {
          v.set(x, y, z, 'wood', tone(y === 2 ? C.woodDark : C.wood, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && (x === 1 || x === 5) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (ex && (z === 2 || z === 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.04));
      }
    }
  }
  // Steep thatched gable roof (y = 5..9).
  for (let row = 0; row < 5; row++) {
    const x0 = Math.max(0, row - 1);
    const x1 = W - 1 - Math.max(0, row - 1);
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= FRONT + 1; z++) {
        const col = (row + z) % 2 === 0 ? '#b08a4f' : '#9c7740';
        v.set(x, 5 + row, z, 'roof', tone(col, x, 5 + row, z, 0.07));
      }
    }
  }
  // Brick chimney and front porch posts.
  for (let y = 5; y <= 11; y++) v.set(1, y, 1, 'brick', tone(C.brickRed, 1, y, 1, 0.08, 3));
  v.set(1, 11, 1, 'paint', tone(C.charcoal, 1, 11, 1, 0.05));
  for (const x of [2, 4]) {
    for (let y = 0; y <= 3; y++) v.set(x, y, FRONT + 1, 'wood', tone(C.woodDark, x, y, FRONT + 1, 0.06));
  }
  for (let x = 2; x <= 4; x++) v.set(x, 4, FRONT + 1, 'roof', tone('#7c5a34', x, 4, FRONT + 1, 0.06));
  // Flower boxes under the front windows.
  for (const x of [1, 5]) {
    v.set(x, 0, FRONT + 1, 'wood', tone(C.wood, x, 0, FRONT + 1, 0.05));
    v.set(x, 1, FRONT + 1, 'paint', tone(x === 1 ? '#d96a6a' : '#e8b84a', x, 1, FRONT + 1, 0.08));
  }
  return finalize(
    'cottage',
    'Cottage',
    'building',
    'A cosy timber-framed cottage with a steep thatched roof, porch and flower boxes.',
    0.7,
    v.cells(),
  );
}

function bungalow(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const FRONT = D - 1;
  const wall = '#e7dcc4';
  const trim = '#5f8f8a';
  // Low single-storey walls (y = 0..4).
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'brick', tone(C.brickWarm, x, y, z, 0.07, 2));
          continue;
        }
        if ((ex && ez) || y === 4) {
          v.set(x, y, z, 'paint', tone(trim, x, y, z, 0.04));
          continue;
        }
        if (z === FRONT && x === 4 && y <= 2) {
          v.set(x, y, z, 'wood', tone(y === 2 ? C.woodDark : '#9b6a3f', x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && (x === 1 || x === 2 || x === 6 || x === 7) && y >= 1 && y <= 2) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        if (ex && (z === 2 || z === 3) && y >= 1 && y <= 2) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.04));
      }
    }
  }
  // Low hipped roof (y = 5..7).
  for (let row = 0; row < 3; row++) {
    const x0 = row;
    const x1 = W - 1 - row;
    const z0 = row > 1 ? 1 : 0;
    const z1 = row > 1 ? FRONT - 1 : FRONT;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        v.set(x, 5 + row, z, 'roof', tone(row % 2 === 0 ? '#7a4a3a' : '#6c4032', x, 5 + row, z, 0.07));
      }
    }
  }
  // Wide covered porch with deck and steps (z = FRONT + 1).
  for (let x = 2; x <= 6; x++) {
    v.set(x, 0, FRONT + 1, 'wood', tone('#b98b5e', x, 0, FRONT + 1, 0.06));
    v.set(x, 3, FRONT + 1, 'wood', tone(C.woodDark, x, 3, FRONT + 1, 0.05));
  }
  for (const x of [2, 6]) {
    v.set(x, 1, FRONT + 1, 'wood', tone(C.woodDark, x, 1, FRONT + 1, 0.05));
    v.set(x, 2, FRONT + 1, 'wood', tone(C.woodDark, x, 2, FRONT + 1, 0.05));
  }
  for (let x = 1; x <= 7; x++) {
    v.set(x, 4, FRONT + 1, 'roof', tone('#7a4a3a', x, 4, FRONT + 1, 0.06));
  }
  // Chimney on the left hip.
  for (let y = 5; y <= 9; y++) v.set(1, y, 1, 'brick', tone(C.brickRed, 1, y, 1, 0.08, 2));
  return finalize(
    'bungalow',
    'Bungalow',
    'building',
    'A single-storey bungalow with a low hipped roof, wide porch and teal trim.',
    0.7,
    v.cells(),
  );
}

function villa(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 6;
  const FRONT = D - 1;
  const wall = '#f1e2c4';
  const stone = '#cbb893';
  // Two-storey stucco villa (y = 0..7).
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y <= 1) {
          v.set(x, y, z, 'concrete', tone(stone, x, y, z, 0.06));
          continue;
        }
        if (y === 4 || y === 7) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (z === FRONT && x === 4 && y <= 3) {
          v.set(x, y, z, 'wood', tone(y === 3 ? C.woodDark : '#8a5a34', x, y, z, 0.05));
          continue;
        }
        const winCol = x >= 1 && x <= 7;
        const frontWin = z === FRONT && (x === 1 || x === 2 || x === 6 || x === 7) && (y === 2 || y === 3 || y === 5 || y === 6);
        const sideWin = x !== 0 && x !== W - 1 ? false : (ex && (z === 2 || z === 4) && (y === 2 || y === 3 || y === 5 || y === 6));
        if (frontWin || sideWin) {
          const shutter = (y === 2 || y === 5) && z === FRONT && winCol;
          v.set(x, y, z, shutter ? 'paint' : 'glass', shutter ? tone('#5d8562', x, y, z, 0.05) : glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.035));
      }
    }
  }
  // Terracotta hipped roof (y = 8..11).
  for (let row = 0; row < 4; row++) {
    const x0 = row;
    const x1 = W - 1 - row;
    const z0 = row > 2 ? 1 : 0;
    const z1 = row > 2 ? FRONT - 1 : FRONT;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        v.set(x, 8 + row, z, 'roof', tone(row % 2 === 0 ? '#c06a45' : '#ad5c3a', x, 8 + row, z, 0.07));
      }
    }
  }
  // Front balcony with balustrade and awning over the door.
  for (let x = 3; x <= 5; x++) {
    v.set(x, 4, FRONT + 1, 'concrete', tone(C.creamLight, x, 4, FRONT + 1, 0.05));
    if (x !== 4) v.set(x, 5, FRONT + 1, 'concrete', tone(C.creamLight, x, 5, FRONT + 1, 0.05));
    v.set(x, 6, FRONT + 1, 'concrete', tone(C.creamLight, x, 6, FRONT + 1, 0.05));
  }
  v.set(3, 0, FRONT + 1, 'paint', tone('#5d8562', 3, 0, FRONT + 1, 0.08));
  // Tall cypress trees in pots either side of the steps.
  for (const x of [1, 7]) {
    v.set(x, 0, FRONT + 1, 'roof', tone('#b37a4c', x, 0, FRONT + 1, 0.08));
    for (let y = 1; y <= 3; y++) v.set(x, y, FRONT + 1, 'paint', tone('#3f6f4a', x, y, FRONT + 1, 0.1));
  }
  return finalize(
    'villa',
    'Villa',
    'building',
    'A two-storey cream villa with a terracotta hip roof, green shutters, balcony and cypress trees.',
    0.7,
    v.cells(),
  );
}

function farmhouse(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 6;
  const FRONT = D - 1;
  const wall = '#e9e4d8';
  const barnRed = '#a5433a';
  // Stone ground floor and clapboard upper floor (y = 0..7).
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.09));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && x === 5 && y <= 3) {
          v.set(x, y, z, 'wood', tone(y === 3 ? C.woodDark : barnRed, x, y, z, 0.06));
          continue;
        }
        if (z === FRONT && (x === 2 || x === 3 || x === 7 || x === 8) && (y === 2 || y === 3 || y === 6 || y === 7)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (ex && (z === 2 || z === 4) && (y === 2 || y === 3 || y === 6 || y === 7)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        if (y <= 3) v.set(x, y, z, 'concrete', tone(y % 2 === 0 ? C.concrete : C.concreteLight, x, y, z, 0.06));
        else v.set(x, y, z, 'paint', tone(y % 2 === 0 ? wall : '#dcd6c8', x, y, z, 0.03));
      }
    }
  }
  // Standing-seam gable roof (y = 8..12).
  for (let row = 0; row < 5; row++) {
    const x0 = Math.max(0, row - 1);
    const x1 = W - 1 - Math.max(0, row - 1);
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= FRONT + 1; z++) {
        v.set(x, 8 + row, z, 'roof', tone('#5c6a72', x, 8 + row, z, 0.06));
      }
    }
  }
  // Wraparound porch (z = FRONT + 1) with posts and rail.
  for (let x = 1; x <= W - 2; x++) {
    v.set(x, 0, FRONT + 1, 'wood', tone('#b08a62', x, 0, FRONT + 1, 0.06));
    v.set(x, 3, FRONT + 1, 'wood', tone(C.woodDark, x, 3, FRONT + 1, 0.05));
    if (x !== 5) v.set(x, 1, FRONT + 1, 'paint', tone('#f4f0e6', x, 1, FRONT + 1, 0.04));
  }
  for (const x of [1, 4, 7, W - 2]) {
    for (let y = 1; y <= 3; y++) v.set(x, y, FRONT + 1, 'paint', tone('#f4f0e6', x, y, FRONT + 1, 0.04));
  }
  // Brick chimney.
  for (let y = 8; y <= 14; y++) v.set(1, y, 2, 'brick', tone(C.brickRed, 1, y, 2, 0.08, 2));
  v.set(1, 14, 2, 'paint', tone(C.charcoal, 1, 14, 2, 0.05));
  return finalize(
    'farmhouse',
    'Farmhouse',
    'building',
    'A white farmhouse with a stone base, grey gable roof, wraparound porch and brick chimney.',
    0.7,
    v.cells(),
  );
}

function stable(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 6;
  const FRONT = D - 1;
  const wood = '#9b5b3b';
  const woodDark = '#7c452c';
  const trim = '#f2ede2';
  // Timber board walls (y = 0..6) with white trim.
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0 || (ex && ez)) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 6) {
          v.set(x, y, z, 'wood', tone(trim, x, y, z, 0.03));
          continue;
        }
        if (z === FRONT && x >= 3 && x <= 6 && y <= 4) {
          const frame = x === 3 || x === 6 || y === 4 || x === 4 && y === 1;
          if (frame) v.set(x, y, z, 'wood', tone(trim, x, y, z, 0.03));
          else if (Math.abs(x - 4.5) < 0.6 && Math.abs(y - 2.5) < 1.6) v.set(x, y, z, 'dark', tone('#33241c', x, y, z, 0.06));
          else v.set(x, y, z, 'wood', tone(y % 2 === 0 ? wood : woodDark, x, y, z, 0.07));
          continue;
        }
        if (z === FRONT && (x === 1 || x === 8) && y >= 2 && y <= 4) {
          v.set(x, y, z, 'wood', tone(x === 1 ? trim : woodDark, x, y, z, 0.04));
          continue;
        }
        if (ex && (z === 2 || z === 3) && y >= 2 && y <= 4) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'wood', tone(y % 2 === 0 ? wood : woodDark, x, y, z, 0.07));
      }
    }
  }
  // Gambrel roof with white fascia (y = 7..11).
  const spans: Array<[number, number]> = [[0, W - 1], [1, W - 2], [1, W - 2], [2, W - 3], [3, W - 4]];
  for (let row = 0; row < spans.length; row++) {
    const [x0, x1] = spans[row];
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= FRONT + 1; z++) {
        v.set(x, 7 + row, z, 'roof', tone(row === 0 ? trim : '#5f6b70', x, 7 + row, z, 0.06));
      }
    }
  }
  // Cupola with weather vane.
  for (let y = 12; y <= 14; y++) {
    paintShell(v, 4, 5, y, 2, 3, 'paint', (x, yy, z) => tone(trim, x, yy, z, 0.03));
  }
  for (let y = 15; y <= 17; y++) v.set(4, y, 2, 'steel', tone(C.steelDark, 4, y, 2, 0.05));
  v.set(4, 18, 2, 'steel', tone(C.steelDark, 4, 18, 2, 0.05));
  // Hay bales and water trough outside the door.
  for (const x of [1, 2]) v.set(x, 0, FRONT + 1, 'paint', tone('#e0c06a', x, 0, FRONT + 1, 0.08));
  for (let x = 7; x <= 8; x++) v.set(x, 0, FRONT + 1, 'steel', tone(C.steelDark, x, 0, FRONT + 1, 0.06));
  return finalize(
    'stable',
    'Horse Stable',
    'building',
    'A red timber stable with white trim, a big split door, cupola and hay bales outside.',
    0.7,
    v.cells(),
  );
}

function greenhouse(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const FRONT = D - 1;
  const frame = '#f0f1ec';
  // Low brick base and glass walls with a white frame grid (y = 0..5).
  for (let y = 0; y <= 5; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'brick', tone(C.brickWarm, x, y, z, 0.07, 2));
          continue;
        }
        const post = (ex && ez) || ((x === 2 || x === 4 || x === 6) && ez) || ((z === 2) && ex);
        const bar = y === 3 || y === 5;
        if (z === FRONT && x === 4 && y <= 2) {
          v.set(x, y, z, post || bar ? 'paint' : 'glass', post || bar ? tone(frame, x, y, z, 0.03) : glassTone(C.glassBlue, x, y, z));
          continue;
        }
        if (post || bar) {
          v.set(x, y, z, 'paint', tone(frame, x, y, z, 0.03));
        } else {
          v.set(x, y, z, 'glass', glassTone(y % 2 === 0 ? C.glassBlue : C.glassWarm, x, y, z));
        }
      }
    }
  }
  // Pitched glass roof with a white ridge (y = 6..10).
  for (let row = 0; row < 5; row++) {
    const inset = Math.min(row, 2);
    const z0 = inset;
    const z1 = FRONT + 1 - inset;
    if (z0 > z1) continue;
    for (let x = 0; x < W; x++) {
      for (let z = z0; z <= z1; z++) {
        const rib = x === 0 || x === W - 1 || x % 2 === 0 || z === z0 || z === z1;
        if (rib) v.set(x, 6 + row, z, 'paint', tone(frame, x, 6 + row, z, 0.03));
        else v.set(x, 6 + row, z, 'glass', glassTone(C.glassBlue, x, 6 + row, z));
      }
    }
  }
  // Planting benches inside (seen through the glass).
  for (const x of [1, 2, 6, 7]) {
    for (let z = 1; z <= 3; z++) {
      v.set(x, 1, z, 'wood', tone(C.woodDark, x, 1, z, 0.05));
      v.set(x, 1, z, 'paint', tone(z % 2 === 0 ? '#4d8f52' : '#6aa85e', x, 1, z, 0.1));
    }
  }
  // Tomato vines climbing the ridge and a water barrel at the side.
  for (const [x, y, z] of [[3, 5, 1], [3, 6, 1], [5, 5, 3], [5, 6, 3]] as Array<[number, number, number]>) {
    v.set(x, y, z, 'paint', tone('#4f8a45', x, y, z, 0.1));
  }
  v.set(0, 1, FRONT + 1, 'steel', tone('#4c7b86', 0, 1, FRONT + 1, 0.08));
  v.set(0, 2, FRONT + 1, 'steel', tone('#4c7b86', 0, 2, FRONT + 1, 0.08));
  return finalize(
    'greenhouse',
    'Greenhouse',
    'building',
    'A white-framed glass greenhouse with a pitched roof and rows of green planting benches.',
    0.68,
    v.cells(),
  );
}

function waterTower(): Blueprint {
  const v = new Vox();
  const cx = 3;
  const cz = 3;
  const steel = '#7e8b92';
  const tank = '#b9c7c9';
  // Four splayed steel legs with cross braces (y = 0..12).
  for (let y = 0; y <= 12; y++) {
    for (const [dx, dz] of [[-3, -2], [3, -2], [3, 2], [-3, 2]] as Array<[number, number]>) {
      v.set(cx + dx, y, cz + dz, 'steel', tone(steel, cx + dx, y, cz + dz, 0.06));
    }
  }
  for (let y = 2; y <= 12; y += 3) {
    for (let k = -3; k <= 3; k++) {
      const col = tone(steel, cx + k, y, cz - 2, 0.06);
      v.set(cx + k, y, cz - 2, 'steel', col);
      v.set(cx + k, y, cz + 2, 'steel', tone(steel, cx + k, y, cz + 2, 0.06));
    }
    for (let k = -1; k <= 1; k++) {
      v.set(cx - 3, y, cz + k, 'steel', tone(steel, cx - 3, y, cz + k, 0.06));
      v.set(cx + 3, y, cz + k, 'steel', tone(steel, cx + 3, y, cz + k, 0.06));
    }
  }
  for (let y = 1; y < 12; y++) {
    const off = (y % 3) - 1;
    v.set(cx - 3, y, cz - 2 + off, 'steel', tone(steel, cx - 3, y, cz - 2 + off, 0.06));
    v.set(cx + 3, y, cz + 2 - off, 'steel', tone(steel, cx + 3, y, cz + 2 - off, 0.06));
  }
  // Central riser pipe and ladder.
  for (let y = 0; y <= 12; y++) v.set(cx, y, cz, 'steel', tone('#5e6d75', cx, y, cz, 0.05));
  for (let y = 0; y <= 20; y++) v.set(cx - 2, y, cz + 4, 'steel', tone(C.steelDark, cx - 2, y, cz + 4, 0.05));
  // Riveted tank drum (y = 13..20).
  for (let y = 13; y <= 20; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const r2 = dx * dx + dz * dz;
        if (r2 > 12) continue;
        const edge = r2 > 8;
        if (!edge && y !== 13 && y !== 20) continue;
        const band = y === 13 || y === 20 || y === 16 || y === 17;
        const col = band ? '#6f7d84' : tank;
        v.set(cx + dx, y, cz + dz, 'steel', tone(col, cx + dx, y, cz + dz, 0.06));
      }
    }
  }
  // Conical roof (y = 21..23).
  for (let row = 0; row < 3; row++) {
    const rad = 3 - row;
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        v.set(cx + dx, 21 + row, cz + dz, 'roof', tone('#4f6a72', cx + dx, 21 + row, cz + dz, 0.07));
      }
    }
  }
  // Danger sign and outlet pipe.
  v.set(cx + 1, 9, cz - 3, 'paint', tone('#e3b23c', cx + 1, 9, cz - 3, 0.06));
  for (let x = cx - 3; x >= 0; x--) v.set(x, 0, cz, 'steel', tone('#5e6d75', x, 0, cz, 0.05));
  return finalize(
    'water-tower',
    'Water Tower',
    'building',
    'A tall steel water tower: four legs with cross braces hold a riveted tank with a conical roof.',
    0.7,
    v.cells(),
  );
}

function grainSilo(): Blueprint {
  const v = new Vox();
  const cz = 2;
  const silos = [1, 4, 7];
  // Three round concrete silos with steel rings (y = 0..18).
  for (const cx of silos) {
    for (let y = 0; y <= 18; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (y > 0 && Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const ring = y % 4 === 0;
          const mat: MatKey = ring ? 'steel' : 'concrete';
          const col = ring ? '#9aa6a8' : ring ? C.concrete : y % 2 === 0 ? '#d8d2c4' : '#cbc4b4';
          v.set(cx + dx, y, cz + dz, mat, tone(col, cx + dx, y, cz + dz, 0.07));
        }
      }
    }
    // Conical metal cap (y = 19..22).
    for (let row = 0; row < 4; row++) {
      const rad = row === 0 ? 1 : 0;
      for (let dx = -rad; dx <= rad; dx++) {
        for (let dz = -rad; dz <= rad; dz++) {
          v.set(cx + dx, 19 + row, cz + dz, 'roof', tone('#7c8f96', cx + dx, 19 + row, cz + dz, 0.07));
        }
      }
    }
    // Front loading chute.
    v.set(cx, 2, cz + 2, 'steel', tone('#6f7a7f', cx, 2, cz + 2, 0.06));
    v.set(cx, 3, cz + 2, 'steel', tone('#6f7a7f', cx, 3, cz + 2, 0.06));
  }
  // Overhead catwalk joining the three silos.
  for (let x = 1; x <= 7; x++) {
    v.set(x, 15, cz, 'steel', tone('#78858b', x, 15, cz, 0.06));
    v.set(x, 16, cz + 1, 'steel', tone('#78858b', x, 16, cz + 1, 0.05));
  }
  // Elevator tower at the left with a glass control room.
  for (let y = 0; y <= 23; y++) {
    for (let z = 0; z <= 4; z++) {
      if (z !== 0 && z !== 4) continue;
      v.set(0, y, z, 'paint', tone(y % 4 === 0 ? '#a8b4b7' : '#dfe4e1', 0, y, z, 0.04));
    }
  }
  for (let z = 0; z <= 4; z++) v.set(0, 23, z, 'roof', tone('#7c8f96', 0, 23, z, 0.06));
  for (const z of [1, 2, 3]) v.set(0, 21, z, 'glass', glassTone(C.glassBlue, 0, 21, z));
  // Spilled golden grain at the base.
  for (let x = 2; x <= 7; x++) v.set(x, 0, cz + 3, 'paint', tone(x % 2 === 0 ? '#e0bd5c' : '#cfa94b', x, 0, cz + 3, 0.08));
  return finalize(
    'grain-silo',
    'Grain Silo',
    'building',
    'Three tall round concrete grain silos with steel rings, conical caps and an elevator tower.',
    0.68,
    v.cells(),
  );
}

function factory(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 7;
  const FRONT = D - 1;
  const brick = '#a85a43';
  const brickDark = '#8f4936';
  // Brick hall with tall steel-framed windows (y = 0..10).
  for (let y = 0; y <= 10; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.09));
          continue;
        }
        if (y === 10) {
          v.set(x, y, z, 'concrete', tone(C.steelDark, x, y, z, 0.05));
          continue;
        }
        const brickCol = tone((x + y) % 3 === 0 ? brickDark : brick, x, y, z, 0.08, 2);
        if (z === FRONT && x >= 8 && x <= 11 && y <= 5) {
          // Big sliding loading door with a striped shutter.
          const stripe = (y + x) % 2 === 0;
          v.set(x, y, z, 'steel', tone(stripe ? '#7b868c' : '#5f6a70', x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && x >= 1 && x <= 7 && x % 2 === 1 && y >= 3 && y <= 8) {
          const pane = y % 2 === 0;
          v.set(x, y, z, pane ? 'glass' : 'steel', pane ? glassTone(C.glassBlue, x, y, z) : tone(C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (ex && (z === 2 || z === 4) && y >= 3 && y <= 8 && y % 2 === 1) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'brick', brickCol);
      }
    }
  }
  // Sawtooth roof lights (y = 11..13).
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const tooth = Math.floor(x / 3) % 2;
      const along = x % 3;
      if (along === 0 && z % 2 === 0) continue;
      const top = tooth === 0 ? 11 : 12;
      if (z > 0 && along === top - 10) continue;
      const glass = along === 1 && tooth === 1;
      v.set(x, top + (z === 0 ? 1 : 0), z, glass ? 'glass' : 'roof', glass ? glassTone(C.glassBlue, x, top + (z === 0 ? 1 : 0), z) : tone('#59666e', x, top + (z === 0 ? 1 : 0), z, 0.06));
    }
  }
  // Tall round brick chimney with pale bands (y = 0..24).
  for (let y = 11; y <= 24; y++) {
    for (const [dx, dz] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]] as Array<[number, number]>) {
      const band = y === 17 || y === 22 || y === 24;
      v.set(2 + dx, y, 2 + dz, 'brick', tone(band ? '#ded6c6' : brickDark, 2 + dx, y, 2 + dz, 0.07, 2));
    }
  }
  // Water tank on the roof and a pallet of crates in front.
  for (const [x, y, z] of [[9, 13, 2], [10, 13, 2], [9, 14, 2], [10, 14, 2], [9, 13, 3], [10, 13, 3], [9, 14, 3], [10, 14, 3]] as Array<[number, number, number]>) {
    v.set(x, y, z, 'steel', tone('#8b9aa0', x, y, z, 0.06));
  }
  for (let x = 8; x <= 10; x++) v.set(x, 0, FRONT + 1, 'wood', tone(C.wood, x, 0, FRONT + 1, 0.07));
  for (let x = 8; x <= 10; x++) v.set(x, 1, FRONT + 1, 'wood', tone(C.woodDark, x, 1, FRONT + 1, 0.07));
  return finalize(
    'factory',
    'Factory',
    'building',
    'A red brick factory with sawtooth roof lights, tall gridded windows, a loading door and a striped chimney.',
    0.7,
    v.cells(),
  );
}

function sawmill(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const FRONT = D - 1;
  const plank = '#c49a66';
  const plankDark = '#a67c4c';
  const post = '#6e4f33';
  // Open timber shed on posts with plank walls at the back (y = 0..9).
  for (let y = 0; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        if (z === 0) {
          const band = y % 2 === 0;
          v.set(x, y, z, 'wood', tone(band ? plank : plankDark, x, y, z, 0.08));
          continue;
        }
        const ex = x === 0 || x === W - 1;
        const postFront = ex && (z === FRONT || z === 3);
        if (postFront) {
          v.set(x, y, z, 'wood', tone(post, x, y, z, 0.06));
          continue;
        }
        if (x === 0 || x === W - 1) continue;
        if (y === 9 && z >= 3) continue;
        if (y === 0 && z >= 3) continue;
        // Machinery: saw bench and log carriage inside.
        if (z === 3 && (x === 4 || x === 5 || x === 6) && y >= 1 && y <= 2) {
          v.set(x, y, z, 'steel', tone(y === 2 ? '#9aa7ab' : '#5f6b70', x, y, z, 0.06));
          continue;
        }
        if (z === 3 && (x === 2 || x === 8) && y >= 1 && y <= 2) {
          v.set(x, y, z, 'wood', tone(post, x, y, z, 0.06));
          continue;
        }
      }
    }
  }
  // Low pitched corrugated roof with wide eaves (y = 10..12).
  const roofSpans: Array<[number, number, number]> = [[10, 0, W - 1], [11, 1, W - 2], [12, 3, W - 4]];
  for (const [y, x0, x1] of roofSpans) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= FRONT + 1; z++) {
        const ridge = y === 12;
        const col = (z + y) % 2 === 0 ? '#7f8c92' : '#6d7a80';
        v.set(x, y, z, 'roof', tone(ridge ? '#5c686e' : col, x, y, z, 0.06));
      }
    }
  }
  // Stacked logs beside the front posts (round ends toward +z).
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 4 - row; k++) {
      const x = 1 + k * 2 + row;
      if (x > W - 2) continue;
      v.set(x, row, FRONT, 'wood', tone('#8a5a34', x, row, FRONT, 0.07));
      v.set(x, row, FRONT + 1, 'wood', tone(row % 2 === 0 ? '#d9b37c' : '#c79b62', x, row, FRONT + 1, 0.08));
    }
  }
  // Circular saw blade sign above the lintel.
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]] as Array<[number, number]>) {
    v.set(5 + dx, 8 + dy, FRONT, 'steel', tone('#cfd6d8', 5 + dx, 8 + dy, FRONT, 0.05));
  }
  // Tall lumber stack outside to the left.
  for (let y = 0; y <= 2; y++) {
    for (let x = 1; x <= 2; x++) v.set(x, y, FRONT + 1, 'wood', tone(y % 2 === 0 ? plank : plankDark, x, y, FRONT + 1, 0.08));
  }
  return finalize(
    'sawmill',
    'Sawmill',
    'building',
    'An open timber sawmill with a corrugated roof, saw bench, log piles and a round blade sign.',
    0.7,
    v.cells(),
  );
}

function powerStation(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 7;
  const FRONT = D - 1;
  const wall = '#d8d2c6';
  const steel = '#7f8a8f';
  // Turbine hall with tall arched windows (y = 0..12).
  for (let y = 0; y <= 12; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.09));
          continue;
        }
        if (y === 12) {
          v.set(x, y, z, 'concrete', tone(C.concrete, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && x >= 8 && x <= 10 && y <= 4) {
          v.set(x, y, z, 'steel', tone(y === 4 ? C.steelDark : '#6f7c84', x, y, z, 0.06));
          continue;
        }
        const windowCol = z === FRONT && x >= 1 && x <= 7 && (x === 1 || x === 3 || x === 5 || x === 7);
        if (windowCol && y >= 3 && y <= 9) {
          const arch = y === 9 && (x === 1 || x === 3 || x === 5 || x === 7);
          const pane = y % 2 === 0 ? 'glass' : 'steel';
          v.set(x, y, z, arch ? 'concrete' : pane, arch ? tone(C.creamLight, x, y, z, 0.04) : pane === 'glass' ? glassTone(C.glassBlue, x, y, z) : tone('#5d6a72', x, y, z, 0.05));
          continue;
        }
        if (ex && (z === 2 || z === 4) && y >= 4 && y <= 8 && y % 2 === 0) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (y % 4 === 0) v.set(x, y, z, 'concrete', tone('#c8c2b6', x, y, z, 0.05));
        else v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.035));
      }
    }
  }
  // Flat roof with vents.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) v.set(x, 12, z, 'concrete', tone('#bdb7ab', x, 12, z, 0.05));
    }
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 2; z <= 4; z++) v.set(x, 13, z, 'steel', tone(steel, x, 13, z, 0.06));
  }
  // Two tall striped chimneys (y = 13..28).
  for (const cx of [2, 6]) {
    for (let y = 13; y <= 28; y++) {
      for (const dz of [0, 1]) {
        const band = y % 5 === 0;
        v.set(cx, y, 4 + dz, 'brick', tone(band ? '#e8e2d4' : '#b35f49', cx, y, 4 + dz, 0.07, 2));
        v.set(cx + 1, y, 4 + dz, 'brick', tone(band ? '#e8e2d4' : '#b35f49', cx + 1, y, 4 + dz, 0.07, 2));
      }
    }
    v.set(cx, 28, 5, 'paint', tone(C.charcoal, cx, 28, 5, 0.05));
  }
  // Transformer yard with ceramic insulators (front left).
  for (const x of [1, 3]) {
    for (let y = 0; y <= 2; y++) {
      for (let z = FRONT + 1; z <= FRONT + 1; z++) v.set(x, y, z, 'steel', tone(y === 2 ? '#8a969b' : '#5f6b70', x, y, z, 0.06));
    }
    for (let k = 0; k <= 1; k++) v.set(x + k, 3, FRONT + 1, 'paint', tone('#8f6f52', x + k, 3, FRONT + 1, 0.08));
  }
  return finalize(
    'power-station',
    'Power Station',
    'building',
    'A pale concrete turbine hall with arched windows, two red-and-white chimneys and a transformer yard.',
    0.7,
    v.cells(),
  );
}

function motel(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const FRONT = D - 1;
  const wall = '#e8d8c0';
  const teal = '#3f8f8a';
  const doorCols = [1, 3, 5, 7, 9, 11];
  // Two-storey roadside block (y = 0..8).
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
          continue;
        }
        if (y === 8) {
          v.set(x, y, z, 'paint', tone(teal, x, y, z, 0.04));
          continue;
        }
        if (z === FRONT) {
          const door = doorCols.includes(x) && (y === 1 || y === 2 || y === 3 || y === 5 || y === 6 || y === 7);
          if (door) {
            const upper = y >= 5;
            v.set(x, y, z, 'wood', tone(upper ? '#7a4d33' : teal, x, y, z, 0.06));
            continue;
          }
          const win = (x === 2 || x === 4 || x === 6 || x === 8 || x === 10) && (y === 2 || y === 3 || y === 6 || y === 7);
          if (win) {
            v.set(x, y, z, 'glass', glassTone(y >= 5 ? C.glassBlue : C.glassWarm, x, y, z));
            continue;
          }
        }
        if (ex && (z === 2 || z === 3) && (y === 2 || y === 3 || y === 6 || y === 7)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y % 2 === 0 ? wall : '#dfcdb2', x, y, z, 0.035));
      }
    }
  }
  // Flat roof with parapet (y = 9).
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) v.set(x, 9, z, 'paint', tone(teal, x, 9, z, 0.04));
    }
  }
  // Covered walkway on both floors (z = FRONT + 1) with teal rail and posts.
  for (let x = 0; x < W; x++) {
    v.set(x, 0, FRONT + 1, 'concrete', tone(C.concreteLight, x, 0, FRONT + 1, 0.05));
    v.set(x, 4, FRONT + 1, 'concrete', tone(C.creamLight, x, 4, FRONT + 1, 0.05));
    v.set(x, 5, FRONT + 1, 'paint', tone(teal, x, 5, FRONT + 1, 0.05));
    v.set(x, 8, FRONT + 1, 'paint', tone(teal, x, 8, FRONT + 1, 0.05));
  }
  for (const x of [0, 3, 6, 9, W - 1]) {
    for (let y = 1; y <= 3; y++) v.set(x, y, FRONT + 1, 'paint', tone('#f1ece0', x, y, FRONT + 1, 0.04));
    for (let y = 6; y <= 7; y++) v.set(x, y, FRONT + 1, 'paint', tone('#f1ece0', x, y, FRONT + 1, 0.04));
  }
  // Tall neon sign pole at the right corner (y = 9..18).
  for (let y = 9; y <= 18; y++) v.set(W - 1, y, FRONT + 1, 'steel', tone(C.steelDark, W - 1, y, FRONT + 1, 0.05));
  for (let y = 15; y <= 18; y++) {
    for (let x = W - 4; x <= W - 2; x++) {
      const letter = y === 16 || y === 17;
      v.set(x, y, FRONT + 1, 'paint', tone(letter ? '#ffd166' : '#d64545', x, y, FRONT + 1, 0.06));
    }
  }
  // Ice machine and two parked luggage carts out front.
  v.set(0, 1, FRONT + 1, 'steel', tone('#c9d2d4', 0, 1, FRONT + 1, 0.05));
  v.set(0, 2, FRONT + 1, 'steel', tone('#c9d2d4', 0, 2, FRONT + 1, 0.05));
  return finalize(
    'motel',
    'Motel',
    'building',
    'A two-storey roadside motel with teal trim, a covered walkway, numbered doors and a tall neon sign.',
    0.7,
    v.cells(),
  );
}

function diner(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 5;
  const FRONT = D - 1;
  const chrome = '#c9d2d6';
  const red = '#c8403a';
  // Retro diner box with rounded chrome corners (y = 0..9).
  for (let y = 0; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 1 || y === 4 || y === 9) {
          v.set(x, y, z, 'steel', tone(chrome, x, y, z, 0.05));
          continue;
        }
        if (y === 2 || y === 3) {
          v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT) {
          if (x === 4 && y <= 3) {
            v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 8 && y >= 5 && y <= 8) {
            const frame = x === 1 || x === 8 || x === 4 || y === 5 || y === 8;
            v.set(x, y, z, frame ? 'steel' : 'glass', frame ? tone(chrome, x, y, z, 0.05) : glassTone(C.glassWarm, x, y, z));
            continue;
          }
        }
        if (ex && (z === 2 || z === 3) && y >= 5 && y <= 8) {
          const frame = y === 5 || y === 8;
          v.set(x, y, z, frame ? 'steel' : 'glass', frame ? tone(chrome, x, y, z, 0.05) : glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone('#f3efe6', x, y, z, 0.03));
      }
    }
  }
  // Roof edge and big rooftop sign (y = 10..12).
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) v.set(x, 10, z, 'steel', tone(chrome, x, 10, z, 0.05));
    }
  }
  for (let x = 2; x <= 7; x++) {
    for (let y = 11; y <= 12; y++) {
      const stripe = (x + y) % 2 === 0;
      v.set(x, y, 2, 'paint', tone(stripe ? '#ffd166' : red, x, y, 2, 0.06));
    }
  }
  // Red stools visible through the front window and a jukebox by the door.
  for (const x of [2, 3, 5, 6]) v.set(x, 5, FRONT - 1, 'paint', tone(red, x, 5, FRONT - 1, 0.06));
  v.set(8, 2, FRONT, 'paint', tone('#4f7fb0', 8, 2, FRONT, 0.08));
  // Checkerboard step out front.
  for (let x = 3; x <= 5; x++) v.set(x, 0, FRONT + 1, 'paint', tone(x % 2 === 0 ? '#f4f1ea' : '#2f3438', x, 0, FRONT + 1, 0.04));
  return finalize(
    'diner',
    'Diner',
    'building',
    'A chrome-trimmed retro diner with red stripes, big warm windows, a rooftop sign and checkerboard step.',
    0.72,
    v.cells(),
  );
}

function pizzeria(): Blueprint {
  const v = new Vox();
  const W = 8;
  const D = 5;
  const FRONT = D - 1;
  const brick = '#b85c42';
  const brickDark = '#9c4a35';
  // Brick corner pizzeria (y = 0..9).
  for (let y = 0; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 9) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
          continue;
        }
        if (z === FRONT && x === 3 && y <= 3) {
          v.set(x, y, z, 'wood', tone(y === 3 ? C.woodDark : '#7a4a2e', x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && (x === 1 || x === 2 || x === 5 || x === 6) && y >= 1 && y <= 3) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (z === FRONT && x >= 1 && x <= 6 && y >= 5 && y <= 7) {
          const frame = x === 1 || x === 6 || y === 5 || y === 7;
          v.set(x, y, z, frame ? 'paint' : 'glass', frame ? tone(C.creamLight, x, y, z, 0.04) : glassTone(C.glassBlue, x, y, z));
          continue;
        }
        if (ex && (z === 2 || z === 3) && y >= 5 && y <= 7) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'brick', tone((x + y) % 3 === 0 ? brickDark : brick, x, y, z, 0.08, 2));
      }
    }
  }
  // Green-white-red striped awning over the shopfront (z = FRONT + 1).
  for (let x = 1; x <= 6; x++) {
    const col = x % 3 === 0 ? '#f4f1ea' : x % 3 === 1 ? '#3f8f5a' : '#c8403a';
    v.set(x, 4, FRONT + 1, 'paint', tone(col, x, 4, FRONT + 1, 0.05));
    v.set(x, 3, FRONT + 1, 'paint', tone(col, x, 3, FRONT + 1, 0.05));
  }
  // Roof sign board with a pizza slice emblem (y = 10..12).
  for (let x = 2; x <= 5; x++) {
    for (let y = 10; y <= 12; y++) {
      const slice = y === 11 && (x === 3 || x === 4);
      v.set(x, y, 2, 'paint', tone(slice ? '#f2c14e' : '#c8403a', x, y, 2, 0.06));
    }
  }
  // Brick oven chimney pipe at the back (y = 10..13).
  for (let y = 10; y <= 13; y++) v.set(1, y, 1, 'steel', tone(C.steelDark, 1, y, 1, 0.05));
  // Small table and chair out front.
  v.set(6, 0, FRONT + 1, 'steel', tone(C.steelDark, 6, 0, FRONT + 1, 0.05));
  v.set(6, 1, FRONT + 1, 'wood', tone(C.wood, 6, 1, FRONT + 1, 0.05));
  return finalize(
    'pizzeria',
    'Pizzeria',
    'building',
    'A red brick pizzeria with a green-white-red awning, warm windows, a pizza sign and oven pipe.',
    0.72,
    v.cells(),
  );
}

function laundromat(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const FRONT = D - 1;
  const wall = '#bfe0e6';
  const trim = '#2f7f96';
  // Pale blue shop box (y = 0..9).
  for (let y = 0; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 9) {
          v.set(x, y, z, 'paint', tone(trim, x, y, z, 0.04));
          continue;
        }
        if (z === FRONT) {
          if (x === 4 && y <= 3) {
            v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 7 && y >= 1 && y <= 3) {
            // Big shop window with round washer doors behind the glass.
            const washer = (x === 2 || x === 3 || x === 5 || x === 6) && (y === 2 || y === 3);
            const frame = x === 1 || x === 7 || y === 1 || y === 3;
            if (washer) v.set(x, y, z, 'steel', tone('#dfe6e8', x, y, z, 0.05));
            else if (frame) v.set(x, y, z, 'steel', tone('#f0f3f4', x, y, z, 0.04));
            else v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 7 && y >= 5 && y <= 7) {
            const frame = x === 1 || x === 7 || y === 5 || y === 7;
            v.set(x, y, z, frame ? 'paint' : 'glass', frame ? tone(C.creamLight, x, y, z, 0.04) : glassTone(C.glassWarm, x, y, z));
            continue;
          }
        }
        if (ex && (z === 2 || z === 3) && y >= 5 && y <= 7) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y % 2 === 0 ? wall : '#b0d6dd', x, y, z, 0.035));
      }
    }
  }
  // Roof sign with a round washer emblem (y = 10..12).
  for (let x = 2; x <= 6; x++) {
    for (let y = 10; y <= 12; y++) {
      const ring = y === 11 && (x === 3 || x === 4 || x === 5);
      const dot = y === 11 && x === 4;
      v.set(x, y, 2, 'paint', tone(dot ? '#f4f1ea' : ring ? '#e8f4f6' : trim, x, y, 2, 0.05));
    }
  }
  // Coin slot box and laundry basket out front.
  v.set(0, 1, FRONT + 1, 'steel', tone('#d7dee0', 0, 1, FRONT + 1, 0.05));
  v.set(0, 2, FRONT + 1, 'steel', tone('#d7dee0', 0, 2, FRONT + 1, 0.05));
  for (let x = 7; x <= 8; x++) v.set(x, 0, FRONT + 1, 'paint', tone('#e8c56a', x, 0, FRONT + 1, 0.08));
  return finalize(
    'laundromat',
    'Laundromat',
    'building',
    'A pale blue laundromat with big shop windows, round washer doors, a rooftop sign and laundry basket.',
    0.72,
    v.cells(),
  );
}

function gym(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 7;
  const FRONT = D - 1;
  const dark = '#3a4148';
  const red = '#d6453d';
  // Dark steel-clad gym box with a tall glass front (y = 0..12).
  for (let y = 0; y <= 12; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 4 || y === 12) {
          v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT) {
          if (x === 5 && y <= 3) {
            v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 9 && y >= 5 && y <= 11) {
            const mullion = x === 1 || x === 9 || x === 5 || x === 3 || x === 7 || y === 8;
            v.set(x, y, z, mullion ? 'steel' : 'glass', mullion ? tone('#1f2428', x, y, z, 0.05) : glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 3 && y >= 1 && y <= 3) {
            v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
        }
        if (ex && (z === 2 || z === 4) && y >= 6 && y <= 10 && y % 2 === 0) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y % 3 === 0 ? '#2f353b' : dark, x, y, z, 0.04));
      }
    }
  }
  // Flat roof with two AC units and a barbell sign (y = 13..15).
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) v.set(x, 13, z, 'paint', tone('#2a3036', x, 13, z, 0.04));
    }
  }
  for (const bx of [2, 7]) {
    for (let x = bx; x <= bx + 1; x++) {
      for (let z = 2; z <= 3; z++) v.set(x, 14, z, 'steel', tone('#9aa6aa', x, 14, z, 0.05));
    }
  }
  for (let x = 3; x <= 7; x++) {
    v.set(x, 15, 2, 'paint', tone(x === 3 || x === 7 ? '#1f2428' : '#f0f1ec', x, 15, 2, 0.05));
    if (x === 3 || x === 7) v.set(x, 16, 2, 'paint', tone('#1f2428', x, 16, 2, 0.05));
  }
  // Kettlebell and dumbbell rack by the door.
  for (const x of [7, 8]) v.set(x, 0, FRONT + 1, 'steel', tone('#1f2428', x, 0, FRONT + 1, 0.05));
  v.set(7, 1, FRONT + 1, 'steel', tone('#1f2428', 7, 1, FRONT + 1, 0.05));
  return finalize(
    'gym',
    'Gym',
    'building',
    'A dark steel gym with a red fascia, tall glass front, rooftop AC units and a barbell sign.',
    0.7,
    v.cells(),
  );
}

function supermarket(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 7;
  const FRONT = D - 1;
  const wall = '#e9e4d6';
  const green = '#3f8f5a';
  const orange = '#e08a3c';
  // Wide single-storey store box (y = 0..10).
  for (let y = 0; y <= 10; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const ex = x === 0 || x === W - 1;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.08));
          continue;
        }
        if (y === 8) {
          v.set(x, y, z, 'paint', tone(green, x, y, z, 0.04));
          continue;
        }
        if (y === 9) {
          v.set(x, y, z, 'paint', tone(orange, x, y, z, 0.04));
          continue;
        }
        if (y === 10) {
          v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.03));
          continue;
        }
        if (z === FRONT) {
          if (x >= 5 && x <= 7 && y <= 3) {
            // Automatic sliding doors.
            const glass = x === 5 || x === 7 || y === 3;
            v.set(x, y, z, glass ? 'glass' : 'steel', glass ? glassTone(C.glassBlue, x, y, z) : tone('#aab4b8', x, y, z, 0.05));
            continue;
          }
          if (x >= 1 && x <= 11 && y >= 1 && y <= 3) {
            const frame = x === 1 || x === 11 || x === 4 || x === 8 || y === 1 || y === 3;
            v.set(x, y, z, frame ? 'steel' : 'glass', frame ? tone('#c4ccd0', x, y, z, 0.05) : glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 11 && y >= 5 && y <= 7) {
            const frame = x === 1 || x === 11 || x === 4 || x === 8 || y === 5 || y === 7;
            v.set(x, y, z, frame ? 'steel' : 'glass', frame ? tone('#c4ccd0', x, y, z, 0.05) : glassTone(C.glassWarm, x, y, z));
            continue;
          }
        }
        if (ex && (z === 2 || z === 4) && y >= 5 && y <= 7) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.03));
      }
    }
  }
  // Roof deck with parapet and three HVAC units (y = 11..12).
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (x === 0 || x === W - 1 || z === 0 || z === FRONT) v.set(x, 11, z, 'paint', tone(green, x, 11, z, 0.04));
    }
  }
  for (const bx of [2, 6, 10]) {
    for (let x = bx; x <= bx + 1; x++) {
      for (let z = 2; z <= 3; z++) v.set(x, 12, z, 'steel', tone('#9aa6aa', x, 12, z, 0.05));
    }
  }
  // Shopping cart bay and two stacked carts out front.
  for (let x = 1; x <= 3; x++) v.set(x, 0, FRONT + 1, 'concrete', tone(C.concreteLight, x, 0, FRONT + 1, 0.05));
  for (const x of [1, 2]) {
    v.set(x, 1, FRONT + 1, 'steel', tone('#b9c3c7', x, 1, FRONT + 1, 0.05));
    v.set(x, 2, FRONT + 1, 'steel', tone('#b9c3c7', x, 2, FRONT + 1, 0.05));
  }
  // Produce crates beside the entrance.
  for (let x = 9; x <= 10; x++) {
    v.set(x, 0, FRONT + 1, 'wood', tone(C.wood, x, 0, FRONT + 1, 0.06));
    v.set(x, 1, FRONT + 1, 'paint', tone(x === 9 ? '#d96a4a' : '#6aa85e', x, 1, FRONT + 1, 0.08));
  }
  return finalize(
    'supermarket',
    'Supermarket',
    'building',
    'A wide supermarket with green and orange stripes, big glass windows, sliding doors, carts and produce crates.',
    0.7,
    v.cells(),
  );
}

export function buildingsExtra4(): Blueprint[] {
  return [
    cottage(),
    bungalow(),
    villa(),
    farmhouse(),
    stable(),
    greenhouse(),
    waterTower(),
    grainSilo(),
    factory(),
    sawmill(),
    powerStation(),
    motel(),
    diner(),
    pizzeria(),
    laundromat(),
    gym(),
    supermarket(),
  ];
}

import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassTone,
  glassPick,
  paintBox,
  hash01,
  type Blueprint,
  type MatKey,
} from './blueprints';

/* Everyday and common buildings for Helios Blocks. */

function familyHouse(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const FRONT = D - 1;
  const wall = '#dfe6e3';
  const trim = C.creamLight;

  // Ground floor: brick base with a porch and warm windows.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.035));
          continue;
        }
        if (y === 3) {
          v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.03));
          continue;
        }
        if (front) {
          if (x === 3) {
            if (y <= 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
            else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          if (x === 1 || x === 5) {
            if (y === 0) v.set(x, y, z, 'brick', tone(C.brickDark, x, y, z, 0.07, 2));
            else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          v.set(x, y, z, 'brick', tone(y === 0 ? C.brickRed : C.brickWarm, x, y, z, 0.08, 2));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'brick', tone(y === 0 ? C.brickRed : hash01(x, y, z, 2) > 0.5 ? C.brickWarm : C.brickRed, x, y, z, 0.08, 2));
      }
    }
  }

  // Upper floor: pale siding with shuttered windows.
  for (let y = 4; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.035));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.03));
          continue;
        }
        const front = z === FRONT;
        if (front && (x === 1 || x === 5)) {
          if (y === 5) v.set(x, y, z, 'paint', tone('#8fa5a9', x, y, z, 0.05));
          else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (front && x === 3) {
          if (y === 5) v.set(x, y, z, 'paint', tone('#8fa5a9', x, y, z, 0.05));
          else v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
          continue;
        }
        if (!front && edgeX && (z === 2 || z === 3)) {
          if (y === 5) v.set(x, y, z, 'paint', tone('#8fa5a9', x, y, z, 0.05));
          else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y % 2 === 0 ? wall : shade(wall, -0.06), x, y, z, 0.03));
      }
    }
  }

  // Gable roof.
  for (let row = 0; row < 4; row++) {
    const x0 = row;
    const x1 = W - 1 - row;
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z < D; z++) {
        v.set(x, 8 + row, z, 'roof', tone(row % 2 === 0 ? '#8a4b3a' : '#7c4233', x, 8 + row, z, 0.07));
      }
    }
  }
  // Chimney.
  for (let y = 9; y <= 13; y++) v.set(1, y, 1, 'brick', tone(C.brickRed, 1, y, 1, 0.07, 2));
  v.set(1, 13, 1, 'paint', tone(C.charcoal, 1, 13, 1, 0.05));

  // Porch, step, flowers and bushes (z = 5).
  for (const x of [2, 4]) for (let y = 0; y <= 3; y++) v.set(x, y, 5, 'wood', tone(y === 3 ? C.woodDark : C.wood, x, y, 5, 0.05));
  for (let x = 2; x <= 4; x++) v.set(x, 4, 5, 'roof', tone(C.roofWarm, x, 4, 5, 0.05));
  v.set(3, 0, 5, 'concrete', tone(C.concreteLight, 3, 0, 5, 0.04));
  for (const x of [1, 5]) {
    v.set(x, 0, 5, 'paint', tone('#6b4b31', x, 0, 5, 0.05));
    v.set(x, 1, 5, 'paint', tone(x === 1 ? C.coral : C.gold, x, 1, 5, 0.06));
  }
  for (const x of [0, 6]) {
    v.set(x, 0, 5, 'paint', tone(C.greenDark, x, 0, 5, 0.07));
    v.set(x, 1, 5, 'paint', tone(C.green, x, 1, 5, 0.07));
  }

  return finalize(
    'family-house',
    'Family House',
    'building',
    'A two-storey brick and siding house with a gabled roof, chimney, porch and flower boxes.',
    0.7,
    v.cells(),
  );
}

function cornerShop(): Blueprint {
  const v = new Vox();
  const W = 8;
  const D = 6;
  const FRONT = D - 1;
  const frame = '#2f6470';
  const wallA = '#ecd9b9';
  const wallB = '#d5a578';
  const riser = '#e3d0b1';

  // Ground floor shopfront.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'paint', tone(frame, x, y, z, 0.05));
          continue;
        }
        if (y === 3) {
          v.set(x, y, z, 'paint', tone(frame, x, y, z, 0.05));
          continue;
        }
        if (front) {
          if (x === 4) {
            v.set(x, y, z, 'paint', tone(frame, x, y, z, 0.05));
            continue;
          }
          if (x === 3 && y <= 2) {
            v.set(x, y, z, 'glass', y === 2 ? C.glassWarm : glassTone(C.glassDark, x, y, z));
            continue;
          }
          if ((x === 1 || x === 2 || x === 5 || x === 6) && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassTone((x + y) % 2 === 0 ? C.glassWarm : C.glassLight, x, y, z));
            continue;
          }
          v.set(x, y, z, 'paint', tone(riser, x, y, z, 0.05));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 31));
          continue;
        }
        if (z === 0 && (x === 2 || x === 5) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 32));
          continue;
        }
        v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : hash01(x, y, z, 2) > 0.5 ? C.brickWarm : C.brickRed, x, y, z, 0.07, 2));
      }
    }
  }

  // Upper two storeys.
  for (let y = 4; y <= 12; y++) {
    const band = y === 4 || y === 8 || y === 12;
    const row = y >= 9 ? 1 : 0;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (band) {
          v.set(x, y, z, 'paint', tone(y === 8 ? wallB : wallA, x, y, z, 0.04));
          continue;
        }
        const winRow = y === 5 + row * 4 || y === 6 + row * 4;
        if (front) {
          if (x === 4) {
            v.set(x, y, z, 'paint', tone(frame, x, y, z, 0.04));
            continue;
          }
          if ((x === 1 || x === 2 || x === 5 || x === 6) && winRow) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 40 + row));
            continue;
          }
          v.set(x, y, z, 'paint', tone(wallA, x, y, z, 0.04));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && winRow) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 45 + row));
          continue;
        }
        if (z === 0 && (x === 1 || x === 2 || x === 5 || x === 6) && winRow) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 48 + row));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wallA, x, y, z, 0.04));
      }
    }
  }

  // Sign band over the shopfront, striped awning and flower boxes (z = 6).
  for (let x = 1; x <= 6; x++) {
    const letter = x === 2 || x === 3 || x === 5;
    v.set(x, 4, 5, 'paint', tone(letter ? C.creamLight : C.accent, x, 4, 5, 0.04));
  }
  for (let x = 0; x < W; x++) {
    v.set(x, 3, 6, 'paint', tone(x % 2 === 0 ? C.accent : C.creamLight, x, 3, 6, 0.05));
    v.set(x, 5, 6, 'paint', tone(x % 2 === 0 ? C.coral : '#5a7d52', x, 5, 6, 0.06));
  }
  for (const x of [1, 2, 5, 6]) v.set(x, 6, 6, 'wood', tone(C.woodDark, x, 6, 6, 0.05));

  // Roof slab, parapet, rooftop unit and sign.
  paintBox(v, 0, W - 1, 13, 13, 0, D - 1, 'roof', (x, y, z) => tone(z === FRONT ? C.roofWarm : C.roof, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 14, 0, 'concrete', tone(C.cream, x, 14, 0, 0.04));
    v.set(x, 14, FRONT, 'concrete', tone(C.cream, x, 14, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 14, z, 'concrete', tone(C.cream, x, 14, z, 0.04));
  }
  for (let x = 1; x <= 2; x++) {
    for (let z = 1; z <= 2; z++) {
      v.set(x, 14, z, 'steel', tone(C.steelDark, x, 14, z, 0.05));
      v.set(x, 15, z, 'steel', tone(C.steel, x, 15, z, 0.05));
    }
  }
  for (let x = 2; x <= 5; x++) {
    v.set(x, 15, FRONT, 'paint', tone(C.accent, x, 15, FRONT, 0.04));
    v.set(x, 16, FRONT, 'paint', tone(x === 3 || x === 4 ? C.creamLight : C.accent, x, 16, FRONT, 0.04));
  }

  return finalize(
    'corner-shop',
    'Corner Shop',
    'building',
    'A two-storey corner shop with a glazed shopfront, striped awning and roof sign.',
    0.72,
    v.cells(),
  );
}

function cornerCafe(): Blueprint {
  const v = new Vox();
  const W = 7;
  const D = 5;
  const FRONT = D - 1;
  const wall = '#eed9bd';
  const trim = '#7a4a2e';

  // Ground floor cafe.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'wood', tone(trim, x, y, z, 0.05));
          continue;
        }
        if (y === 3) {
          v.set(x, y, z, 'paint', tone(trim, x, y, z, 0.04));
          continue;
        }
        if (front) {
          if (x === 5) {
            if (y <= 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
            else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          if (x >= 1 && x <= 3 && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassTone(y === 2 ? C.glassWarm : C.glassTeal, x, y, z));
            continue;
          }
          v.set(x, y, z, 'paint', tone(y === 0 ? '#c98f66' : wall, x, y, z, 0.05));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (z === 0 && (x === 2 || x === 4) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 21));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y === 0 ? '#c98f66' : wall, x, y, z, 0.05));
      }
    }
  }

  // Upper floor.
  for (let y = 4; y <= 8; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (y === 4 || y === 8) {
          v.set(x, y, z, 'concrete', tone(y === 4 ? C.creamLight : C.cream, x, y, z, 0.035));
          continue;
        }
        const win = y === 6 || y === 7;
        if (front) {
          if ((x === 1 || x === 2 || x === 4 || x === 5) && win) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 23));
            continue;
          }
          if (x === 3) {
            v.set(x, y, z, 'paint', tone('#c95d3f', x, y, z, 0.04));
            continue;
          }
          v.set(x, y, z, 'paint', tone('#e6c8a6', x, y, z, 0.04));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && win) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 25));
          continue;
        }
        if (z === 0 && (x === 1 || x === 2 || x === 4 || x === 5) && win) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 26));
          continue;
        }
        v.set(x, y, z, 'paint', tone('#e6c8a6', x, y, z, 0.04));
      }
    }
  }

  // Striped awning, flower boxes and terrace tables (z = 5).
  for (let x = 0; x < W; x++) {
    v.set(x, 3, 5, 'paint', tone(x % 2 === 0 ? C.coral : C.creamLight, x, 3, 5, 0.05));
  }
  for (const x of [1, 2, 4, 5]) v.set(x, 5, 5, 'paint', tone(x % 2 === 0 ? '#5a7d52' : C.gold, x, 5, 5, 0.06));
  for (const x of [0, 3, 6]) {
    v.set(x, 0, 5, 'wood', tone(C.woodDark, x, 0, 5, 0.05));
    v.set(x, 1, 5, 'wood', tone(C.wood, x, 1, 5, 0.05));
  }
  v.set(1, 0, 5, 'steel', tone(C.steelDark, 1, 0, 5, 0.05));
  v.set(5, 0, 5, 'steel', tone(C.steelDark, 5, 0, 5, 0.05));
  for (const x of [1, 2, 4, 5]) v.set(x, 1, 5, 'paint', tone(C.creamLight, x, 1, 5, 0.04));

  // Roof slab, parapet and roof sign.
  paintBox(v, 0, W - 1, 9, 9, 0, D - 1, 'roof', (x, y, z) => tone(C.roofWarm, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 10, 0, 'concrete', tone(C.cream, x, 10, 0, 0.04));
    v.set(x, 10, FRONT, 'concrete', tone(C.cream, x, 10, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 10, z, 'concrete', tone(C.cream, x, 10, z, 0.04));
  }
  for (let x = 2; x <= 4; x++) {
    v.set(x, 11, 2, 'paint', tone('#c95d3f', x, 11, 2, 0.04));
    v.set(x, 12, 2, 'paint', tone(x === 3 ? C.accent : C.creamLight, x, 12, 2, 0.04));
  }

  return finalize(
    'corner-cafe',
    'Corner Cafe',
    'building',
    'A cosy corner cafe with a striped awning, outdoor tables and a rooftop sign.',
    0.7,
    v.cells(),
  );
}

function primarySchool(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const FRONT = D - 1;
  const brick = '#b5613f';
  const cream = '#f0e4cc';

  // Ground floor: red brick with tall classroom windows.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.06));
          continue;
        }
        const doorFront = front && (x === 5 || x === 6);
        if (doorFront) {
          if (y === 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
          else if (y === 2) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          else v.set(x, y, z, 'wood', tone(C.wood, x, y, z, 0.05));
          continue;
        }
        const winFront = front && ((x >= 1 && x <= 2) || (x >= 9 && x <= 10) || x === 3 || x === 8);
        const winSide = edgeX && (z === 2 || z === 3);
        const winBack = z === 0 && ((x >= 2 && x <= 3) || (x >= 8 && x <= 9));
        if (winFront || winSide || winBack) {
          if (y === 3) v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.03));
          else v.set(x, y, z, 'glass', glassPick(x, y, z, 12));
          continue;
        }
        v.set(x, y, z, 'brick', tone(hash01(x, y, z, 4) > 0.5 ? brick : C.brickRed, x, y, z, 0.08, 2));
      }
    }
  }

  // Upper floor: cream render with window pairs.
  for (let y = 5; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 5 || y === 9) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        const winF = front && ((x >= 1 && x <= 2) || (x >= 9 && x <= 10) || x === 4 || x === 7);
        const winS = edgeX && (z === 2 || z === 3);
        const winB = z === 0 && ((x >= 2 && x <= 3) || (x >= 8 && x <= 9) || x === 5 || x === 6);
        if ((y === 7 || y === 8) && (winF || winS || winB)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 14));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y === 6 ? shade(cream, -0.05) : cream, x, y, z, 0.04));
      }
    }
  }

  // Roof slab and parapet.
  paintBox(v, 0, W - 1, 10, 10, 0, D - 1, 'roof', (x, y, z) => tone(C.roof, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 11, 0, 'concrete', tone(C.cream, x, 11, 0, 0.04));
    v.set(x, 11, FRONT, 'concrete', tone(C.cream, x, 11, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 11, z, 'concrete', tone(C.cream, x, 11, z, 0.04));
  }

  // Clock tower over the entrance.
  for (let y = 11; y <= 14; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 3; z <= 5; z++) {
        const ex = x === 4 || x === 6;
        const ez = z === 3 || z === 5;
        if (!ex && !ez) continue;
        if (y === 14 || (ex && ez)) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'brick', tone(hash01(x, y, z, 4) > 0.5 ? brick : C.brickRed, x, y, z, 0.07, 2));
      }
    }
  }
  for (const x of [4, 5, 6]) {
    for (const y of [12, 13]) {
      const hand = x === 5 && y === 12;
      v.set(x, y, 5, 'glass', glassTone(hand ? C.glassDark : C.glassWarm, x, y, 5));
    }
  }
  for (let x = 4; x <= 6; x++) for (let z = 3; z <= 5; z++) v.set(x, 15, z, 'roof', tone(C.roofWarm, x, 15, z, 0.05));
  v.set(5, 16, 4, 'roof', tone(C.roofWarm, 5, 16, 4, 0.05));
  for (let y = 17; y <= 20; y++) v.set(5, y, 4, 'steel', tone(C.steelDark, 5, y, 4, 0.05));
  for (const y of [19, 20]) v.set(6, y, 4, 'paint', tone(C.accent, 6, y, 4, 0.04));

  // Wing flagpole.
  for (let y = 11; y <= 15; y++) v.set(1, y, 2, 'steel', tone(C.steelDark, 1, y, 2, 0.05));
  for (const y of [14, 15]) v.set(2, y, 2, 'paint', tone(C.coral, 2, y, 2, 0.04));

  // Entrance canopy and steps (z = 6).
  for (const x of [4, 7]) for (let y = 0; y <= 3; y++) v.set(x, y, 6, 'steel', tone(C.steelDark, x, y, 6, 0.05));
  for (let x = 4; x <= 7; x++) v.set(x, 4, 6, 'paint', tone(x % 2 === 0 ? C.accent : C.creamLight, x, 4, 6, 0.04));
  for (let x = 5; x <= 6; x++) v.set(x, 0, 6, 'concrete', tone(C.concreteLight, x, 0, 6, 0.04));

  return finalize(
    'primary-school',
    'Primary School',
    'building',
    'A two-storey red-brick school with tall windows, a clock tower and a flagpole.',
    0.74,
    v.cells(),
  );
}

function smallHospital(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 6;
  const FRONT = D - 1;
  const white = '#f1ece2';
  const band = '#cfe6e3';
  const red = '#d94236';

  for (let y = 0; y <= 14; y++) {
    const floor = Math.floor(y / 5);
    const loc = y % 5;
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
        if (loc === 0 || loc === 4) {
          v.set(x, y, z, 'concrete', tone(loc === 0 ? C.creamLight : band, x, y, z, 0.035));
          continue;
        }
        if (loc === 3) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
          continue;
        }
        if (front) {
          if (x === 5) {
            if (floor === 0 && loc === 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
            else v.set(x, y, z, 'glass', glassTone(floor === 0 ? C.glassWarm : glassPick(x, y, z, 62 + floor), x, y, z));
            continue;
          }
          if ((x >= 1 && x <= 3) || (x >= 7 && x <= 9)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 60 + floor));
            continue;
          }
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
          continue;
        }
        if (edgeX && (z === 2 || z === 3)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 66 + floor));
          continue;
        }
        if (z === 0 && ((x >= 2 && x <= 3) || (x >= 7 && x <= 8))) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 68 + floor));
          continue;
        }
        v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
      }
    }
  }

  // Red cross on the front, in front of the top window bay (z = 6).
  for (const [x, y] of [[5, 12], [4, 12], [6, 12], [5, 13], [5, 11]] as Array<[number, number]>) {
    v.set(x, y, 6, 'paint', tone(red, x, y, 6, 0.04));
  }

  // Ambulance canopy and entrance step (z = 6).
  for (const x of [1, 4]) for (let y = 0; y <= 2; y++) v.set(x, y, 6, 'steel', tone(C.steelDark, x, y, 6, 0.05));
  for (let x = 1; x <= 4; x++) v.set(x, 3, 6, 'paint', tone(red, x, 3, 6, 0.04));
  v.set(5, 0, 6, 'concrete', tone(C.concreteLight, 5, 0, 6, 0.04));

  // Roof slab, parapet, lift core and air-conditioning units.
  paintBox(v, 0, W - 1, 15, 15, 0, D - 1, 'roof', (x, y, z) => tone(C.roof, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 16, 0, 'concrete', tone(C.cream, x, 16, 0, 0.04));
    v.set(x, 16, FRONT, 'concrete', tone(C.cream, x, 16, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 16, z, 'concrete', tone(C.cream, x, 16, z, 0.04));
  }
  for (let y = 16; y <= 18; y++) {
    for (let x = 8; x <= 9; x++) {
      for (let z = 1; z <= 2; z++) v.set(x, y, z, 'concrete', tone(white, x, y, z, 0.04));
    }
  }
  for (let x = 8; x <= 9; x++) for (let z = 1; z <= 2; z++) v.set(x, 19, z, 'roof', tone(C.roof, x, 19, z, 0.05));
  for (let y = 16; y <= 17; y++) {
    for (let x = 1; x <= 2; x++) {
      for (let z = 2; z <= 3; z++) v.set(x, y, z, 'steel', tone(y === 16 ? C.steelDark : C.steel, x, y, z, 0.05));
    }
  }

  return finalize(
    'small-hospital',
    'Small Hospital',
    'building',
    'A three-storey white hospital with teal window bays, a red cross and an ambulance canopy.',
    0.74,
    v.cells(),
  );
}

function parishChurch(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 6;
  const FRONT = D - 1;
  const stone = '#d6c8ae';
  const stoneDark = '#b8a98f';
  const slate = '#5f6a74';

  // Nave walls.
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(y === 7 ? C.creamLight : stone, x, y, z, 0.04));
          continue;
        }
        if (y === 7) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(stoneDark, x, y, z, 0.06));
          continue;
        }
        if (front) {
          if (x === 4 && y <= 2) {
            v.set(x, y, z, 'wood', tone(y === 2 ? C.wood : C.woodDark, x, y, z, 0.05));
            continue;
          }
          if (x === 3 || x === 5) {
            v.set(x, y, z, 'concrete', tone(y <= 3 ? stone : C.creamLight, x, y, z, 0.04));
            continue;
          }
          if ((x === 1 || x === 7) && y >= 2 && y <= 5) {
            const c = y % 2 === 0 ? C.glassWarm : C.glassBlue;
            v.set(x, y, z, 'glass', glassTone(c, x, y, z));
            continue;
          }
          v.set(x, y, z, 'concrete', tone(hash01(x, y, z, 7) > 0.5 ? stone : stoneDark, x, y, z, 0.06));
          continue;
        }
        if (edgeX && (z === 2 || z === 4) && y >= 2 && y <= 5) {
          const c = y <= 3 ? C.glassWarm : y === 4 ? C.glassTeal : C.glassBlue;
          v.set(x, y, z, 'glass', glassTone(c, x, y, z));
          continue;
        }
        if (edgeX && (z === 1 || z === 3) && y >= 1 && y <= 6) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (z === 0 && x === 4 && y >= 2 && y <= 5) {
          v.set(x, y, z, 'glass', glassTone(y % 2 === 0 ? C.glassWarm : C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'concrete', tone(hash01(x, y, z, 8) > 0.5 ? stone : stoneDark, x, y, z, 0.06));
      }
    }
  }

  // Rose window over the door.
  for (const x of [3, 5]) {
    for (const y of [4, 5, 6]) v.set(x, y, FRONT, 'concrete', tone(C.creamLight, x, y, FRONT, 0.035));
  }
  v.set(4, 4, FRONT, 'glass', glassTone(C.glassBlue, 4, 4, FRONT));
  v.set(4, 5, FRONT, 'glass', C.glassWarm);
  v.set(4, 6, FRONT, 'glass', glassTone(C.glassTeal, 4, 6, FRONT));
  v.set(3, 5, FRONT, 'glass', glassTone(C.glassTeal, 3, 5, FRONT));
  v.set(5, 5, FRONT, 'glass', glassTone(C.glassTeal, 5, 5, FRONT));

  // Gabled roof.
  const roofRows: Array<[number, number, number]> = [[8, 0, 5], [9, 1, 4], [10, 2, 3]];
  for (const [y, z0, z1] of roofRows) {
    for (let x = 0; x < W; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, 'roof', tone(slate, x, y, z, 0.07));
    }
  }

  // Bell tower at the front-left corner (x 0..2, z 3..5).
  for (let y = 0; y <= 14; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 3; z <= 5; z++) {
        const ex = x === 0 || x === 2;
        const ez = z === 3 || z === 5;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(y === 14 || y === 10 ? C.creamLight : stone, x, y, z, 0.04));
          continue;
        }
        if (y === 5 || y === 10 || y === 14) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (y >= 11 && y <= 12 && ((z === 5 && x === 1) || (x === 0 && z === 4) || (x === 2 && z === 4))) continue;
        if (z === 5 && x === 1 && y >= 6 && y <= 8) {
          v.set(x, y, z, 'glass', glassTone(y === 7 ? C.glassWarm : C.glassBlue, x, y, z));
          continue;
        }
        v.set(x, y, z, 'concrete', tone(hash01(x, y, z, 9) > 0.5 ? stone : stoneDark, x, y, z, 0.06));
      }
    }
  }
  v.set(1, 12, 4, 'paint', tone(C.gold, 1, 12, 4, 0.04));
  v.set(1, 11, 4, 'wood', tone(C.woodDark, 1, 11, 4, 0.05));
  for (let x = 0; x <= 2; x++) for (let z = 3; z <= 5; z++) v.set(x, 15, z, 'roof', tone(slate, x, 15, z, 0.06));
  for (const [x, z] of [[1, 3], [0, 4], [1, 4], [2, 4], [1, 5]] as Array<[number, number]>) {
    v.set(x, 16, z, 'roof', tone(slate, x, 16, z, 0.06));
  }
  v.set(1, 17, 4, 'roof', tone(slate, 1, 17, 4, 0.06));
  for (let y = 18; y <= 21; y++) v.set(1, y, 4, 'steel', tone(C.steelDark, 1, y, 4, 0.05));
  v.set(0, 20, 4, 'paint', tone(C.gold, 0, 20, 4, 0.04));
  v.set(2, 20, 4, 'paint', tone(C.gold, 2, 20, 4, 0.04));

  // Front steps (z = 6).
  for (let x = 3; x <= 5; x++) v.set(x, 0, 6, 'concrete', tone(C.concreteLight, x, 0, 6, 0.04));

  return finalize(
    'parish-church',
    'Parish Church',
    'building',
    'A stone parish church with stained-glass windows, a gabled nave and a tall bell tower.',
    0.74,
    v.cells(),
  );
}

function fireStation(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 6;
  const FRONT = D - 1;
  const brick = '#b34334';
  const red = '#b23a2e';
  const redDark = '#8f2c22';
  const cream = '#f0e7d6';

  // Ground floor with two engine bays.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (front) {
          const bay = (x >= 1 && x <= 3) || (x >= 5 && x <= 7);
          if (bay) {
            if (y === 3) v.set(x, y, z, 'glass', glassPick(x, y, z, 15));
            else v.set(x, y, z, 'paint', tone(y % 2 === 0 ? red : redDark, x, y, z, 0.05));
            continue;
          }
          v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : brick, x, y, z, 0.07, 2));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 16));
          continue;
        }
        if (z === 0 && (x === 2 || x === 6) && (y === 2 || y === 3)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 17));
          continue;
        }
        v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : hash01(x, y, z, 5) > 0.5 ? brick : C.brickRed, x, y, z, 0.07, 2));
      }
    }
  }

  // Upper floor with sign and bell emblem.
  for (let y = 5; y <= 9; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 5 || y === 9) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (front) {
          if ((x === 1 || x === 2 || x === 6 || x === 7) && (y === 6 || y === 7)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 18));
            continue;
          }
          if (y === 8 && x >= 2 && x <= 6) {
            const letter = x === 2 || x === 4 || x === 6;
            v.set(x, y, z, 'paint', tone(letter ? C.creamLight : C.accent, x, y, z, 0.04));
            continue;
          }
          if (y === 7 && x === 4) {
            v.set(x, y, z, 'paint', tone(C.gold, x, y, z, 0.04));
            continue;
          }
          v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.035));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 6 || y === 7)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 19));
          continue;
        }
        if (z === 0 && (x === 3 || x === 5) && (y === 6 || y === 7)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 20));
          continue;
        }
        v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.035));
      }
    }
  }

  // Roof slab, parapet and apron.
  paintBox(v, 0, W - 1, 10, 10, 0, D - 1, 'roof', (x, y, z) => tone(z === FRONT ? C.roofWarm : C.roof, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 11, 0, 'concrete', tone(C.cream, x, 11, 0, 0.04));
    v.set(x, 11, FRONT, 'concrete', tone(C.cream, x, 11, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 11, z, 'concrete', tone(C.cream, x, 11, z, 0.04));
  }
  for (let x = 1; x <= 7; x++) v.set(x, 0, 6, 'concrete', tone(C.concreteLight, x, 0, 6, 0.05));

  // Hose-drying tower at the rear right.
  for (let y = 11; y <= 17; y++) {
    for (let x = 6; x <= 8; x++) {
      for (let z = 1; z <= 3; z++) {
        const ex = x === 6 || x === 8;
        const ez = z === 1 || z === 3;
        if (!ex && !ez) continue;
        if (y === 11 || y === 14 || y === 17) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (ex && ez) {
          v.set(x, y, z, 'concrete', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y >= 15 && y <= 16 && ((z === 3 && x === 7) || (x === 6 && z === 2))) {
          v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
          continue;
        }
        v.set(x, y, z, 'brick', tone(hash01(x, y, z, 6) > 0.5 ? brick : C.brickRed, x, y, z, 0.07, 2));
      }
    }
  }
  for (let x = 6; x <= 8; x++) for (let z = 1; z <= 3; z++) v.set(x, 18, z, 'roof', tone(C.roofWarm, x, 18, z, 0.05));
  v.set(7, 19, 2, 'roof', tone(C.roofWarm, 7, 19, 2, 0.05));
  v.set(7, 20, 2, 'paint', tone(C.accent, 7, 20, 2, 0.04));

  return finalize(
    'fire-station',
    'Fire Station',
    'building',
    'A brick fire station with two red engine bays, a cream upper floor and a hose tower.',
    0.74,
    v.cells(),
  );
}

function petrolStation(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 7;
  const wall = '#f0e5d2';
  const shopRed = '#c8372d';

  // Kiosk / shop (x 0..3, z 0..4).
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 0; z <= 4; z++) {
        const ex = x === 0 || x === 3;
        const ez = z === 0 || z === 4;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        const front = z === 4;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
          continue;
        }
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
          continue;
        }
        if (y === 4) {
          v.set(x, y, z, 'paint', tone(shopRed, x, y, z, 0.04));
          continue;
        }
        if (front) {
          if (x === 1) {
            if (y === 1 || y === 2) v.set(x, y, z, 'glass', y === 2 ? C.glassWarm : glassTone(C.glassDark, x, y, z));
            else v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.04));
            continue;
          }
          if ((x === 2 || x === 3) && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 70));
            continue;
          }
          v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.04));
          continue;
        }
        if ((ex && z === 2 && (y === 1 || y === 2)) || (z === 0 && x === 1 && (y === 1 || y === 2))) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 72));
          continue;
        }
        v.set(x, y, z, 'paint', tone(wall, x, y, z, 0.04));
      }
    }
  }
  // Shop roof, fascia sign and roof unit.
  for (let x = 0; x <= 3; x++) for (let z = 0; z <= 4; z++) v.set(x, 5, z, 'roof', tone(C.roof, x, 5, z, 0.06));
  for (let x = 0; x <= 3; x++) v.set(x, 6, 4, 'paint', tone(shopRed, x, 6, 4, 0.04));
  for (let x = 0; x <= 3; x++) v.set(x, 7, 4, 'paint', tone(x === 1 || x === 2 ? C.creamLight : C.accent, x, 7, 4, 0.04));
  for (let x = 1; x <= 2; x++) {
    for (let z = 1; z <= 2; z++) {
      v.set(x, 6, z, 'steel', tone(C.steelDark, x, 6, z, 0.05));
      v.set(x, 7, z, 'steel', tone(C.steel, x, 7, z, 0.05));
    }
  }

  // Forecourt pad (y = 0).
  for (let x = 4; x <= 11; x++) {
    for (let z = 1; z <= 5; z++) v.set(x, 0, z, 'concrete', tone(z % 2 === 0 ? C.concreteLight : C.concrete, x, 0, z, 0.05));
  }

  // Fuel canopy with four steel posts.
  for (const [x, z] of [[5, 2], [11, 2], [5, 5], [11, 5]] as Array<[number, number]>) {
    for (let y = 1; y <= 4; y++) v.set(x, y, z, 'steel', tone(y === 4 ? C.steelDark : C.steel, x, y, z, 0.05));
  }
  for (let x = 5; x <= 11; x++) {
    for (let z = 2; z <= 5; z++) {
      v.set(x, 5, z, 'paint', tone((x + z) % 2 === 0 ? shopRed : C.creamLight, x, 5, z, 0.045));
      v.set(x, 6, z, 'roof', tone(C.roof, x, 6, z, 0.06));
    }
  }

  // Fuel pumps and hoses.
  for (const x of [6, 9]) {
    v.set(x, 1, 3, 'paint', tone(C.creamLight, x, 1, 3, 0.04));
    v.set(x, 2, 3, 'paint', tone(shopRed, x, 2, 3, 0.04));
    v.set(x, 3, 3, 'steel', tone(C.steelDark, x, 3, 3, 0.05));
    v.set(x, 2, 4, 'steel', tone(C.charcoal, x, 2, 4, 0.05));
  }

  // Tall price sign at the left front (z = 6).
  for (let y = 0; y <= 6; y++) v.set(0, y, 6, 'steel', tone(y < 2 ? C.steelDark : C.steel, 0, y, 6, 0.05));
  for (let y = 7; y <= 9; y++) {
    v.set(0, y, 6, 'paint', tone(y === 8 ? C.creamLight : C.accent, 0, y, 6, 0.04));
    v.set(1, y, 6, 'paint', tone(y === 8 ? shopRed : C.creamLight, 1, y, 6, 0.04));
  }
  v.set(0, 10, 6, 'glass', C.glassWarm);

  const bp = finalize(
    'petrol-station',
    'Petrol Station',
    'building',
    'A roadside petrol station with a red shop, striped fuel canopy, pumps and a tall price sign.',
    0.7,
    v.cells(),
  );
  bp.target = 0.4;
  return bp;
}

function redBarn(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 7;
  const FRONT = D - 1;
  const red = '#b23a2c';
  const redDark = '#a33327';
  const white = C.creamLight;

  // Timber board walls.
  for (let y = 0; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
          continue;
        }
        if (y === 6) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.035));
          continue;
        }
        if (front) {
          const door = x >= 2 && x <= 6 && y <= 4;
          if (door) {
            const brace =
              (x === 2 && y === 0) || (x === 3 && y === 1) || (x === 4 && y === 2) || (x === 3 && y === 3) || (x === 2 && y === 4) ||
              (x === 6 && y === 0) || (x === 5 && y === 1) || (x === 5 && y === 3) || (x === 6 && y === 4);
            v.set(x, y, z, 'paint', tone(brace ? white : y % 2 === 0 ? redDark : red, x, y, z, 0.06));
            continue;
          }
          if (x >= 3 && x <= 5 && y === 5) {
            const c = x === 3 || x === 5 ? C.woodDark : C.gold;
            v.set(x, y, z, x === 4 ? 'paint' : 'wood', tone(c, x, y, z, 0.06));
            continue;
          }
          v.set(x, y, z, 'paint', tone(x % 2 === 0 ? red : redDark, x, y, z, 0.06));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && (y === 2 || y === 3)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        if (edgeX && (z === 2 || z === 3) && y === 1) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.03));
          continue;
        }
        if (z === 0 && x === 4 && (y === 3 || y === 4)) {
          v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x % 2 === 0 ? red : redDark, x, y, z, 0.06));
      }
    }
  }
  // Hayloft opening.
  v.set(3, 5, FRONT, 'paint', tone(C.woodDark, 3, 5, FRONT, 0.05));
  v.set(4, 5, FRONT, 'paint', tone(C.gold, 4, 5, FRONT, 0.06));
  v.set(5, 5, FRONT, 'paint', tone(C.woodDark, 5, 5, FRONT, 0.05));
  v.set(3, 6, FRONT, 'paint', tone(C.woodDark, 3, 6, FRONT, 0.05));
  v.set(4, 6, FRONT, 'paint', tone(C.charcoal, 4, 6, FRONT, 0.05));
  v.set(5, 6, FRONT, 'paint', tone(C.woodDark, 5, 6, FRONT, 0.05));
  // White top band.
  for (let y = 6; y <= 6; y++) {
    for (let x = 0; x < W; x++) {
      if (x >= 3 && x <= 5) continue;
      v.set(x, y, FRONT, 'paint', tone(white, x, y, FRONT, 0.035));
      v.set(x, y, 0, 'paint', tone(white, x, y, 0, 0.035));
    }
  }

  // Gambrel roof (ridge along x).
  const roofRows: Array<[number, number, number]> = [[7, 0, 6], [8, 1, 5], [9, 1, 5], [10, 2, 4], [11, 3, 3]];
  for (const [y, z0, z1] of roofRows) {
    for (let x = 0; x < W; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, 'roof', tone(x % 2 === 0 ? '#58636b' : '#4f5a62', x, y, z, 0.06));
    }
  }

  // Cupola and weather vane.
  v.set(4, 12, 3, 'paint', tone('#e8ddc8', 4, 12, 3, 0.04));
  v.set(4, 13, 3, 'glass', glassTone(C.glassWarm, 4, 13, 3));
  v.set(4, 14, 3, 'roof', tone('#58636b', 4, 14, 3, 0.05));
  v.set(4, 15, 3, 'steel', tone(C.steelDark, 4, 15, 3, 0.05));
  v.set(3, 15, 3, 'paint', tone(C.accent, 3, 15, 3, 0.04));
  v.set(5, 15, 3, 'paint', tone(C.accent, 5, 15, 3, 0.04));

  return finalize(
    'red-barn',
    'Red Barn',
    'building',
    'A red timber barn with white cross-braced doors, a hayloft, gambrel roof and weather vane.',
    0.74,
    v.cells(),
  );
}

function windmill(): Blueprint {
  const v = new Vox();
  const cx = 3;
  const cz = 3;
  // Lower tower y=0..4: cut-corner octagon, radius 3.
  for (let y = 0; y <= 4; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 5) continue;
        const x = cx + dx;
        const z = cz + dz;
        const edge = Math.abs(dx) === 3 || Math.abs(dz) === 3 || Math.abs(dx) + Math.abs(dz) === 5;
        const mat: MatKey = y === 0 ? 'concrete' : 'brick';
        const col = y === 0 ? C.concreteDark : edge ? (hash01(x, y, z, 3) > 0.5 ? C.brickWarm : C.brickRed) : C.brickDark;
        v.set(x, y, z, mat, tone(col, x, y, z, 0.07, 2));
      }
    }
  }
  // Upper tower y=5..8: cut-corner octagon, radius 2.
  for (let y = 5; y <= 8; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        const x = cx + dx;
        const z = cz + dz;
        const col = y === 5 ? C.wood : '#efe5d2';
        v.set(x, y, z, y === 5 ? 'wood' : 'paint', tone(col, x, y, z, 0.06));
      }
    }
  }
  // Thatch cap.
  for (let y = 9; y <= 10; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (y === 9 && Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (y === 10 && (Math.abs(dx) > 1 || Math.abs(dz) > 1)) continue;
        const x = cx + dx;
        const z = cz + dz;
        v.set(x, y, z, 'roof', tone('#8a6a4e', x, y, z, 0.07));
      }
    }
  }
  // Door and windows.
  for (const y of [0, 1]) v.set(3, y, 6, 'wood', tone(C.woodDark, 3, y, 6, 0.05));
  v.set(3, 2, 6, 'wood', tone(C.wood, 3, 2, 6, 0.05));
  v.set(3, 3, 6, 'glass', glassTone(C.glassWarm, 3, 3, 6));
  for (const y of [6, 7]) v.set(3, y, 5, 'glass', glassTone(C.glassWarm, 3, y, 5));

  // Windshaft, hub and four lattice sails (z = 7).
  v.set(3, 11, 4, 'wood', tone(C.woodDark, 3, 11, 4, 0.05));
  v.set(3, 11, 5, 'wood', tone(C.woodDark, 3, 11, 5, 0.05));
  v.set(3, 11, 6, 'steel', tone(C.steelDark, 3, 11, 6, 0.05));
  v.set(3, 11, 7, 'steel', tone(C.steelDark, 3, 11, 7, 0.05));
  const sails: Array<[number, number]> = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [sx, sy] of sails) {
    for (let k = 1; k <= 3; k++) {
      const bx = 3 + sx * k;
      const by = 11 + sy * k;
      v.set(bx, by, 7, 'wood', tone(k === 3 ? C.woodDark : C.wood, bx, by, 7, 0.06));
      const cy = 11 + sy * (k + 1);
      v.set(bx, cy, 7, 'paint', tone(k % 2 === 0 ? '#efe5d2' : '#e4d6bf', bx, cy, 7, 0.05));
    }
  }

  return finalize(
    'windmill',
    'Windmill',
    'building',
    'A round brick windmill with a wooden cap and four cream lattice sails.',
    0.7,
    v.cells(),
  );
}

function lighthouse(): Blueprint {
  const v = new Vox();
  const cx = 3;
  const cz = 3;
  // Rocky plinth at y=0.
  for (let x = 1; x <= 5; x++) for (let z = 1; z <= 5; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.1));
  for (const [x, z] of [[0, 2], [0, 3], [6, 3], [6, 4], [2, 6], [3, 6], [2, 0], [3, 0], [0, 4], [6, 2]] as Array<[number, number]>) {
    v.set(x, 0, z, 'paint', tone('#6c716f', x, 0, z, 0.12, 5));
  }
  // Lower tower y=1..7 (radius 2).
  for (let y = 1; y <= 7; y++) {
    const red = y === 4 || y === 5;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 3) continue;
        const x = cx + dx;
        const z = cz + dz;
        const col = y === 1 ? C.concrete : red ? '#c53a30' : '#f1eadb';
        v.set(x, y, z, y === 1 ? 'concrete' : 'paint', tone(col, x, y, z, 0.05));
      }
    }
  }
  // Upper tower y=8..14 (radius 1).
  for (let y = 8; y <= 14; y++) {
    const red = y === 11 || y === 12;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const x = cx + dx;
        const z = cz + dz;
        const col = red ? '#c53a30' : '#f1eadb';
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.045));
      }
    }
  }
  // Door and windows on the front.
  for (const y of [1, 2]) v.set(3, y, 5, 'wood', tone(C.woodDark, 3, y, 5, 0.05));
  v.set(3, 3, 5, 'glass', glassTone(C.glassWarm, 3, 3, 5));
  v.set(3, 6, 5, 'glass', glassTone(C.glassBlue, 3, 6, 5));
  v.set(3, 9, 4, 'glass', glassTone(C.glassWarm, 3, 9, 4));
  v.set(3, 13, 4, 'glass', glassTone(C.glassBlue, 3, 13, 4));
  // Gallery deck and railing.
  for (let x = 1; x <= 5; x++) for (let z = 1; z <= 5; z++) v.set(x, 15, z, 'concrete', tone(C.concreteLight, x, 15, z, 0.05));
  for (const [x, z] of [[1, 1], [5, 1], [1, 5], [5, 5], [3, 1], [1, 3], [5, 3], [3, 5]] as Array<[number, number]>) {
    v.set(x, 16, z, 'steel', tone(C.steelDark, x, 16, z, 0.05));
  }
  // Lantern room y=17..19.
  for (let y = 17; y <= 19; y++) {
    for (let x = 2; x <= 4; x++) {
      for (let z = 2; z <= 4; z++) {
        const ex = x === 2 || x === 4;
        const ez = z === 2 || z === 4;
        if (!ex && !ez) continue;
        if (ex && ez) {
          v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
          continue;
        }
        const warm = (x + z + y) % 2 === 0;
        v.set(x, y, z, 'glass', warm ? C.glassWarm : glassTone(C.glassLight, x, y, z));
      }
    }
  }
  v.set(3, 18, 3, 'glass', C.glassWarm);
  // Roof cap and finial.
  for (let x = 2; x <= 4; x++) for (let z = 2; z <= 4; z++) v.set(x, 20, z, 'paint', tone('#b83a2e', x, 20, z, 0.05));
  for (const [x, z] of [[3, 2], [2, 3], [3, 3], [4, 3], [3, 4]] as Array<[number, number]>) {
    v.set(x, 21, z, 'paint', tone('#a33327', x, 21, z, 0.05));
  }
  v.set(3, 22, 3, 'paint', tone('#b83a2e', 3, 22, 3, 0.05));
  v.set(3, 23, 3, 'steel', tone(C.steelDark, 3, 23, 3, 0.05));
  v.set(3, 24, 3, 'paint', tone(C.gold, 3, 24, 3, 0.04));

  return finalize(
    'lighthouse',
    'Lighthouse',
    'building',
    'A red-and-white striped lighthouse on a rocky base with a glass lantern room and gallery deck.',
    0.7,
    v.cells(),
  );
}

function apartmentBlock(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 6;
  const FRONT = D - 1;
  const brickA = C.brickWarm;
  const brickB = C.brickRed;

  // Ground floor y=0..3.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(y === 3 ? C.creamLight : C.cream, x, y, z, 0.04));
          continue;
        }
        if (y === 3) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        if (front) {
          if (x === 4 && y <= 2) {
            if (y === 2) v.set(x, y, z, 'glass', C.glassWarm);
            else v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
            continue;
          }
          if ((x === 1 || x === 2 || x === 6 || x === 7) && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          if (y === 0) {
            v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.06));
            continue;
          }
        } else if (edgeX) {
          if ((z === 2 || z === 3) && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 50));
            continue;
          }
        } else if (z === 0) {
          if ((x === 2 || x === 3 || x === 6 || x === 7) && (y === 1 || y === 2)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 51));
            continue;
          }
        }
        v.set(x, y, z, 'brick', tone(hash01(x, y, z, 2) > 0.5 ? brickA : brickB, x, y, z, 0.07, 2));
      }
    }
  }

  // Entrance canopy (z = 6).
  for (let x = 3; x <= 5; x++) v.set(x, 3, 6, 'paint', tone(C.accent, x, 3, 6, 0.04));
  for (const x of [3, 5]) for (let y = 0; y <= 2; y++) v.set(x, y, 6, 'steel', tone(C.steelDark, x, y, 6, 0.05));

  // Upper floors y=4..21: six storeys of three cells.
  for (let f = 1; f <= 6; f++) {
    const start = 4 + (f - 1) * 3;
    for (let loc = 0; loc < 3; loc++) {
      const y = start + loc;
      for (let x = 0; x < W; x++) {
        for (let z = 0; z < D; z++) {
          const edgeX = x === 0 || x === W - 1;
          const edgeZ = z === 0 || z === FRONT;
          if (!edgeX && !edgeZ) continue;
          const corner = edgeX && edgeZ;
          const front = z === FRONT;
          if (corner) {
            v.set(x, y, z, 'concrete', tone(loc === 0 ? C.creamLight : C.cream, x, y, z, 0.035));
            continue;
          }
          if (loc === 0) {
            const accent = front && (f === 2 || f === 5) && x >= 1 && x <= W - 2;
            v.set(x, y, z, 'concrete', tone(accent ? '#d7b28e' : C.creamLight, x, y, z, 0.035));
            continue;
          }
          if (front) {
            if ((x >= 1 && x <= 3) || (x >= 5 && x <= 7)) {
              v.set(x, y, z, 'glass', glassPick(x, y, z, 60 + f));
              continue;
            }
            v.set(x, y, z, 'paint', tone(f % 2 === 0 ? '#b75c3d' : '#e9dcc6', x, y, z, 0.04));
            continue;
          }
          if (edgeX) {
            if (z === 2 || z === 3) {
              v.set(x, y, z, 'glass', glassPick(x, y, z, 70 + f));
              continue;
            }
            v.set(x, y, z, 'paint', tone(f % 2 === 0 ? '#b75c3d' : '#e9dcc6', x, y, z, 0.04));
            continue;
          }
          if ((x >= 2 && x <= 3) || (x >= 6 && x <= 7)) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 80 + f));
            continue;
          }
          v.set(x, y, z, 'paint', tone('#d9c8ae', x, y, z, 0.04));
        }
      }
    }
    // Balconies on the front for odd floors.
    if (f === 1 || f === 3 || f === 5) {
      for (const x of [1, 2, 3, 5, 6, 7]) v.set(x, start, 6, 'concrete', tone(C.creamLight, x, start, 6, 0.04));
      for (let x = 1; x <= 3; x++) v.set(x, start + 1, 6, 'paint', tone(x === 2 ? C.accent : C.steelDark, x, start + 1, 6, 0.04));
      for (let x = 5; x <= 7; x++) v.set(x, start + 1, 6, 'paint', tone(x === 6 ? C.accent : C.steelDark, x, start + 1, 6, 0.04));
    }
    if (f % 2 === 1) {
      paintBox(v, 1, W - 2, start, start, 1, D - 2, 'concrete', (x, y, z) => tone(C.concreteDark, x, y, z, 0.04));
    }
  }

  // Roof slab, parapet, stair core and roof units.
  paintBox(v, 0, W - 1, 22, 22, 0, D - 1, 'roof', (x, y, z) => tone(C.roof, x, y, z, 0.06));
  for (let x = 0; x < W; x++) {
    v.set(x, 23, 0, 'paint', tone(C.cream, x, 23, 0, 0.04));
    v.set(x, 23, FRONT, 'paint', tone(C.cream, x, 23, FRONT, 0.04));
  }
  for (let z = 1; z < D - 1; z++) {
    for (const x of [0, W - 1]) v.set(x, 23, z, 'paint', tone(C.cream, x, 23, z, 0.04));
  }
  for (let y = 22; y <= 25; y++) {
    for (let x = 3; x <= 5; x++) {
      for (let z = 1; z <= 3; z++) {
        const ex = x === 3 || x === 5;
        const ez = z === 1 || z === 3;
        if (!ex && !ez) continue;
        if (ex && ez) v.set(x, y, z, 'concrete', tone(C.cream, x, y, z, 0.04));
        else if (y === 24 && z === 3 && x === 4) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.04));
      }
    }
  }
  for (let x = 3; x <= 5; x++) for (let z = 1; z <= 3; z++) v.set(x, 26, z, 'roof', tone(C.roofWarm, x, 26, z, 0.05));
  v.set(4, 27, 2, 'steel', tone(C.steelDark, 4, 27, 2, 0.05));
  for (const x of [1, 7]) {
    v.set(x, 23, 1, 'steel', tone(C.steelDark, x, 23, 1, 0.05));
    v.set(x, 24, 1, 'steel', tone(C.steel, x, 24, 1, 0.05));
  }

  return finalize(
    'apartment-block',
    'Apartment Block',
    'building',
    'A seven-storey brick apartment block with balconies, a roof stair core and an entrance canopy.',
    0.72,
    v.cells(),
  );
}

function townhouseRow(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 5;
  const FRONT = D - 1;
  const houses = [
    { x0: 0, mat: 'brick' as MatKey, wall: C.brickWarm, trim: C.creamLight, door: '#2f5d6b' },
    { x0: 3, mat: 'paint' as MatKey, wall: '#ecdcc2', trim: '#8a5a3c', door: '#8f2c22' },
    { x0: 6, mat: 'brick' as MatKey, wall: C.brickRed, trim: C.sand, door: '#3d5a45' },
    { x0: 9, mat: 'paint' as MatKey, wall: '#d5a578', trim: C.creamLight, door: '#334155' },
  ];

  for (let y = 0; y <= 12; y++) {
    const ground = y < 4;
    const loc = ground ? y : (y - 4) % 3;
    for (let x = 0; x < W; x++) {
      const h = houses[Math.min(3, Math.floor(x / 3))];
      const sx = x - h.x0;
      for (let z = 0; z < D; z++) {
        const party = (x === 3 || x === 6 || x === 9) && z > 0 && z < FRONT;
        if (party) {
          v.set(x, y, z, 'brick', tone(C.brickDark, x, y, z, 0.06, 2));
          continue;
        }
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(h.trim, x, y, z, 0.035));
          continue;
        }
        const wallMat = h.mat;
        const wallTone = h.mat === 'brick' ? 0.08 : 0.04;
        if (ground) {
          if (y === 3) {
            v.set(x, y, z, 'paint', tone(C.creamLight, x, y, z, 0.035));
            continue;
          }
          if (y === 0) {
            v.set(x, y, z, 'concrete', tone('#c7bcaa', x, y, z, 0.05));
            continue;
          }
          if (front) {
            if (sx === 1) {
              if (y === 1) v.set(x, y, z, 'wood', tone(h.door, x, y, z, 0.05));
              else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
              continue;
            }
            v.set(x, y, z, 'glass', glassTone(sx === 0 ? C.glassBlue : C.glassWarm, x, y, z));
            continue;
          }
          if (edgeX && z === 2) {
            v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
            continue;
          }
          if (z === 0 && sx === 1) {
            v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          v.set(x, y, z, wallMat, tone(h.wall, x, y, z, wallTone, 2));
          continue;
        }
        // Upper storeys.
        if (loc === 0) {
          v.set(x, y, z, 'concrete', tone(C.creamLight, x, y, z, 0.035));
          continue;
        }
        const win = loc === 1 || loc === 2;
        if (front && win && (sx === 0 || sx === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 90));
          continue;
        }
        if (edgeX && win && z === 2) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 92));
          continue;
        }
        if (z === 0 && win && sx === 1) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 94));
          continue;
        }
        v.set(x, y, z, wallMat, tone(h.wall, x, y, z, wallTone, 2));
      }
    }
  }

  // Cornice overhang.
  for (let x = 0; x < W; x++) {
    const h = houses[Math.min(3, Math.floor(x / 3))];
    for (let z = 0; z <= FRONT; z++) v.set(x, 13, z, 'paint', tone(C.creamLight, x, 13, z, 0.035));
    v.set(x, 13, 5, 'paint', tone(h.trim, x, 13, 5, 0.035));
  }

  // Dark mansard roof with dormers.
  const roofRows: Array<[number, number, number]> = [[14, 0, 4], [15, 1, 3]];
  for (const [y, z0, z1] of roofRows) {
    for (let x = 0; x < W; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, 'roof', tone(x % 2 === 0 ? '#4f5861' : '#58636b', x, y, z, 0.06));
    }
  }
  for (const h of houses) {
    const c = h.x0 + 1;
    v.set(c, 15, 4, 'paint', tone(C.creamLight, c, 15, 4, 0.035));
    v.set(c, 16, 4, 'glass', glassTone(C.glassWarm, c, 16, 4));
    v.set(c, 17, 4, 'roof', tone('#4f5861', c, 17, 4, 0.05));
  }
  // Chimney stacks on the two brick houses.
  for (const x of [1, 7]) {
    for (let y = 14; y <= 18; y++) v.set(x, y, 1, 'brick', tone(C.brickRed, x, y, 1, 0.07, 2));
    v.set(x, 19, 1, 'paint', tone(C.charcoal, x, 19, 1, 0.05));
  }
  // Front stoops (z = 5).
  for (const h of houses) {
    v.set(h.x0 + 1, 0, 5, 'concrete', tone(C.creamLight, h.x0 + 1, 0, 5, 0.04));
  }

  return finalize(
    'townhouse-row',
    'Townhouse Row',
    'building',
    'Four colourful attached townhouses with stoops, cornices, dormers and chimney stacks.',
    0.68,
    v.cells(),
  );
}

function warehouse(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const FRONT = D - 1;
  const metal = '#9aa7ae';

  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const edgeX = x === 0 || x === W - 1;
        const edgeZ = z === 0 || z === FRONT;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        const front = z === FRONT;
        if (corner) {
          v.set(x, y, z, 'concrete', tone(C.concreteDark, x, y, z, 0.05));
          continue;
        }
        if (y <= 1) {
          v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : C.brickRed, x, y, z, 0.07, 2));
          continue;
        }
        if (y === 7) {
          v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (front) {
          const door = (x >= 1 && x <= 4) || (x >= 7 && x <= 10);
          if (door && y <= 5) {
            const slat = y % 2 === 0;
            v.set(x, y, z, 'paint', tone(slat ? '#6e8a96' : '#5f7b87', x, y, z, 0.05));
            continue;
          }
          if (y === 6 && door) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 33));
            continue;
          }
          if (x === 5 || x === 6) {
            if (y === 4) v.set(x, y, z, 'paint', tone(C.accent, x, y, z, 0.04));
            else v.set(x, y, z, 'paint', tone(metal, x, y, z, 0.05));
            continue;
          }
          v.set(x, y, z, 'paint', tone(metal, x, y, z, 0.05));
          continue;
        }
        if (edgeX) {
          if ((z === 2 || z === 3) && y === 5) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 34));
            continue;
          }
          if (z === 4 && x === 0 && (y === 2 || y === 3)) {
            v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
            continue;
          }
          const rib = z % 2 === 0;
          v.set(x, y, z, 'paint', tone(rib ? metal : '#8b98a0', x, y, z, 0.05));
          continue;
        }
        // Back wall (z = 0).
        if (y === 6 && ((x >= 2 && x <= 3) || (x >= 8 && x <= 9))) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 35));
          continue;
        }
        const rib = x % 2 === 0;
        v.set(x, y, z, 'paint', tone(rib ? metal : '#8b98a0', x, y, z, 0.05));
      }
    }
  }

  // Loading canopy and sign (z = 6).
  for (const x of [0, 11]) {
    for (let y = 0; y <= 5; y++) v.set(x, y, 6, 'steel', tone(C.steelDark, x, y, 6, 0.05));
  }
  for (let x = 0; x < W; x++) {
    v.set(x, 6, 6, 'paint', tone(x % 2 === 0 ? C.accent : C.creamLight, x, 6, 6, 0.045));
  }
  for (let x = 3; x <= 8; x++) {
    const letter = x === 4 || x === 5 || x === 7;
    v.set(x, 7, 6, 'paint', tone(letter ? C.accent : '#f0e6d2', x, 7, 6, 0.04));
  }

  // Gable roof.
  const roofRows: Array<[number, number, number]> = [[8, 0, 5], [9, 1, 4], [10, 2, 3]];
  for (const [y, z0, z1] of roofRows) {
    for (let x = 0; x < W; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, 'roof', tone(x % 2 === 0 ? C.roof : '#66707a', x, y, z, 0.06));
    }
  }
  // Roof vents.
  for (const x of [2, 5, 8]) {
    for (const z of [2, 3]) {
      v.set(x, 11, z, 'steel', tone(C.steelDark, x, 11, z, 0.05));
      v.set(x, 12, z, 'steel', tone(C.steel, x, 12, z, 0.05));
    }
  }

  return finalize(
    'warehouse',
    'Warehouse',
    'building',
    'A corrugated-steel warehouse with two loading doors, a canopy and a gable roof with vents.',
    0.74,
    v.cells(),
  );
}

export function commonBuildings(): Blueprint[] {
  return [
    familyHouse(),
    cornerShop(),
    cornerCafe(),
    primarySchool(),
    smallHospital(),
    parishChurch(),
    fireStation(),
    petrolStation(),
    redBarn(),
    windmill(),
    lighthouse(),
    apartmentBlock(),
    townhouseRow(),
    warehouse(),
  ];
}


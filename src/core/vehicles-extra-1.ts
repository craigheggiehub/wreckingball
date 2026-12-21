import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassTone,
  paintBox,
  type Blueprint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Adds two wheels on each axle position (one per side). */
function wheels(v: Vox, xs: number[]): void {
  for (const x of xs) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
}

/* ------------------------------------------------------------------ */
/* Extra road and service vehicles                                     */
/* ------------------------------------------------------------------ */

function crewCabTruck(): Blueprint {
  const v = new Vox();
  const blue = '#2f6188';
  const blueDark = '#234966';
  const bed = '#3d4a55';
  const roof = '#e9eef2';
  wheels(v, [1, 7]);
  // Chassis rail and bumpers.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', tone(C.steelDark, 9, 1, z, 0.05));
  // Open cargo bed x=0..2 with side rails.
  for (let x = 0; x <= 2; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(bed, x, 2, z, 0.05));
    }
    v.set(x, 2, 1, 'steel', tone(C.steelDark, x, 2, 1, 0.05));
  }
  v.set(0, 2, 1, 'paint', '#c8372d');
  // Lower body x=3..8 and bonnet front x=9.
  for (let x = 3; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
  }
  for (const z of [0, 2]) {
    for (let x = 3; x <= 7; x++) v.set(x, 2, z, 'paint', tone(blue, x, 2, z, 0.05));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  for (let z = 0; z <= 2; z++) v.set(7, 2, 1, 'paint', tone(blue, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'steel', tone(C.steelDark, 8, 2, 1, 0.05));
  v.set(9, 2, 0, 'glass', C.glassWarm);
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  v.set(9, 2, 2, 'glass', C.glassWarm);
  // Four-door glasshouse x=3..6.
  for (const z of [0, 2]) {
    for (let x = 3; x <= 6; x++) {
      const pillar = x === 5;
      v.set(
        x,
        3,
        z,
        pillar ? 'paint' : 'glass',
        pillar ? tone(blueDark, x, 3, z, 0.05) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z),
      );
    }
  }
  for (let x = 3; x <= 6; x++) v.set(x, 3, 1, 'paint', tone(blueDark, x, 3, 1, 0.05));
  v.set(6, 3, 1, 'glass', glassTone(C.glassLight, 6, 3, 1));
  // Roof, bonnet top and amber cab marker.
  paintBox(v, 3, 6, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(roof, -0.04) : roof, x, y, z, 0.035));
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'paint', tone(blue, 7, 3, z, 0.04));
    v.set(8, 3, z, 'paint', tone(blue, 8, 3, z, 0.04));
  }
  v.set(8, 3, 1, 'paint', tone(blue, 8, 3, 1, 0.04));
  v.set(6, 5, 1, 'paint', tone(C.accent, 6, 5, 1, 0.04));
  return finalize(
    'crew-cab-truck',
    'Crew Cab Truck',
    'vehicle',
    'A blue four-door pickup with a silver roof, open cargo bed and amber cab marker.',
    0.56,
    v.cells(),
  );
}

function parcelVan(): Blueprint {
  const v = new Vox();
  const brown = '#7d4f2f';
  const brownDark = '#5c3820';
  const cream = '#efe4cf';
  const gold = '#d99a3a';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          const color = edgeZ && (x === 0 || x === 9) ? C.steelDark : brownDark;
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(color, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else v.set(x, y, z, 'glass', glassTone(y === 3 && z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          continue;
        }
        if (x === 0) {
          const hinge = y === 2 || y === 4;
          v.set(x, y, z, 'paint', tone(hinge ? brownDark : brown, x, y, z, 0.05));
          continue;
        }
        if (edgeZ) {
          if (y === 2) v.set(x, y, z, 'paint', tone(x >= 3 && x <= 5 ? cream : brown, x, y, z, 0.045));
          else if (y === 3) {
            if (x === 7 || x === 8) v.set(x, y, z, 'glass', glassTone(C.glassTeal, x, y, z));
            else v.set(x, y, z, 'paint', tone(x >= 3 && x <= 5 ? gold : brown, x, y, z, 0.045));
          } else v.set(x, y, z, 'paint', tone(brown, x, y, z, 0.05));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y === 4 ? cream : brown, x, y, z, 0.04));
      }
    }
  }
  // Sliding door rail, parcel emblem and roof vents.
  for (let x = 1; x <= 2; x++) v.set(x, 2, 0, 'paint', tone(cream, x, 2, 0, 0.03));
  v.set(4, 3, 0, 'paint', tone(gold, 4, 3, 0, 0.03));
  paintBox(v, 0, 8, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e8dcc7' : cream, x, y, z, 0.03));
  v.set(2, 6, 1, 'steel', tone(C.steelDark, 2, 6, 1, 0.05));
  v.set(6, 6, 1, 'steel', tone(C.steelDark, 6, 6, 1, 0.05));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'parcel-van',
    'Parcel Van',
    'vehicle',
    'A brown parcel delivery van with a cream roof, gold side emblem and twin roof vents.',
    0.56,
    v.cells(),
  );
}

function minibus(): Blueprint {
  const v = new Vox();
  const white = '#eef0ec';
  const teal = '#2c8f8a';
  const tealDark = '#1f6c68';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(tealDark, x, y, z, 0.05));
          else v.set(x, y, z, 'steel', tone(x === 9 ? C.steelDark : C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(teal, x, y, z, 0.045));
          continue;
        }
        if (y === 2) {
          v.set(x, y, z, 'paint', tone(edgeZ ? teal : white, x, y, z, 0.045));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const pillar = x === 3 || x === 6;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(white, x, y, z, 0.04) : glassTone((x + z) % 2 === 0 ? C.glassTeal : C.glassBlue, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? teal : white, x, y, z, 0.04));
      }
    }
  }
  // Sliding door, destination strip and roof with air-conditioning pod.
  v.set(8, 2, 0, 'paint', tone(tealDark, 8, 2, 0, 0.05));
  v.set(8, 3, 0, 'paint', tone(C.accent, 8, 3, 0, 0.04));
  paintBox(v, 0, 8, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#dfe5e2' : white, x, y, z, 0.03));
  paintBox(v, 3, 5, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d3dcda' : '#e7edeb', x, y, z, 0.03));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'minibus',
    'Minibus',
    'vehicle',
    'A white and teal minibus with a row of tinted side windows, sliding door and roof air-conditioning pod.',
    0.56,
    v.cells(),
  );
}

function schoolBus(): Blueprint {
  const v = new Vox();
  const yellow = '#f2b632';
  const yellowDark = '#c98f1c';
  const black = '#2b2f33';
  const roof = '#f6e7b8';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? black : yellowDark, x, y, z, 0.045));
          continue;
        }
        if (y === 2) {
          if (edgeZ && (x === 0 || x === 9)) v.set(x, y, z, 'steel', tone(black, x, y, z, 0.04));
          else if (x === 9) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? black : C.glassWarm);
          else if (edgeZ) v.set(x, y, z, 'paint', tone(x === 8 ? black : yellow, x, y, z, 0.045));
          else v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.045));
          continue;
        }
        if (y === 3) {
          if (x === 9) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else if (edgeZ) {
            const pillar = x === 0 || x === 4 || x === 7 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(x === 8 ? black : yellow, x, y, z, 0.04) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? black : yellow, x, y, z, 0.04));
      }
    }
  }
  // Black rub rails, folding-door stripe and red stop arm.
  for (const z of [0, 2]) {
    v.set(0, 2, z, 'paint', tone(black, 0, 2, z, 0.04));
    v.set(9, 2, z, 'paint', tone(black, 9, 2, z, 0.04));
    v.set(8, 2, z, 'paint', tone(black, 8, 2, z, 0.04));
  }
  v.set(8, 3, 0, 'paint', tone(C.accent, 8, 3, 0, 0.04));
  v.set(7, 3, 0, 'paint', '#c8372d');
  // Roof slab and marker lights.
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(roof, -0.06) : roof, x, y, z, 0.03));
  for (const z of [0, 2]) {
    v.set(8, 6, z, 'paint', tone(C.accent, 8, 6, z, 0.04));
    v.set(1, 6, z, 'paint', '#c8372d');
  }
  v.set(4, 6, 1, 'steel', tone(C.steelDark, 4, 6, 1, 0.05));
  v.set(5, 6, 1, 'steel', tone(C.steelDark, 5, 6, 1, 0.05));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'school-bus',
    'School Bus',
    'vehicle',
    'A classic yellow school bus with black rub rails, a folding door, stop arm and red roof marker lights.',
    0.56,
    v.cells(),
  );
}

function coachBus(): Blueprint {
  const v = new Vox();
  const silver = '#c9d1d8';
  const silverDark = '#9ca9b4';
  const blue = '#2a5d8f';
  const blueDark = '#1e4469';
  const roof = '#eef1f3';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 5; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : blueDark, x, y, z, 0.045));
          continue;
        }
        if (y === 2) {
          if (x === 9) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (edgeZ) v.set(x, y, z, 'paint', tone(x === 0 ? blueDark : (x + z) % 2 === 0 ? silverDark : silver, x, y, z, 0.04));
          else v.set(x, y, z, 'paint', tone(blue, x, y, z, 0.04));
          continue;
        }
        if (x === 9) {
          v.set(x, y, z, y <= 4 ? 'glass' : 'paint', y <= 4 ? glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z) : tone(silver, x, y, z, 0.04));
          continue;
        }
        if (y === 3 || y === 4) {
          if (edgeZ) {
            const pillar = x === 0 || x === 4 || x === 5 || x === 8 || (y === 4 && x === 1);
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(y === 3 ? blue : silver, x, y, z, 0.04) : glassTone((x + y + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(y === 3 ? blue : silver, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? blue : silver, x, y, z, 0.04));
      }
    }
  }
  // Blue waist stripe, luggage bay vents, roof and air-conditioning pods.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(x % 3 === 0 ? blueDark : blue, x, 2, z, 0.04));
  }
  paintBox(v, 0, 9, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#dfe4e8' : roof, x, y, z, 0.03));
  for (const [x0, x1] of [[2, 3], [6, 7]] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) v.set(x, 7, z, 'paint', tone(z === 1 ? '#cfd6da' : '#e6eaed', x, 7, z, 0.03));
    }
  }
  v.set(9, 6, 0, 'glass', C.glassWarm);
  v.set(9, 6, 1, 'paint', tone(C.accent, 9, 6, 1, 0.04));
  v.set(9, 6, 2, 'glass', C.glassWarm);
  v.set(0, 5, 0, 'paint', '#c8372d');
  v.set(0, 5, 2, 'paint', '#c8372d');
  return finalize(
    'coach-bus',
    'Coach Bus',
    'vehicle',
    'A tall silver and blue touring coach with a long tinted window band, luggage bays and twin roof air-conditioning pods.',
    0.54,
    v.cells(),
  );
}

function tram(): Blueprint {
  const v = new Vox();
  const red = '#b8352e';
  const redDark = '#8a2621';
  const cream = '#f0e2c4';
  const roof = '#3a4148';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 5; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : redDark, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3 || y === 4) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(y === 5 ? redDark : red, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          v.set(x, y, z, 'paint', tone(edgeZ ? red : redDark, x, y, z, 0.045));
          continue;
        }
        if (y === 3 || y === 4) {
          if (edgeZ) {
            const pillar = x === 0 || x === 3 || x === 6 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(y === 3 ? cream : red, x, y, z, 0.04) : glassTone((x + y + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(y === 3 ? cream : red, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? redDark : red, x, y, z, 0.04));
      }
    }
  }
  // Cream waist band, destination board and roof.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(cream, x, 2, z, 0.04));
  }
  v.set(9, 5, 1, 'paint', tone(C.accent, 9, 5, 1, 0.03));
  paintBox(v, 0, 9, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(roof, -0.08) : roof, x, y, z, 0.04));
  // Pantograph frame on the roof.
  for (const x of [3, 4, 5, 6]) v.set(x, 7, 1, 'steel', tone(x === 3 || x === 6 ? C.steelDark : C.steel, x, 7, 1, 0.05));
  v.set(4, 7, 0, 'steel', tone(C.steelDark, 4, 7, 0, 0.05));
  v.set(5, 7, 2, 'steel', tone(C.steelDark, 5, 7, 2, 0.05));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'tram',
    'City Tram',
    'vehicle',
    'A red and cream city tram with a cream waist band, lit destination board and roof pantograph.',
    0.52,
    v.cells(),
  );
}

function articulatedBus(): Blueprint {
  const v = new Vox();
  const red = '#c0392b';
  const redDark = '#8f2a20';
  const cream = '#f1ece0';
  const joint = '#2c3136';
  const roof = '#e6e1d5';
  wheels(v, [1, 6, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (x === 4) {
          // Flexible accordion joint between the two sections.
          v.set(x, y, z, 'rubber', tone(joint, x, y, z, 0.05));
          continue;
        }
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : redDark, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(red, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          v.set(x, y, z, 'paint', tone(edgeZ ? red : cream, x, y, z, 0.045));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const pillar = x === 0 || x === 3 || x === 5 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(red, x, y, z, 0.04) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? redDark : red, x, y, z, 0.04));
      }
    }
  }
  // Cream band, roof and joint roof cover.
  for (let x = 1; x <= 8; x++) {
    if (x === 4) continue;
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(cream, x, 2, z, 0.04));
  }
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(x === 4 ? joint : z === 1 ? shade(roof, -0.05) : roof, x, y, z, 0.035));
  v.set(9, 4, 1, 'paint', tone(C.accent, 9, 4, 1, 0.03));
  v.set(2, 6, 1, 'steel', tone(C.steelDark, 2, 6, 1, 0.05));
  v.set(7, 6, 1, 'steel', tone(C.steelDark, 7, 6, 1, 0.05));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'articulated-bus',
    'Articulated Bus',
    'vehicle',
    'A long red and cream bendy bus with a dark accordion joint, two passenger sections and roof vents.',
    0.56,
    v.cells(),
  );
}

function fireChiefCar(): Blueprint {
  const v = new Vox();
  const red = '#c8322b';
  const redDark = '#9c2620';
  const white = '#f1ede4';
  wheels(v, [1, 6]);
  // Lower body x=0..8 with white stripe and bumpers.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(redDark, x, 1, z, 0.05));
      if (!bumper) v.set(x, 2, z, 'paint', tone(x >= 1 && x <= 7 ? white : red, x, 2, z, 0.04));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  for (let x = 1; x <= 7; x++) v.set(x, 1, 1, 'dark', tone(C.charcoal, x, 1, 1, 0.05));
  // Red belt line, bonnet and tail.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x <= 1 || x >= 7) v.set(x, 2, z, 'paint', tone(x === 0 ? redDark : red, x, 2, z, 0.045));
    }
  }
  v.set(0, 2, 0, 'paint', '#c8372d');
  v.set(0, 2, 2, 'paint', '#c8372d');
  v.set(8, 2, 0, 'glass', C.glassWarm);
  v.set(8, 2, 2, 'glass', C.glassWarm);
  v.set(8, 2, 1, 'steel', tone(C.steelDark, 8, 2, 1, 0.05));
  // Glasshouse x=2..6.
  for (const z of [0, 2]) {
    for (let x = 2; x <= 6; x++) {
      const pillar = x === 4;
      v.set(
        x,
        3,
        z,
        pillar ? 'paint' : 'glass',
        pillar ? tone(redDark, x, 3, z, 0.05) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z),
      );
    }
  }
  for (let x = 2; x <= 6; x++) v.set(x, 3, 1, 'paint', tone(redDark, x, 3, 1, 0.05));
  v.set(6, 3, 1, 'glass', glassTone(C.glassLight, 6, 3, 1));
  // White roof and emergency light bar.
  paintBox(v, 2, 6, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(white, -0.05) : white, x, y, z, 0.035));
  v.set(4, 5, 0, 'glass', '#d8342c');
  v.set(4, 5, 1, 'steel', tone(C.steelDark, 4, 5, 1, 0.05));
  v.set(4, 5, 2, 'glass', C.glassBlue);
  v.set(5, 5, 0, 'glass', C.glassBlue);
  v.set(5, 5, 1, 'steel', tone(C.steelDark, 5, 5, 1, 0.05));
  v.set(5, 5, 2, 'glass', '#d8342c');
  return finalize(
    'fire-chief-car',
    'Fire Chief Car',
    'vehicle',
    'A red fire chief SUV with a white stripe, white roof and red and blue emergency light bar.',
    0.54,
    v.cells(),
  );
}

function policeVan(): Blueprint {
  const v = new Vox();
  const navy = '#1f3a5f';
  const navyDark = '#152a46';
  const white = '#eef1f4';
  const yellow = '#f2c53d';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : navyDark, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(navy, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          if (edgeZ) v.set(x, y, z, 'paint', tone((x + z) % 2 === 0 ? white : yellow, x, y, z, 0.04));
          else v.set(x, y, z, 'paint', tone(navy, x, y, z, 0.04));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const pillar = x === 0 || x === 3 || x === 6 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(navy, x, y, z, 0.04) : glassTone((x + z) % 2 === 0 ? C.glassDark : C.glassBlue, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(navy, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? navyDark : navy, x, y, z, 0.04));
      }
    }
  }
  // Battenburg band, roof, light bar and rear doors.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone((x + z) % 2 === 0 ? white : yellow, x, 2, z, 0.04));
  }
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(white, -0.06) : white, x, y, z, 0.03));
  v.set(7, 6, 0, 'glass', C.glassBlue);
  v.set(7, 6, 1, 'steel', tone(C.steelDark, 7, 6, 1, 0.05));
  v.set(7, 6, 2, 'glass', '#d8342c');
  v.set(8, 6, 0, 'glass', '#d8342c');
  v.set(8, 6, 1, 'steel', tone(C.steelDark, 8, 6, 1, 0.05));
  v.set(8, 6, 2, 'glass', C.glassBlue);
  for (let y = 2; y <= 4; y++) v.set(0, y, 1, 'steel', tone(y === 3 ? C.steel : C.steelDark, 0, y, 1, 0.05));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'police-van',
    'Police Van',
    'vehicle',
    'A navy police van with a yellow and white checker band, barred rear doors and a red and blue light bar.',
    0.56,
    v.cells(),
  );
}

function swatVan(): Blueprint {
  const v = new Vox();
  const black = '#23282d';
  const blackLight = '#343b42';
  const steel = '#4a525a';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? steel : black, x, y, z, 0.05));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? steel : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassDark : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(blackLight, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          v.set(x, y, z, 'paint', tone(edgeZ ? blackLight : black, x, y, z, 0.045));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const slit = x === 2 || x === 5 || x === 7;
            v.set(x, y, z, slit ? 'glass' : 'paint', slit ? glassTone(C.glassDark, x, y, z) : tone(black, x, y, z, 0.04));
          } else v.set(x, y, z, 'paint', tone(black, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? black : blackLight, x, y, z, 0.04));
      }
    }
  }
  // Armoured skirting, ram bumper, roof hatch and light bar.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(steel, x, 2, z, 0.045));
  }
  for (let z = 0; z <= 2; z++) {
    v.set(9, 1, z, 'steel', tone(steel, 9, 1, z, 0.05));
    v.set(9, 2, z, 'steel', tone(C.steelDark, 9, 2, z, 0.05));
  }
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#2b3137' : blackLight, x, y, z, 0.04));
  paintBox(v, 3, 4, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#3c444c' : steel, x, y, z, 0.04));
  v.set(8, 6, 0, 'glass', '#d8342c');
  v.set(8, 6, 1, 'steel', tone(C.steelDark, 8, 6, 1, 0.05));
  v.set(8, 6, 2, 'glass', C.glassBlue);
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'swat-van',
    'SWAT Van',
    'vehicle',
    'A black armoured SWAT van with steel skirting, a ram bumper, roof hatch and red and blue light bar.',
    0.56,
    v.cells(),
  );
}

function armoredTruck(): Blueprint {
  const v = new Vox();
  const olive = '#5d6658';
  const oliveDark = '#434b3f';
  const steel = '#3a4147';
  wheels(v, [1, 7]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 8;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 8 ? steel : oliveDark, x, y, z, 0.05));
          continue;
        }
        if (x === 8) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? steel : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(C.glassDark, x, y, z));
          else v.set(x, y, z, 'paint', tone(olive, x, y, z, 0.04));
          continue;
        }
        if (x === 0) {
          v.set(x, y, z, y === 2 || y === 4 ? 'steel' : 'paint', tone(y === 2 || y === 4 ? steel : oliveDark, x, y, z, 0.05));
          continue;
        }
        if (y === 2) {
          v.set(x, y, z, 'paint', tone(edgeZ ? olive : oliveDark, x, y, z, 0.045));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const slit = x === 2 || x === 5;
            v.set(x, y, z, slit ? 'glass' : 'paint', slit ? glassTone(C.glassDark, x, y, z) : tone(olive, x, y, z, 0.04));
          } else v.set(x, y, z, 'paint', tone(olive, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(olive, x, y, z, 0.04));
      }
    }
  }
  // Riveted armour plates, roof hatch, bumper and amber markers.
  for (let x = 1; x <= 7; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(x % 2 === 0 ? olive : oliveDark, x, 2, z, 0.045));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, 'steel', tone(steel, 8, 1, z, 0.05));
  paintBox(v, 0, 8, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? oliveDark : olive, x, y, z, 0.04));
  paintBox(v, 3, 4, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? steel : oliveDark, x, y, z, 0.04));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  v.set(8, 4, 0, 'glass', C.glassWarm);
  v.set(8, 4, 2, 'glass', C.glassWarm);
  return finalize(
    'armored-truck',
    'Armored Truck',
    'vehicle',
    'An olive armoured cash truck with riveted plates, slit windows, a roof hatch and steel rear doors.',
    0.56,
    v.cells(),
  );
}

function movingTruck(): Blueprint {
  const v = new Vox();
  const orange = '#e07b2f';
  const orangeDark = '#b35f20';
  const cream = '#f0e8d6';
  const stripe = '#2f7f9e';
  wheels(v, [1, 2, 8]);
  // Cargo box x=0..5, y=1..4.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 5;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ ? 'paint' : 'steel', tone(edgeZ ? orangeDark : C.steelDark, x, y, z, 0.045));
          continue;
        }
        if (x === 0) {
          v.set(x, y, z, 'steel', tone(y % 2 === 0 ? C.steel : C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (x === 5) {
          v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 3) v.set(x, y, z, 'paint', tone(stripe, x, y, z, 0.045));
        else v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
      }
    }
  }
  // Box roof and lift gate.
  paintBox(v, 0, 5, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d9d2c2' : cream, x, y, z, 0.035));
  v.set(0, 1, 1, 'steel', tone(C.steel, 0, 1, 1, 0.05));
  v.set(0, 2, 1, 'steel', tone(C.steelDark, 0, 2, 1, 0.05));
  // Cab and nose x=6..9.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(orangeDark, x, 1, z, 0.05));
      if (x === 6) v.set(x, 2, z, 'paint', tone(orangeDark, x, 2, z, 0.05));
      else if (x === 9) v.set(x, 2, z, 'glass', C.glassWarm);
      else v.set(x, 2, z, 'paint', tone(orange, x, 2, z, 0.05));
    }
    v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  }
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  v.set(6, 3, 1, 'paint', tone(orangeDark, 6, 3, 1, 0.05));
  paintBox(v, 6, 7, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? cream : orange, x, y, z, 0.04));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize(
    'moving-truck',
    'Moving Truck',
    'vehicle',
    'An orange and cream moving truck with a blue stripe, roller rear door and a steel lift gate.',
    0.56,
    v.cells(),
  );
}

function flatbedTruck(): Blueprint {
  const v = new Vox();
  const blue = '#2f6f9a';
  const blueDark = '#235474';
  const deck = '#8a6a45';
  const deckDark = '#6c5235';
  wheels(v, [1, 2, 8]);
  // Chassis.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Flat timber deck x=0..5, y=2.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const rail = z !== 1;
      v.set(x, 2, z, rail ? 'steel' : 'wood', tone(rail ? C.steelDark : x % 2 === 0 ? deck : deckDark, x, 2, z, 0.05));
    }
  }
  // Low headboard and side stakes.
  for (let z = 0; z <= 2; z++) v.set(5, 3, z, 'steel', tone(C.steelDark, 5, 3, z, 0.05));
  for (const x of [0, 2, 4]) {
    for (const z of [0, 2]) v.set(x, 3, z, 'steel', tone(C.steel, x, 3, z, 0.05));
  }
  // Cargo crates on the deck.
  for (const x of [1, 3]) {
    for (let z = 0; z <= 2; z++) v.set(x, 3, z, 'wood', tone(C.wood, x, 3, z, 0.05));
    v.set(x, 4, 1, 'wood', tone(C.woodDark, x, 4, 1, 0.05));
  }
  // Cab x=6..9.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(blueDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(blue, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(blue, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(blue, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(blue, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : blue, x, y, z, 0.04));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize(
    'flatbed-truck',
    'Flatbed Truck',
    'vehicle',
    'A blue flatbed truck with a timber deck, steel side rails and two wooden cargo crates.',
    0.54,
    v.cells(),
  );
}

function carCarrier(): Blueprint {
  const v = new Vox();
  const grey = '#5c6670';
  const greyDark = '#414a52';
  const red = '#c0392b';
  const teal = '#2f8f92';
  wheels(v, [1, 2, 8]);
  // Chassis, trailer frame and ramps.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (let x = 0; x <= 5; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'steel', tone(greyDark, x, 2, z, 0.05));
      v.set(x, 4, z, 'steel', tone(grey, x, 4, z, 0.05));
    }
    v.set(x, 2, 1, 'steel', tone(C.steelDark, x, 2, 1, 0.05));
    v.set(x, 4, 1, 'steel', tone(greyDark, x, 4, 1, 0.05));
  }
  for (const x of [0, 2, 5]) {
    for (const z of [0, 2]) {
      for (let y = 3; y <= 4; y++) v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
    }
  }
  // Red car on the upper deck x=1..4.
  for (let x = 1; x <= 4; x++) {
    for (const z of [0, 2]) {
      v.set(x, 5, z, 'paint', tone(red, x, 5, z, 0.05));
      v.set(x, 6, z, 'paint', tone(red, x, 6, z, 0.05));
    }
  }
  for (let z = 0; z <= 2; z++) v.set(2, 6, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 2, 6, z));
  v.set(4, 6, 1, 'paint', tone(red, 4, 6, 1, 0.045));
  v.set(1, 6, 1, 'paint', tone(red, 1, 6, 1, 0.045));
  // Teal car on the lower deck x=0..3, y=3 (top of deck at y=2).
  for (let x = 0; x <= 3; x++) {
    for (const z of [0, 2]) v.set(x, 3, z, 'paint', tone(teal, x, 3, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(1, 3, z, 'glass', glassTone(C.glassBlue, 1, 3, z));
  // Cab x=6..9.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(greyDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(grey, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(grey, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(grey, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  for (let z = 0; z <= 2; z++) {
    v.set(8, 2, 1, 'paint', tone(greyDark, 8, 2, 1, 0.05));
    v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  }
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : grey, x, y, z, 0.04));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize(
    'car-carrier',
    'Car Carrier',
    'vehicle',
    'A grey car carrier truck with a two-level trailer and two small cars loaded on its decks.',
    0.56,
    v.cells(),
  );
}

function loggingTruck(): Blueprint {
  const v = new Vox();
  const green = '#2f6b45';
  const greenDark = '#225034';
  const wood = '#8b5e34';
  const woodLight = '#b07a47';
  const chrome = C.steel;
  wheels(v, [1, 2, 8]);
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Steel bunk frame x=0..4 at y=2 with stakes.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'steel', tone(x % 2 === 0 ? C.steelDark : C.steel, x, 2, z, 0.05));
  }
  for (const x of [0, 2, 4]) {
    for (const z of [0, 2]) {
      v.set(x, 3, z, 'steel', tone(C.steelDark, x, 3, z, 0.05));
      v.set(x, 4, z, 'steel', tone(C.steelDark, x, 4, z, 0.05));
    }
  }
  // Stacked logs: three at y=3 and three at y=4.
  for (let x = 0; x <= 4; x++) {
    for (const z of [0, 1, 2]) v.set(x, 3, z, 'wood', tone(z === 1 ? wood : woodLight, x, 3, z, 0.06));
    for (const z of [0, 2]) v.set(x, 4, z, 'wood', tone(woodLight, x, 4, z, 0.06));
  }
  for (let x = 0; x <= 4; x++) v.set(x, 4, 1, 'wood', tone(wood, x, 4, 1, 0.06));
  // Cut log ends at the rear.
  for (let y = 3; y <= 4; y++) {
    for (let z = 0; z <= 2; z++) {
      if (y === 4 && z === 1) continue;
      v.set(0, y, z, 'wood', tone('#d9b27c', 0, y, z, 0.05));
    }
  }
  // Cab x=5..9.
  for (let x = 5; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(greenDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'paint', tone(greenDark, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(green, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(green, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(green, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(green, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(green, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(6, 3, z, 'glass', glassTone(C.glassTeal, 6, 3, z));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 5, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : green, x, y, z, 0.04));
  for (const z of [0, 2]) v.set(5, 5, z, 'steel', tone(chrome, 5, 5, z, 0.05));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize(
    'logging-truck',
    'Logging Truck',
    'vehicle',
    'A green logging truck carrying a stack of fresh timber logs between steel stakes.',
    0.56,
    v.cells(),
  );
}

function concretePumpTruck(): Blueprint {
  const v = new Vox();
  const white = '#eef0ec';
  const whiteDark = '#cfd5d0';
  const orange = '#e07b2f';
  const steel = C.steel;
  wheels(v, [1, 2, 8]);
  // Chassis and outriggers.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const x of [2, 6]) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'steel', tone(C.steel, x, 1, z, 0.05));
      v.set(x, 2, z, 'steel', tone(C.steelDark, x, 2, z, 0.05));
    }
  }
  // Pump body x=0..4, y=2..3.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 0 || x === 4 || z !== 1;
      if (!edge) continue;
      const color = x === 0 ? whiteDark : x % 2 === 0 ? orange : white;
      v.set(x, 2, z, 'paint', tone(color, x, 2, z, 0.045));
      v.set(x, 3, z, 'paint', tone(x === 0 ? whiteDark : white, x, 3, z, 0.045));
    }
  }
  // Rear hopper and chute.
  for (let z = 0; z <= 2; z++) {
    v.set(0, 3, z, 'steel', tone(C.steelDark, 0, 3, z, 0.05));
    v.set(0, 4, 1, 'steel', tone(steel, 0, 4, 1, 0.05));
  }
  // Raised boom arm from the rear toward the front.
  for (const [x, y] of [[4, 4], [4, 5], [5, 5], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6]] as Array<[number, number]>) {
    v.set(x, y, 1, 'paint', tone(orange, x, y, 1, 0.045));
  }
  for (const [x, y] of [[4, 4], [5, 5], [6, 6], [7, 6]] as Array<[number, number]>) {
    v.set(x, y, 0, 'steel', tone(C.steelDark, x, y, 0, 0.05));
    v.set(x, y, 2, 'steel', tone(C.steelDark, x, y, 2, 0.05));
  }
  v.set(9, 5, 1, 'steel', tone(C.steelDark, 9, 5, 1, 0.05));
  v.set(9, 4, 1, 'rubber', '#2c3136');
  // Cab x=5..9 (under the boom).
  for (let x = 5; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(whiteDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'paint', tone(whiteDark, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(white, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(white, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(white, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(white, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(white, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(6, 3, z, 'paint', tone(whiteDark, 6, 3, z, 0.05));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? whiteDark : white, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 2, 'glass', C.glassWarm);
  return finalize(
    'concrete-pump-truck',
    'Concrete Pump Truck',
    'vehicle',
    'A white concrete pump truck with an orange boom arm, rear hopper, outriggers and amber roof lights.',
    0.56,
    v.cells(),
  );
}

function craneTruck(): Blueprint {
  const v = new Vox();
  const yellow = '#f0a52f';
  const yellowDark = '#c07f1f';
  const body = '#3d454d';
  const steel = C.steel;
  wheels(v, [1, 2, 8]);
  // Chassis and outrigger pads.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const x of [2, 6]) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(C.steel, x, 1, z, 0.05));
  }
  // Crane superstructure x=0..4, y=2..3 with counterweight.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 0 || x === 4 || z !== 1;
      if (!edge) continue;
      const color = x === 0 ? body : x <= 1 ? yellowDark : yellow;
      v.set(x, 2, z, 'paint', tone(color, x, 2, z, 0.045));
      v.set(x, 3, z, 'paint', tone(x === 0 ? body : yellowDark, x, 3, z, 0.045));
    }
  }
  // Operator pod beside the boom.
  for (let z = 0; z <= 2; z++) v.set(3, 4, z, 'paint', tone(yellowDark, 3, 4, z, 0.04));
  v.set(4, 4, 0, 'glass', glassTone(C.glassBlue, 4, 4, 0));
  v.set(4, 4, 2, 'glass', glassTone(C.glassBlue, 4, 4, 2));
  v.set(4, 4, 1, 'paint', tone(yellow, 4, 4, 1, 0.04));
  // Telescopic boom raised toward the front x=4..9.
  for (const [x, y] of [[4, 4], [5, 4], [5, 5], [6, 5], [7, 5], [7, 6], [8, 6], [9, 6]] as Array<[number, number]>) {
    v.set(x, y, 1, 'paint', tone(y >= 6 ? yellowDark : yellow, x, y, 1, 0.045));
  }
  for (const [x, y] of [[5, 4], [6, 5], [8, 6]] as Array<[number, number]>) {
    v.set(x, y, 0, 'steel', tone(steel, x, y, 0, 0.05));
    v.set(x, y, 2, 'steel', tone(steel, x, y, 2, 0.05));
  }
  // Hook block and cable at the tip.
  v.set(9, 5, 1, 'rubber', '#2c3136');
  v.set(9, 4, 1, 'steel', tone(steel, 9, 4, 1, 0.05));
  // Cab x=5..9, y=1..3 (roof y=4).
  for (let x = 5; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(yellowDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'paint', tone(yellowDark, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(yellow, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(yellow, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(yellow, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(yellow, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(yellow, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(6, 3, z, 'paint', tone(yellowDark, 6, 3, z, 0.05));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? body : yellow, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 2, 'glass', C.glassWarm);
  return finalize(
    'crane-truck',
    'Mobile Crane Truck',
    'vehicle',
    'A yellow mobile crane truck with a raised telescopic boom, hanging hook block, outriggers and amber lights.',
    0.54,
    v.cells(),
  );
}

function snowplow(): Blueprint {
  const v = new Vox();
  const orange = '#e8762c';
  const orangeDark = '#b3561c';
  const steel = '#8f99a1';
  const steelDark = '#4a535b';
  wheels(v, [1, 2, 8]);
  // Chassis.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Salt spreader body x=0..4, y=2..4.
  for (let y = 2; y <= 4; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 0 || x === 4 || z !== 1;
        if (!edge) continue;
        const color = y === 3 && z !== 1 ? orange : y === 4 ? steel : steelDark;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.045));
      }
    }
  }
  paintBox(v, 0, 4, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#c9d0d5' : '#dfe4e8', x, y, z, 0.035));
  // Spinner disc at the rear.
  v.set(0, 1, 0, 'steel', tone(steel, 0, 1, 0, 0.05));
  v.set(0, 1, 2, 'steel', tone(steel, 0, 1, 2, 0.05));
  // Cab x=5..9.
  for (let x = 5; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(orangeDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'paint', tone(orangeDark, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(orange, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(orange, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(orange, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(orange, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(orange, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(6, 3, z, 'paint', tone(orangeDark, 6, 3, z, 0.05));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : orange, x, y, z, 0.04));
  // Big angled steel plow blade at the nose x=9.
  for (let z = 0; z <= 2; z++) {
    for (let y = 1; y <= 3; y++) {
      v.set(9, y, z, 'steel', tone(y === 2 ? steel : steelDark, 9, y, z, 0.05));
    }
  }
  v.set(9, 4, 1, 'steel', tone(steel, 9, 4, 1, 0.05));
  v.set(9, 4, 0, 'steel', tone(steelDark, 9, 4, 0, 0.05));
  v.set(9, 4, 2, 'steel', tone(steelDark, 9, 4, 2, 0.05));
  // Amber beacon on the cab roof.
  v.set(7, 5, 1, 'glass', C.glassWarm);
  v.set(7, 5, 0, 'steel', tone(steelDark, 7, 5, 0, 0.05));
  v.set(7, 5, 2, 'steel', tone(steelDark, 7, 5, 2, 0.05));
  return finalize(
    'snowplow',
    'Snowplow',
    'vehicle',
    'An orange snowplow truck with a wide steel blade, salt spreader body and amber roof beacon.',
    0.56,
    v.cells(),
  );
}

function streetSweeper(): Blueprint {
  const v = new Vox();
  const white = '#eef0ec';
  const green = '#2f8a5f';
  const greenDark = '#226846';
  const steelDark = '#4a535b';
  wheels(v, [1, 7]);
  // Chassis.
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Hopper x=0..3, y=2..3.
  for (let y = 2; y <= 3; y++) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 0 || x === 3 || z !== 1;
        if (!edge) continue;
        const color = y === 2 ? greenDark : x === 0 ? greenDark : white;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.045));
      }
    }
  }
  paintBox(v, 0, 3, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d9dfdb' : white, x, y, z, 0.035));
  // Cab x=4..8.
  for (let x = 4; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 8) v.set(x, 1, z, 'steel', tone(steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(greenDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(4, 2, z, 'paint', tone(greenDark, 4, 2, z, 0.05));
    v.set(5, 2, z, 'paint', tone(green, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(green, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(green, 7, 2, z, 0.05));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  v.set(6, 2, 1, 'paint', tone(green, 6, 2, 1, 0.05));
  v.set(7, 2, 1, 'paint', tone(green, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'steel', tone(steelDark, 8, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(5, 3, z, 'paint', tone(greenDark, 5, 3, z, 0.05));
    v.set(6, 3, z, 'glass', glassTone(C.glassBlue, 6, 3, z));
    v.set(7, 3, z, 'glass', glassTone(C.glassTeal, 7, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(7, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 7, 3, z));
  paintBox(v, 5, 7, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : white, x, y, z, 0.04));
  // Front sweeping brushes under the nose.
  for (const z of [0, 2]) {
    v.set(8, 0, z, 'rubber', '#2c3136');
    v.set(8, 1, z, 'paint', tone(C.accent, 8, 1, z, 0.04));
  }
  v.set(8, 1, 1, 'steel', tone(steelDark, 8, 1, 1, 0.05));
  // Amber beacon.
  v.set(6, 5, 1, 'glass', C.glassWarm);
  v.set(6, 5, 0, 'steel', tone(steelDark, 6, 5, 0, 0.05));
  v.set(6, 5, 2, 'steel', tone(steelDark, 6, 5, 2, 0.05));
  return finalize(
    'street-sweeper',
    'Street Sweeper',
    'vehicle',
    'A compact white and green street sweeper with a rear hopper, front rotary brushes and amber beacon.',
    0.54,
    v.cells(),
  );
}

function recyclingTruck(): Blueprint {
  const v = new Vox();
  const green = '#2f8a4f';
  const greenDark = '#226638';
  const blue = '#2f6f9a';
  const white = '#eef0ec';
  const yellow = '#f2c53d';
  wheels(v, [1, 2, 8]);
  // Chassis.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Recycling body x=0..5, y=1..4.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 0 || x === 5 || z !== 1;
        if (!edge) continue;
        if (y === 1) {
          v.set(x, y, z, z !== 1 ? 'paint' : 'steel', tone(z !== 1 ? greenDark : C.steelDark, x, y, z, 0.045));
          continue;
        }
        if (x === 0) {
          // Rear loader hopper.
          v.set(x, y, z, 'steel', tone(y === 2 ? C.steel : C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (y === 3 && z !== 1) {
          const band = x % 2 === 0 ? yellow : white;
          v.set(x, y, z, 'paint', tone(band, x, y, z, 0.04));
          continue;
        }
        if (y === 4 && z !== 1) {
          v.set(x, y, z, 'paint', tone(x >= 2 && x <= 4 ? blue : green, x, y, z, 0.045));
          continue;
        }
        v.set(x, y, z, 'paint', tone(y === 2 ? greenDark : green, x, y, z, 0.045));
      }
    }
  }
  paintBox(v, 0, 5, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d9dfdb' : white, x, y, z, 0.035));
  // Cab x=6..9.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(greenDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(greenDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(green, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(green, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(green, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(green, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : green, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 2, 'glass', C.glassWarm);
  return finalize(
    'recycling-truck',
    'Recycling Truck',
    'vehicle',
    'A green recycling truck with a blue and yellow sorting band, steel rear loader and amber roof lights.',
    0.56,
    v.cells(),
  );
}

function waterTanker(): Blueprint {
  const v = new Vox();
  const blue = '#2f6f9a';
  const blueDark = '#235474';
  const white = '#eef1f2';
  const tank = '#dfe7ea';
  const steel = C.steel;
  wheels(v, [1, 2, 8]);
  // Chassis.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Rounded tank x=0..6, y=2..4.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const end = x === 0 || x === 6;
      const corner = end && z !== 1;
      if (!corner) v.set(x, 2, z, 'paint', tone(x === 0 ? '#c9d4d8' : tank, x, 2, z, 0.04));
      if (!corner) v.set(x, 3, z, 'paint', tone(x % 3 === 0 ? blue : tank, x, 3, z, 0.04));
      if (!(end && z !== 1)) v.set(x, 4, z, 'paint', tone(x === 0 || x === 6 ? '#c9d4d8' : white, x, 4, z, 0.04));
    }
  }
  // Steel tank bands, top hatch and rear ladder.
  for (const x of [2, 4]) {
    for (let z = 0; z <= 2; z++) v.set(x, 3, z, 'steel', tone(steel, x, 3, z, 0.05));
  }
  v.set(3, 5, 1, 'steel', tone(C.steelDark, 3, 5, 1, 0.05));
  v.set(3, 5, 0, 'steel', tone(steel, 3, 5, 0, 0.05));
  v.set(3, 5, 2, 'steel', tone(steel, 3, 5, 2, 0.05));
  for (let y = 2; y <= 4; y++) v.set(0, y, 1, 'steel', tone(y % 2 === 0 ? steel : C.steelDark, 0, y, 1, 0.05));
  // Cab x=7..9.
  for (let x = 7; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(7, 2, z, 'paint', tone(blueDark, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(blue, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  v.set(8, 2, 1, 'paint', tone(blue, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 7, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : blue, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 2, 'glass', C.glassWarm);
  return finalize(
    'water-tanker',
    'Water Tanker',
    'vehicle',
    'A blue and white water tanker truck with a rounded tank, steel bands, top hatch and rear ladder.',
    0.56,
    v.cells(),
  );
}

function livestockTruck(): Blueprint {
  const v = new Vox();
  const red = '#b83a2e';
  const redDark = '#8c2a21';
  const white = '#e9e5da';
  const whiteDark = '#c9c4b7';
  const gap = '#3a3f44';
  wheels(v, [1, 2, 8]);
  // Chassis.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Slatted cattle body x=0..5, y=1..4.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 0 || x === 5 || z !== 1;
        if (!edge) continue;
        if (y === 1) {
          v.set(x, y, z, z !== 1 ? 'paint' : 'steel', tone(z !== 1 ? redDark : C.steelDark, x, y, z, 0.045));
          continue;
        }
        if (x === 0) {
          // Rear loading ramp and gate.
          v.set(x, y, z, 'steel', tone(y === 2 ? C.steel : C.steelDark, x, y, z, 0.05));
          continue;
        }
        if (x === 5) {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
          continue;
        }
        if (z !== 1) {
          const slat = (x + y) % 2 === 0;
          v.set(x, y, z, slat ? 'paint' : 'dark', slat ? tone(y === 4 ? red : white, x, y, z, 0.045) : tone(gap, x, y, z, 0.05));
        } else {
          v.set(x, y, z, 'paint', tone(y === 4 ? red : whiteDark, x, y, z, 0.04));
        }
      }
    }
  }
  paintBox(v, 0, 5, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d9d4c8' : white, x, y, z, 0.035));
  // Cab x=6..9.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(redDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(red, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(red, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(red, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(red, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', tone(C.steelDark, 9, 2, 1, 0.05));
  for (const z of [0, 2]) {
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 8, 3, z));
  paintBox(v, 6, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e9edf0' : red, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 2, 'glass', C.glassWarm);
  return finalize(
    'livestock-truck',
    'Livestock Truck',
    'vehicle',
    'A red and white cattle truck with slatted side vents, a rear loading gate and amber roof lights.',
    0.56,
    v.cells(),
  );
}

function motorhome(): Blueprint {
  const v = new Vox();
  const white = '#f0ede4';
  const cream = '#e2d8c2';
  const brown = '#8a5a36';
  const brownDark = '#6b4428';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : brownDark, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(x >= 1 && x <= 7 ? brown : white, x, y, z, 0.045));
          else v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const win = x === 2 || x === 3 || x === 5 || x === 6 || x === 8;
            v.set(x, y, z, win ? 'glass' : 'paint', win ? glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z) : tone(white, x, y, z, 0.04));
          } else v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? brown : white, x, y, z, 0.04));
      }
    }
  }
  // Side door, awning stripe and roof.
  v.set(7, 2, 0, 'paint', tone(brownDark, 7, 2, 0, 0.05));
  v.set(7, 3, 0, 'glass', glassTone(C.glassDark, 7, 3, 0));
  for (let x = 1; x <= 6; x++) v.set(x, 4, 0, 'paint', tone(brown, x, 4, 0, 0.04));
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e3dfd5' : white, x, y, z, 0.035));
  // Cab-over bunk x=7..9, y=6.
  paintBox(v, 7, 9, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? cream : white, x, y, z, 0.035));
  v.set(9, 6, 1, 'glass', glassTone(C.glassBlue, 9, 6, 1));
  // Roof air-conditioning pods and vents.
  for (const x of [2, 5]) {
    for (let z = 0; z <= 2; z++) v.set(x, 6, z, 'paint', tone(z === 1 ? '#d3d8d6' : '#e6eae8', x, 6, z, 0.03));
  }
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'motorhome',
    'Motorhome',
    'vehicle',
    'A large white motorhome with brown side stripes, a cab-over bunk, roof air-conditioning pods and a side door.',
    0.56,
    v.cells(),
  );
}

function taxiVan(): Blueprint {
  const v = new Vox();
  const yellow = '#f2c230';
  const yellowDark = '#c39a1c';
  const charcoal = '#2f353b';
  const white = '#f2f0e8';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : yellowDark, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, y, z));
          else v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          if (edgeZ) v.set(x, y, z, 'paint', tone((x + z) % 2 === 0 ? yellow : charcoal, x, y, z, 0.04));
          else v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.04));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const pillar = x === 0 || x === 3 || x === 6 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(yellow, x, y, z, 0.04) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(yellow, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? yellowDark : yellow, x, y, z, 0.04));
      }
    }
  }
  // Checker band, sliding door, white roof and taxi roof sign.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone((x + z) % 2 === 0 ? yellow : charcoal, x, 2, z, 0.04));
  }
  v.set(8, 2, 0, 'paint', tone(white, 8, 2, 0, 0.03));
  v.set(8, 3, 0, 'glass', glassTone(C.glassDark, 8, 3, 0));
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e3e0d6' : white, x, y, z, 0.035));
  paintBox(v, 4, 5, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? yellowDark : yellow, x, y, z, 0.04));
  v.set(5, 6, 1, 'paint', tone(C.accent, 5, 6, 1, 0.03));
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'taxi-van',
    'Taxi Van',
    'vehicle',
    'A yellow taxi van with a black checker band, white roof and a lit taxi sign on top.',
    0.56,
    v.cells(),
  );
}

function partyBus(): Blueprint {
  const v = new Vox();
  const black = '#1f2226';
  const charcoal = '#2b3036';
  const pink = '#e0447a';
  const teal = '#2fc1b5';
  const roof = '#2a2e34';
  wheels(v, [1, 8]);
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          v.set(x, y, z, edgeZ || x === 0 ? 'paint' : 'steel', tone(x === 9 ? C.steelDark : charcoal, x, y, z, 0.045));
          continue;
        }
        if (x === 9) {
          if (y === 2) v.set(x, y, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
          else if (y === 3) v.set(x, y, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassDark, x, y, z));
          else v.set(x, y, z, 'paint', tone(black, x, y, z, 0.04));
          continue;
        }
        if (y === 2) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(x % 2 === 0 ? pink : teal, x, y, z, 0.045));
          else v.set(x, y, z, 'paint', tone(black, x, y, z, 0.04));
          continue;
        }
        if (y === 3) {
          if (edgeZ) {
            const pillar = x === 0 || x === 4 || x === 8;
            v.set(
              x,
              y,
              z,
              pillar ? 'paint' : 'glass',
              pillar ? tone(black, x, y, z, 0.04) : glassTone(x % 2 === 0 ? C.glassDark : '#1e3448', x, y, z),
            );
          } else v.set(x, y, z, 'paint', tone(black, x, y, z, 0.04));
          continue;
        }
        v.set(x, y, z, 'paint', tone(x === 0 ? charcoal : black, x, y, z, 0.04));
      }
    }
  }
  // Neon side stripes and roof with party lights.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(x % 2 === 0 ? pink : teal, x, 2, z, 0.045));
  }
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#23272c' : roof, x, y, z, 0.04));
  for (let x = 1; x <= 8; x++) {
    v.set(x, 6, 1, 'glass', x % 2 === 0 ? '#ff5c93' : '#4fe3d7');
  }
  for (const z of [0, 2]) {
    v.set(8, 6, z, 'glass', pink);
    v.set(1, 6, z, 'glass', teal);
  }
  v.set(0, 4, 0, 'paint', '#c8372d');
  v.set(0, 4, 2, 'paint', '#c8372d');
  return finalize(
    'party-bus',
    'Party Bus',
    'vehicle',
    'A sleek black party bus with pink and teal neon stripes, dark tinted windows and glowing roof lights.',
    0.56,
    v.cells(),
  );
}

function rallyCar(): Blueprint {
  const v = new Vox();
  const white = '#f1efe8';
  const red = '#d23a2e';
  const redDark = '#a02a22';
  const charcoal = '#2f353b';
  wheels(v, [1, 6]);
  // Lower body x=0..8.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(redDark, x, 1, z, 0.05));
      if (!bumper) {
        const panel = x === 2 || x === 3 || x === 7 ? white : red;
        v.set(x, 2, z, 'paint', tone(panel, x, 2, z, 0.045));
      }
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  for (let x = 1; x <= 7; x++) v.set(x, 1, 1, 'dark', tone(C.charcoal, x, 1, 1, 0.05));
  v.set(0, 2, 0, 'paint', '#c8372d');
  v.set(0, 2, 2, 'paint', '#c8372d');
  v.set(0, 2, 1, 'paint', tone(redDark, 0, 2, 1, 0.05));
  // Bonnet, headlights and grille.
  v.set(8, 2, 0, 'glass', C.glassWarm);
  v.set(8, 2, 2, 'glass', C.glassWarm);
  v.set(8, 2, 1, 'steel', tone(C.steelDark, 8, 2, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(7, 2, z, 'paint', tone(white, 7, 2, z, 0.04));
  v.set(8, 3, 1, 'paint', tone(red, 8, 3, 1, 0.04));
  // Glasshouse x=2..5 and number panel on the doors.
  for (const z of [0, 2]) {
    for (let x = 2; x <= 5; x++) {
      const pillar = x === 4;
      v.set(
        x,
        3,
        z,
        pillar ? 'paint' : 'glass',
        pillar ? tone(redDark, x, 3, z, 0.05) : glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z),
      );
    }
    v.set(3, 2, z, 'paint', tone(white, 3, 2, z, 0.03));
    v.set(4, 2, z, 'paint', tone(C.accent, 4, 2, z, 0.03));
  }
  for (let x = 2; x <= 5; x++) v.set(x, 3, 1, 'paint', tone(charcoal, x, 3, 1, 0.05));
  v.set(5, 3, 1, 'glass', glassTone(C.glassLight, 5, 3, 1));
  // Roof, roof scoop and rear wing.
  paintBox(v, 2, 5, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(white, -0.05) : white, x, y, z, 0.035));
  v.set(4, 5, 1, 'paint', tone(charcoal, 4, 5, 1, 0.05));
  v.set(0, 4, 0, 'paint', tone(red, 0, 4, 0, 0.04));
  v.set(0, 4, 2, 'paint', tone(red, 0, 4, 2, 0.04));
  for (let z = 0; z <= 2; z++) v.set(0, 4, z, 'paint', tone(red, 0, 4, z, 0.04));
  v.set(1, 4, 0, 'steel', tone(C.steelDark, 1, 4, 0, 0.05));
  v.set(1, 4, 2, 'steel', tone(C.steelDark, 1, 4, 2, 0.05));
  return finalize(
    'rally-car',
    'Rally Car',
    'vehicle',
    'A white and red rally hatchback with a roof scoop, rear wing, door number panels and fog lights.',
    0.54,
    v.cells(),
  );
}

function classicCar(): Blueprint {
  const v = new Vox();
  const turquoise = '#4aa8a0';
  const turquoiseDark = '#368079';
  const cream = '#f2ead8';
  const chrome = C.steel;
  wheels(v, [1, 6]);
  // Long lower body x=0..8 with chrome bumpers and side trim.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? chrome : tone(turquoiseDark, x, 1, z, 0.05));
      if (!bumper) {
        const trim = x >= 3 && x <= 5;
        v.set(x, 2, z, trim ? 'steel' : 'paint', trim ? tone(chrome, x, 2, z, 0.05) : tone(turquoise, x, 2, z, 0.045));
      }
    }
  }
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, 'steel', tone(chrome, 8, 1, z, 0.05));
  v.set(0, 1, 1, 'steel', tone(chrome, 0, 1, 1, 0.05));
  for (let x = 1; x <= 7; x++) v.set(x, 1, 1, 'dark', tone(C.charcoal, x, 1, 1, 0.05));
  // Boot, bonnet, chrome grille and round headlights.
  for (let x = 0; x <= 2; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(turquoise, x, 2, z, 0.045));
  }
  v.set(0, 2, 0, 'paint', '#c8372d');
  v.set(0, 2, 2, 'paint', '#c8372d');
  for (let z = 0; z <= 2; z++) v.set(6, 2, z, 'paint', tone(turquoise, 6, 2, z, 0.045));
  v.set(8, 2, 0, 'steel', tone(chrome, 8, 2, 0, 0.05));
  v.set(8, 2, 2, 'steel', tone(chrome, 8, 2, 2, 0.05));
  v.set(8, 2, 1, 'steel', tone(C.steelDark, 8, 2, 1, 0.05));
  v.set(8, 3, 0, 'glass', C.glassWarm);
  v.set(8, 3, 2, 'glass', C.glassWarm);
  v.set(8, 3, 1, 'paint', tone(turquoise, 8, 3, 1, 0.04));
  // Tail fins with red lights.
  for (const z of [0, 2]) {
    v.set(0, 3, z, 'paint', tone(turquoise, 0, 3, z, 0.045));
    v.set(1, 3, z, 'paint', tone(turquoise, 1, 3, z, 0.045));
  }
  v.set(0, 3, 1, 'paint', tone(turquoiseDark, 0, 3, 1, 0.05));
  // Wraparound glasshouse x=2..5.
  for (const z of [0, 2]) {
    for (let x = 2; x <= 5; x++) {
      const pillar = x === 4;
      if (pillar) v.set(x, 3, z, 'paint', tone(turquoiseDark, x, 3, z, 0.05));
      else v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z));
    }
  }
  for (let x = 2; x <= 5; x++) v.set(x, 3, 1, 'paint', tone(cream, x, 3, 1, 0.04));
  v.set(5, 3, 1, 'glass', glassTone(C.glassLight, 5, 3, 1));
  // Cream hardtop roof.
  paintBox(v, 2, 5, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(cream, -0.05) : cream, x, y, z, 0.035));
  // Chrome mirror and aerial.
  v.set(6, 3, 0, 'steel', tone(chrome, 6, 3, 0, 0.05));
  v.set(1, 4, 1, 'steel', tone(chrome, 1, 4, 1, 0.05));
  return finalize(
    'classic-car',
    'Classic Car',
    'vehicle',
    'A turquoise 1950s cruiser with a cream hardtop, chrome bumpers, side trim and tail fins.',
    0.54,
    v.cells(),
  );
}

export function vehiclesExtra1(): Blueprint[] {
  return [
    crewCabTruck(),
    parcelVan(),
    minibus(),
    schoolBus(),
    coachBus(),
    tram(),
    articulatedBus(),
    fireChiefCar(),
    policeVan(),
    swatVan(),
    armoredTruck(),
    movingTruck(),
    flatbedTruck(),
    carCarrier(),
    loggingTruck(),
    concretePumpTruck(),
    craneTruck(),
    snowplow(),
    streetSweeper(),
    recyclingTruck(),
    waterTanker(),
    livestockTruck(),
    motorhome(),
    taxiVan(),
    partyBus(),
    rallyCar(),
    classicCar(),
  ];
}

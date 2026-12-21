import {
  C,
  Vox,
  finalize,
  tone,
  glassTone,
  type Blueprint,
  type MatKey,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra works, service, municipal and fun vehicles (pack 3)           */
/* ------------------------------------------------------------------ */

/** Adds wheels on each axle position for every given side row. */
function wheels(v: Vox, xs: number[], zs: number[] = [0, 2]): void {
  for (const x of xs) {
    for (const z of zs) v.set(x, 0, z, 'rubber', '#1c2024');
  }
}

/** Fills a solid rectangular block box with gentle per-cell tone variation. */
function box(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: MatKey,
  color: string,
): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, mat, tone(color, x, y, z, 0.045));
    }
  }
}

/** Writes one glass pane at one point. */
function glass(v: Vox, x: number, y: number, z: number, base = C.glassBlue): void {
  v.set(x, y, z, 'glass', glassTone(base, x, y, z));
}

function streetSweeper(): Blueprint {
  const v = new Vox();
  const green = '#3f8f5f';
  const greenDark = '#2c6b46';
  const hopper = '#e07b2c';
  wheels(v, [1, 6]);
  // Chassis spine.
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Rear hopper x=0..4 with a dark open load.
  for (let x = 0; x <= 4; x++) {
    for (const z of [0, 2]) {
      for (let y = 1; y <= 3; y++) v.set(x, y, z, 'paint', tone(y === 3 ? hopper : '#c9671f', x, y, z, 0.05));
    }
    v.set(x, 2, 1, 'dark', C.charcoal);
    v.set(x, 3, 1, 'dark', '#4a4038');
  }
  for (let x = 0; x <= 4; x++) v.set(x, 3, 1, 'paint', tone(hopper, x, 3, 1, 0.06));
  // White front cab x=5..8.
  for (let y = 1; y <= 2; y++) {
    for (const z of [0, 2]) {
      v.set(7, y, z, 'paint', tone(green, 7, y, z, 0.05));
      v.set(8, y, z, 'paint', tone(green, 8, y, z, 0.05));
      for (let x = 5; x <= 6; x++) v.set(x, y, z, 'paint', tone(greenDark, x, y, z, 0.05));
    }
  }
  v.set(5, 1, 1, 'steel', C.steelDark);
  v.set(5, 2, 1, 'paint', tone(greenDark, 5, 2, 1, 0.05));
  v.set(6, 2, 1, 'paint', tone(greenDark, 6, 2, 1, 0.05));
  v.set(7, 2, 1, 'paint', tone(greenDark, 7, 2, 1, 0.05));
  // Cab glazing and roof.
  for (const z of [0, 2]) {
    for (let x = 5; x <= 7; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) glass(v, 8, 3, z, C.glassLight);
  box(v, 5, 8, 4, 4, 0, 2, 'paint', green);
  glass(v, 6, 5, 1, '#ff8a3a');
  // Headlights, grille and tail lights.
  for (const z of [0, 2]) {
    v.set(8, 1, z, 'glass', glassTone(C.glassWarm, 8, 1, z));
    v.set(0, 2, z, 'glass', '#c8372d');
  }
  v.set(8, 2, 1, 'steel', C.steelDark);
  // Two rotary brushes that stick out beside the nose.
  for (const z of [-1, 3]) {
    v.set(7, 0, z, 'rubber', '#2a2e33');
    v.set(7, 1, z, 'steel', C.steelDark);
  }
  return finalize('sweeper-truck', 'Sweeper Truck', 'vehicle', 'A compact green and orange street sweeper with a rear hopper, cab beacon and twin rotary brushes.', 0.54, v.cells());
}

function snowPlough(): Blueprint {
  const v = new Vox();
  const blue = '#2f5f96';
  const blueDark = '#234a75';
  const orange = '#ea6a2a';
  const cream = '#eef0f2';
  wheels(v, [1, 6], [0, 3]);
  // Chassis and lower body across a four-block width.
  for (let x = 0; x <= 9; x++) {
    for (let z = 0; z <= 3; z++) {
      const bed = x <= 4;
      if (z === 1 || z === 2) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(bed ? blueDark : blue, x, 1, z, 0.05));
    }
  }
  // Grit bed with a pale salt heap.
  for (let x = 0; x <= 4; x++) {
    for (const z of [0, 3]) v.set(x, 2, z, 'paint', tone(blueDark, x, 2, z, 0.05));
    v.set(x, 2, 1, 'steel', C.steelDark);
    v.set(x, 2, 2, 'steel', C.steelDark);
  }
  box(v, 1, 3, 2, 3, 1, 2, 'paint', cream);
  // Wide cab x=5..9 with a sloped bonnet.
  for (let x = 5; x <= 7; x++) {
    for (let z = 0; z <= 3; z++) {
      v.set(x, 2, z, 'paint', tone(blue, x, 2, z, 0.05));
      if (z === 0 || z === 3) glass(v, x, 3, z, C.glassBlue);
      else v.set(x, 3, z, 'paint', tone(blueDark, x, 3, z, 0.05));
    }
  }
  for (let z = 0; z <= 3; z++) {
    glass(v, 8, 3, z, C.glassLight);
    v.set(8, 2, z, 'paint', tone(blue, 8, 2, z, 0.05));
    v.set(9, 2, z, 'paint', tone(blue, 9, 2, z, 0.05));
  }
  for (const z of [0, 3]) {
    glass(v, 9, 2, z, C.glassWarm);
    v.set(5, 2, z, 'paint', tone(orange, 5, 2, z, 0.05));
  }
  v.set(9, 2, 1, 'steel', C.steelDark);
  v.set(9, 2, 2, 'steel', C.steelDark);
  // Roof with amber beacon.
  box(v, 5, 8, 4, 4, 0, 3, 'paint', blue);
  v.set(6, 5, 1, 'glass', dustOrange());
  // Angled orange blade across the nose with a steel cutting edge.
  for (let z = -1; z <= 4; z++) {
    for (let y = 0; y <= 3; y++) {
      const x = 10 + (y >= 2 ? 1 : 0);
      const col = y === 0 ? C.steelDark : (z + y) % 2 === 0 ? orange : '#f4f0e6';
      v.set(x, y, z, y === 0 ? 'steel' : 'paint', tone(col, x, y, z, 0.05));
    }
  }
  for (const z of [1, 2]) {
    v.set(9, 1, z, 'steel', C.steelDark);
    v.set(10, 1, z, 'steel', C.steelDark);
  }
  for (const z of [0, 3]) v.set(0, 2, z, 'glass', '#c8372d');
  return finalize('snow-plough', 'Snow Plough', 'vehicle', 'A blue four-wheel-drive gritter with an orange salt heap, amber beacon and a wide angled snow blade.', 0.56, v.cells());
}

/** Small helper for a dusty orange beacon colour. */
function dustOrange(): string {
  return '#ff9a3c';
}

function concretePump(): Blueprint {
  const v = new Vox();
  const white = '#eef0ee';
  const orange = '#e8692b';
  wheels(v, [1, 5, 8]);
  // Chassis and pump body x=0..6.
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(white, x, 1, z, 0.045));
  }
  for (let x = 0; x <= 6; x++) v.set(x, 2, 1, 'steel', C.steelDark);
  // Concrete hopper at the tail.
  box(v, 0, 1, 2, 3, 0, 2, 'steel', C.steel);
  v.set(0, 3, 1, 'concrete', tone('#a9a69d', 0, 3, 1, 0.05));
  v.set(1, 3, 1, 'concrete', tone('#8f8c84', 1, 3, 1, 0.05));
  // Outrigger beams.
  for (const x of [2, 8]) {
    for (const z of [-1, 3]) {
      v.set(x, 1, z, 'steel', C.steelDark);
      v.set(x, 0, z, 'steel', C.steelDark);
    }
  }
  // White cab x=7..10 with orange belt and glazing.
  for (let x = 7; x <= 10; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(orange, x, 2, z, 0.05));
    }
  }
  for (let x = 7; x <= 9; x++) {
    for (const z of [0, 2]) {
      v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.045));
      glass(v, x, 4, z, C.glassBlue);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 10, 3, z, C.glassLight);
    v.set(10, 2, z, 'paint', tone(white, 10, 2, z, 0.045));
  }
  for (const z of [0, 2]) glass(v, 10, 2, z, C.glassWarm);
  v.set(10, 2, 1, 'steel', C.steelDark);
  box(v, 7, 10, 5, 5, 0, 2, 'paint', white);
  // Folded orange placing boom arching over the truck.
  const boom: Array<[number, number, string]> = [
    [1, 3, orange],
    [2, 4, orange],
    [3, 5, '#f2b23a'],
    [4, 6, '#f2b23a'],
    [5, 6, orange],
    [6, 6, orange],
    [7, 5, '#f2b23a'],
    [8, 6, orange],
    [9, 7, orange],
  ];
  for (const [x, y, col] of boom) {
    box(v, x, x, y, y, 0, 2, 'paint', col);
  }
  v.set(1, 3, 1, 'steel', C.steelDark);
  v.set(9, 7, 1, 'steel', C.steelDark);
  // Flexible delivery hose hanging at the boom tip.
  v.set(9, 6, 1, 'rubber', '#2a2e33');
  v.set(9, 5, 1, 'rubber', '#2a2e33');
  // Beacon.
  glass(v, 8, 6, 1, dustOrange());
  return finalize('concrete-pump', 'Boom Pump Truck', 'vehicle', 'A white concrete pump truck with a rear hopper, extended outriggers and a folded orange boom arching over the cab.', 0.56, v.cells());
}

function craneTruck(): Blueprint {
  const v = new Vox();
  const yellow = '#f0b12f';
  const yellowDark = '#c58a1e';
  wheels(v, [1, 3, 6, 8]);
  // Carrier chassis and lower body.
  for (let x = 0; x <= 9; x++) {
    v.set(x, 1, 1, 'steel', C.steelDark);
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(yellowDark, x, 1, z, 0.05));
  }
  // Counterweight at the tail.
  box(v, 0, 1, 2, 3, 0, 2, 'dark', C.charcoal);
  // Crane deck x=2..6.
  box(v, 2, 6, 2, 2, 0, 2, 'paint', yellowDark);
  // Outrigger beams.
  for (const x of [2, 6]) {
    for (const z of [-1, 3]) {
      v.set(x, 1, z, 'steel', C.steelDark);
      v.set(x, 0, z, 'steel', C.steelDark);
    }
  }
  // Cab x=7..9 with glazing and roof.
  for (let x = 7; x <= 9; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(yellow, x, 2, z, 0.05));
      glass(v, x, 3, z, C.glassBlue);
    }
    v.set(x, 3, 1, 'paint', tone(yellowDark, x, 3, 1, 0.05));
    v.set(x, 2, 1, 'paint', tone(yellowDark, x, 2, 1, 0.05));
  }
  for (let z = 0; z <= 2; z++) glass(v, 9, 3, z, C.glassLight);
  for (const z of [0, 2]) glass(v, 9, 2, z, C.glassWarm);
  v.set(9, 2, 1, 'steel', C.steelDark);
  box(v, 7, 9, 4, 4, 0, 2, 'paint', yellow);
  // Telescopic boom rising over the cab.
  const boom: Array<[number, number]> = [
    [2, 4],
    [3, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 6],
    [5, 7],
    [6, 7],
    [6, 8],
    [7, 8],
    [7, 9],
    [8, 9],
    [8, 10],
  ];
  boom.forEach(([x, y], i) => {
    v.set(x, y, 1, i % 4 === 3 ? 'steel' : 'paint', tone(i % 4 === 3 ? C.steel : yellow, x, y, 1, 0.05));
  });
  box(v, 2, 2, 4, 4, 0, 2, 'paint', yellowDark);
  // Boom tip sheave and hanging hook block.
  v.set(9, 10, 1, 'steel', C.steelDark);
  v.set(9, 9, 1, 'steel', C.steelDark);
  v.set(9, 8, 1, 'paint', tone(yellow, 9, 8, 1, 0.05));
  glass(v, 8, 4, 1, dustOrange());
  return finalize('boom-crane-truck', 'Boom Crane Truck', 'vehicle', 'A yellow four-axle mobile crane with outriggers, a counterweight and a long telescopic boom raised over the cab.', 0.56, v.cells());
}

function flatbedTruck(): Blueprint {
  const v = new Vox();
  const blue = '#2f6f9e';
  const blueDark = '#245577';
  wheels(v, [1, 5, 8]);
  // Chassis.
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
  }
  // Timber plank deck.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const col = (x + z) % 2 === 0 ? C.wood : '#b5804b';
      v.set(x, 2, z, 'wood', tone(col, x, 2, z, 0.06));
    }
  }
  // Steel headboard and stake pockets.
  for (let z = 0; z <= 2; z++) v.set(6, 3, z, 'steel', tone(C.steel, 6, 3, z, 0.05));
  for (const x of [0, 3]) {
    v.set(x, 3, 0, 'steel', C.steelDark);
    v.set(x, 3, 2, 'steel', C.steelDark);
  }
  // A load of steel pipes on the bed.
  for (let x = 1; x <= 4; x++) {
    v.set(x, 3, 0, 'steel', tone(C.steel, x, 3, 0, 0.06));
    v.set(x, 3, 1, 'steel', tone(C.steel, x, 3, 1, 0.06));
    v.set(x, 4, 0, 'steel', tone(C.steelDark, x, 4, 0, 0.06));
  }
  // Blue cab x=7..10.
  for (let x = 7; x <= 10; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(blue, x, 2, z, 0.05));
    }
  }
  v.set(7, 2, 1, 'paint', tone(blueDark, 7, 2, 1, 0.05));
  for (const z of [0, 2]) {
    for (let x = 7; x <= 9; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) glass(v, 10, 3, z, C.glassLight);
  for (let z = 0; z <= 2; z++) v.set(10, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : glassTone(C.glassWarm, 10, 2, z));
  box(v, 7, 10, 4, 4, 0, 2, 'paint', blue);
  v.set(7, 3, 1, 'paint', tone(blueDark, 7, 3, 1, 0.05));
  v.set(8, 5, 1, 'glass', dustOrange());
  return finalize('pipe-flatbed', 'Pipe Flatbed', 'vehicle', 'A blue flatbed truck with a timber plank deck, steel headboard and a load of steel pipes.', 0.56, v.cells());
}

function loggingTruck(): Blueprint {
  const v = new Vox();
  const red = '#b5392d';
  const redDark = '#8a2a22';
  const bark = '#a06d40';
  const cut = '#d8b27c';
  wheels(v, [1, 4, 8]);
  // Chassis.
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
  }
  // Log stack x=0..6.
  box(v, 0, 6, 2, 2, 0, 2, 'wood', bark);
  box(v, 0, 6, 3, 3, 0, 2, 'wood', '#936338');
  box(v, 1, 5, 4, 4, 1, 1, 'wood', bark);
  for (const x of [0, 6]) {
    for (const z of [0, 1, 2]) {
      for (const y of [2, 3]) v.set(x, y, z, 'wood', tone(cut, x, y, z, 0.06));
    }
  }
  v.set(1, 4, 1, 'wood', tone(cut, 1, 4, 1, 0.06));
  v.set(5, 4, 1, 'wood', tone(cut, 5, 4, 1, 0.06));
  // Steel bunks holding the logs.
  for (const x of [0, 3, 6]) {
    for (const z of [0, 2]) {
      for (let y = 2; y <= 5; y++) v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.06));
    }
  }
  // Red cab x=7..10.
  for (let x = 7; x <= 10; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(red, x, 2, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 7; x <= 9; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) glass(v, 10, 3, z, C.glassLight);
  for (const z of [0, 2]) glass(v, 10, 2, z, C.glassWarm);
  v.set(10, 2, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'paint', tone(redDark, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'paint', tone(redDark, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'paint', tone(redDark, 9, 2, 1, 0.05));
  box(v, 7, 10, 4, 4, 0, 2, 'paint', red);
  // Exhaust stack and roof beacon.
  for (let y = 5; y <= 6; y++) v.set(7, y, 0, 'steel', C.steelDark);
  glass(v, 9, 5, 1, dustOrange());
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  return finalize('timber-loader', 'Timber Loader', 'vehicle', 'A red logging truck with a stack of cut timber logs held by tall steel bunks and a roof beacon.', 0.56, v.cells());
}

function carCarrier(): Blueprint {
  const v = new Vox();
  const white = '#eef0ee';
  const steelDark = C.steelDark;
  wheels(v, [1, 6, 10]);
  // Chassis.
  for (let x = 0; x <= 12; x++) v.set(x, 1, 1, 'steel', steelDark);
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(steelDark, x, 1, z, 0.05));
  }
  // Lower deck x=0..8.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'steel', tone(C.steelDark, x, 2, z, 0.06));
  }
  // Two small cars on the lower deck.
  const lower: Array<[number, string]> = [
    [1, '#c9473b'],
    [5, '#3b7ea6'],
  ];
  for (const [x0, col] of lower) {
    for (let x = x0; x <= x0 + 2; x++) {
      for (let z = 0; z <= 2; z++) {
        const cabin = x === x0 + 1 && z === 1;
        v.set(x, 3, z, cabin ? 'glass' : 'paint', cabin ? glassTone(C.glassBlue, x, 3, z) : tone(col, x, 3, z, 0.05));
      }
    }
    v.set(x0 + 1, 4, 1, 'paint', tone(col, x0 + 1, 4, 1, 0.05));
  }
  // Upper deck x=0..8 on steel posts at x=0, 4 and 8.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(C.steel, x, 5, z, 0.05));
  }
  for (const x of [0, 4, 8]) {
    for (const z of [0, 2]) {
      for (let y = 2; y <= 5; y++) v.set(x, y, z, 'steel', tone(steelDark, x, y, z, 0.05));
    }
  }
  // Two more cars on the upper deck.
  const upper: Array<[number, string]> = [
    [1, '#e7b93a'],
    [5, '#4d8f62'],
  ];
  for (const [x0, col] of upper) {
    for (let x = x0; x <= x0 + 2; x++) {
      for (let z = 0; z <= 2; z++) {
        const cabin = x === x0 + 1 && z === 1;
        v.set(x, 6, z, cabin ? 'glass' : 'paint', cabin ? glassTone(C.glassTeal, x, 6, z) : tone(col, x, 6, z, 0.05));
      }
    }
    v.set(x0 + 1, 7, 1, 'paint', tone(col, x0 + 1, 7, 1, 0.05));
  }
  // White tractor cab x=9..12.
  for (let x = 9; x <= 12; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone('#d9dde0', x, 1, z, 0.04));
      v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.04));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 9; x <= 11; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) glass(v, 12, 3, z, C.glassLight);
  for (const z of [0, 2]) glass(v, 12, 2, z, C.glassWarm);
  v.set(12, 2, 1, 'steel', steelDark);
  for (let x = 9; x <= 11; x++) v.set(x, 2, 1, 'steel', steelDark);
  box(v, 9, 12, 4, 4, 0, 2, 'paint', white);
  glass(v, 10, 5, 1, dustOrange());
  return finalize('auto-carrier', 'Auto Carrier', 'vehicle', 'A white car transporter with two decks, steel posts, and four colourful small cars loaded on board.', 0.56, v.cells());
}

function rallyCar(): Blueprint {
  const v = new Vox();
  const blue = '#2f7bd6';
  const blueDark = '#21599e';
  const white = '#f0ede4';
  wheels(v, [1, 6]);
  // Lower body.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 7;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(blueDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', C.steelDark);
  // Belt line with white rally stripes and lamps.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      const stripe = x >= 2 && x <= 4;
      v.set(x, 2, z, 'paint', tone(stripe ? white : blue, x, 2, z, 0.05));
    }
  }
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  // Bonnet stripe.
  for (let x = 4; x <= 6; x++) v.set(x, 2, 1, 'paint', tone(white, x, 2, 1, 0.04));
  v.set(7, 2, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) glass(v, 7, 2, z, C.glassWarm);
  // Glasshouse with a central pillar.
  for (let x = 1; x <= 5; x++) {
    for (const z of [0, 2]) {
      if (x === 3) v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.05));
      else glass(v, x, 3, z, x === 5 ? C.glassLight : C.glassBlue);
    }
  }
  glass(v, 1, 3, 1, C.glassDark);
  for (let x = 1; x <= 4; x++) v.set(x, 3, 1, 'paint', tone(blueDark, x, 3, 1, 0.05));
  // Roof, scoop and extra rally lamps over the bonnet.
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = z === 1;
      v.set(x, 4, z, 'paint', tone(stripe ? white : blue, x, 4, z, 0.05));
    }
  }
  v.set(3, 5, 1, 'dark', C.charcoal);
  for (const z of [0, 2]) glass(v, 6, 3, z, C.glassWarm);
  v.set(6, 3, 1, 'dark', C.charcoal);
  // Rear wing.
  for (const z of [0, 2]) v.set(0, 3, z, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) v.set(0, 4, z, 'paint', tone(white, 0, 4, z, 0.05));
  return finalize('rally-hatch', 'Rally Hatch', 'vehicle', 'A compact blue rally car with white stripes, a roof scoop, a rear wing and a pod of rally lamps on the bonnet.', 0.54, v.cells());
}

function driftCar(): Blueprint {
  const v = new Vox();
  const magenta = '#d44b8a';
  const magentaDark = '#9d2f63';
  const carbon = '#2c3036';
  const cream = '#efe6d4';
  wheels(v, [1, 7]);
  // Low body, side skirts and carbon bonnet.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(magentaDark, x, 1, z, 0.05));
      const stripe = x === 3 || x === 4;
      const hood = x >= 6;
      v.set(x, 2, z, 'paint', tone(hood ? carbon : stripe ? cream : magenta, x, 2, z, 0.05));
    }
  }
  for (let x = 2; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 0, z, 'dark', C.charcoal);
  }
  for (let x = 0; x <= 8; x++) v.set(x, 2, 1, 'dark', tone(carbon, x, 2, 1, 0.04));
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  for (const z of [0, 2]) glass(v, 8, 2, z, '#f3e3a0');
  v.set(8, 2, 1, 'dark', carbon);
  // Cabin with dark roof.
  for (let x = 2; x <= 5; x++) {
    for (const z of [0, 2]) {
      if (x === 5) glass(v, x, 3, z, C.glassLight);
      else if (x === 2) glass(v, x, 3, z, C.glassDark);
      else glass(v, x, 3, z, C.glassTeal);
    }
  }
  glass(v, 5, 3, 1, C.glassLight);
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(z === 1 ? carbon : magenta, x, 4, z, 0.05));
  }
  // Tall two-tier rear wing.
  for (let z = 0; z <= 2; z++) {
    v.set(0, 3, z, 'steel', C.steelDark);
    v.set(0, 4, z, 'dark', carbon);
    v.set(0, 5, z, 'dark', carbon);
  }
  v.set(0, 4, 0, 'paint', tone(magenta, 0, 4, 0, 0.05));
  v.set(0, 4, 2, 'paint', tone(magenta, 0, 4, 2, 0.05));
  // Twin exhaust tips.
  v.set(0, 1, 1, 'steel', C.steel);
  v.set(1, 1, 1, 'steel', C.steelDark);
  return finalize('drift-car', 'Drift Car', 'vehicle', 'A low magenta drift coupe with a carbon bonnet, cream side stripes and a tall two-tier rear wing.', 0.54, v.cells());
}

function vintageRoadster(): Blueprint {
  const v = new Vox();
  const green = '#2f5d43';
  const greenDark = '#234834';
  const tan = '#c88f55';
  wheels(v, [1, 6]);
  // Long green body and running boards.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'paint', tone(greenDark, x, 1, z, 0.05));
  }
  for (let x = 2; x <= 5; x++) {
    v.set(x, 1, -1, 'steel', tone(C.steel, x, 1, -1, 0.05));
    v.set(x, 1, 3, 'steel', tone(C.steel, x, 1, 3, 0.05));
  }
  // Long bonnet with chrome centre strip and grille.
  for (let x = 4; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      const strip = z === 1 && x >= 5;
      v.set(x, 2, z, strip ? 'steel' : 'paint', strip ? tone(C.steel, x, 2, z, 0.05) : tone(green, x, 2, z, 0.05));
    }
  }
  for (let z = 0; z <= 2; z++) {
    const lamp = z !== 1;
    v.set(8, 2, z, lamp ? 'glass' : 'steel', lamp ? glassTone(C.glassWarm, 8, 2, z) : C.steel);
  }
  v.set(8, 1, 0, 'steel', C.steel);
  v.set(8, 1, 2, 'steel', C.steel);
  // Open cockpit x=1..3 with tan seats and dash.
  for (const z of [0, 2]) v.set(2, 2, z, 'paint', tone(green, 2, 2, z, 0.05));
  for (let x = 1; x <= 2; x++) v.set(x, 2, 1, 'paint', tone(tan, x, 2, 1, 0.06));
  v.set(3, 2, 1, 'dark', C.charcoal);
  v.set(0, 2, 0, 'paint', tone(green, 0, 2, 0, 0.05));
  v.set(0, 2, 2, 'paint', tone(green, 0, 2, 2, 0.05));
  v.set(0, 2, 1, 'paint', tone(greenDark, 0, 2, 1, 0.05));
  // Cockpit trim and a raked windscreen.
  for (let x = 1; x <= 3; x++) {
    v.set(x, 3, 0, 'paint', tone(green, x, 3, 0, 0.05));
    v.set(x, 3, 2, 'paint', tone(green, x, 3, 2, 0.05));
  }
  v.set(1, 3, 1, 'paint', tone(tan, 1, 3, 1, 0.06));
  for (let z = 0; z <= 2; z++) glass(v, 4, 3, z, C.glassLight);
  v.set(4, 4, 0, 'steel', C.steel);
  v.set(4, 4, 2, 'steel', C.steel);
  // Rear-mounted spare wheel.
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'rubber', '#22262a');
  v.set(0, 3, 1, 'steel', C.steel);
  return finalize('vintage-roadster', 'Vintage Roadster', 'vehicle', 'A British racing green vintage roadster with a long bonnet, tan cockpit, raked windscreen and rear spare wheel.', 0.54, v.cells());
}

function classicPickup(): Blueprint {
  const v = new Vox();
  const teal = '#4aa6a0';
  const tealDark = '#337c77';
  const cream = '#f1ead8';
  const wood = '#b07a46';
  wheels(v, [1, 6]);
  // Lower body and bumpers.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(tealDark, x, 1, z, 0.05));
  }
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, 'steel', C.steel);
  // Timber bed x=0..3.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'wood', tone((x + z) % 2 === 0 ? wood : C.wood, x, 2, z, 0.06));
    for (const z of [0, 2]) v.set(x, 3, z, 'paint', tone(teal, x, 3, z, 0.05));
  }
  // Two-tone cab and bonnet x=4..8.
  for (let x = 4; x <= 7; x++) {
    for (const z of [0, 2]) {
      const band = x === 4 || x === 5;
      v.set(x, 2, z, 'paint', tone(band ? cream : teal, x, 2, z, 0.05));
    }
  }
  for (const z of [0, 2]) glass(v, 8, 2, z, C.glassWarm);
  v.set(8, 2, 1, 'steel', C.steel);
  // Bonnet top with a cream stripe.
  for (let x = 7; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 3, z, 'paint', tone(z === 1 ? cream : teal, x, 3, z, 0.05));
  }
  v.set(8, 3, 1, 'steel', C.steel);
  // Glasshouse x=4..6 with a cream roof.
  for (const z of [0, 2]) {
    glass(v, 4, 3, z, C.glassDark);
    glass(v, 5, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 6, 3, z, C.glassLight);
    v.set(4, 3, 1, 'paint', tone(tealDark, 4, 3, 1, 0.05));
    v.set(5, 3, 1, 'paint', tone(tealDark, 5, 3, 1, 0.05));
  }
  box(v, 4, 5, 4, 4, 0, 2, 'paint', cream);
  v.set(4, 4, 0, 'paint', tone(teal, 4, 4, 0, 0.05));
  v.set(4, 4, 2, 'paint', tone(teal, 4, 4, 2, 0.05));
  // Tail lights.
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  return finalize('classic-pickup', 'Classic Pickup', 'vehicle', 'A two-tone turquoise and cream classic pickup with a timber bed, chrome bumpers and round headlights.', 0.54, v.cells());
}

function milkFloat(): Blueprint {
  const v = new Vox();
  const white = '#f2efe6';
  const blue = '#3a7bb8';
  const crate = '#3b86b0';
  wheels(v, [1, 5]);
  // Chassis and flatbed.
  for (let x = 0; x <= 6; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 3; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'wood', tone((x + z) % 2 === 0 ? C.wood : '#b5804b', x, 2, z, 0.06));
  }
  // Bottle crates on the bed.
  box(v, 0, 1, 3, 3, 0, 1, 'paint', crate);
  box(v, 2, 3, 3, 3, 1, 2, 'paint', '#d9d2c4');
  for (const [x, z] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2], [3, 1]] as Array<[number, number]>) {
    glass(v, x, 4, z, C.glassLight);
  }
  // White cab x=4..6 with blue belt.
  for (let x = 4; x <= 6; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(blue, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.04));
      glass(v, x, 3, z, C.glassBlue);
    }
    v.set(x, 3, 1, 'paint', tone(C.charcoal, x, 3, 1, 0.05));
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 6, 3, z, C.glassLight);
    v.set(6, 2, z, 'paint', tone(white, 6, 2, z, 0.04));
  }
  v.set(6, 2, 1, 'glass', glassTone(C.glassWarm, 6, 2, 1));
  v.set(4, 2, 1, 'paint', tone(blue, 4, 2, 1, 0.05));
  v.set(5, 2, 1, 'paint', tone(C.charcoal, 5, 2, 1, 0.05));
  box(v, 4, 6, 4, 4, 0, 2, 'paint', white);
  for (let z = 0; z <= 2; z++) v.set(5, 4, z, 'paint', tone(blue, 5, 4, z, 0.05));
  glass(v, 5, 5, 1, dustOrange());
  return finalize('milk-float', 'Milk Float', 'vehicle', 'A little white and blue electric milk float with wooden deck, bottle crates and a single round headlight.', 0.5, v.cells());
}

function schoolBus(): Blueprint {
  const v = new Vox();
  const yellow = '#f0b12b';
  const yellowDark = '#c58d1c';
  const black = '#2c3036';
  wheels(v, [1, 5, 9]);
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Lower body and black rub rail x=0..9.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(yellow, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(x <= 9 ? black : yellowDark, x, 2, z, 0.05));
    }
    v.set(x, 2, 1, 'paint', tone(black, x, 2, 1, 0.04));
  }
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Hood and nose x=10..11.
  for (let x = 10; x <= 11; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(yellowDark, x, 1, z, 0.05));
    v.set(x, 1, 1, 'steel', C.steelDark);
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(yellow, x, 2, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(11, 2, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steel : tone(yellow, 11, 2, z, 0.05));
  for (const z of [0, 2]) glass(v, 11, 2, z, C.glassWarm);
  box(v, 10, 11, 3, 3, 0, 2, 'paint', yellow);
  // Window band x=1..8 with dark pillars and windscreen.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 3 || x === 6 || x === 8) v.set(x, 3, z, 'paint', tone(black, x, 3, z, 0.05));
      else glass(v, x, 3, z, C.glassBlue);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 9, 3, z, C.glassLight);
    v.set(9, 2, z, 'paint', tone(yellow, 9, 2, z, 0.05));
  }
  glass(v, 0, 3, 1, C.glassDark);
  // Roof with hatches and a red stop arm.
  box(v, 0, 9, 4, 4, 0, 2, 'paint', yellow);
  for (const x of [2, 6]) v.set(x, 5, 1, 'paint', tone('#f4ead8', x, 5, 1, 0.04));
  for (const z of [-1, 3]) v.set(2, 3, z, 'paint', tone('#c8372d', 2, 3, z, 0.05));
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  v.set(0, 3, 1, 'glass', glassTone(C.glassDark, 0, 3, 1));
  // Entry door step.
  v.set(8, 1, 0, 'steel', C.steelDark);
  glass(v, 8, 3, 1, C.glassDark);
  return finalize('activity-bus', 'Activity Bus', 'vehicle', 'A classic yellow school bus with a black rub rail, long window band, sliding entry door and folding stop arm.', 0.56, v.cells());
}

function miniBus(): Blueprint {
  const v = new Vox();
  const white = '#eef0ee';
  const teal = '#2f8f8a';
  const tealDark = '#216b67';
  wheels(v, [1, 7]);
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // One-box body x=0..8.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(tealDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(teal, x, 2, z, 0.05));
    }
    v.set(x, 2, 1, 'paint', tone(tealDark, x, 2, 1, 0.05));
  }
  // Big white upper band with wrap-around glazing.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 0 || x === 2 || x === 5 || x === 8) v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.04));
      else glass(v, x, 3, z, x % 2 === 0 ? C.glassBlue : C.glassTeal);
      v.set(x, 4, z, 'paint', tone(white, x, 4, z, 0.04));
    }
  }
  for (let z = 0; z <= 2; z++) glass(v, 8, 3, z, C.glassLight);
  for (const z of [0, 2]) glass(v, 0, 3, z, C.glassDark);
  // Front face and lamps.
  for (const z of [0, 2]) glass(v, 8, 2, z, C.glassWarm);
  v.set(8, 2, 1, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steelDark : tone(tealDark, 8, 1, z, 0.05));
  // White roof with a roof air-conditioning pod.
  box(v, 0, 8, 5, 5, 0, 2, 'paint', white);
  box(v, 3, 4, 6, 6, 0, 1, 'steel', C.steel);
  v.set(1, 5, 1, 'paint', tone(teal, 1, 5, 1, 0.05));
  v.set(2, 5, 1, 'paint', tone(teal, 2, 5, 1, 0.05));
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  return finalize('mini-bus', 'Mini Bus', 'vehicle', 'A white and teal airport shuttle mini bus with a wrap-around glass band, roof air-conditioning pod and sliding door seam.', 0.54, v.cells());
}

function tram(): Blueprint {
  const v = new Vox();
  const red = '#b53a34';
  const redDark = '#8a2a25';
  const cream = '#f0e4c8';
  wheels(v, [1, 4, 10, 13]);
  // Underframe.
  for (let x = 0; x <= 14; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
    v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  }
  // Two body sections split by a dark gangway bellows at x=7.
  for (let x = 0; x <= 14; x++) {
    if (x === 7) {
      box(v, 7, 7, 2, 4, 0, 2, 'dark', '#2b2f34');
      continue;
    }
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(red, x, 2, z, 0.05));
      const pillar = x === 2 || x === 4 || x === 10 || x === 12;
      const windowBand = x >= 1 && x <= 13;
      if (windowBand && x !== 6 && x !== 8) {
        if (pillar) v.set(x, 3, z, 'paint', tone(cream, x, 3, z, 0.04));
        else glass(v, x, 3, z, C.glassBlue);
      } else {
        v.set(x, 3, z, 'paint', tone(cream, x, 3, z, 0.04));
      }
      v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.04));
    }
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.04));
  }
  // Front and rear ends.
  for (let z = 0; z <= 2; z++) {
    glass(v, 14, 3, z, C.glassLight);
    v.set(14, 2, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steelDark : tone(red, 14, 2, z, 0.05));
    glass(v, 0, 3, z, C.glassDark);
    v.set(0, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : glassTone('#c8372d', 0, 2, z));
  }
  // Roof equipment and a scissor pantograph.
  for (const x of [3, 4, 10, 11]) box(v, x, x, 5, 5, 0, 2, 'paint', '#c9c2b2');
  v.set(7, 5, 1, 'steel', C.steelDark);
  v.set(6, 6, 1, 'steel', C.steel);
  v.set(8, 6, 1, 'steel', C.steel);
  for (let z = 0; z <= 2; z++) v.set(7, 7, z, 'steel', C.steelDark);
  // Yellow door edges at x=6 and x=8.
  for (const x of [6, 8]) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone('#e7b93a', x, 2, z, 0.05));
  }
  return finalize('light-rail-tram', 'Light Rail Tram', 'vehicle', 'A long red and cream articulated city tram with a central gangway, yellow doors, roof gear and a scissor pantograph.', 0.56, v.cells());
}

function monorailPod(): Blueprint {
  const v = new Vox();
  const white = '#eef1f4';
  const blue = '#2f7fc2';
  const blueDark = '#235e91';
  wheels(v, [1, 9]);
  // Undercarriage and bogies.
  for (let x = 2; x <= 8; x++) {
    v.set(x, 1, 1, 'steel', C.steelDark);
    for (const z of [0, 2]) v.set(x, 1, z, 'dark', tone('#3c444c', x, 1, z, 0.05));
  }
  // Lower body with a blue skirt band.
  for (let x = 1; x <= 9; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(blue, x, 2, z, 0.05));
    v.set(x, 2, 1, 'paint', tone(blueDark, x, 2, 1, 0.05));
  }
  // Rounded nose and tail.
  for (let z = 0; z <= 2; z++) {
    v.set(0, 2, z, 'paint', tone(blue, 0, 2, z, 0.05));
    v.set(10, 2, z, 'paint', tone(blue, 10, 2, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 3, z, 'paint', tone(z === 1 ? blueDark : blue, 0, 3, z, 0.05));
    v.set(10, 3, z, 'paint', tone(z === 1 ? blueDark : blue, 10, 3, z, 0.05));
  }
  glass(v, 10, 2, 1, C.glassWarm);
  glass(v, 0, 2, 1, '#c8372d');
  // Upper body with a long panoramic window band.
  for (let x = 1; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 1 || x === 9 || x === 5) v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.04));
      else glass(v, x, 3, z, x % 2 === 0 ? C.glassBlue : C.glassTeal);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 1, 3, 1, C.glassDark);
    v.set(1, 3, 0, 'paint', tone(white, 1, 3, 0, 0.04));
    v.set(1, 3, 2, 'paint', tone(white, 1, 3, 2, 0.04));
    glass(v, 9, 3, 1, C.glassLight);
    v.set(9, 3, 0, 'paint', tone(white, 9, 3, 0, 0.04));
    v.set(9, 3, 2, 'paint', tone(white, 9, 3, 2, 0.04));
  }
  // White roof with skylight and roof pod.
  for (let x = 2; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      const sky = z === 1 && x >= 4 && x <= 6;
      v.set(x, 4, z, sky ? 'glass' : 'paint', sky ? glassTone(C.glassLight, x, 4, z) : tone(white, x, 4, z, 0.04));
    }
  }
  box(v, 2, 3, 5, 5, 0, 1, 'steel', C.steel);
  glass(v, 7, 5, 1, dustOrange());
  return finalize('monorail-pod', 'Monorail Pod', 'vehicle', 'A sleek white and blue monorail pod with rounded ends, a panoramic window band, roof skylight and equipment pod.', 0.56, v.cells());
}

/** Rounded tank body used by the water and fuel tankers. */
function tank(v: Vox, x0: number, x1: number, main: string, band: string, end: string): void {
  for (let x = x0; x <= x1; x++) {
    const tip = x === x0 || x === x1;
    for (let y = 2; y <= 4; y++) {
      for (let z = 0; z <= 2; z++) {
        if (tip && z !== 1) continue;
        if (tip && y === 4) continue;
        if (y === 4 && z !== 1) continue;
        const middle = x === Math.floor((x0 + x1) / 2);
        const col = tip ? end : middle ? band : main;
        v.set(x, y, z, tip ? 'steel' : 'paint', tone(col, x, y, z, 0.05));
      }
    }
  }
}

function waterTanker(): Blueprint {
  const v = new Vox();
  const white = '#eef0ee';
  const blue = '#3a7bb8';
  const tankBlue = '#6fa8d6';
  wheels(v, [1, 5, 8]);
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 6; x++) v.set(x, 1, 2, 'steel', tone(C.steelDark, x, 1, 2, 0.05));
  tank(v, 0, 6, tankBlue, '#f4f6f6', C.steel);
  // Ladder up the tank side, filler hatch on top.
  for (let y = 2; y <= 4; y++) v.set(2, y, 3, 'steel', tone(C.steel, 2, y, 3, 0.05));
  v.set(3, 5, 1, 'steel', C.steelDark);
  v.set(4, 5, 1, 'steel', tone(C.steel, 4, 5, 1, 0.05));
  // White cab x=7..10 with blue lower panels.
  for (let x = 7; x <= 10; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(blue, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.04));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 7; x <= 9; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 10, 3, z, C.glassLight);
    v.set(10, 2, z, 'paint', tone(white, 10, 2, z, 0.04));
  }
  for (const z of [0, 2]) glass(v, 10, 2, z, C.glassWarm);
  v.set(10, 2, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'paint', tone(blue, 7, 2, 1, 0.05));
  for (let x = 8; x <= 9; x++) v.set(x, 2, 1, 'paint', tone(C.charcoal, x, 2, 1, 0.05));
  box(v, 7, 10, 4, 4, 0, 2, 'paint', white);
  glass(v, 8, 5, 1, dustOrange());
  return finalize('water-bowser', 'Water Bowser', 'vehicle', 'A white and blue water tanker truck with a rounded pale-blue tank, steel end caps, side ladder and filler hatch.', 0.56, v.cells());
}

function fuelBowser(): Blueprint {
  const v = new Vox();
  const red = '#c53a2c';
  const redDark = '#8f291f';
  const orange = '#f0a23a';
  const white = '#f4f0e6';
  wheels(v, [1, 5, 9]);
  for (let x = 0; x <= 11; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Rear pump and hose box x=0.
  box(v, 0, 0, 1, 2, 0, 2, 'steel', C.steel);
  v.set(0, 2, 1, 'dark', C.charcoal);
  v.set(0, 3, 1, 'rubber', '#2a2e33');
  // Rounded fuel tank x=1..7 with a wide white hazard band.
  tank(v, 1, 7, orange, white, C.steelDark);
  for (const x of [2, 6]) {
    v.set(x, 5, 1, 'steel', C.steelDark);
  }
  // Hazard placard on the tank side.
  v.set(4, 3, 0, 'paint', tone('#c8372d', 4, 3, 0, 0.05));
  v.set(4, 3, 2, 'paint', tone('#c8372d', 4, 3, 2, 0.05));
  for (let y = 2; y <= 4; y++) v.set(3, y, 3, 'steel', tone(C.steel, 3, y, 3, 0.05));
  // Red cab x=8..11.
  for (let x = 8; x <= 11; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(red, x, 2, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 8; x <= 10; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 11, 3, z, C.glassLight);
    v.set(11, 2, z, 'paint', tone(red, 11, 2, z, 0.05));
  }
  for (const z of [0, 2]) glass(v, 11, 2, z, C.glassWarm);
  v.set(11, 2, 1, 'steel', C.steelDark);
  for (let x = 8; x <= 10; x++) v.set(x, 2, 1, 'paint', tone(C.charcoal, x, 2, 1, 0.05));
  box(v, 8, 11, 4, 4, 0, 2, 'paint', red);
  glass(v, 9, 5, 1, dustOrange());
  return finalize('fuel-bowser', 'Fuel Bowser', 'vehicle', 'A red fuel tanker truck with a rounded orange tank, white hazard band, rear pump box and hose reel.', 0.56, v.cells());
}

function boatTrailer(): Blueprint {
  const v = new Vox();
  const hull = '#3f7fa8';
  const white = '#f0f1ee';
  const red = '#c53a2c';
  wheels(v, [2]);
  // Trailer frame and hitch.
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const z of [0, 2]) {
    for (let x = 0; x <= 5; x++) v.set(x, 1, z, 'steel', tone(C.steel, x, 1, z, 0.05));
  }
  v.set(6, 1, 0, 'steel', C.steelDark);
  v.set(6, 1, 2, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', tone(C.steel, 7, 1, 1, 0.05));
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Blue hull x=0..6 with a tapered bow.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(hull, x, 2, z, 0.05));
  }
  v.set(6, 2, 1, 'paint', tone(hull, 6, 2, 1, 0.05));
  // White upper hull with a red waterline stripe.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.04));
    }
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(red, x, 2, z, 0.05));
  }
  v.set(5, 3, 1, 'paint', tone(white, 5, 3, 1, 0.04));
  // Deck, seats and windscreen.
  for (let z = 0; z <= 2; z++) v.set(4, 4, z, 'paint', tone(white, 4, 4, z, 0.04));
  box(v, 1, 2, 4, 4, 0, 2, 'paint', white);
  v.set(2, 4, 0, 'paint', tone(red, 2, 4, 0, 0.05));
  v.set(2, 4, 2, 'paint', tone(red, 2, 4, 2, 0.05));
  for (let z = 0; z <= 2; z++) glass(v, 3, 4, z, C.glassLight);
  v.set(3, 5, 0, 'steel', C.steel);
  v.set(3, 5, 2, 'steel', C.steel);
  for (let z = 0; z <= 2; z++) v.set(4, 4, z, 'paint', tone(white, 4, 4, z, 0.04));
  // Outboard motor at the stern.
  box(v, 0, 0, 2, 3, 1, 1, 'dark', C.charcoal);
  v.set(0, 1, 1, 'rubber', '#24282c');
  v.set(0, 4, 1, 'steel', C.steelDark);
  return finalize('boat-trailer', 'Boat Trailer', 'vehicle', 'A steel boat trailer carrying a white and blue motorboat with red waterline stripe, windscreen and stern outboard motor.', 0.54, v.cells());
}

function camperTrailer(): Blueprint {
  const v = new Vox();
  const cream = '#f2ead8';
  const orange = '#e07a2f';
  const orangeDark = '#b55c1d';
  wheels(v, [2]);
  // Frame, fenders and hitch.
  for (let x = 0; x <= 7; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const z of [0, 2]) {
    for (let x = 1; x <= 3; x++) v.set(x, 1, z, 'steel', tone(C.steel, x, 1, z, 0.05));
  }
  v.set(6, 1, 1, 'steel', tone(C.steel, 6, 1, 1, 0.05));
  v.set(7, 1, 1, 'steel', C.steelDark);
  v.set(6, 0, 1, 'rubber', '#24282c');
  // Teardrop body x=0..5.
  for (let x = 0; x <= 5; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(orange, x, 2, z, 0.05));
      v.set(x, 3, z, 'paint', tone(cream, x, 3, z, 0.04));
    }
    v.set(x, 2, 1, 'paint', tone(orangeDark, x, 2, 1, 0.05));
    v.set(x, 3, 1, 'paint', tone(cream, x, 3, 1, 0.04));
  }
  // Rounded roof.
  for (let x = 1; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.04));
  }
  for (let x = 2; x <= 3; x++) v.set(x, 5, 1, 'paint', tone(cream, x, 5, 1, 0.04));
  v.set(2, 5, 1, 'dark', C.charcoal);
  v.set(3, 5, 1, 'steel', C.steel);
  // Side window and orange band.
  for (const z of [0, 2]) {
    glass(v, 3, 3, z, C.glassBlue);
    glass(v, 4, 3, z, C.glassTeal);
    v.set(5, 3, z, 'paint', tone(orange, 5, 3, z, 0.05));
  }
  // Rear galley hatch and tail lights.
  for (let y = 2; y <= 4; y++) {
    for (let z = 0; z <= 2; z++) {
      if (y === 4 && z !== 1) continue;
      v.set(0, y, z, y === 2 && z === 1 ? 'dark' : 'paint', y === 2 && z === 1 ? C.charcoal : tone(orange, 0, y, z, 0.05));
    }
  }
  glass(v, 0, 2, 1, C.glassWarm);
  for (const z of [0, 2]) v.set(5, 2, z, 'glass', glassTone(C.glassWarm, 5, 2, z));
  return finalize('camper-trailer', 'Camper Trailer', 'vehicle', 'A teardrop camper trailer with cream and orange two-tone body, a rounded roof vent, side windows and rear galley hatch.', 0.52, v.cells());
}

function motorhome(): Blueprint {
  const v = new Vox();
  const cream = '#efe8d8';
  const brown = '#b0703e';
  const brownDark = '#84512a';
  const grey = '#c9ced2';
  wheels(v, [2, 9]);
  for (let x = 0; x <= 11; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Lower skirt and cab floor.
  for (let x = 0; x <= 11; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(x <= 8 ? brownDark : grey, x, 1, z, 0.05));
  }
  // Coach body x=0..8 with brown belt stripe and windows.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(brown, x, 2, z, 0.05));
      const win = (x >= 1 && x <= 2) || (x >= 4 && x <= 5) || x === 7;
      if (win) glass(v, x, 3, z, C.glassBlue);
      else v.set(x, 3, z, 'paint', tone(cream, x, 3, z, 0.04));
      v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.04));
    }
    for (let y = 2; y <= 4; y++) v.set(x, y, 1, 'dark', y === 2 ? C.charcoal : '#cfc6b4');
  }
  // Roof with vents and air-conditioning pod.
  box(v, 0, 8, 5, 5, 0, 2, 'paint', cream);
  box(v, 1, 3, 6, 6, 1, 1, 'steel', C.steel);
  v.set(6, 6, 1, 'paint', tone(grey, 6, 6, 1, 0.04));
  // Cab x=9..11.
  for (let x = 9; x <= 11; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(grey, x, 2, z, 0.04));
      v.set(x, 3, z, x === 11 ? 'paint' : 'glass', x === 11 ? tone(grey, x, 3, z, 0.04) : glassTone(C.glassBlue, x, 3, z));
    }
    v.set(x, 2, 1, 'paint', tone(C.charcoal, x, 2, 1, 0.05));
    v.set(x, 3, 1, 'paint', tone(C.charcoal, x, 3, 1, 0.05));
  }
  for (let z = 0; z <= 2; z++) glass(v, 11, 3, z, C.glassLight);
  for (const z of [0, 2]) glass(v, 11, 2, z, C.glassWarm);
  v.set(11, 2, 1, 'steel', C.steelDark);
  box(v, 9, 11, 4, 4, 0, 2, 'paint', grey);
  // Over-cab bunk pod with a narrow window strip.
  box(v, 9, 10, 5, 5, 0, 2, 'paint', cream);
  for (const z of [0, 2]) glass(v, 10, 5, z, C.glassTeal);
  // Roll-out awning on the side and a rear ladder.
  for (let x = 1; x <= 6; x++) v.set(x, 4, 3, 'paint', tone('#e2d7c0', x, 4, 3, 0.04));
  for (let y = 2; y <= 6; y++) v.set(0, y, 3, 'steel', tone(C.steel, 0, y, 3, 0.05));
  glass(v, 7, 5, 1, dustOrange());
  return finalize('overcab-rv', 'Overcab RV', 'vehicle', 'A large cream and brown motorhome with an over-cab bunk, roof air-conditioning pod, side awning and rear ladder.', 0.56, v.cells());
}

function hovercraft(): Blueprint {
  const v = new Vox();
  const orange = '#e8702a';
  const orangeDark = '#b9551c';
  const white = '#eef0ee';
  const skirt = '#2b2e31';
  // Rubber cushion skirt, five cells wide.
  for (let x = 0; x <= 8; x++) {
    for (let z = -1; z <= 3; z++) {
      const band = (x + z) % 3 === 0;
      v.set(x, 0, z, 'rubber', tone(band ? '#3a3e42' : skirt, x, 0, z, 0.05));
    }
  }
  // Deck hull.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'paint', tone(orange, x, 1, z, 0.05));
    v.set(x, 1, 1, 'paint', tone(orangeDark, x, 1, 1, 0.05));
  }
  for (let x = 1; x <= 7; x++) {
    v.set(x, 1, 0, 'paint', tone(white, x, 1, 0, 0.04));
    v.set(x, 1, 2, 'paint', tone(white, x, 1, 2, 0.04));
  }
  // Cabin x=4..6.
  for (let x = 4; x <= 6; x++) {
    for (const z of [0, 2]) glass(v, x, 2, z, C.glassBlue);
    v.set(x, 2, 1, 'paint', tone(white, x, 2, 1, 0.04));
  }
  for (let z = 0; z <= 2; z++) glass(v, 6, 2, z, C.glassLight);
  box(v, 4, 6, 3, 3, 0, 2, 'paint', white);
  glass(v, 5, 4, 1, dustOrange());
  // Twin fan ducts at the stern.
  for (const x of [0, 1]) {
    for (const z of [0, 2]) {
      for (let y = 2; y <= 4; y++) v.set(x, y, z, 'dark', tone(C.charcoal, x, y, z, 0.05));
    }
  }
  for (let y = 2; y <= 4; y++) {
    v.set(0, y, 1, 'steel', tone(C.steelDark, 0, y, 1, 0.05));
    v.set(1, y, 1, 'steel', tone('#3a4148', 1, y, 1, 0.05));
  }
  v.set(1, 3, 1, 'paint', tone(white, 1, 3, 1, 0.05));
  v.set(1, 4, 1, 'paint', tone(orange, 1, 4, 1, 0.05));
  // Twin rudders behind the fans.
  v.set(0, 5, 0, 'steel', C.steelDark);
  v.set(0, 5, 2, 'steel', C.steelDark);
  // Headlights on the bow.
  for (const z of [0, 2]) glass(v, 8, 1, z, C.glassWarm);
  return finalize('hovercraft', 'Hovercraft', 'vehicle', 'An orange hovercraft riding on a black rubber skirt with a white cabin, twin stern fan ducts and rudders.', 0.56, v.cells());
}

function airportTug(): Blueprint {
  const v = new Vox();
  const white = '#eef0f2';
  const yellow = '#f0c02f';
  const yellowDark = '#c2931c';
  wheels(v, [1, 4]);
  // Chassis and tow bar.
  for (let x = 0; x <= 5; x++) {
    v.set(x, 1, 1, 'steel', C.steelDark);
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(yellowDark, x, 1, z, 0.05));
  }
  v.set(6, 1, 1, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', C.steel);
  // Low body with hazard panels.
  for (let x = 0; x <= 5; x++) {
    for (const z of [0, 2]) {
      const hazard = x === 3 || x === 4;
      v.set(x, 2, z, 'paint', tone(hazard ? yellow : white, x, 2, z, 0.05));
    }
  }
  v.set(0, 2, 1, 'steel', C.steelDark);
  v.set(1, 2, 1, 'steel', tone(C.steel, 1, 2, 1, 0.05));
  v.set(5, 2, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) {
    glass(v, 5, 2, z, C.glassWarm);
    v.set(0, 2, z, 'glass', glassTone('#c8372d', 0, 2, z));
  }
  // Cab x=2..4 with full-height glass and yellow roof.
  for (const z of [0, 2]) {
    glass(v, 2, 3, z, C.glassBlue);
    glass(v, 3, 3, z, C.glassBlue);
    glass(v, 4, 3, z, C.glassLight);
  }
  for (let z = 0; z <= 2; z++) glass(v, 4, 3, 1, C.glassLight);
  v.set(2, 3, 1, 'paint', tone(C.charcoal, 2, 3, 1, 0.05));
  v.set(3, 3, 1, 'paint', tone(C.charcoal, 3, 3, 1, 0.05));
  box(v, 2, 4, 4, 4, 0, 2, 'paint', yellow);
  glass(v, 3, 5, 1, dustOrange());
  return finalize('airport-tug', 'Airport Tug', 'vehicle', 'A low white and yellow airport baggage tug with a glass cab, hazard panels, beacon and steel tow bar.', 0.5, v.cells());
}

function rideOnMower(): Blueprint {
  const v = new Vox();
  const yellow = '#f0b82f';
  const yellowDark = '#c08f1e';
  const black = '#2a2e33';
  wheels(v, [1, 4]);
  // Big rear tyres.
  v.set(1, 1, 0, 'rubber', '#1c2024');
  v.set(1, 1, 2, 'rubber', '#1c2024');
  // Cutting deck slung under the frame.
  for (const x of [2, 3]) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
  }
  // Frame and yellow hood.
  for (let x = 0; x <= 5; x++) {
    v.set(x, 1, 1, 'dark', tone(black, x, 1, 1, 0.05));
  }
  for (let x = 2; x <= 5; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(yellowDark, x, 1, z, 0.05));
  }
  for (let x = 4; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(yellow, x, 2, z, 0.05));
  }
  v.set(5, 2, 1, 'dark', black);
  for (const z of [0, 2]) glass(v, 5, 2, z, '#f3e3a0');
  // Seat x=0..2 and steering column.
  for (let x = 1; x <= 2; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'dark', tone(black, x, 2, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(0, 2, z, 'dark', tone('#1f2327', 0, 2, z, 0.05));
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'dark', tone('#1f2327', 0, 3, z, 0.05));
  v.set(3, 2, 1, 'steel', C.steelDark);
  v.set(3, 3, 1, 'steel', C.steel);
  v.set(3, 4, 1, 'dark', black);
  // Exhaust and rear fenders.
  v.set(5, 3, 2, 'steel', C.steelDark);
  v.set(0, 1, 0, 'paint', tone(yellowDark, 0, 1, 0, 0.05));
  v.set(0, 1, 2, 'paint', tone(yellowDark, 0, 1, 2, 0.05));
  return finalize('ride-on-mower', 'Ride-on Mower', 'vehicle', 'A small yellow ride-on lawn mower with oversized rear tyres, a steel cutting deck, black seat and steering wheel.', 0.48, v.cells());
}

function mobilityScooter(): Blueprint {
  const v = new Vox();
  const blue = '#2f6fb0';
  const blueDark = '#234f80';
  const black = '#2a2e33';
  wheels(v, [0, 3], [0, 2]);
  // Base, footplate and rear battery box.
  for (let x = 0; x <= 3; x++) v.set(x, 1, 1, 'paint', tone(blue, x, 1, 1, 0.05));
  for (let x = 2; x <= 3; x++) {
    v.set(x, 1, 0, 'dark', tone(black, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'dark', tone(black, x, 1, 2, 0.05));
  }
  v.set(0, 1, 0, 'paint', tone(blueDark, 0, 1, 0, 0.05));
  v.set(0, 1, 2, 'paint', tone(blueDark, 0, 1, 2, 0.05));
  // Padded seat and backrest.
  for (let x = 0; x <= 1; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone('#274a73', x, 2, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'paint', tone('#1d3757', 0, 3, z, 0.05));
  // Tiller, handlebars and headlight.
  v.set(3, 2, 1, 'steel', C.steel);
  v.set(3, 3, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) v.set(3, 3, z, 'dark', black);
  glass(v, 3, 2, 1, C.glassWarm);
  // Wire front basket with a shopping bag inside.
  v.set(4, 2, 0, 'steel', C.steel);
  v.set(4, 2, 2, 'steel', C.steel);
  v.set(4, 2, 1, 'steel', tone(C.steelDark, 4, 2, 1, 0.05));
  v.set(4, 3, 0, 'steel', C.steelDark);
  v.set(4, 3, 2, 'steel', C.steelDark);
  v.set(4, 3, 1, 'paint', tone('#e8a33a', 4, 3, 1, 0.05));
  return finalize('mobility-scooter', 'Mobility Scooter', 'vehicle', 'A small blue mobility scooter with a padded seat, tiller handlebars and a front wire basket holding a shopping bag.', 0.46, v.cells());
}

function cargoBike(): Blueprint {
  const v = new Vox();
  const teal = '#2f8f8a';
  const tealDark = '#216b67';
  const wood = '#b07a46';
  const black = '#24282c';
  // Rear wheel, twin front wheels.
  v.set(0, 0, 1, 'rubber', '#1c2024');
  v.set(4, 0, 0, 'rubber', '#1c2024');
  v.set(4, 0, 2, 'rubber', '#1c2024');
  // Frame and fork.
  v.set(0, 1, 1, 'steel', tone(teal, 0, 1, 1, 0.05));
  v.set(0, 2, 1, 'dark', tone(black, 0, 2, 1, 0.05));
  v.set(0, 3, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) v.set(0, 3, z, 'dark', tone(black, 0, 3, z, 0.05));
  for (const z of [0, 2]) v.set(4, 1, z, 'steel', tone(tealDark, 4, 1, z, 0.05));
  // Wooden cargo box x=1..3.
  for (let x = 1; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'wood', tone((x + z) % 2 === 0 ? wood : C.wood, x, 1, z, 0.06));
      v.set(x, 2, z, 'wood', tone((x + z) % 2 === 1 ? wood : C.wood, x, 2, z, 0.06));
    }
  }
  // Steel straps and a blue tarp parcel on top.
  for (const z of [0, 2]) v.set(2, 2, z, 'steel', tone(C.steelDark, 2, 2, z, 0.05));
  v.set(2, 3, 1, 'paint', tone('#3f7f9c', 2, 3, 1, 0.05));
  v.set(1, 3, 1, 'paint', tone('#4b8fae', 1, 3, 1, 0.05));
  // Crank, chain guard and front lamp.
  v.set(1, 1, 1, 'steel', tone(tealDark, 1, 1, 1, 0.05));
  v.set(4, 2, 1, 'steel', C.steelDark);
  glass(v, 4, 3, 1, C.glassWarm);
  return finalize('cargo-bike', 'Cargo Bike', 'vehicle', 'A teal cargo trike with twin front wheels, a wooden cargo box, steel straps and a blue parcel on top.', 0.46, v.cells());
}

function armouredVan(): Blueprint {
  const v = new Vox();
  const gun = '#3c4650';
  const gunDark = '#2b333c';
  const plate = '#4a5661';
  wheels(v, [1, 7]);
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Rear ram bumper and armoured lower body.
  box(v, 0, 0, 1, 2, 0, 2, 'steel', tone(C.steelDark, 0, 1, 1, 0.05));
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(gunDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(gun, x, 2, z, 0.05));
      v.set(x, 3, z, 'paint', tone(plate, x, 3, z, 0.05));
    }
    for (let y = 1; y <= 3; y++) v.set(x, y, 1, 'dark', tone(C.charcoal, x, y, 1, 0.05));
  }
  // Slit windows and a visor windscreen.
  for (const x of [2, 4]) {
    for (const z of [0, 2]) glass(v, x, 3, z, C.glassDark);
  }
  for (let z = 0; z <= 2; z++) glass(v, 8, 3, z, glassTone('#3d5a6b', 8, 3, z));
  for (const z of [0, 2]) glass(v, 8, 2, z, C.glassWarm);
  v.set(8, 2, 1, 'steel', C.steelDark);
  // Roof with hatch, vent and a front ram plate.
  for (let x = 1; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(gunDark, x, 4, z, 0.05));
  }
  v.set(3, 5, 1, 'steel', tone(C.steelDark, 3, 5, 1, 0.05));
  v.set(6, 5, 1, 'dark', C.charcoal);
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', tone(C.steelDark, 9, 1, z, 0.05));
  for (const z of [0, 2]) v.set(9, 2, z, 'steel', tone(C.steelDark, 9, 2, z, 0.05));
  glass(v, 5, 5, 1, dustOrange());
  return finalize('armoured-van', 'Armoured Van', 'vehicle', 'A gunmetal armoured van with steel ram plates, narrow slit windows, a visor windscreen and roof hatch.', 0.54, v.cells());
}

function swatVan(): Blueprint {
  const v = new Vox();
  const navy = '#1f2d44';
  const navyDark = '#162033';
  const black = '#20242a';
  const blueStripe = '#2f6fb0';
  wheels(v, [1, 8]);
  for (let x = 0; x <= 10; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Heavily armoured body x=0..9.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(navyDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(x >= 1 && x <= 8 ? blueStripe : navy, x, 2, z, 0.05));
      const smallWindow = x === 2 || x === 4 || x === 6;
      if (smallWindow) glass(v, x, 3, z, C.glassDark);
      else v.set(x, 3, z, 'paint', tone(navy, x, 3, z, 0.05));
    }
    for (let y = 1; y <= 3; y++) v.set(x, y, 1, 'dark', tone(black, x, y, 1, 0.05));
  }
  for (let z = 0; z <= 2; z++) glass(v, 9, 3, z, glassTone('#3a5568', 9, 3, z));
  for (const z of [0, 2]) glass(v, 9, 2, z, C.glassWarm);
  v.set(9, 2, 1, 'steel', C.steelDark);
  // Roof, ladder rack and light bar.
  for (let x = 0; x <= 9; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(navyDark, x, 4, z, 0.05));
  }
  for (let x = 1; x <= 6; x++) v.set(x, 5, 2, 'steel', tone(C.steelDark, x, 5, 2, 0.05));
  for (const x of [1, 3, 5]) v.set(x, 5, 1, 'steel', tone(C.steel, x, 5, 1, 0.05));
  v.set(7, 5, 0, 'glass', '#e03a2f');
  v.set(7, 5, 1, 'dark', black);
  v.set(7, 5, 2, 'glass', '#2f7be0');
  // Steel ram bumper and rear step.
  for (let z = 0; z <= 2; z++) {
    v.set(11, 1, z, 'steel', tone(C.steelDark, 11, 1, z, 0.05));
    v.set(11, 2, z, 'steel', tone(C.steelDark, 11, 2, z, 0.05));
    v.set(10, 1, z, 'steel', C.steelDark);
  }
  glass(v, 8, 5, 1, dustOrange());
  return finalize('tactical-van', 'Tactical Van', 'vehicle', 'A navy armoured SWAT van with a steel ram bumper, roof ladder rack, red and blue light bar and small armoured windows.', 0.56, v.cells());
}

function cherryPicker(): Blueprint {
  const v = new Vox();
  const white = '#eef0ee';
  const orange = '#e5782c';
  const orangeDark = '#b3591d';
  wheels(v, [1, 6]);
  for (let x = 0; x <= 7; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  // Utility bed x=0..3 with stabilizer legs.
  for (let x = 0; x <= 3; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(orangeDark, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(orange, x, 2, z, 0.05));
    }
    v.set(x, 2, 1, 'steel', tone(C.steelDark, x, 2, 1, 0.05));
  }
  for (const x of [1, 3]) {
    for (const z of [-1, 3]) {
      v.set(x, 1, z, 'steel', C.steelDark);
      v.set(x, 0, z, 'steel', C.steelDark);
    }
  }
  // White cab x=4..7 with orange belt stripe.
  for (let x = 4; x <= 7; x++) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'paint', tone(orange, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.04));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 4; x <= 6; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 7, 3, z, C.glassLight);
    v.set(7, 2, z, 'paint', tone(white, 7, 2, z, 0.04));
  }
  for (const z of [0, 2]) glass(v, 7, 2, z, C.glassWarm);
  v.set(7, 2, 1, 'steel', C.steelDark);
  for (let x = 4; x <= 6; x++) v.set(x, 2, 1, 'paint', tone(x === 4 ? orange : C.charcoal, x, 2, 1, 0.05));
  box(v, 4, 7, 4, 4, 0, 2, 'paint', white);
  // Turret and raised boom.
  box(v, 1, 2, 3, 3, 0, 2, 'steel', C.steelDark);
  const boom: Array<[number, number, string]> = [
    [1, 4, orange],
    [2, 5, white],
    [3, 6, orange],
    [4, 7, white],
    [5, 8, orange],
    [6, 8, white],
  ];
  for (const [x, y, col] of boom) v.set(x, y, 1, 'paint', tone(col, x, y, 1, 0.04));
  v.set(1, 4, 0, 'paint', tone(orange, 1, 4, 0, 0.05));
  v.set(1, 4, 2, 'paint', tone(orange, 1, 4, 2, 0.05));
  v.set(4, 7, 0, 'steel', C.steelDark);
  v.set(4, 7, 2, 'steel', C.steelDark);
  // Hanging work basket at the boom tip.
  for (const x of [6, 7]) {
    for (let z = 0; z <= 2; z++) v.set(x, 7, z, 'steel', tone(C.steelDark, x, 7, z, 0.05));
    for (const z of [0, 2]) v.set(x, 8, z, 'steel', tone(C.steel, x, 8, z, 0.05));
  }
  v.set(7, 8, 1, 'steel', tone(C.steel, 7, 8, 1, 0.05));
  v.set(6, 8, 1, 'paint', tone(C.accent, 6, 8, 1, 0.05));
  glass(v, 5, 5, 1, dustOrange());
  return finalize('cherry-picker', 'Cherry Picker', 'vehicle', 'A white and orange utility truck with outriggers, a raised boom and a steel work basket hanging at the tip.', 0.56, v.cells());
}

function telehandler(): Blueprint {
  const v = new Vox();
  const yellow = '#efb42f';
  const yellowDark = '#c08c1d';
  const black = '#2a2e33';
  wheels(v, [1, 6]);
  // Big tyres: an extra pair of rubber cells at y=1.
  v.set(1, 1, 0, 'rubber', '#1c2024');
  v.set(1, 1, 2, 'rubber', '#1c2024');
  v.set(6, 1, 0, 'rubber', '#1c2024');
  v.set(6, 1, 2, 'rubber', '#1c2024');
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Chassis body y=1..2.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(x <= 2 ? yellowDark : yellow, x, 2, z, 0.05));
    }
    v.set(x, 2, 1, 'paint', tone(yellowDark, x, 2, 1, 0.05));
  }
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  // Engine cover and exhaust at the tail.
  for (let x = 0; x <= 2; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 3, z, 'paint', tone(yellowDark, x, 3, z, 0.05));
  }
  v.set(0, 4, 0, 'steel', C.steelDark);
  v.set(0, 5, 0, 'steel', C.steelDark);
  // Cab x=6..9 with full glazing.
  for (const z of [0, 2]) {
    for (let x = 6; x <= 9; x++) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) glass(v, 9, 3, z, C.glassLight);
  for (let x = 6; x <= 9; x++) v.set(x, 3, 1, 'paint', tone(C.charcoal, x, 3, 1, 0.05));
  box(v, 6, 9, 4, 4, 0, 2, 'paint', yellow);
  glass(v, 7, 5, 1, dustOrange());
  // Telescopic boom rising over the cab and reaching forward.
  const boom: Array<[number, number, boolean]> = [
    [1, 3, false],
    [2, 3, false],
    [3, 4, false],
    [4, 4, true],
    [5, 5, true],
    [6, 5, false],
    [7, 6, true],
    [8, 6, true],
    [9, 6, false],
    [10, 5, false],
  ];
  for (const [x, y, steel] of boom) {
    v.set(x, y, 1, steel ? 'steel' : 'paint', tone(steel ? C.steelDark : yellow, x, y, 1, 0.05));
  }
  v.set(1, 3, 0, 'paint', tone(yellowDark, 1, 3, 0, 0.05));
  v.set(1, 3, 2, 'paint', tone(yellowDark, 1, 3, 2, 0.05));
  // Fork carriage and two steel forks.
  for (let z = 0; z <= 2; z++) {
    v.set(10, 3, z, 'steel', tone(C.steelDark, 10, 3, z, 0.05));
    v.set(10, 4, z, 'steel', tone(C.steelDark, 10, 4, z, 0.05));
  }
  for (const z of [0, 2]) {
    v.set(11, 3, z, 'steel', tone(C.steel, 11, 3, z, 0.05));
    v.set(12, 3, z, 'steel', tone(C.steel, 12, 3, z, 0.05));
  }
  return finalize('telehandler', 'Telehandler', 'vehicle', 'A yellow telehandler with oversized tyres, a glazed cab and a long telescopic boom carrying a steel fork carriage.', 0.56, v.cells());
}

export function vehiclesExtra3(): Blueprint[] {
  return [
    streetSweeper(),
    snowPlough(),
    concretePump(),
    craneTruck(),
    flatbedTruck(),
    loggingTruck(),
    carCarrier(),
    rallyCar(),
    driftCar(),
    vintageRoadster(),
    classicPickup(),
    milkFloat(),
    schoolBus(),
    miniBus(),
    tram(),
    monorailPod(),
    waterTanker(),
    fuelBowser(),
    boatTrailer(),
    camperTrailer(),
    motorhome(),
    hovercraft(),
    airportTug(),
    rideOnMower(),
    mobilityScooter(),
    cargoBike(),
    armouredVan(),
    swatVan(),
    cherryPicker(),
    telehandler(),
  ];
}

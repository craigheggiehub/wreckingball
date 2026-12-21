import {
  C,
  Vox,
  finalize,
  tone,
  glassTone,
  type Blueprint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra road, farm, works and fun vehicles                            */
/* ------------------------------------------------------------------ */

/** Adds two wheels on each axle position (one per side). */
function wheels(v: Vox, xs: number[]): void {
  for (const x of xs) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
}

/** Fills a solid rectangular cargo or body box. */
function box(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: Blueprint['cells'][number]['mat'],
  color: string,
): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, mat, tone(color, x, y, z, 0.04));
    }
  }
}

/** Writes one glass panel at one point. */
function glass(v: Vox, x: number, y: number, z: number, base = C.glassBlue): void {
  v.set(x, y, z, 'glass', glassTone(base, x, y, z));
}

function hotRod(): Blueprint {
  const v = new Vox();
  const body = '#b83a2c';
  const flame = '#f2a83a';
  wheels(v, [1, 6]);
  // Wide rear tyres and skinny front wheels.
  for (const x of [0, 1, 2]) for (let y = 1; y <= 2; y++) if (x === 1) for (const z of [0, 2]) v.set(x, y, z, 'rubber', '#1c2024');
  // Low body with a wedge nose.
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = z === 0 || z === 2 || x === 0 || x === 7;
      if (!edge && x > 0 && x < 7) continue;
      const stripe = x >= 3 && x <= 5 && z !== 1;
      v.set(x, 1, z, 'paint', tone(stripe ? flame : body, x, 1, z, 0.05));
    }
  }
  // Chopped cabin and windscreen.
  box(v, 2, 4, 2, 3, 0, 2, 'paint', body);
  for (let z = 0; z <= 2; z++) glass(v, 4, 3, z, C.glassTeal);
  v.set(4, 2, 1, 'dark', C.charcoal);
  // Exposed chrome engine and exhaust pipes at the nose.
  for (let z = 0; z <= 2; z++) v.set(6, 2, z, 'steel', tone(C.steel, 6, 2, z, 0.05));
  v.set(7, 2, 0, 'steel', C.steel);
  v.set(7, 2, 2, 'steel', C.steel);
  v.set(7, 1, 1, 'steel', C.steelDark);
  for (let x = 5; x <= 7; x++) v.set(x, 0, 1, 'steel', C.steelDark);
  // Rear spoiler and tail lights.
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'paint', flame);
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  return finalize('hot-rod', 'Hot Rod', 'vehicle', 'A chopped red hot rod with flame stripes, a blown chrome engine and fat rear tyres.', 0.54, v.cells());
}

function muscleCar(): Blueprint {
  const v = new Vox();
  const body = '#2f6f9e';
  const stripe = '#f3ebda';
  wheels(v, [1, 7]);
  // Long low body.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 1, 2]) {
      const edge = z === 0 || z === 2;
      if (!edge && x !== 0 && x !== 9) continue;
      const bumper = x === 0 || x === 9;
      const racing = (z === 1 || x > 4) && (x === 4 || x === 8);
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(racing ? stripe : body, x, 1, z, 0.04));
    }
  }
  box(v, 3, 6, 2, 2, 0, 2, 'paint', body);
  // Twin white stripes over the bonnet and roof.
  for (let x = 2; x <= 8; x++) {
    v.set(x, 2, 1, 'paint', x >= 3 && x <= 6 ? tone(body, x, 2, 1, 0.04) : stripe);
  }
  // Cabin glasshouse.
  box(v, 3, 6, 3, 3, 0, 2, 'paint', body);
  glass(v, 6, 3, 1, C.glassBlue);
  glass(v, 3, 3, 1, C.glassDark);
  for (const z of [0, 2]) {
    for (let x = 4; x <= 5; x++) glass(v, x, 3, z, C.glassTeal);
  }
  // Bonnet scoop, spoiler, tail lights and fog lamps.
  v.set(8, 2, 1, 'dark', C.charcoal);
  v.set(0, 3, 0, 'paint', body);
  v.set(0, 3, 2, 'paint', body);
  v.set(0, 3, 1, 'paint', body);
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  for (const z of [0, 2]) v.set(9, 2, z, 'glass', C.glassWarm);
  v.set(9, 2, 1, 'steel', C.steelDark);
  return finalize('muscle-car', 'Muscle Car', 'vehicle', 'A long blue muscle car with white racing stripes, a bonnet scoop and a rear spoiler.', 0.54, v.cells());
}

function convertible(): Blueprint {
  const v = new Vox();
  const body = '#e7c04b';
  const trim = '#3b3f45';
  wheels(v, [1, 6]);
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 7;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(body, x, 1, z, 0.04));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', C.steelDark);
  // Open cabin tub with seats.
  for (let x = 1; x <= 5; x++) {
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.04));
  }
  for (const x of [2, 4]) {
    v.set(x, 2, 0, 'paint', trim);
    v.set(x, 2, 1, 'paint', trim);
    v.set(x, 2, 2, 'paint', trim);
    v.set(x, 3, 1, 'paint', trim);
  }
  // Windscreen, dashboard and steering wheel.
  for (let z = 0; z <= 2; z++) glass(v, 6, 2, z, C.glassTeal);
  for (let z = 0; z <= 2; z++) glass(v, 6, 3, z, C.glassLight);
  v.set(5, 2, 0, 'dark', C.charcoal);
  v.set(5, 2, 2, 'dark', C.charcoal);
  v.set(5, 3, 1, 'dark', C.charcoal);
  v.set(5, 2, 1, 'paint', trim);
  // Bonnet, boot and tail lights.
  for (let z = 0; z <= 2; z++) {
    v.set(7, 2, z, 'paint', tone(body, 7, 2, z, 0.04));
    v.set(0, 2, z, 'paint', tone(body, 0, 2, z, 0.04));
  }
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  v.set(7, 2, 1, 'dark', C.charcoal);
  return finalize('convertible', 'Convertible', 'vehicle', 'A sunny yellow convertible with an open cabin, tan seats and a raked windscreen.', 0.54, v.cells());
}

function stationWagon(): Blueprint {
  const v = new Vox();
  const body = '#4f8a5b';
  const wood = '#a9743f';
  wheels(v, [1, 7]);
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(body, x, 1, z, 0.04));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Long side body with wood panelling.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 1 || x === 7) continue;
      v.set(x, 2, z, 'paint', tone(x >= 1 && x <= 7 ? wood : body, x, 2, z, 0.05));
    }
  }
  for (let z = 0; z <= 2; z++) v.set(8, 2, z, x2(z), tone(body, 8, 2, z, 0.04));
  // Full-length glasshouse with a wagon tailgate.
  for (let x = 1; x <= 7; x++) {
    for (const z of [0, 2]) {
      if (x === 4) {
        v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.04));
      } else {
        glass(v, x, 3, z, C.glassBlue);
      }
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 1, 3, z, C.glassDark);
    glass(v, 7, 3, z, C.glassLight);
  }
  for (let x = 1; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = z === 0 || z === 2;
      const roofBar = edge && (x === 2 || x === 5);
      v.set(x, 4, z, roofBar ? 'steel' : 'paint', roofBar ? C.steelDark : tone(body, x, 4, z, 0.04));
    }
  }
  // Roof rack rails and tail lights.
  for (const x of [2, 5]) {
    v.set(x, 5, 0, 'steel', C.steel);
    v.set(x, 5, 2, 'steel', C.steel);
  }
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  return finalize('station-wagon', 'Station Wagon', 'vehicle', 'A long green family wagon with wood side panels, roof rails and a big rear window.', 0.54, v.cells());
}

function x2(z: number): Blueprint['cells'][number]['mat'] {
  return z === 1 ? 'steel' : 'glass';
}

function minivan(): Blueprint {
  const v = new Vox();
  const body = '#7c8fa6';
  const bodyDark = '#5b6b7e';
  wheels(v, [1, 7]);
  // Tall one-box body.
  for (let x = 0; x <= 8; x++) {
    for (let y = 1; y <= 2; y++) {
      for (const z of [0, 2]) {
        const bumper = x === 0 || x === 8;
        v.set(x, y, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(y === 1 ? bodyDark : body, x, y, z, 0.04));
      }
    }
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 2, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steelDark : tone(bodyDark, 0, 2, z, 0.04));
    v.set(8, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
  }
  // Sliding door track and window band.
  for (let x = 1; x <= 6; x++) {
    for (const z of [0, 2]) {
      if (x === 3) v.set(x, 3, z, 'paint', tone(bodyDark, x, 3, z, 0.04));
      else glass(v, x, 3, z, (x + z) % 2 === 0 ? C.glassBlue : C.glassTeal);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 0, 3, z, C.glassDark);
    glass(v, 7, 3, z, C.glassLight);
    glass(v, 8, 3, z, C.glassLight);
  }
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      const rail = (x === 2 || x === 5) && (z === 0 || z === 2);
      v.set(x, 4, z, rail ? 'steel' : 'paint', rail ? C.steelDark : tone(body, x, 4, z, 0.04));
    }
  }
  // Rear spoiler lip and sliding door handle.
  for (let z = 0; z <= 2; z++) v.set(0, 4, z, 'paint', tone(bodyDark, 0, 4, z, 0.04));
  v.set(4, 2, 0, 'steel', C.steel);
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  v.set(8, 1, 1, 'steel', C.steelDark);
  return finalize('minivan', 'Minivan', 'vehicle', 'A tall silver-blue minivan with sliding doors, roof rails and a wide glass band.', 0.54, v.cells());
}

function panelVan(): Blueprint {
  const v = new Vox();
  const body = '#e8e3d8';
  const trim = '#56708a';
  wheels(v, [1, 7]);
  // High solid cargo box with a short cab nose.
  for (let x = 0; x <= 8; x++) {
    for (let y = 1; y <= 4; y++) {
      for (const z of [0, 2]) {
        if (x === 8 && y >= 3) continue;
        const bumper = x === 0 && y <= 2;
        v.set(x, y, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(y === 1 ? trim : body, x, y, z, 0.035));
      }
    }
  }
  // Roof cap and cab roof.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 8 && z !== 1) continue;
      v.set(x, 5, z, 'paint', tone(trim, x, 5, z, 0.04));
    }
  }
  // Cab side windows and windscreen, blank cargo sides.
  for (const z of [0, 2]) {
    glass(v, 7, 3, z, C.glassBlue);
    glass(v, 7, 4, z, C.glassBlue);
    v.set(3, 2, z, 'paint', tone(trim, 3, 2, z, 0.04));
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 8, 1, z, C.glassWarm);
    glass(v, 8, 2, z, C.glassWarm);
  }
  v.set(8, 3, 1, 'glass', C.glassLight);
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Rear doors with handles and lights.
  for (let z = 0; z <= 2; z++) v.set(0, 3, z, 'paint', tone(body, 0, 3, z, 0.03));
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  v.set(1, 2, 0, 'steel', C.steel);
  v.set(1, 2, 2, 'steel', C.steel);
  // Roof vent.
  v.set(4, 6, 1, 'steel', C.steel);
  return finalize('panel-van', 'Panel Van', 'vehicle', 'A tall white cargo van with blank side panels, twin rear doors and a roof vent.', 0.54, v.cells());
}

function utilityTruck(): Blueprint {
  const v = new Vox();
  const body = '#e58a2f';
  const dark = '#3a4248';
  wheels(v, [1, 7]);
  // Chassis rail and open cargo bed.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 4; x++) {
    for (const z of [0, 2]) {
      v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
      v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.05));
    }
    v.set(x, 2, 1, 'steel', tone(C.steelDark, x, 2, 1, 0.04));
  }
  // Tailgate and tool boxes in the bed.
  for (let z = 0; z <= 2; z++) v.set(0, 2, z, 'paint', tone(body, 0, 2, z, 0.05));
  box(v, 1, 2, 2, 3, 0, 2, 'paint', dark);
  v.set(1, 4, 0, 'steel', C.steel);
  v.set(1, 4, 2, 'steel', C.steel);
  // Cab with roof and glass.
  box(v, 5, 8, 2, 4, 0, 2, 'paint', body);
  for (const z of [0, 2]) {
    glass(v, 6, 3, z, C.glassBlue);
    glass(v, 7, 3, z, C.glassBlue);
    v.set(5, 3, z, 'paint', tone(body, 5, 3, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 8, 3, z, C.glassLight);
    glass(v, 8, 2, z, C.glassWarm);
  }
  // Ladder rack over the bed and cab.
  for (const x of [1, 4, 7]) {
    for (const z of [0, 2]) {
      v.set(x, 5, z, 'steel', C.steel);
      v.set(x, 4, z, 'steel', C.steelDark);
    }
  }
  for (let x = 1; x <= 7; x++) {
    v.set(x, 5, 0, 'steel', tone(C.steel, x, 5, 0, 0.04));
    v.set(x, 5, 2, 'steel', tone(C.steel, x, 5, 2, 0.04));
  }
  // Front bumper, grille and lights.
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', C.steelDark);
  v.set(9, 2, 1, 'steel', C.steel);
  v.set(9, 2, 0, 'glass', C.glassWarm);
  v.set(9, 2, 2, 'glass', C.glassWarm);
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  return finalize('utility-truck', 'Utility Truck', 'vehicle', 'An orange work truck with an open bed, tool boxes and a long ladder rack.', 0.54, v.cells());
}

function jeep(): Blueprint {
  const v = new Vox();
  const body = '#4c6b3f';
  const dark = '#2f3a2c';
  wheels(v, [1, 6]);
  // Chunky tyres and wheel arches.
  for (const x of [1, 6]) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'rubber', '#1c2024');
      v.set(x, 2, z, 'dark', tone(dark, x, 2, z, 0.05));
    }
  }
  // Flat body tub with cut-out doors.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      const cut = x >= 2 && x <= 4;
      v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
      if (!cut) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
    v.set(x, 1, 1, 'steel', C.steelDark);
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 2, z, 'paint', tone(body, 0, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(body, 7, 2, z, 0.05));
  }
  // Seats, dashboard and raked windscreen.
  for (const x of [2, 4]) {
    v.set(x, 2, 0, 'paint', dark);
    v.set(x, 2, 1, 'paint', dark);
    v.set(x, 2, 2, 'paint', dark);
    v.set(x, 3, 1, 'paint', dark);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 5, 3, z, C.glassLight);
    glass(v, 5, 4, z, C.glassLight);
  }
  v.set(5, 2, 1, 'dark', C.charcoal);
  // Roll bar and spare wheel on the tailgate.
  for (const z of [0, 2]) {
    v.set(1, 3, z, 'steel', C.steelDark);
    v.set(1, 4, z, 'steel', C.steelDark);
    v.set(2, 4, z, 'steel', C.steelDark);
    v.set(3, 4, z, 'steel', C.steelDark);
  }
  v.set(1, 4, 1, 'steel', C.steelDark);
  v.set(0, 3, 1, 'rubber', '#1c2024');
  v.set(0, 4, 1, 'rubber', '#1c2024');
  // Round headlights and front bumper.
  v.set(7, 2, 0, 'glass', C.glassWarm);
  v.set(7, 2, 2, 'glass', C.glassWarm);
  v.set(7, 1, 0, 'steel', C.steelDark);
  v.set(7, 1, 2, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', C.steelDark);
  return finalize('jeep', 'Off-Road Jeep', 'vehicle', 'A boxy army-green off-roader with chunky tyres, an open cabin, roll bar and spare wheel.', 0.54, v.cells());
}

function buggy(): Blueprint {
  const v = new Vox();
  const frame = '#e05a2b';
  const dark = '#2b3036';
  wheels(v, [1, 6]);
  for (const z of [0, 2]) {
    v.set(1, 1, z, 'rubber', '#1c2024');
    v.set(6, 1, z, 'rubber', '#1c2024');
  }
  // Low floor pan and pointed nose.
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 7 && z !== 1) continue;
      v.set(x, 1, z, 'paint', tone(frame, x, 1, z, 0.05));
    }
  }
  v.set(7, 2, 1, 'paint', tone(frame, 7, 2, 1, 0.05));
  // Exposed engine block at the rear.
  box(v, 0, 1, 2, 3, 0, 2, 'steel', C.steelDark);
  v.set(0, 4, 1, 'steel', C.steel);
  v.set(1, 4, 1, 'steel', C.steel);
  for (const z of [0, 2]) v.set(0, 4, z, 'steel', C.steelDark);
  // Bucket seats.
  for (const x of [2, 4]) {
    v.set(x, 2, 0, 'paint', dark);
    v.set(x, 2, 1, 'paint', dark);
    v.set(x, 2, 2, 'paint', dark);
    v.set(x, 3, 1, 'paint', dark);
  }
  // Roll cage tubes.
  for (const z of [0, 2]) {
    v.set(2, 3, z, 'steel', C.steel);
    v.set(2, 4, z, 'steel', C.steel);
    v.set(3, 4, z, 'steel', C.steel);
    v.set(4, 4, z, 'steel', C.steel);
    v.set(5, 3, z, 'steel', C.steel);
  }
  v.set(2, 4, 1, 'steel', C.steel);
  v.set(4, 4, 1, 'steel', C.steel);
  // Steering wheel and front lights.
  v.set(5, 3, 1, 'dark', C.charcoal);
  v.set(6, 2, 0, 'glass', C.glassWarm);
  v.set(6, 2, 2, 'glass', C.glassWarm);
  return finalize('buggy', 'Dune Buggy', 'vehicle', 'A bright orange dune buggy with an exposed engine, roll cage and open bucket seats.', 0.54, v.cells());
}

function atv(): Blueprint {
  const v = new Vox();
  const body = '#c8372d';
  const dark = '#2b3036';
  wheels(v, [0, 3]);
  // Fat tyres and fenders.
  for (const x of [0, 3]) {
    for (const z of [0, 2]) {
      v.set(x, 1, z, 'rubber', '#1c2024');
      v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
  }
  // Low body and front rack.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
      if (x >= 1 && x <= 3) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
  }
  // Long seat and rear rack.
  for (let x = 0; x <= 2; x++) v.set(x, 3, 1, 'paint', dark);
  v.set(0, 3, 0, 'steel', C.steelDark);
  v.set(0, 3, 2, 'steel', C.steelDark);
  v.set(0, 4, 0, 'steel', C.steel);
  v.set(0, 4, 2, 'steel', C.steel);
  // Handlebars, headlight and front bumper.
  v.set(3, 3, 1, 'steel', C.steelDark);
  v.set(3, 4, 1, 'steel', C.steelDark);
  v.set(3, 4, 0, 'dark', C.charcoal);
  v.set(3, 4, 2, 'dark', C.charcoal);
  v.set(4, 2, 1, 'glass', C.glassWarm);
  v.set(4, 1, 0, 'steel', C.steelDark);
  v.set(4, 1, 2, 'steel', C.steelDark);
  v.set(4, 1, 1, 'steel', C.steelDark);
  return finalize('atv', 'ATV', 'vehicle', 'A red four-wheel quad bike with fat tyres, a long seat, racks and wide handlebars.', 0.52, v.cells());
}

function snowmobile(): Blueprint {
  const v = new Vox();
  const body = '#2f7fa8';
  const dark = '#2b3036';
  // Rear track and front skis.
  for (let x = 0; x <= 2; x++) {
    for (const z of [0, 1, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
  for (const z of [0, 2]) {
    v.set(4, 0, z, 'steel', C.steelDark);
    v.set(5, 0, z, 'steel', C.steelDark);
    v.set(5, 1, z, 'steel', C.steelDark);
  }
  // Wedge body and nose.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 5 && z !== 1) continue;
      v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
      if (x >= 1 && x <= 4) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
  }
  // Seat, handlebars and windscreen.
  for (let x = 0; x <= 2; x++) v.set(x, 3, 1, 'paint', dark);
  v.set(3, 3, 1, 'steel', C.steelDark);
  v.set(3, 4, 0, 'dark', C.charcoal);
  v.set(3, 4, 2, 'dark', C.charcoal);
  v.set(3, 4, 1, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) glass(v, 4, 3, z, C.glassLight);
  // Headlight and rear grab bar.
  v.set(5, 2, 1, 'glass', C.glassWarm);
  v.set(0, 3, 0, 'steel', C.steel);
  v.set(0, 3, 2, 'steel', C.steel);
  v.set(0, 4, 0, 'steel', C.steel);
  v.set(0, 4, 2, 'steel', C.steel);
  return finalize('snowmobile', 'Snowmobile', 'vehicle', 'A blue snowmobile with a rear rubber track, twin front skis and a small windscreen.', 0.52, v.cells());
}

function kart(): Blueprint {
  const v = new Vox();
  const frame = '#e23b2e';
  const dark = '#262b30';
  wheels(v, [0, 3]);
  // Low tube frame and side pods.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 4 && z !== 1) continue;
      v.set(x, 1, z, 'paint', tone(frame, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(1, 2, z, 'paint', tone(frame, 1, 2, z, 0.05));
    v.set(2, 2, z, 'paint', tone(frame, 2, 2, z, 0.05));
  }
  // Seat, engine and steering wheel.
  v.set(1, 2, 1, 'paint', dark);
  v.set(2, 2, 1, 'paint', dark);
  v.set(1, 3, 1, 'paint', dark);
  v.set(0, 2, 1, 'steel', C.steelDark);
  v.set(0, 3, 1, 'steel', C.steelDark);
  v.set(3, 2, 1, 'steel', C.steelDark);
  v.set(3, 3, 1, 'dark', C.charcoal);
  // Rear bumper, exhaust and number plate.
  for (let z = 0; z <= 2; z++) v.set(0, 1, z, 'steel', C.steelDark);
  v.set(0, 2, 0, 'steel', C.steel);
  v.set(4, 1, 1, 'steel', C.steelDark);
  v.set(4, 2, 1, 'glass', C.glassWarm);
  return finalize('kart', 'Go-Kart', 'vehicle', 'A tiny red go-kart with a tube frame, bucket seat, exposed engine and fat slick tyres.', 0.52, v.cells());
}

function motorScooter(): Blueprint {
  const v = new Vox();
  const body = '#5bb6a8';
  const cream = '#f1e8d2';
  const dark = '#2b3036';
  // Two wheels on the centre line.
  v.set(0, 0, 1, 'rubber', '#1c2024');
  v.set(3, 0, 1, 'rubber', '#1c2024');
  // Step-through floor and rear engine cowl.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 4 && z !== 1) continue;
      v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
    }
  }
  box(v, 0, 1, 2, 2, 0, 2, 'paint', body);
  for (let x = 0; x <= 1; x++) v.set(x, 3, 1, 'paint', dark);
  // Front leg shield, headlight and handlebars.
  for (let y = 2; y <= 3; y++) {
    for (let z = 0; z <= 2; z++) v.set(3, y, z, 'paint', tone(cream, 3, y, z, 0.04));
  }
  v.set(3, 2, 1, 'glass', C.glassWarm);
  v.set(3, 4, 1, 'steel', C.steelDark);
  v.set(3, 4, 0, 'dark', C.charcoal);
  v.set(3, 4, 2, 'dark', C.charcoal);
  // Rear light, mirror and stand.
  v.set(0, 2, 1, 'glass', '#c8372d');
  v.set(3, 5, 0, 'steel', C.steel);
  v.set(2, 0, 0, 'steel', C.steelDark);
  v.set(2, 0, 2, 'steel', C.steelDark);
  return finalize('motor-scooter', 'Motor Scooter', 'vehicle', 'A mint step-through scooter with a cream leg shield, round headlight and mirror.', 0.52, v.cells());
}

function moped(): Blueprint {
  const v = new Vox();
  const body = '#e86a9a';
  const dark = '#2b3036';
  // Narrow wheels on the centre line.
  v.set(0, 0, 1, 'rubber', '#1c2024');
  v.set(4, 0, 1, 'rubber', '#1c2024');
  // Light frame with a step-through gap.
  for (let x = 0; x <= 4; x++) {
    v.set(x, 1, 1, 'paint', tone(body, x, 1, 1, 0.05));
    v.set(x, 1, 0, 'steel', C.steelDark);
    v.set(x, 1, 2, 'steel', C.steelDark);
  }
  // Fuel tank, engine and long saddle seat.
  box(v, 1, 2, 2, 2, 0, 2, 'paint', body);
  v.set(0, 2, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 2; x++) v.set(x, 3, 1, 'paint', dark);
  v.set(1, 2, 0, 'steel', C.steelDark);
  v.set(1, 2, 2, 'steel', C.steelDark);
  // Front fork, handlebars, headlight and rear rack.
  v.set(4, 1, 1, 'steel', C.steelDark);
  v.set(4, 2, 1, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) v.set(3, 2, z, 'paint', tone(body, 3, 2, z, 0.05));
  v.set(4, 3, 1, 'steel', C.steelDark);
  v.set(4, 4, 0, 'dark', C.charcoal);
  v.set(4, 4, 2, 'dark', C.charcoal);
  v.set(4, 4, 1, 'steel', C.steelDark);
  v.set(4, 2, 1, 'glass', C.glassWarm);
  v.set(0, 2, 1, 'glass', '#c8372d');
  v.set(0, 3, 0, 'steel', C.steel);
  v.set(0, 3, 2, 'steel', C.steel);
  return finalize('moped', 'Moped', 'vehicle', 'A small pink moped with a step-through frame, fuel tank, long saddle and chrome bars.', 0.52, v.cells());
}

function cargoTrike(): Blueprint {
  const v = new Vox();
  const frame = '#3f6f9e';
  const boxCol = '#e0a33a';
  const dark = '#2b3036';
  // Two rear wheels and one front wheel.
  v.set(0, 0, 0, 'rubber', '#1c2024');
  v.set(0, 0, 2, 'rubber', '#1c2024');
  v.set(5, 0, 1, 'rubber', '#1c2024');
  // Rear cargo box with a lid.
  box(v, 0, 2, 1, 3, 0, 2, 'paint', boxCol);
  for (let z = 0; z <= 2; z++) v.set(1, 4, z, 'paint', tone(frame, 1, 4, z, 0.05));
  v.set(1, 4, 1, 'steel', C.steel);
  // Frame, saddle and crank.
  for (let x = 2; x <= 5; x++) v.set(x, 1, 1, 'paint', tone(frame, x, 1, 1, 0.05));
  v.set(2, 2, 1, 'paint', dark);
  v.set(3, 2, 1, 'paint', dark);
  v.set(3, 3, 1, 'paint', dark);
  v.set(4, 2, 0, 'paint', tone(frame, 4, 2, 0, 0.05));
  v.set(4, 2, 2, 'paint', tone(frame, 4, 2, 2, 0.05));
  // Front fork, handlebars, headlight and basket.
  v.set(5, 1, 1, 'steel', C.steelDark);
  v.set(5, 2, 1, 'steel', C.steelDark);
  v.set(5, 3, 1, 'steel', C.steelDark);
  v.set(5, 4, 0, 'dark', C.charcoal);
  v.set(5, 4, 2, 'dark', C.charcoal);
  v.set(5, 4, 1, 'steel', C.steelDark);
  v.set(5, 2, 1, 'glass', C.glassWarm);
  v.set(4, 3, 0, 'steel', C.steel);
  v.set(4, 3, 2, 'steel', C.steel);
  return finalize('cargo-trike', 'Cargo Trike', 'vehicle', 'A blue cargo trike with a big yellow lockable box, two rear wheels and a front basket.', 0.54, v.cells());
}

function rickshaw(): Blueprint {
  const v = new Vox();
  const body = '#8a3f2f';
  const gold = '#e6b24a';
  const fabric = '#c8372d';
  // Big rear wheels, small front wheel.
  for (const z of [0, 2]) {
    v.set(1, 0, z, 'rubber', '#1c2024');
    v.set(1, 1, z, 'rubber', '#1c2024');
    v.set(1, 2, z, 'steel', C.steelDark);
  }
  v.set(5, 0, 1, 'rubber', '#1c2024');
  // Carriage body with a cushioned bench.
  box(v, 0, 3, 1, 2, 0, 2, 'paint', body);
  for (let x = 0; x <= 2; x++) v.set(x, 3, 1, 'paint', fabric);
  for (let z of [0, 2]) v.set(1, 3, z, 'paint', tone(gold, 1, 3, z, 0.04));
  // Footrest and pull shafts.
  for (const z of [0, 2]) {
    v.set(4, 1, z, 'paint', tone(gold, 4, 1, z, 0.04));
    v.set(5, 2, z, 'paint', tone(gold, 5, 2, z, 0.04));
    v.set(5, 3, z, 'steel', C.steelDark);
  }
  v.set(5, 4, 0, 'paint', tone(gold, 5, 4, 0, 0.04));
  v.set(5, 4, 2, 'paint', tone(gold, 5, 4, 2, 0.04));
  // Canopy poles, fringed roof and rear curtain.
  for (const z of [0, 2]) {
    for (let y = 3; y <= 4; y++) v.set(0, y, z, 'steel', C.steelDark);
    for (let y = 3; y <= 4; y++) v.set(3, y, z, 'steel', C.steelDark);
  }
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(fabric, x, 5, z, 0.05));
  }
  for (let x = 0; x <= 3; x++) v.set(x, 4, 0, 'paint', tone(gold, x, 4, 0, 0.04));
  for (let x = 0; x <= 3; x++) v.set(x, 4, 2, 'paint', tone(gold, x, 4, 2, 0.04));
  v.set(0, 4, 1, 'paint', fabric);
  // Lantern at the front.
  v.set(5, 2, 1, 'glass', C.glassWarm);
  return finalize('rickshaw', 'Rickshaw', 'vehicle', 'A maroon and gold cycle rickshaw with big spoked wheels, a bench seat and a fringed canopy.', 0.54, v.cells());
}

function tukTuk(): Blueprint {
  const v = new Vox();
  const body = '#2f8f6f';
  const roof = '#d6452f';
  const trim = '#f0c341';
  // One front wheel, two rear wheels.
  v.set(5, 0, 1, 'rubber', '#1c2024');
  for (const z of [0, 2]) v.set(1, 0, z, 'rubber', '#1c2024');
  // Rounded three-wheel body.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 1 && z === 2) continue;
      v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
      if (x >= 1 && x <= 3) v.set(x, 2, z, 'paint', tone((x + z) % 2 === 0 ? body : trim, x, 2, z, 0.05));
    }
  }
  // Driver bench and open passenger seat.
  for (let x = 2; x <= 3; x++) v.set(x, 3, 1, 'paint', '#3a2f2a');
  v.set(2, 3, 0, 'paint', tone(trim, 2, 3, 0, 0.05));
  v.set(2, 3, 2, 'paint', tone(trim, 2, 3, 2, 0.05));
  for (let x = 0; x <= 1; x++) v.set(x, 3, 1, 'paint', '#3a2f2a');
  // Windscreen, steering bar and headlight.
  for (let z = 0; z <= 2; z++) glass(v, 4, 3, z, C.glassLight);
  for (let z = 0; z <= 2; z++) glass(v, 4, 2, z, C.glassBlue);
  v.set(4, 3, 1, 'steel', C.steelDark);
  v.set(5, 1, 1, 'steel', C.steelDark);
  v.set(5, 2, 1, 'glass', C.glassWarm);
  // Roof canopy on four poles with a luggage rack.
  for (const x of [0, 4]) for (const z of [0, 2]) v.set(x, 4, z, 'steel', C.steelDark);
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(roof, x, 5, z, 0.05));
  }
  v.set(2, 6, 1, 'steel', C.steelDark);
  v.set(1, 6, 1, 'paint', '#3a2f2a');
  v.set(3, 6, 1, 'paint', '#3a2f2a');
  // Rear bumper and tail lights.
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  v.set(0, 1, 1, 'steel', C.steelDark);
  return finalize('tuk-tuk', 'Tuk-Tuk', 'vehicle', 'A green and yellow three-wheeled auto rickshaw with a red roof, open sides and luggage rack.', 0.54, v.cells());
}

function hearse(): Blueprint {
  const v = new Vox();
  const body = '#1f2429';
  const trim = '#8f99a1';
  wheels(v, [1, 7]);
  // Long black body with a chrome beltline.
  for (let x = 0; x <= 9; x++) {
    for (let z of [0, 2]) {
      const bumper = x === 0 || x === 9;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(body, x, 1, z, 0.04));
      v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.04));
    }
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 1, z, 'steel', C.steelDark);
    v.set(9, 1, z, 'steel', C.steelDark);
    v.set(9, 2, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steelDark : tone(body, 9, 2, z, 0.04));
  }
  // Tall glasshouse with carved pillars and a raised roof.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) {
      const pillar = x === 1 || x === 3 || x === 6 || x === 8;
      if (pillar) v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.04));
      else glass(v, x, 3, z, x >= 6 ? C.glassTeal : C.glassDark);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 1, 3, z, C.glassDark);
    glass(v, 8, 3, z, C.glassLight);
  }
  for (let x = 1; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(body, x, 4, z, 0.04));
  }
  // Raised coffin deck on the roof with chrome landau bars.
  for (let x = 2; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 5, z, 'paint', tone(x >= 3 && x <= 5 ? '#3a2a3f' : body, x, 5, z, 0.04));
    }
  }
  for (const x of [2, 6]) for (const z of [0, 2]) v.set(x, 5, z, 'steel', trim);
  for (let x = 2; x <= 6; x++) {
    v.set(x, 5, 0, 'steel', tone(trim, x, 5, 0, 0.04));
    v.set(x, 5, 2, 'steel', tone(trim, x, 5, 2, 0.04));
  }
  // Rear door glass, tail lights and chrome bumper.
  v.set(0, 2, 1, 'paint', tone(body, 0, 2, 1, 0.04));
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  for (let x = 8; x <= 9; x++) v.set(x, 2, 1, 'steel', trim);
  // Purple curtain edge inside the rear glass.
  v.set(1, 3, 0, 'paint', '#5b3b6b');
  v.set(1, 3, 2, 'paint', '#5b3b6b');
  return finalize('hearse', 'Hearse', 'vehicle', 'A long black hearse with a raised coffin deck, chrome landau bars and dark rear curtains.', 0.54, v.cells());
}

function stretchSuv(): Blueprint {
  const v = new Vox();
  const body = '#f0ece2';
  const dark = '#262b30';
  const chrome = '#b9c2c9';
  wheels(v, [1, 4, 7]);
  // Long body with three axles.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 9;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(body, x, 1, z, 0.04));
      v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.04));
    }
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 1, z, 'steel', C.steelDark);
    v.set(0, 2, z, z === 1 ? 'steel' : 'paint', z === 1 ? C.steelDark : tone(body, 0, 2, z, 0.04));
    v.set(9, 1, z, 'steel', C.steelDark);
    v.set(9, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
  }
  // Dark window band with chrome pillars and tinted glass.
  for (let x = 1; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 1 || x === 4 || x === 7 || x === 8) v.set(x, 3, z, 'paint', tone(x === 8 ? body : dark, x, 3, z, 0.04));
      else glass(v, x, 3, z, C.glassDark);
    }
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 1, 3, z, C.glassDark);
    glass(v, 8, 3, z, C.glassLight);
  }
  // Roof with a long sunroof strip and chrome rails.
  for (let x = 1; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x >= 2 && x <= 6 && z === 1) glass(v, x, 4, 1, C.glassDark);
      else v.set(x, 4, z, 'paint', tone(body, x, 4, z, 0.04));
    }
  }
  for (const z of [0, 2]) {
    for (let x = 2; x <= 7; x += 5) v.set(x, 5, z, 'steel', chrome);
  }
  // Long chrome side trim and tail lights.
  for (let x = 1; x <= 7; x++) {
    v.set(x, 1, 0, 'steel', tone(chrome, x, 1, 0, 0.04));
    v.set(x, 1, 2, 'steel', tone(chrome, x, 1, 2, 0.04));
  }
  v.set(0, 2, 0, 'glass', '#c8372d');
  v.set(0, 2, 2, 'glass', '#c8372d');
  return finalize('stretch-suv', 'Stretch SUV', 'vehicle', 'A long pearl-white stretch SUV with three axles, dark privacy glass and chrome trim.', 0.54, v.cells());
}

function monsterTruck(): Blueprint {
  const v = new Vox();
  const body = '#7a3fb5';
  const flame = '#f2a83a';
  // Huge tyres, two blocks tall on each side.
  for (const x of [1, 6]) {
    for (const z of [0, 2]) {
      v.set(x, 0, z, 'rubber', '#1c2024');
      v.set(x, 1, z, 'rubber', '#1c2024');
      v.set(x, 2, z, 'steel', C.steel);
    }
  }
  // Raised chassis and axles.
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'steel', C.steelDark);
  }
  // Pickup body lifted high above the wheels.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.05));
      v.set(x, 4, z, 'paint', tone(x <= 2 ? flame : body, x, 4, z, 0.05));
    }
  }
  for (let z = 0; z <= 2; z++) {
    v.set(0, 3, z, 'paint', tone(body, 0, 3, z, 0.05));
    v.set(0, 4, z, 'paint', tone(flame, 0, 4, z, 0.05));
    v.set(7, 3, z, 'paint', tone(body, 7, 3, z, 0.05));
    v.set(7, 4, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
  }
  // Open bed floor and cab.
  box(v, 0, 2, 3, 3, 1, 1, 'steel', C.steelDark);
  box(v, 3, 5, 5, 5, 0, 2, 'paint', body);
  for (const z of [0, 2]) {
    glass(v, 3, 5, z, C.glassDark);
    glass(v, 4, 5, z, C.glassTeal);
    glass(v, 5, 5, z, C.glassLight);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 3, 5, z, C.glassDark);
    glass(v, 5, 5, z, C.glassLight);
  }
  // Roof, light bar and exhaust stacks.
  for (let x = 3; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 6, z, 'paint', tone(body, x, 6, z, 0.05));
  }
  for (const z of [0, 2]) v.set(5, 6, z, 'glass', C.glassWarm);
  v.set(4, 6, 1, 'paint', flame);
  for (const z of [0, 2]) {
    v.set(2, 5, z, 'steel', C.steelDark);
    v.set(2, 6, z, 'steel', C.steelDark);
    v.set(2, 7, z, 'steel', C.steel);
  }
  // Side steps and rear tail lights.
  for (const x of [3, 4, 5]) {
    for (const z of [0, 2]) v.set(x, 2, z, 'steel', C.steelDark);
  }
  for (const z of [0, 2]) v.set(0, 3, z, 'glass', '#c8372d');
  return finalize('monster-truck', 'Monster Truck', 'vehicle', 'A purple monster truck with huge tyres, a lifted pickup body, flame stripes and exhaust stacks.', 0.54, v.cells());
}

function tractor(): Blueprint {
  const v = new Vox();
  const body = '#2f8f3f';
  const yellow = '#f0c341';
  // Big rear wheels, small front wheels.
  for (const z of [0, 2]) {
    v.set(1, 0, z, 'rubber', '#1c2024');
    v.set(1, 1, z, 'rubber', '#1c2024');
    v.set(1, 2, z, 'paint', tone(yellow, 1, 2, z, 0.05));
    v.set(5, 0, z, 'rubber', '#1c2024');
    v.set(5, 1, z, 'steel', C.steelDark);
  }
  // Chassis, engine hood and front grille.
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', C.steelDark);
  }
  for (let x = 3; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
  }
  box(v, 3, 6, 3, 3, 0, 2, 'paint', body);
  for (let z = 0; z <= 2; z++) {
    v.set(6, 2, z, z === 1 ? 'steel' : 'glass', z === 1 ? C.steelDark : C.glassWarm);
    v.set(6, 1, z, 'steel', C.steelDark);
  }
  // Rear fenders and driver seat with canopy.
  for (const z of [0, 2]) {
    v.set(1, 3, z, 'paint', tone(yellow, 1, 3, z, 0.05));
    v.set(2, 2, z, 'paint', tone(body, 2, 2, z, 0.05));
    v.set(2, 3, z, 'steel', C.steelDark);
    v.set(2, 4, z, 'steel', C.steelDark);
    v.set(0, 4, z, 'steel', C.steelDark);
    v.set(1, 4, z, 'steel', C.steelDark);
  }
  v.set(1, 2, 1, 'paint', '#3a2f2a');
  v.set(1, 3, 1, 'paint', '#3a2f2a');
  v.set(0, 3, 1, 'paint', '#3a2f2a');
  for (let x = 0; x <= 2; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(yellow, x, 5, z, 0.05));
  }
  // Steering wheel and tall exhaust pipe.
  v.set(3, 3, 1, 'steel', C.steelDark);
  v.set(3, 4, 1, 'dark', C.charcoal);
  for (let y = 4; y <= 5; y++) v.set(5, y, 1, 'steel', C.steelDark);
  v.set(5, 6, 1, 'steel', C.steel);
  // Rear hitch and tail lights.
  v.set(0, 1, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  return finalize('tractor', 'Farm Tractor', 'vehicle', 'A green farm tractor with big yellow-hubbed rear wheels, a canopy roof and a tall exhaust pipe.', 0.54, v.cells());
}

function combineHarvester(): Blueprint {
  const v = new Vox();
  const body = '#d9a52f';
  const green = '#3f7b46';
  // Rear steering wheels and big front drive wheels.
  for (const z of [0, 2]) {
    v.set(1, 0, z, 'rubber', '#1c2024');
    v.set(6, 0, z, 'rubber', '#1c2024');
    v.set(7, 0, z, 'rubber', '#1c2024');
    v.set(6, 1, z, 'rubber', '#1c2024');
  }
  // Main body with a grain tank on top.
  for (let x = 0; x <= 6; x++) {
    for (let y = 1; y <= 3; y++) {
      for (const z of [0, 2]) v.set(x, y, z, 'paint', tone(y === 1 ? green : body, x, y, z, 0.05));
    }
  }
  box(v, 0, 1, 1, 3, 0, 2, 'paint', body);
  box(v, 1, 4, 4, 4, 0, 2, 'paint', green);
  for (let x = 1; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(green, x, 5, z, 0.05));
  }
  // High glass cab at the front of the body.
  box(v, 4, 6, 4, 4, 0, 2, 'paint', body);
  for (let x = 4; x <= 6; x++) {
    for (const z of [0, 2]) glass(v, x, 5, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 4, 5, z, C.glassDark);
    glass(v, 6, 5, z, C.glassLight);
  }
  for (let x = 4; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 6, z, 'paint', tone(body, x, 6, z, 0.05));
  }
  v.set(5, 7, 1, 'glass', C.glassWarm);
  // Feeder house and wide cutting header at the nose.
  for (let x = 7; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(green, x, 2, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, 'steel', C.steel);
  for (let x = 7; x <= 9; x++) v.set(x, 2, 0, 'steel', C.steel);
  for (let x = 7; x <= 9; x++) v.set(x, 2, 2, 'steel', C.steel);
  v.set(8, 3, 0, 'steel', C.steelDark);
  v.set(8, 3, 2, 'steel', C.steelDark);
  v.set(8, 3, 1, 'steel', C.steelDark);
  // Reel tines, unloading auger and ladders.
  for (const x of [8, 7]) {
    v.set(x, 3, 0, 'paint', tone(body, x, 3, 0, 0.05));
    v.set(x, 3, 2, 'paint', tone(body, x, 3, 2, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(0, 4, z, 'steel', C.steelDark);
  v.set(0, 5, 0, 'steel', C.steelDark);
  v.set(0, 5, 2, 'steel', C.steelDark);
  for (const y of [2, 3]) v.set(3, y, 0, 'steel', C.steelDark);
  // Tail lights and warning beacon.
  for (const z of [0, 2]) v.set(0, 2, z, 'glass', '#c8372d');
  v.set(5, 7, 1, 'glass', C.glassWarm);
  return finalize('combine-harvester', 'Combine Harvester', 'vehicle', 'A big yellow combine with a green grain tank, high glass cab and a wide cutting header with reel.', 0.54, v.cells());
}

function bulldozer(): Blueprint {
  const v = new Vox();
  const body = '#e0a72f';
  const dark = '#2b3036';
  // Rubber tracks and steel track frames.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      v.set(x, 0, z, 'rubber', '#1c2024');
      if (x >= 1 && x <= 6) v.set(x, 1, z, 'steel', C.steelDark);
    }
  }
  for (const x of [0, 7]) for (const z of [0, 2]) v.set(x, 1, z, 'rubber', '#1c2024');
  // Hull, engine deck and exhaust.
  for (let x = 1; x <= 6; x++) {
    for (let y = 2; y <= 3; y++) {
      for (let z = 0; z <= 2; z++) v.set(x, y, z, 'paint', tone(body, x, y, z, 0.05));
    }
  }
  v.set(5, 4, 1, 'steel', C.steelDark);
  v.set(5, 5, 1, 'steel', C.steelDark);
  v.set(5, 6, 1, 'steel', C.steel);
  // Cab with glass and a roof.
  for (let x = 2; x <= 4; x++) {
    for (const z of [0, 2]) glass(v, x, 4, z, C.glassBlue);
  }
  box(v, 2, 4, 4, 4, 1, 1, 'paint', dark);
  for (let z = 0; z <= 2; z++) {
    glass(v, 2, 4, z, C.glassDark);
    glass(v, 4, 4, z, C.glassLight);
  }
  for (let x = 2; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(body, x, 5, z, 0.05));
  }
  // Front push arms and curved blade.
  for (const z of [0, 2]) {
    v.set(7, 2, z, 'steel', C.steelDark);
    v.set(7, 3, z, 'steel', C.steelDark);
  }
  for (let z = 0; z <= 2; z++) {
    for (let y = 1; y <= 3; y++) v.set(8, y, z, 'steel', tone(C.steel, 8, y, z, 0.05));
  }
  v.set(8, 4, 0, 'steel', C.steelDark);
  v.set(8, 4, 2, 'steel', C.steelDark);
  v.set(8, 4, 1, 'steel', C.steel);
  // Rear ripper tooth and lights.
  v.set(0, 2, 1, 'steel', C.steelDark);
  v.set(0, 3, 1, 'steel', C.steelDark);
  v.set(8, 4, 1, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(1, 3, z, 'glass', '#c8372d');
  return finalize('bulldozer', 'Bulldozer', 'vehicle', 'A yellow tracked bulldozer with a wide steel blade, glass cab and rear ripper tooth.', 0.54, v.cells());
}

function excavator(): Blueprint {
  const v = new Vox();
  const body = '#e58a2f';
  const dark = '#2b3036';
  // Crawler tracks with road wheels.
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) {
      v.set(x, 0, z, 'rubber', '#1c2024');
      v.set(x, 1, z, 'steel', C.steelDark);
    }
  }
  for (const x of [0, 6]) for (const z of [0, 2]) v.set(x, 1, z, 'rubber', '#1c2024');
  // Slew ring and upper house.
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'steel', C.steelDark);
  }
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 4 && z !== 0 && z !== 2) continue;
      v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.05));
    }
  }
  box(v, 0, 1, 2, 3, 0, 2, 'paint', dark);
  v.set(0, 2, 1, 'steel', C.steel);
  // Operator cab with glass.
  box(v, 3, 5, 4, 4, 0, 2, 'paint', body);
  for (const z of [0, 2]) {
    glass(v, 3, 4, z, C.glassBlue);
    glass(v, 4, 4, z, C.glassBlue);
    glass(v, 5, 4, z, C.glassLight);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 3, 4, z, C.glassDark);
    glass(v, 5, 4, z, C.glassLight);
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(body, x, 5, z, 0.05));
  }
  // Boom, stick and digging bucket.
  for (let x = 5; x <= 7; x++) {
    for (const z of [0, 2]) v.set(x, 5, z, 'paint', tone(body, x, 5, z, 0.05));
    v.set(x, 5, 1, 'steel', C.steelDark);
  }
  v.set(6, 6, 1, 'steel', C.steelDark);
  v.set(7, 6, 1, 'steel', C.steelDark);
  v.set(8, 5, 0, 'steel', C.steelDark);
  v.set(8, 5, 2, 'steel', C.steelDark);
  v.set(8, 4, 0, 'steel', C.steelDark);
  v.set(8, 4, 2, 'steel', C.steelDark);
  v.set(8, 3, 0, 'steel', C.steelDark);
  v.set(8, 3, 2, 'steel', C.steelDark);
  for (let z = 0; z <= 2; z++) for (let y = 1; y <= 2; y++) v.set(8, y, z, 'steel', tone(C.steel, 8, y, z, 0.05));
  v.set(8, 3, 1, 'steel', C.steelDark);
  v.set(7, 3, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'steel', C.steelDark);
  // Exhaust, beacon and tail light.
  v.set(2, 4, 1, 'steel', C.steelDark);
  v.set(2, 5, 1, 'steel', C.steelDark);
  v.set(4, 6, 1, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(0, 3, z, 'glass', '#c8372d');
  return finalize('excavator', 'Excavator', 'vehicle', 'An orange tracked excavator with a glass cab, counterweight, long boom and steel digging bucket.', 0.54, v.cells());
}

function backhoeLoader(): Blueprint {
  const v = new Vox();
  const body = '#f0b429';
  const dark = '#2b3036';
  wheels(v, [1, 5]);
  for (const x of [1, 5]) for (const z of [0, 2]) v.set(x, 1, z, 'rubber', '#1c2024');
  // Chassis and full-width body.
  for (let x = 1; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'steel', C.steelDark);
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
  }
  box(v, 6, 7, 2, 2, 0, 2, 'paint', body);
  for (let z = 0; z <= 2; z++) {
    v.set(8, 2, z, 'steel', C.steelDark);
    v.set(8, 1, z, z === 1 ? 'steel' : 'steel', C.steelDark);
  }
  // Front loader arms and raised bucket.
  for (const z of [0, 2]) {
    v.set(6, 3, z, 'paint', tone(body, 6, 3, z, 0.05));
    v.set(7, 3, z, 'paint', tone(body, 7, 3, z, 0.05));
    v.set(8, 3, z, 'steel', C.steelDark);
  }
  for (let z = 0; z <= 2; z++) {
    for (let y = 2; y <= 3; y++) v.set(8, y, z, 'steel', tone(C.steel, 8, y, z, 0.05));
  }
  for (let x = 8; x <= 8; x++) v.set(x, 1, 0, 'steel', C.steel);
  for (let x = 8; x <= 8; x++) v.set(x, 1, 2, 'steel', C.steel);
  // Glass cab with a roof.
  for (let x = 3; x <= 5; x++) {
    for (const z of [0, 2]) glass(v, x, 3, z, C.glassBlue);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 3, 3, z, C.glassDark);
    glass(v, 5, 3, z, C.glassLight);
  }
  box(v, 3, 5, 3, 3, 1, 1, 'paint', dark);
  for (let x = 3; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(body, x, 4, z, 0.05));
  }
  // Rear backhoe boom, stick and bucket.
  for (let y = 3; y <= 4; y++) {
    v.set(1, y, 1, 'paint', tone(body, 1, y, 1, 0.05));
    v.set(0, y, 1, 'paint', tone(body, 0, y, 1, 0.05));
  }
  v.set(1, 4, 1, 'paint', tone(body, 1, 4, 1, 0.05));
  v.set(0, 5, 1, 'steel', C.steelDark);
  v.set(0, 4, 0, 'steel', C.steelDark);
  v.set(0, 4, 2, 'steel', C.steelDark);
  v.set(0, 3, 0, 'paint', tone(body, 0, 3, 0, 0.05));
  v.set(0, 3, 2, 'paint', tone(body, 0, 3, 2, 0.05));
  v.set(0, 2, 0, 'steel', C.steelDark);
  v.set(0, 2, 2, 'steel', C.steelDark);
  v.set(0, 1, 0, 'steel', C.steel);
  v.set(0, 1, 1, 'steel', C.steel);
  v.set(0, 1, 2, 'steel', C.steel);
  // Beacon, headlights and tail lights.
  v.set(4, 5, 1, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(7, 3, z, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(1, 3, z, 'glass', '#c8372d');
  return finalize('backhoe-loader', 'Backhoe Loader', 'vehicle', 'A yellow backhoe loader with a front loader bucket, rear digging arm and glass cab.', 0.54, v.cells());
}

function roadRoller(): Blueprint {
  const v = new Vox();
  const body = '#e6b52e';
  const dark = '#2b3036';
  wheels(v, [1, 0]);
  // Rear wheels plus rear axle frame.
  for (const z of [0, 2]) {
    v.set(1, 1, z, 'rubber', '#1c2024');
  }
  for (const x of [0, 1, 2]) v.set(x, 1, 1, 'steel', C.steelDark);
  // Big steel compaction drum at the nose.
  for (let z = 0; z <= 2; z++) {
    for (let y = 1; y <= 2; y++) v.set(6, y, z, 'steel', tone(C.steel, 6, y, z, 0.05));
    v.set(7, 1, z, 'steel', tone(C.steelDark, 7, 1, z, 0.05));
  }
  v.set(6, 1, 1, 'steel', C.steelDark);
  v.set(6, 2, 1, 'steel', C.steelDark);
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'steel', C.steelDark);
    v.set(6, 3, z, 'steel', C.steelDark);
  }
  // Body and engine deck.
  for (let x = 0; x <= 5; x++) {
    for (let z of [0, 2]) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
  }
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 4 && z === 1) continue;
      v.set(x, 3, z, 'paint', tone(body, x, 3, z, 0.05));
    }
  }
  // Glass cab with canopy roof.
  for (let x = 1; x <= 3; x++) {
    for (const z of [0, 2]) glass(v, x, 3, z, C.glassBlue);
  }
  for (let x = 1; x <= 3; x++) {
    for (const z of [0, 2]) glass(v, x, 4, z, C.glassTeal);
  }
  for (let z = 0; z <= 2; z++) {
    glass(v, 1, 3, z, C.glassDark);
    glass(v, 1, 4, z, C.glassDark);
    glass(v, 3, 3, z, C.glassLight);
    glass(v, 3, 4, z, C.glassLight);
  }
  box(v, 1, 3, 3, 4, 1, 1, 'paint', dark);
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(body, x, 5, z, 0.05));
  }
  // Exhaust stack, beacon, headlights and tail lights.
  v.set(4, 4, 1, 'steel', C.steelDark);
  v.set(4, 5, 1, 'steel', C.steel);
  v.set(2, 6, 1, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(5, 3, z, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(0, 3, z, 'glass', '#c8372d');
  return finalize('road-roller', 'Road Roller', 'vehicle', 'A yellow road roller with a wide steel drum, glass cab, canopy roof and exhaust stack.', 0.54, v.cells());
}

function forklift(): Blueprint {
  const v = new Vox();
  const body = '#f0a52f';
  const dark = '#2b3036';
  wheels(v, [0, 3]);
  // Counterweight and chassis.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'paint', tone(body, x, 1, z, 0.05));
  }
  box(v, 0, 1, 2, 2, 0, 2, 'paint', dark);
  for (let x = 0; x <= 2; x++) v.set(x, 2, 1, 'paint', tone(body, x, 2, 1, 0.05));
  // Seat and steering wheel.
  v.set(1, 2, 1, 'paint', dark);
  v.set(1, 3, 1, 'paint', dark);
  v.set(2, 2, 1, 'steel', C.steelDark);
  v.set(2, 3, 1, 'dark', C.charcoal);
  // Overhead guard frame and roof.
  for (const x of [0, 3]) {
    for (const z of [0, 2]) {
      v.set(x, 3, z, 'steel', C.steelDark);
      v.set(x, 4, z, 'steel', C.steelDark);
    }
  }
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(C.steelDark, x, 5, z, 0.05));
  }
  for (const x of [1, 2]) for (const z of [0, 2]) v.set(x, 5, z, 'paint', tone(body, x, 5, z, 0.05));
  for (let x = 0; x <= 3; x++) v.set(x, 5, 1, 'paint', tone(body, x, 5, 1, 0.05));
  // Mast, hydraulic cylinder, carriage and forks.
  for (let y = 1; y <= 5; y++) {
    for (const z of [0, 2]) v.set(4, y, z, 'steel', tone(C.steelDark, 4, y, z, 0.05));
    v.set(5, y, 1, 'steel', tone(C.steel, 5, y, 1, 0.05));
  }
  for (const z of [0, 2]) v.set(5, 3, z, 'steel', C.steelDark);
  for (let x = 5; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'steel', tone(C.steel, x, 1, z, 0.05));
  }
  v.set(5, 1, 1, 'steel', C.steelDark);
  // Beacon, headlights and tail lights.
  v.set(2, 6, 1, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(4, 4, z, 'glass', C.glassWarm);
  for (const z of [0, 2]) v.set(0, 1, z, 'glass', '#c8372d');
  v.set(0, 1, 1, 'steel', C.steelDark);
  return finalize('forklift', 'Forklift', 'vehicle', 'A yellow forklift with a tall steel mast, wide carriage forks, overhead guard and counterweight.', 0.54, v.cells());
}

export function vehiclesExtra2(): Blueprint[] {
  return [
    hotRod(),
    muscleCar(),
    convertible(),
    stationWagon(),
    minivan(),
    panelVan(),
    utilityTruck(),
    jeep(),
    buggy(),
    atv(),
    snowmobile(),
    kart(),
    motorScooter(),
    moped(),
    cargoTrike(),
    rickshaw(),
    tukTuk(),
    hearse(),
    stretchSuv(),
    monsterTruck(),
    tractor(),
    combineHarvester(),
    bulldozer(),
    excavator(),
    backhoeLoader(),
    roadRoller(),
    forklift(),
  ];
}

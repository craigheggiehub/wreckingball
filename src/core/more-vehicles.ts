import {
  C,
  Vox,
  finalize,
  tone,
  shade,
  glassTone,
  paintBox,
  type Blueprint,
  type MatKey,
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

function hatchback(): Blueprint {
  const v = new Vox();
  const body = '#7fb241';
  const bodyDark = '#5f8a2f';
  const roof = '#d7e9b0';
  wheels(v, [1, 6]);
  // Lower body with bumpers.
  for (let x = 0; x <= 7; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 7;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(bodyDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(7, 1, 1, 'steel', C.steelDark);
  // Belt line: tail, cabin sides and bonnet.
  for (let x = 0; x <= 7; x++) {
    if (x === 0 || x === 7) {
      for (let z = 0; z <= 2; z++) {
        let mat: MatKey = 'paint';
        let color = tone(body, x, 2, z, 0.05);
        if (x === 0 && z !== 1) color = '#c8372d';
        if (x === 7 && z !== 1) {
          mat = 'glass';
          color = C.glassWarm;
        }
        if (x === 7 && z === 1) {
          mat = 'steel';
          color = C.steelDark;
        }
        v.set(x, 2, z, mat, color);
      }
    } else {
      for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
  }
  // Glasshouse: steep rear hatch glass, dark B-pillars and windscreen.
  for (let x = 1; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 1 || x === 6 || z === 0 || z === 2;
      if (!edge) continue;
      if (x === 1) {
        v.set(x, 3, z, 'glass', glassTone(C.glassDark, x, 3, z));
        continue;
      }
      if (x === 6) {
        v.set(x, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, 3, z));
        continue;
      }
      if ((z === 0 || z === 2) && x === 3) {
        v.set(x, 3, z, 'paint', tone(bodyDark, x, 3, z, 0.05));
        continue;
      }
      v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z));
    }
  }
  // Roof with a sunroof strip and a small rear lip spoiler.
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const sunroof = (x === 2 || x === 3) && z === 1;
      v.set(x, 4, z, sunroof ? 'glass' : 'paint', sunroof ? glassTone(C.glassDark, x, 4, z) : tone(roof, x, 4, z, 0.04));
    }
  }
  v.set(0, 4, 0, 'paint', tone(bodyDark, 0, 4, 0, 0.05));
  v.set(0, 4, 2, 'paint', tone(bodyDark, 0, 4, 2, 0.05));
  return finalize('hatchback', 'Hatchback', 'vehicle', 'A bright green compact hatchback with a steep rear glass, sunroof and black pillars.', 0.54, v.cells());
}

function suv(): Blueprint {
  const v = new Vox();
  const body = '#2f4a63';
  const bodyLight = '#4c7799';
  const bodyDark = '#233a4e';
  wheels(v, [1, 6]);
  // Dark wheel arches.
  for (const x of [1, 6]) for (const z of [0, 2]) v.set(x, 1, z, 'dark', tone(C.charcoal, x, 1, z, 0.05));
  // Lower body with bumpers.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      if (x === 1 || x === 6) continue;
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(bodyDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  for (let x = 1; x <= 7; x++) v.set(x, 1, 1, 'dark', tone(C.charcoal, x, 1, 1, 0.05));
  // Belt line: tail lights, cabin sides and bonnet.
  for (let x = 0; x <= 8; x++) {
    if (x === 0 || x >= 7) {
      for (let z = 0; z <= 2; z++) {
        let mat: MatKey = 'paint';
        let color = tone(x === 0 ? bodyDark : body, x, 2, z, 0.05);
        if (x === 0 && z !== 1) color = '#c8372d';
        if (x === 7 && z === 1) color = tone(bodyLight, x, 2, z, 0.04);
        if (x === 8 && z !== 1) {
          mat = 'glass';
          color = C.glassWarm;
        }
        if (x === 8 && z === 1) {
          mat = 'steel';
          color = C.steelDark;
        }
        v.set(x, 2, z, mat, color);
      }
    } else {
      for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(body, x, 2, z, 0.05));
    }
  }
  // Glasshouse.
  for (let x = 1; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 1 || x === 6 || z === 0 || z === 2;
      if (!edge) continue;
      if (x === 1) {
        v.set(x, 3, z, 'glass', glassTone(C.glassDark, x, 3, z));
        continue;
      }
      if (x === 6) {
        v.set(x, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, 3, z));
        continue;
      }
      if ((z === 0 || z === 2) && x === 3) {
        v.set(x, 3, z, 'paint', tone(bodyDark, x, 3, z, 0.05));
        continue;
      }
      v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z));
    }
  }
  v.set(0, 3, 1, 'rubber', '#1c2024'); // spare wheel on the tailgate
  v.set(7, 3, 1, 'dark', tone(C.charcoal, 7, 3, 1, 0.05)); // bonnet scoop
  // Roof with sunroof.
  for (let x = 1; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const sunroof = (x === 2 || x === 3) && z === 1;
      v.set(x, 4, z, sunroof ? 'glass' : 'paint', sunroof ? glassTone(C.glassDark, x, 4, z) : tone(bodyLight, x, 4, z, 0.045));
    }
  }
  // Roof rails, crossbars and a bright cargo box.
  for (let x = 1; x <= 5; x++) {
    v.set(x, 5, 0, 'steel', tone(C.steelDark, x, 5, 0, 0.05));
    v.set(x, 5, 2, 'steel', tone(C.steelDark, x, 5, 2, 0.05));
  }
  for (const x of [1, 5]) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(C.steel, x, 5, z, 0.05));
  }
  for (let x = 2; x <= 4; x++) v.set(x, 5, 1, 'paint', tone(C.accent, x, 5, 1, 0.04));
  return finalize('suv', 'SUV', 'vehicle', 'A tall navy SUV with dark wheel arches, a spare wheel, roof rails and a bright cargo box.', 0.56, v.cells());
}

function sportsCar(): Blueprint {
  const v = new Vox();
  const body = '#1f7ae0';
  const bodyDark = '#1559a8';
  const white = '#f5f1e8';
  wheels(v, [1, 6]);
  // Lower body with bumpers.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(bodyDark, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Belt line with a white racing stripe on the bonnet and boot.
  for (let x = 0; x <= 8; x++) {
    const cabin = x >= 2 && x <= 6;
    for (let z = 0; z <= 2; z++) {
      if (cabin && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = tone(cabin ? bodyDark : body, x, 2, z, 0.05);
      if (!cabin && z === 1) color = tone(white, x, 2, z, 0.03);
      if (x === 0 && z !== 1) color = '#c8372d';
      if (x === 8 && z !== 1) {
        mat = 'glass';
        color = C.glassWarm;
      }
      if (x === 8 && z === 1) {
        mat = 'steel';
        color = C.steelDark;
      }
      v.set(x, 2, z, mat, color);
    }
  }
  // Low glasshouse with a white centre stripe.
  for (let x = 2; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 2 || x === 6 || z === 0 || z === 2;
      if (!edge) continue;
      if (x === 2) {
        v.set(x, 3, z, 'glass', glassTone(C.glassDark, x, 3, z));
        continue;
      }
      if (x === 6) {
        v.set(x, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, 3, z));
        continue;
      }
      if ((z === 0 || z === 2) && x === 4) {
        v.set(x, 3, z, 'paint', tone(bodyDark, x, 3, z, 0.05));
        continue;
      }
      if (z === 1) {
        v.set(x, 3, z, 'paint', tone(white, x, 3, z, 0.03));
        continue;
      }
      v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z));
    }
  }
  // Tall rear wing on two struts.
  v.set(0, 3, 0, 'steel', tone(C.steelDark, 0, 3, 0, 0.05));
  v.set(0, 3, 2, 'steel', tone(C.steelDark, 0, 3, 2, 0.05));
  v.set(0, 4, 0, 'paint', tone(bodyDark, 0, 4, 0, 0.05));
  v.set(0, 4, 1, 'paint', tone(white, 0, 4, 1, 0.03));
  v.set(0, 4, 2, 'paint', tone(bodyDark, 0, 4, 2, 0.05));
  return finalize('sports-car', 'Sports Car', 'vehicle', 'A low blue sports car with a white racing stripe and a tall rear wing.', 0.54, v.cells());
}

function limousine(): Blueprint {
  const v = new Vox();
  const black = '#20252b';
  const blackLight = '#2f363e';
  const champagne = '#c9a24a';
  wheels(v, [1, 4, 8]);
  // Lower body with chrome bumpers.
  for (let x = 0; x <= 9; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 9;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(black, x, 1, z, 0.05));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(9, 1, 1, 'steel', C.steelDark);
  // Belt line with a champagne stripe.
  for (let x = 0; x <= 9; x++) {
    const cabin = x >= 1 && x <= 8;
    for (let z = 0; z <= 2; z++) {
      if (cabin && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = tone(cabin ? black : blackLight, x, 2, z, 0.05);
      if (cabin && z !== 1 && x >= 2 && x <= 7) color = tone(champagne, x, 2, z, 0.04);
      if (x === 0 && z !== 1) color = '#c8372d';
      if (x === 0 && z === 1) color = tone(champagne, x, 2, z, 0.04);
      if (x === 9 && z !== 1) {
        mat = 'glass';
        color = C.glassWarm;
      }
      if (x === 9 && z === 1) {
        mat = 'steel';
        color = C.steelDark;
      }
      v.set(x, 2, z, mat, color);
    }
  }
  // Glasshouse with dark pillars.
  for (let x = 1; x <= 8; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 1 || x === 8 || z === 0 || z === 2;
      if (!edge) continue;
      if (x === 1) {
        v.set(x, 3, z, 'glass', glassTone(C.glassDark, x, 3, z));
        continue;
      }
      if (x === 8) {
        v.set(x, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, 3, z));
        continue;
      }
      if ((z === 0 || z === 2) && (x === 3 || x === 6)) {
        v.set(x, 3, z, 'paint', tone(black, x, 3, z, 0.05));
        continue;
      }
      v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassDark : C.glassBlue, x, 3, z));
    }
  }
  // Champagne roof with a dark sunroof.
  for (let x = 1; x <= 7; x++) {
    for (let z = 0; z <= 2; z++) {
      let mat: MatKey = 'paint';
      let color = tone(z === 1 ? champagne : black, x, 4, z, 0.04);
      if (x >= 4 && x <= 5 && z === 1) {
        mat = 'glass';
        color = glassTone(C.glassDark, x, 4, z);
      }
      v.set(x, 4, z, mat, color);
    }
  }
  // Hood ornament and little rear fins.
  v.set(9, 3, 1, 'paint', tone(champagne, 9, 3, 1, 0.04));
  v.set(0, 3, 0, 'paint', tone(champagne, 0, 3, 0, 0.04));
  v.set(0, 3, 1, 'paint', tone(blackLight, 0, 3, 1, 0.05));
  v.set(0, 3, 2, 'paint', tone(champagne, 0, 3, 2, 0.04));
  return finalize('limousine', 'Limousine', 'vehicle', 'A long black stretch limousine with a champagne beltline, three axles and a sunroof.', 0.54, v.cells());
}

function doubleDeckerBus(): Blueprint {
  const v = new Vox();
  const red = '#c8322b';
  const redDark = '#9e2721';
  const cream = '#f2e6cf';
  const roof = '#f7efe0';
  wheels(v, [1, 8]);
  // Two-deck body shell x=0..9, y=1..4, z=0..2 (hollow).
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 9;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        const front = x === 9;
        if (y === 1) {
          if (edgeZ) {
            v.set(x, y, z, 'paint', tone(redDark, x, y, z, 0.05));
            continue;
          }
          if (front) {
            if (z === 1) v.set(x, y, z, 'steel', C.steelDark);
            else v.set(x, y, z, 'glass', C.glassWarm);
          } else {
            v.set(x, y, z, 'paint', tone(redDark, x, y, z, 0.05));
          }
          continue;
        }
        if (y === 2) {
          if (edgeZ) {
            if (x >= 1 && x <= 8 && x !== 3 && x !== 6) {
              v.set(x, y, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z));
            } else {
              v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
            }
          } else {
            v.set(x, y, z, 'glass', glassTone(front ? (z === 1 ? C.glassLight : C.glassBlue) : C.glassDark, x, y, z));
          }
          continue;
        }
        if (y === 3) {
          v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.035));
          continue;
        }
        // y === 4: upper deck windows.
        if (edgeZ) {
          if (x >= 1 && x <= 8 && x !== 3 && x !== 6) {
            v.set(x, y, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassTeal : C.glassBlue, x, y, z));
          } else {
            v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
          }
        } else {
          v.set(x, y, z, 'glass', glassTone(front ? (z === 1 ? C.glassLight : C.glassBlue) : C.glassDark, x, y, z));
        }
      }
    }
  }
  // Lit destination board on the cream band.
  v.set(9, 3, 1, 'paint', tone(C.accent, 9, 3, 1, 0.03));
  // Roof slab and roof details.
  paintBox(v, 0, 9, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(roof, -0.04) : roof, x, y, z, 0.03));
  for (let z = 0; z <= 2; z++) v.set(9, 5, z, 'paint', tone(red, 9, 5, z, 0.05));
  for (const [x0, x1] of [[2, 3], [5, 6]] as Array<[number, number]>) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) v.set(x, 6, z, 'steel', tone(z === 1 ? C.steelDark : C.steel, x, 6, z, 0.05));
    }
  }
  v.set(9, 6, 0, 'glass', C.glassWarm);
  v.set(9, 6, 1, 'paint', tone(C.accent, 9, 6, 1, 0.03));
  v.set(9, 6, 2, 'glass', C.glassWarm);
  return finalize('double-decker-bus', 'Double-Decker Bus', 'vehicle', 'A tall red double-decker bus with a cream band, two rows of windows and roof pods.', 0.56, v.cells());
}

function camperVan(): Blueprint {
  const v = new Vox();
  const cream = '#f0eadc';
  const creamDark = '#d8d0bd';
  const teal = '#2f7f86';
  const orange = '#e07b39';
  wheels(v, [1, 7]);
  // Body shell x=0..8, y=1..3, z=0..2 with retro stripes.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 8;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        const front = x === 8;
        if (y === 1) {
          if (edgeZ) {
            v.set(x, y, z, 'paint', tone(x === 0 || x === 8 ? C.steelDark : teal, x, y, z, 0.05));
          } else {
            v.set(x, y, z, 'steel', C.steelDark);
          }
          continue;
        }
        if (y === 2) {
          if (edgeZ) {
            if (x >= 6 && x <= 7) {
              v.set(x, y, z, 'glass', glassTone(C.glassBlue, x, y, z));
            } else if (x >= 1 && x <= 4) {
              v.set(x, y, z, 'paint', tone(orange, x, y, z, 0.05));
            } else {
              v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
            }
          } else if (front) {
            if (z === 1) v.set(x, y, z, 'steel', C.steelDark);
            else v.set(x, y, z, 'glass', C.glassWarm);
          } else {
            v.set(x, y, z, 'paint', tone(x === 0 ? creamDark : cream, x, y, z, 0.04));
          }
          continue;
        }
        // y === 3
        if (edgeZ) {
          if ((x >= 2 && x <= 4) || (x >= 6 && x <= 7)) {
            v.set(x, y, z, 'glass', glassTone(C.glassTeal, x, y, z));
          } else {
            v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.04));
          }
        } else {
          v.set(x, y, z, 'glass', glassTone(front ? (z === 1 ? C.glassLight : C.glassBlue) : C.glassDark, x, y, z));
        }
      }
    }
  }
  // Roof slab, raised pop-top canvas and cap.
  paintBox(v, 0, 8, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(cream, -0.05) : cream, x, y, z, 0.03));
  paintBox(v, 1, 5, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(orange, -0.06) : orange, x, y, z, 0.045));
  paintBox(v, 1, 5, 6, 6, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? creamDark : cream, x, y, z, 0.035));
  // Cab roof rack rails.
  for (let x = 6; x <= 7; x++) {
    v.set(x, 5, 0, 'steel', tone(C.steelDark, x, 5, 0, 0.05));
    v.set(x, 5, 2, 'steel', tone(C.steelDark, x, 5, 2, 0.05));
  }
  return finalize('camper-van', 'Camper Van', 'vehicle', 'A cream camper van with retro teal and orange stripes, cab roof rails and a raised orange pop-top.', 0.56, v.cells());
}

function foodTruck(): Blueprint {
  const v = new Vox();
  const red = '#b8403a';
  const redDark = '#8f2f2a';
  const cream = '#f3e7cf';
  const shell = '#e9b64b';
  wheels(v, [1, 2, 7]);
  // Kitchen box x=0..4, y=1..3, z=0..2 with a big lit serving hatch.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 4;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(redDark, x, y, z, 0.05));
          else if (x === 0) v.set(x, y, z, 'steel', C.steelDark);
          else v.set(x, y, z, 'paint', tone(redDark, x, y, z, 0.05));
          continue;
        }
        if (edgeZ && x >= 1 && x <= 3) {
          v.set(x, y, z, 'glass', y === 2 ? C.glassWarm : glassTone(C.glassWarm, x, y, z));
          continue;
        }
        v.set(x, y, z, 'paint', tone(edgeZ ? (y === 3 ? cream : red) : (x === 0 ? cream : red), x, y, z, 0.04));
      }
    }
  }
  // Kitchen roof and giant taco sign.
  paintBox(v, 0, 4, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(cream, -0.05) : cream, x, y, z, 0.03));
  for (let x = 1; x <= 3; x++) {
    v.set(x, 5, 0, 'paint', tone(shell, x, 5, 0, 0.05));
    v.set(x, 5, 1, 'paint', tone('#6f9b52', x, 5, 1, 0.07));
    v.set(x, 5, 2, 'paint', tone(shell, x, 5, 2, 0.05));
  }
  v.set(2, 6, 0, 'paint', tone(shell, 2, 6, 0, 0.05));
  v.set(2, 6, 1, 'paint', tone('#c8473a', 2, 6, 1, 0.05));
  v.set(2, 6, 2, 'paint', tone(shell, 2, 6, 2, 0.05));
  // Cab x=5..6.
  for (const x of [5, 6]) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
      v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.035));
    }
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(x === 5 ? redDark : red, x, 2, z, 0.05));
  }
  for (const z of [0, 2]) {
    v.set(5, 3, z, 'glass', glassTone(C.glassBlue, 5, 3, z));
    v.set(6, 3, z, 'glass', glassTone(C.glassTeal, 6, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(6, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 6, 3, z));
  // Hood and front face x=7..8.
  for (const z of [0, 2]) {
    v.set(7, 1, z, 'paint', tone(redDark, 7, 1, z, 0.05));
    v.set(8, 1, z, 'steel', C.steelDark);
    v.set(7, 2, z, 'paint', tone(red, 7, 2, z, 0.05));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'paint', tone(redDark, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'steel', C.steelDark);
  return finalize('food-truck', 'Food Truck', 'vehicle', 'A red street-food truck with a glowing serving hatch, cream trim and a giant taco sign on the roof.', 0.56, v.cells());
}

function iceCreamVan(): Blueprint {
  const v = new Vox();
  const pink = '#f4a7b9';
  const pinkDark = '#d97f97';
  const cream = '#fdf4e3';
  const cone = '#d9a05b';
  wheels(v, [1, 7]);
  // Van box x=0..4, y=1..3, z=0..2 with a warm lit serving hatch.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 4;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(x === 0 || x === 4 ? C.steelDark : pinkDark, x, y, z, 0.05));
          else v.set(x, y, z, x === 0 ? 'steel' : 'paint', x === 0 ? C.steelDark : tone(pinkDark, x, y, z, 0.05));
          continue;
        }
        if (y === 2) {
          if (edgeZ && x >= 1 && x <= 3) v.set(x, y, z, 'glass', C.glassWarm);
          else if (edgeZ) v.set(x, y, z, 'paint', tone(pink, x, y, z, 0.05));
          else v.set(x, y, z, 'paint', tone(x === 4 ? pink : cream, x, y, z, 0.04));
          continue;
        }
        // y === 3
        if (edgeZ && x >= 1 && x <= 3) v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
        else if (edgeZ) v.set(x, y, z, 'paint', tone(pinkDark, x, y, z, 0.05));
        else v.set(x, y, z, 'paint', tone(x === 4 ? pinkDark : cream, x, y, z, 0.04));
      }
    }
  }
  // Roof slab and giant ice-cream cone sign.
  paintBox(v, 0, 4, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(cream, -0.05) : cream, x, y, z, 0.03));
  for (const z of [0, 2]) v.set(2, 5, z, 'paint', tone(cone, 2, 5, z, 0.06));
  v.set(2, 5, 1, 'paint', tone(shade(cone, -0.1), 2, 5, 1, 0.06));
  // Wide scoop with a vanilla centre.
  for (const [x, z] of [[1, 1], [2, 0], [2, 1], [2, 2], [3, 1]] as Array<[number, number]>) {
    v.set(x, 6, z, 'paint', tone(x === 2 && z === 1 ? cream : pink, x, 6, z, 0.05));
  }
  // Cab x=5..6.
  for (const x of [5, 6]) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(pinkDark, x, 1, z, 0.05));
      v.set(x, 4, z, 'paint', tone(cream, x, 4, z, 0.035));
    }
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(pink, x, 2, z, 0.05));
  }
  for (const z of [0, 2]) {
    v.set(5, 3, z, 'glass', glassTone(C.glassBlue, 5, 3, z));
    v.set(6, 3, z, 'glass', glassTone(C.glassTeal, 6, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(6, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 6, 3, z));
  // Hood and front face x=7..8.
  for (const z of [0, 2]) {
    v.set(7, 1, z, 'paint', tone(pinkDark, 7, 1, z, 0.05));
    v.set(8, 1, z, 'steel', C.steelDark);
    v.set(7, 2, z, 'paint', tone(pink, 7, 2, z, 0.05));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'paint', tone(pink, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'steel', C.steelDark);
  return finalize('ice-cream-van', 'Ice Cream Van', 'vehicle', 'A pastel pink ice-cream van with a glowing serving hatch, cream roof and a giant cone sign.', 0.56, v.cells());
}

function boxTruck(): Blueprint {
  const v = new Vox();
  const white = '#eee9dd';
  const whiteDark = '#d7d2c5';
  const blue = '#2f6f9a';
  const blueDark = '#235474';
  wheels(v, [1, 2, 8]);
  // Cargo box shell x=0..5, y=1..4, z=0..2 with a blue stripe.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 5;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        if (y === 1) {
          if (edgeZ) v.set(x, y, z, 'paint', tone(x === 0 || x === 5 ? blueDark : whiteDark, x, y, z, 0.04));
          else v.set(x, y, z, x === 5 ? 'paint' : 'steel', x === 5 ? tone(blueDark, x, y, z, 0.05) : C.steelDark);
          continue;
        }
        if (edgeZ) {
          v.set(x, y, z, 'paint', tone(y === 3 ? blue : white, x, y, z, 0.04));
        } else if (x === 0) {
          // Roller shutter on the rear doors.
          v.set(x, y, z, 'steel', tone(y % 2 === 0 ? C.steel : whiteDark, x, y, z, 0.05));
        } else {
          v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
        }
      }
    }
  }
  // Amber rear marker lights and roof slab.
  v.set(0, 4, 0, 'paint', tone(C.accent, 0, 4, 0, 0.04));
  v.set(0, 4, 2, 'paint', tone(C.accent, 0, 4, 2, 0.04));
  paintBox(v, 0, 5, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? blue : '#e3e8ed', x, y, z, 0.035));
  // Cab x=6..7.
  for (let x = 6; x <= 9; x++) {
    for (const z of [0, 2]) {
      if (x === 9) v.set(x, 1, z, 'steel', C.steelDark);
      else v.set(x, 1, z, 'paint', tone(blueDark, x, 1, z, 0.05));
    }
    v.set(x, 1, 1, 'steel', C.steelDark);
  }
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(blue, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(blue, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(blue, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
    v.set(6, 3, z, 'paint', tone(blueDark, 6, 3, z, 0.05));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(7, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 7, 3, z));
  v.set(8, 2, 1, 'paint', tone(blue, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', C.steelDark);
  // Cab roof, roof fairing and marker light.
  paintBox(v, 6, 7, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? blue : white, x, y, z, 0.04));
  paintBox(v, 6, 6, 5, 5, 0, 2, 'paint', (x, y, z) => tone('#e3e8ed', x, y, z, 0.035));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize('box-truck', 'Box Truck', 'vehicle', 'A white box truck with a blue stripe, roller rear door, roof fairing and amber markers.', 0.56, v.cells());
}

function semiTruck(): Blueprint {
  const v = new Vox();
  const red = '#c8322b';
  const redDark = '#9e2721';
  const white = '#e8e4da';
  const whiteDark = '#cbc6b9';
  const chrome = C.steel;
  wheels(v, [1, 2, 5, 8]);
  // White trailer shell x=0..4, y=1..4, z=0..2 with a red stripe.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 4;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(white, x, y, z, 0.035);
        if (y === 1) color = tone(whiteDark, x, y, z, 0.04);
        if (y === 3 && edgeZ) color = tone(red, x, y, z, 0.045);
        if (x === 0 && z === 1) {
          if (y === 2 || y === 4) {
            mat = 'steel';
            color = tone(y === 2 ? chrome : C.steelDark, x, y, z, 0.05);
          } else {
            color = tone(whiteDark, x, y, z, 0.04);
          }
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  paintBox(v, 0, 4, 5, 5, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#d7dbe0' : '#e6eaee', x, y, z, 0.03));
  v.set(0, 4, 0, 'paint', tone(C.accent, 0, 4, 0, 0.04));
  v.set(0, 4, 2, 'paint', tone(C.accent, 0, 4, 2, 0.04));
  // Tractor chassis and cab x=5..7, hood x=8..9.
  for (let x = 5; x <= 9; x++) {
    for (let z = 0; z <= 2; z++) {
      if (x === 9) v.set(x, 1, z, 'steel', C.steelDark);
      else if (z === 1) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
      else v.set(x, 1, z, 'paint', tone(redDark, x, 1, z, 0.05));
    }
  }
  for (const z of [0, 2]) {
    v.set(5, 2, z, 'paint', tone(redDark, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(red, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(red, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(red, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
  }
  v.set(8, 2, 1, 'paint', tone(redDark, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', C.steelDark);
  // Cab glasshouse.
  v.set(5, 3, 0, 'paint', tone(redDark, 5, 3, 0, 0.05));
  v.set(5, 3, 2, 'paint', tone(redDark, 5, 3, 2, 0.05));
  v.set(5, 3, 1, 'glass', glassTone(C.glassDark, 5, 3, 1));
  v.set(6, 3, 0, 'glass', glassTone(C.glassBlue, 6, 3, 0));
  v.set(6, 3, 2, 'glass', glassTone(C.glassBlue, 6, 3, 2));
  for (const z of [0, 1, 2]) v.set(7, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 7, 3, z));
  // Cab roof, amber light bar, chrome stacks.
  paintBox(v, 5, 7, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? white : red, x, y, z, 0.04));
  v.set(7, 5, 0, 'glass', C.glassWarm);
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  v.set(7, 5, 2, 'glass', C.glassWarm);
  for (const z of [0, 2]) {
    v.set(5, 5, z, 'steel', tone(chrome, 5, 5, z, 0.05));
    v.set(5, 6, z, 'steel', tone(C.steelDark, 5, 6, z, 0.05));
  }
  return finalize('semi-truck', 'Semi Truck', 'vehicle', 'A long red semi truck with a white trailer, red stripe, chrome stacks and amber roof lights.', 0.56, v.cells());
}

function tankerTruck(): Blueprint {
  const v = new Vox();
  const silver = '#cfd6db';
  const silverDark = '#9aa3aa';
  const orange = '#ec7c36';
  const cab = '#345a7a';
  const cabDark = '#264257';
  wheels(v, [1, 2, 7]);
  // Tank x=0..5, y=2..5 with domed ends and an orange hazard band.
  for (let x = 0; x <= 5; x++) {
    const end = x === 0 || x === 5;
    for (let y = 2; y <= 5; y++) {
      for (let z = 0; z <= 2; z++) {
        if (end) {
          if (y === 2 || y === 5 || z === 0 || z === 2) continue;
        } else if ((y === 2 || y === 5) && (z === 0 || z === 2)) continue;
        const col = end ? silverDark : x === 2 ? orange : silver;
        v.set(x, y, z, 'steel', tone(col, x, y, z, 0.05));
      }
    }
  }
  // Roof rail and hatch.
  v.set(1, 6, 1, 'steel', tone(C.steelDark, 1, 6, 1, 0.05));
  v.set(2, 6, 1, 'steel', tone(C.steel, 2, 6, 1, 0.05));
  v.set(3, 6, 1, 'steel', tone(C.steelDark, 3, 6, 1, 0.05));
  v.set(4, 6, 1, 'steel', tone(C.steelDark, 4, 6, 1, 0.05));
  // Chassis rail, tank saddles and rear lights.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (const x of [1, 4]) for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(C.steelDark, x, 1, z, 0.05));
  v.set(0, 1, 0, 'paint', '#c8372d');
  v.set(0, 1, 2, 'paint', '#c8372d');
  // Cab x=6..7, hood x=8..9.
  for (let x = 6; x <= 8; x++) {
    v.set(x, 1, 0, 'paint', tone(cabDark, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'paint', tone(cabDark, x, 1, 2, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', C.steelDark);
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(cabDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(cab, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(cab, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
    v.set(6, 3, z, 'paint', tone(cabDark, 6, 3, z, 0.05));
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
  }
  v.set(6, 3, 1, 'paint', tone(cabDark, 6, 3, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(7, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 7, 3, z));
  v.set(8, 2, 1, 'paint', tone(cabDark, 8, 2, 1, 0.05));
  v.set(9, 2, 1, 'steel', C.steelDark);
  paintBox(v, 6, 7, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? orange : cabDark, x, y, z, 0.04));
  v.set(7, 5, 1, 'paint', tone(C.accent, 7, 5, 1, 0.04));
  return finalize('tanker-truck', 'Tanker Truck', 'vehicle', 'A silver fuel tanker with an orange hazard band, roof hatch and a dark blue cab.', 0.56, v.cells());
}

function garbageTruck(): Blueprint {
  const v = new Vox();
  const green = '#2f8058';
  const greenDark = '#226247';
  const greenLight = '#6aa67e';
  const white = '#eeeade';
  wheels(v, [1, 2, 8]);
  // Compactor body x=0..5, y=1..3 shell, roof at y=4.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 5;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(green, x, y, z, 0.05);
        if (y === 1) color = tone(greenDark, x, y, z, 0.05);
        if (x === 0) {
          mat = 'steel';
          color = tone(y === 2 && z === 1 ? C.accent : C.steelDark, x, y, z, 0.05);
        } else if (edgeZ && y === 2 && (x === 1 || x === 2)) {
          mat = 'steel';
          color = tone(C.steel, x, y, z, 0.05);
        } else if (edgeZ && y === 3 && x === 3) {
          color = tone(C.accent, x, y, z, 0.045);
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Roof slab, raised hopper top and roof spine.
  paintBox(v, 0, 5, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(greenLight, -0.08) : greenLight, x, y, z, 0.04));
  for (let x = 0; x <= 1; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'paint', tone(x === 0 ? greenDark : green, x, 5, z, 0.05));
  }
  for (let x = 2; x <= 5; x++) v.set(x, 5, 1, 'steel', tone(C.steelDark, x, 5, 1, 0.05));
  // Cab x=6..9.
  for (let x = 6; x <= 8; x++) {
    v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
    v.set(x, 1, 0, 'paint', tone(greenDark, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'paint', tone(greenDark, x, 1, 2, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', C.steelDark);
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(greenDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(white, 7, 2, z, 0.035));
    v.set(8, 2, z, 'paint', tone(white, 8, 2, z, 0.035));
    v.set(9, 2, z, 'glass', C.glassWarm);
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
    v.set(9, 3, z, 'glass', glassTone(C.glassBlue, 9, 3, z));
  }
  v.set(9, 2, 1, 'steel', C.steelDark);
  v.set(6, 3, 0, 'paint', tone(greenDark, 6, 3, 0, 0.05));
  v.set(6, 3, 1, 'paint', tone(greenDark, 6, 3, 1, 0.05));
  v.set(6, 3, 2, 'paint', tone(greenDark, 6, 3, 2, 0.05));
  v.set(9, 3, 1, 'glass', glassTone(C.glassLight, 9, 3, 1));
  paintBox(v, 6, 9, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? '#e2dccd' : white, x, y, z, 0.035));
  v.set(8, 5, 0, 'glass', C.glassWarm);
  v.set(8, 5, 1, 'paint', tone(C.accent, 8, 5, 1, 0.04));
  v.set(8, 5, 2, 'glass', C.glassWarm);
  return finalize('garbage-truck', 'Garbage Truck', 'vehicle', 'A green refuse truck with a white cab, heavy rear hopper and amber roof beacon.', 0.56, v.cells());
}

function dumpTruck(): Blueprint {
  const v = new Vox();
  const yellow = '#e8a020';
  const yellowDark = '#b47a18';
  const yellowLight = '#f0bf4c';
  const bedDark = '#b07a22';
  const rock = '#b9ad98';
  wheels(v, [1, 2, 8]);
  // Chassis rail and rear lights.
  for (let x = 0; x <= 9; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  v.set(0, 1, 0, 'paint', '#c8372d');
  v.set(0, 1, 2, 'paint', '#c8372d');
  // Open dump bed: floor, walls, ribs and rock load.
  paintBox(v, 0, 5, 2, 2, 0, 2, 'paint', (x, y, z) => tone(bedDark, x, y, z, 0.05));
  for (let y = 3; y <= 4; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 5;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let color = tone(y === 4 ? yellowDark : yellow, x, y, z, 0.05);
        if (edgeZ && (x === 1 || x === 3)) color = tone('#9c6a1a', x, y, z, 0.05);
        if (x === 0) color = tone(y === 4 ? yellowDark : yellow, x, y, z, 0.05);
        v.set(x, y, z, 'paint', color);
      }
    }
  }
  for (let x = 1; x <= 4; x++) {
    for (let y = 3; y <= 4; y++) v.set(x, y, 1, 'concrete', tone(rock, x, y, 1, 0.08, 4));
  }
  v.set(2, 5, 1, 'concrete', tone(rock, 2, 5, 1, 0.05, 4));
  v.set(3, 5, 1, 'concrete', tone(rock, 3, 5, 1, 0.05, 5));
  // Cab guard at the front of the bed.
  for (let z = 0; z <= 2; z++) v.set(5, 5, z, 'steel', tone(C.steelDark, 5, 5, z, 0.05));
  // Cab x=6..9.
  for (let x = 6; x <= 8; x++) {
    v.set(x, 1, 0, 'paint', tone(yellowDark, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'paint', tone(yellowDark, x, 1, 2, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', C.steelDark);
  for (const z of [0, 2]) {
    v.set(6, 2, z, 'paint', tone(yellowDark, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(yellow, 7, 2, z, 0.05));
    v.set(8, 2, z, 'paint', tone(yellow, 8, 2, z, 0.05));
    v.set(9, 2, z, 'glass', C.glassWarm);
    v.set(7, 3, z, 'glass', glassTone(C.glassBlue, 7, 3, z));
    v.set(8, 3, z, 'glass', glassTone(C.glassTeal, 8, 3, z));
    v.set(9, 3, z, 'glass', glassTone(C.glassBlue, 9, 3, z));
  }
  v.set(9, 2, 1, 'steel', C.steelDark);
  v.set(6, 3, 0, 'paint', tone(yellowDark, 6, 3, 0, 0.05));
  v.set(6, 3, 1, 'paint', tone(yellowDark, 6, 3, 1, 0.05));
  v.set(6, 3, 2, 'paint', tone(yellowDark, 6, 3, 2, 0.05));
  v.set(9, 3, 1, 'glass', glassTone(C.glassLight, 9, 3, 1));
  paintBox(v, 6, 9, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? yellow : yellowLight, x, y, z, 0.04));
  v.set(8, 5, 0, 'glass', C.glassWarm);
  v.set(8, 5, 1, 'paint', tone(C.accent, 8, 5, 1, 0.04));
  v.set(8, 5, 2, 'glass', C.glassWarm);
  return finalize('dump-truck', 'Dump Truck', 'vehicle', 'A yellow construction dump truck with an open bed full of rock, a cab guard and amber roof lights.', 0.56, v.cells());
}

function ambulance(): Blueprint {
  const v = new Vox();
  const white = '#f1ede3';
  const whiteDark = '#d6d1c6';
  const red = '#c8372d';
  wheels(v, [1, 7]);
  // Medical box x=0..4, y=1..3 shell with a solid roof at y=4.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 4;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(white, x, y, z, 0.035);
        if (y === 1) color = tone(whiteDark, x, y, z, 0.04);
        if (y === 2) color = tone(red, x, y, z, 0.045);
        if (y === 3) {
          if (edgeZ) {
            if (x === 2) color = tone(red, x, y, z, 0.045);
            else if (x === 1 || x === 3) {
              mat = 'glass';
              color = glassTone(C.glassBlue, x, y, z);
            }
          } else if (x === 0) {
            color = tone(z === 1 ? red : white, x, y, z, 0.04);
          }
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Box roof, vent and blue light bar.
  paintBox(v, 0, 4, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? whiteDark : white, x, y, z, 0.03));
  v.set(1, 5, 1, 'steel', tone(C.steelDark, 1, 5, 1, 0.05));
  v.set(2, 5, 1, 'steel', tone(C.steel, 2, 5, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(3, 5, z, 'glass', z === 1 ? C.glassLight : C.glassBlue);
  // Cab x=5..6.
  for (const x of [5, 6]) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, z === 1 ? 'steel' : 'paint', z === 1 ? tone(C.steelDark, x, 1, z, 0.05) : tone(whiteDark, x, 1, z, 0.04));
      v.set(x, 4, z, 'paint', tone(z === 1 ? whiteDark : white, x, 4, z, 0.035));
    }
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(x === 5 ? whiteDark : white, x, 2, z, 0.04));
  }
  for (const z of [0, 2]) {
    v.set(5, 3, z, 'glass', glassTone(C.glassBlue, 5, 3, z));
    v.set(6, 3, z, 'glass', glassTone(C.glassTeal, 6, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(6, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 6, 3, z));
  // Cab roof warning lights.
  v.set(6, 5, 0, 'glass', C.glassBlue);
  v.set(6, 5, 1, 'glass', C.glassLight);
  v.set(6, 5, 2, 'glass', C.glassBlue);
  // Hood and front face x=7..8.
  for (const z of [0, 2]) {
    v.set(7, 1, z, 'paint', tone(whiteDark, 7, 1, z, 0.04));
    v.set(8, 1, z, 'steel', C.steelDark);
    v.set(7, 2, z, 'paint', tone(white, 7, 2, z, 0.04));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 1, 1, 'steel', tone(C.steelDark, 7, 1, 1, 0.05));
  v.set(8, 1, 1, 'steel', C.steelDark);
  v.set(7, 2, 1, 'paint', tone(red, 7, 2, 1, 0.045));
  v.set(8, 2, 1, 'steel', C.steelDark);
  return finalize('ambulance', 'Ambulance', 'vehicle', 'A white emergency van with a red stripe and cross, blue roof lights and a red hood stripe.', 0.56, v.cells());
}

function policeCar(): Blueprint {
  const v = new Vox();
  const black = '#23364a';
  const blackDark = '#182636';
  const white = '#f1ede3';
  const gold = '#f2c14e';
  wheels(v, [1, 6]);
  // Lower body with white doors.
  for (let x = 0; x <= 8; x++) {
    for (const z of [0, 2]) {
      const bumper = x === 0 || x === 8;
      const door = x >= 3 && x <= 5;
      v.set(x, 1, z, bumper ? 'steel' : 'paint', bumper ? C.steelDark : tone(door ? white : blackDark, x, 1, z, 0.045));
    }
  }
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(8, 1, 1, 'steel', C.steelDark);
  // Belt line with white doors and gold badges.
  for (let x = 0; x <= 8; x++) {
    const cabin = x >= 2 && x <= 6;
    for (let z = 0; z <= 2; z++) {
      if (cabin && z === 1) continue;
      let mat: MatKey = 'paint';
      let color = tone(cabin ? black : blackDark, x, 2, z, 0.05);
      if (cabin && z !== 1 && (x === 3 || x === 5)) color = tone(white, x, 2, z, 0.035);
      if (cabin && z !== 1 && x === 4) color = tone(gold, x, 2, z, 0.035);
      if (x === 0 && z === 1) color = tone(black, x, 2, z, 0.05);
      if (x === 0 && z !== 1) color = '#c8372d';
      if (x === 8 && z !== 1) {
        mat = 'glass';
        color = C.glassWarm;
      }
      if (x === 8 && z === 1) {
        mat = 'steel';
        color = C.steelDark;
      }
      v.set(x, 2, z, mat, color);
    }
  }
  // Glasshouse.
  for (let x = 2; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 2 || x === 6 || z === 0 || z === 2;
      if (!edge) continue;
      if ((z === 0 || z === 2) && x === 4) {
        v.set(x, 3, z, 'paint', tone(black, x, 3, z, 0.05));
        continue;
      }
      if (x === 2) {
        v.set(x, 3, z, 'glass', glassTone(C.glassDark, x, 3, z));
        continue;
      }
      if (x === 6) {
        v.set(x, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, x, 3, z));
        continue;
      }
      v.set(x, 3, z, 'glass', glassTone((x + z) % 2 === 0 ? C.glassBlue : C.glassTeal, x, 3, z));
    }
  }
  // White roof, blue-and-red light bar and antenna.
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(z === 1 ? '#e6e0d3' : white, x, 4, z, 0.035));
  }
  for (let z = 0; z <= 2; z++) {
    v.set(3, 5, z, z === 1 ? 'paint' : 'glass', z === 1 ? tone(C.steelDark, 3, 5, 1, 0.05) : C.glassBlue);
    v.set(4, 5, z, z === 1 ? 'paint' : 'glass', z === 1 ? tone(C.steelDark, 4, 5, 1, 0.05) : '#d8342c');
  }
  v.set(2, 5, 1, 'steel', C.steelDark);
  // Front push bar.
  for (let z = 0; z <= 2; z++) v.set(9, 1, z, 'steel', tone(C.steelDark, 9, 1, z, 0.05));
  v.set(9, 2, 0, 'steel', tone(C.steel, 9, 2, 0, 0.05));
  v.set(9, 2, 2, 'steel', tone(C.steel, 9, 2, 2, 0.05));
  return finalize('police-car', 'Police Car', 'vehicle', 'A black-and-white police cruiser with white doors, a blue-and-red light bar and a front push bar.', 0.54, v.cells());
}

function postalVan(): Blueprint {
  const v = new Vox();
  const white = '#eeeade';
  const whiteDark = '#d5d0c3';
  const blue = '#2f5f9a';
  const blueDark = '#234a7a';
  const stamp = '#c8372d';
  const parcel = '#c49a6c';
  wheels(v, [1, 6]);
  // Cargo box x=0..3, y=1..3 shell with white roof at y=4.
  for (let y = 1; y <= 3; y++) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 3;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        let mat: MatKey = 'paint';
        let color = tone(white, x, y, z, 0.035);
        if (y === 1) {
          color = edgeZ || x === 3 ? tone(blueDark, x, y, z, 0.05) : tone(whiteDark, x, y, z, 0.04);
          if (x === 0 && z === 1) {
            mat = 'steel';
            color = tone(C.steelDark, x, y, z, 0.05);
          }
        } else if (y === 2) {
          if (edgeZ && x === 2) color = tone(stamp, x, y, z, 0.045);
          else if (edgeZ && x === 0) color = tone(blue, x, y, z, 0.045);
          else if (x === 0 && z === 1) color = tone(whiteDark, x, y, z, 0.04);
        } else {
          if (edgeZ && x === 2) color = tone(blue, x, y, z, 0.045);
          else if (edgeZ && x === 0) color = tone(blue, x, y, z, 0.045);
          else if (x === 0 && z === 1) {
            mat = 'glass';
            color = glassTone(C.glassDark, x, y, z);
          }
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Roof slab with blue stripe, roof rack and a parcel.
  paintBox(v, 0, 3, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? blue : white, x, y, z, 0.035));
  for (let x = 0; x <= 3; x++) {
    v.set(x, 5, 0, 'steel', tone(C.steelDark, x, 5, 0, 0.05));
    v.set(x, 5, 2, 'steel', tone(C.steelDark, x, 5, 2, 0.05));
  }
  for (const x of [0, 3]) {
    for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(C.steel, x, 5, z, 0.05));
  }
  for (let x = 1; x <= 2; x++) v.set(x, 5, 1, 'paint', tone(parcel, x, 5, 1, 0.05));
  // Cab x=4..5.
  for (const x of [4, 5]) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, z === 1 ? 'steel' : 'paint', z === 1 ? tone(C.steelDark, x, 1, z, 0.05) : tone(blueDark, x, 1, z, 0.05));
      v.set(x, 4, z, 'paint', tone(z === 1 ? blue : white, x, 4, z, 0.035));
    }
    for (const z of [0, 2]) v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.035));
  }
  for (const z of [0, 2]) {
    v.set(4, 3, z, 'glass', glassTone(C.glassBlue, 4, 3, z));
    v.set(5, 3, z, 'glass', glassTone(C.glassTeal, 5, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(5, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 5, 3, z));
  // Hood and front face x=6..7.
  for (const z of [0, 2]) {
    v.set(6, 1, z, 'paint', tone(blueDark, 6, 1, z, 0.05));
    v.set(7, 1, z, 'steel', C.steelDark);
    v.set(6, 2, z, 'paint', tone(white, 6, 2, z, 0.035));
    v.set(7, 2, z, 'glass', C.glassWarm);
  }
  v.set(6, 1, 1, 'steel', tone(C.steelDark, 6, 1, 1, 0.05));
  v.set(7, 1, 1, 'steel', C.steelDark);
  v.set(6, 2, 1, 'paint', tone(blue, 6, 2, 1, 0.045));
  v.set(7, 2, 1, 'steel', C.steelDark);
  return finalize('postal-van', 'Postal Van', 'vehicle', 'A white postal van with a blue stripe, red-and-blue stamp emblems and roof rack carrying a parcel.', 0.56, v.cells());
}

function towTruck(): Blueprint {
  const v = new Vox();
  const orange = '#e8762c';
  const orangeDark = '#b85a1f';
  const cream = '#f3ead8';
  wheels(v, [1, 2, 7]);
  // Chassis, rear lights and cab lower body.
  for (let x = 0; x <= 8; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  v.set(0, 1, 0, 'paint', '#c8372d');
  v.set(0, 1, 2, 'paint', '#c8372d');
  for (let x = 4; x <= 7; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(orangeDark, x, 1, z, 0.05));
  }
  for (let z = 0; z <= 2; z++) v.set(8, 1, z, 'steel', C.steelDark);
  // Flatbed deck with hazard-striped edges.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = z !== 1;
      const color = edge && x % 2 === 0 ? C.accent : C.steelDark;
      v.set(x, 2, z, 'paint', tone(color, x, 2, z, 0.045));
    }
  }
  v.set(3, 2, 1, 'steel', tone(C.steelDark, 3, 2, 1, 0.05)); // winch
  // Raised boom arm and hanging hook.
  v.set(3, 3, 1, 'steel', tone(C.steelDark, 3, 3, 1, 0.05));
  v.set(2, 3, 1, 'steel', tone(C.steel, 2, 3, 1, 0.05));
  v.set(2, 4, 1, 'steel', tone(C.steel, 2, 4, 1, 0.05));
  v.set(1, 4, 1, 'steel', tone(C.steel, 1, 4, 1, 0.05));
  v.set(1, 5, 1, 'steel', tone(C.steelDark, 1, 5, 1, 0.05));
  v.set(0, 5, 1, 'steel', tone(C.steelDark, 0, 5, 1, 0.05));
  v.set(0, 4, 1, 'steel', tone(C.steelDark, 0, 4, 1, 0.05));
  v.set(0, 3, 1, 'paint', tone(C.accent, 0, 3, 1, 0.04));
  // Cab x=4..6, hood x=7..8.
  for (const z of [0, 2]) {
    v.set(4, 2, z, 'paint', tone(orangeDark, 4, 2, z, 0.05));
    v.set(5, 2, z, 'paint', tone(orange, 5, 2, z, 0.05));
    v.set(6, 2, z, 'paint', tone(orange, 6, 2, z, 0.05));
    v.set(7, 2, z, 'paint', tone(orange, 7, 2, z, 0.05));
    v.set(8, 2, z, 'glass', C.glassWarm);
  }
  v.set(7, 2, 1, 'paint', tone(orangeDark, 7, 2, 1, 0.05));
  v.set(8, 2, 1, 'steel', C.steelDark);
  v.set(4, 3, 0, 'paint', tone(orangeDark, 4, 3, 0, 0.05));
  v.set(4, 3, 1, 'paint', tone(orangeDark, 4, 3, 1, 0.05));
  v.set(4, 3, 2, 'paint', tone(orangeDark, 4, 3, 2, 0.05));
  for (const z of [0, 2]) {
    v.set(5, 3, z, 'glass', glassTone(C.glassBlue, 5, 3, z));
    v.set(6, 3, z, 'glass', glassTone(C.glassTeal, 6, 3, z));
  }
  for (let z = 0; z <= 2; z++) v.set(6, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 6, 3, z));
  paintBox(v, 4, 6, 4, 4, 0, 2, 'paint', (x, y, z) => tone(z === 1 ? shade(cream, -0.05) : cream, x, y, z, 0.035));
  // Amber light bar on the cab roof.
  v.set(6, 5, 0, 'glass', C.glassWarm);
  v.set(6, 5, 1, 'paint', tone(C.accent, 6, 5, 1, 0.04));
  v.set(6, 5, 2, 'glass', C.glassWarm);
  return finalize('tow-truck', 'Tow Truck', 'vehicle', 'An orange tow truck with a steel flatbed, hazard edge stripes and a raised boom with a hanging hook.', 0.56, v.cells());
}

function formulaRacer(): Blueprint {
  const v = new Vox();
  const red = '#d8342c';
  const redDark = '#a8221d';
  const white = '#f1ede3';
  const carbon = '#23282d';
  // Open wheels, two blocks tall on each axle.
  for (const x of [1, 6]) {
    for (const z of [0, 2]) {
      v.set(x, 0, z, 'rubber', '#1c2024');
      v.set(x, 1, z, 'rubber', '#1c2024');
    }
  }
  // Low monocoque.
  for (let x = 1; x <= 8; x++) {
    const isNose = x === 8;
    v.set(x, 1, 1, 'paint', tone(isNose ? white : x <= 2 ? redDark : red, x, 1, 1, 0.05));
  }
  // Front wing with white endplates.
  v.set(8, 1, 0, 'paint', tone(white, 8, 1, 0, 0.035));
  v.set(8, 1, 2, 'paint', tone(white, 8, 1, 2, 0.035));
  v.set(8, 2, 0, 'paint', tone(white, 8, 2, 0, 0.035));
  v.set(8, 2, 2, 'paint', tone(white, 8, 2, 2, 0.035));
  // Side pods with white intake tops.
  for (const z of [0, 2]) {
    v.set(3, 1, z, 'paint', tone(redDark, 3, 1, z, 0.05));
    v.set(4, 1, z, 'paint', tone(red, 4, 1, z, 0.05));
    v.set(4, 2, z, 'paint', tone(white, 4, 2, z, 0.035));
  }
  // Engine cover, airbox and driver helmet.
  v.set(2, 2, 1, 'paint', tone(redDark, 2, 2, 1, 0.05));
  v.set(1, 2, 1, 'paint', tone(red, 1, 2, 1, 0.05));
  v.set(3, 2, 1, 'paint', tone(C.accent, 3, 2, 1, 0.04));
  // Rear diffuser, wing struts and rear wing.
  v.set(0, 1, 0, 'paint', tone(carbon, 0, 1, 0, 0.05));
  v.set(0, 1, 1, 'steel', C.steelDark);
  v.set(0, 1, 2, 'paint', tone(carbon, 0, 1, 2, 0.05));
  v.set(0, 2, 1, 'steel', C.steelDark);
  for (let x = 0; x <= 1; x++) {
    v.set(x, 3, 0, 'paint', tone(white, x, 3, 0, 0.035));
    v.set(x, 3, 1, 'paint', tone(red, x, 3, 1, 0.045));
    v.set(x, 3, 2, 'paint', tone(white, x, 3, 2, 0.035));
  }
  return finalize('formula-racer', 'Formula Racer', 'vehicle', 'A low red open-wheel race car with a white front wing, side pods and a tall rear wing.', 0.54, v.cells());
}

function golfCart(): Blueprint {
  const v = new Vox();
  const white = '#f0eadb';
  const green = '#3f8a63';
  const tan = '#c49a6c';
  wheels(v, [1, 4]);
  // Floor pan, side skirts, bumpers and lights.
  for (let x = 0; x <= 5; x++) v.set(x, 1, 1, 'steel', tone(C.steelDark, x, 1, 1, 0.05));
  for (let x = 1; x <= 4; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'paint', tone(white, x, 1, z, 0.04));
  }
  v.set(0, 1, 0, 'paint', '#c8372d');
  v.set(0, 1, 1, 'paint', tone(green, 0, 1, 1, 0.045));
  v.set(0, 1, 2, 'paint', '#c8372d');
  v.set(5, 1, 0, 'glass', C.glassWarm);
  v.set(5, 1, 1, 'steel', C.steelDark);
  v.set(5, 1, 2, 'glass', C.glassWarm);
  // Tan bench seat, dashboard and front cowl.
  for (let z = 0; z <= 2; z++) {
    v.set(0, 2, z, 'paint', tone(tan, 0, 2, z, 0.06));
    v.set(1, 2, z, 'paint', tone(shade(tan, 0.06), 1, 2, z, 0.05));
    v.set(3, 2, z, 'paint', tone(C.charcoal, 3, 2, z, 0.05));
    v.set(4, 2, z, 'paint', tone(white, 4, 2, z, 0.04));
  }
  // Canopy posts, steering wheel and windscreen.
  v.set(0, 3, 0, 'steel', tone(C.steelDark, 0, 3, 0, 0.05));
  v.set(0, 3, 2, 'steel', tone(C.steelDark, 0, 3, 2, 0.05));
  v.set(3, 3, 1, 'dark', tone(C.charcoal, 3, 3, 1, 0.05));
  for (let z = 0; z <= 2; z++) v.set(4, 3, z, 'glass', glassTone(z === 1 ? C.glassLight : C.glassBlue, 4, 3, z));
  // Green canopy roof.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 4, z, 'paint', tone(z === 1 ? shade(green, 0.12) : green, x, 4, z, 0.04));
  }
  return finalize('golf-cart', 'Golf Cart', 'vehicle', 'A small white golf cart with a green canopy, tan bench seat, windshield and steering wheel.', 0.52, v.cells());
}

function motorcycle(): Blueprint {
  const v = new Vox();
  const red = '#d8342c';
  const redDark = '#a8221d';
  const leather = '#7a5230';
  const chrome = C.steel;
  // Centre-line wheels.
  v.set(1, 0, 1, 'rubber', '#1c2024');
  v.set(4, 0, 1, 'rubber', '#1c2024');
  // Tail light, rear rack, chrome exhaust and engine.
  v.set(0, 1, 1, 'paint', '#c8372d');
  v.set(0, 2, 1, 'paint', tone(redDark, 0, 2, 1, 0.05));
  v.set(0, 1, 0, 'steel', tone(C.steelDark, 0, 1, 0, 0.05));
  v.set(1, 1, 0, 'steel', tone(chrome, 1, 1, 0, 0.05));
  v.set(2, 1, 0, 'steel', tone(chrome, 2, 1, 0, 0.05));
  v.set(1, 1, 1, 'steel', tone(C.steelDark, 1, 1, 1, 0.05));
  v.set(2, 1, 1, 'steel', tone(chrome, 2, 1, 1, 0.05));
  v.set(3, 1, 1, 'steel', tone(C.steelDark, 3, 1, 1, 0.05));
  v.set(2, 1, 2, 'steel', tone(C.steelDark, 2, 1, 2, 0.05));
  v.set(3, 1, 0, 'steel', tone(C.steelDark, 3, 1, 0, 0.05));
  v.set(3, 1, 2, 'steel', tone(C.steelDark, 3, 1, 2, 0.05));
  // Saddlebags, seat and red fuel tank.
  for (const z of [0, 2]) {
    v.set(0, 2, z, 'paint', tone(leather, 0, 2, z, 0.06));
    v.set(1, 2, z, 'paint', tone(shade(leather, 0.08), 1, 2, z, 0.06));
    v.set(3, 2, z, 'paint', tone(red, 3, 2, z, 0.05));
  }
  v.set(1, 2, 1, 'paint', tone(C.charcoal, 1, 2, 1, 0.05));
  v.set(2, 2, 1, 'paint', tone(C.charcoal, 2, 2, 1, 0.05));
  v.set(3, 2, 1, 'paint', tone(red, 3, 2, 1, 0.05));
  // Front fork, handlebars, mirrors, fender, headlight and windscreen.
  v.set(4, 1, 1, 'steel', tone(chrome, 4, 1, 1, 0.05));
  v.set(4, 2, 1, 'steel', tone(C.steelDark, 4, 2, 1, 0.05));
  v.set(4, 2, 0, 'steel', tone(C.steelDark, 4, 2, 0, 0.05));
  v.set(4, 2, 2, 'steel', tone(C.steelDark, 4, 2, 2, 0.05));
  v.set(4, 3, 0, 'steel', tone(C.steelDark, 4, 3, 0, 0.05));
  v.set(4, 3, 2, 'steel', tone(C.steelDark, 4, 3, 2, 0.05));
  v.set(5, 1, 1, 'paint', tone(red, 5, 1, 1, 0.05));
  v.set(5, 1, 0, 'paint', tone(C.accent, 5, 1, 0, 0.04));
  v.set(5, 1, 2, 'paint', tone(C.accent, 5, 1, 2, 0.04));
  v.set(5, 2, 1, 'glass', C.glassWarm);
  v.set(5, 3, 1, 'glass', glassTone(C.glassLight, 5, 3, 1));
  return finalize('motorcycle', 'Motorcycle', 'vehicle', 'A red cruiser motorcycle with saddlebags, chrome exhaust, mirrors and a small windscreen.', 0.54, v.cells());
}

export function moreVehicles(): Blueprint[] {
  return [
    hatchback(),
    suv(),
    sportsCar(),
    limousine(),
    doubleDeckerBus(),
    camperVan(),
    foodTruck(),
    iceCreamVan(),
    boxTruck(),
    semiTruck(),
    tankerTruck(),
    garbageTruck(),
    dumpTruck(),
    ambulance(),
    policeCar(),
    postalVan(),
    towTruck(),
    formulaRacer(),
    golfCart(),
    motorcycle(),
  ];
}

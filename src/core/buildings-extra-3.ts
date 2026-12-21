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
  type MatKey,
} from './blueprints';

/* Extra common town buildings: shops, services and civic halls. */

type ShopOpts = {
  upper?: string;
  door?: number;
  doubleDoor?: boolean;
  signMat?: MatKey;
};

/** Shared shop shell: brick ground floor with windows and door, upper floors, sign band, flat roof and parapet. Returns the roof height. */
function shopBody(
  v: Vox,
  W: number,
  D: number,
  floors: number,
  wall: string,
  trim: string,
  sign: string,
  roof: string,
  opts: ShopOpts = {},
): number {
  const FRONT = D - 1;
  const groundH = 4;
  const floorH = 3;
  const top = groundH + floors * floorH;
  const doorX = opts.door ?? Math.floor(W / 2);
  const upper = opts.upper ?? wall;
  const doorW = opts.doubleDoor ? 2 : 1;
  for (let y = 0; y < top; y++) {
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
        if (y === 0) {
          v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.04));
          continue;
        }
        if (y === groundH - 1) {
          if (front) v.set(x, y, z, opts.signMat ?? 'paint', tone(sign, x, y, z, 0.04));
          else v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.035));
          continue;
        }
        if (y >= groundH) {
          const fy = (y - groundH) % floorH;
          if (front) {
            const win = x % 2 === 1 && x > 0 && x < W - 1;
            if ((fy === 1 || fy === 2) && win) {
              v.set(x, y, z, 'glass', glassPick(x, y, z, 3));
              continue;
            }
            if (fy === 0) {
              v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.03));
              continue;
            }
            v.set(x, y, z, 'paint', tone(upper, x, y, z, 0.035));
            continue;
          }
          if (edgeX) {
            const win = z === 2 || z === D - 3;
            if ((fy === 1 || fy === 2) && win) {
              v.set(x, y, z, 'glass', glassPick(x, y, z, 5));
              continue;
            }
            if (fy === 0) {
              v.set(x, y, z, 'concrete', tone(trim, x, y, z, 0.03));
              continue;
            }
          }
          v.set(x, y, z, 'paint', tone(upper, x, y, z, 0.035));
          continue;
        }
        if (front) {
          const inDoor = x >= doorX && x < doorX + doorW;
          if (inDoor) {
            if (y <= 1) v.set(x, y, z, 'wood', tone(C.woodDark, x, y, z, 0.05));
            else v.set(x, y, z, 'glass', glassTone(C.glassWarm, x, y, z));
            continue;
          }
          const nearDoor = x >= doorX - 1 && x <= doorX + doorW;
          if (x >= 1 && x <= W - 2 && y >= 1 && y <= 2 && !nearDoor) {
            v.set(x, y, z, 'glass', glassPick(x, y, z, 7));
            continue;
          }
          v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : wall, x, y, z, 0.05, 2));
          continue;
        }
        if (edgeX && (z === 2 || z === D - 3) && (y === 1 || y === 2)) {
          v.set(x, y, z, 'glass', glassPick(x, y, z, 11));
          continue;
        }
        v.set(x, y, z, 'brick', tone(y === 0 ? C.brickDark : wall, x, y, z, 0.05, 2));
      }
    }
  }
  // Flat roof slab and parapet.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const edge = x === 0 || x === W - 1 || z === 0 || z === FRONT;
      v.set(x, top, z, 'roof', tone(edge ? shade(roof, -0.14) : roof, x, top, z, 0.06));
    }
  }
  for (let x = 0; x < W; x++) {
    v.set(x, top + 1, 0, 'concrete', tone(trim, x, top + 1, 0, 0.04));
    v.set(x, top + 1, FRONT, 'concrete', tone(trim, x, top + 1, FRONT, 0.04));
  }
  for (let z = 0; z < D; z++) {
    v.set(0, top + 1, z, 'concrete', tone(trim, 0, top + 1, z, 0.04));
    v.set(W - 1, top + 1, z, 'concrete', tone(trim, W - 1, top + 1, z, 0.04));
  }
  return top;
}

/** Striped shop awning one cell in front of the facade. */
function awning(v: Vox, W: number, D: number, y: number, color: string, x0 = 1, x1 = W - 2): void {
  for (let x = x0; x <= x1; x++) {
    v.set(x, y, D, 'paint', tone(x % 2 === 0 ? color : C.creamLight, x, y, D, 0.04));
  }
}

/** Pitched roof with the ridge running along x. */
function pitchedRoof(v: Vox, W: number, D: number, y: number, color: string, trim: string): void {
  for (let z = 0; z < D; z++) {
    const r = Math.min(z, D - 1 - z);
    for (let x = 0; x < W; x++) {
      const edgeX = x === 0 || x === W - 1;
      v.set(x, y + r, z, edgeX ? 'concrete' : 'roof', tone(edgeX ? trim : color, x, y + r, z, 0.06));
    }
  }
}

function chimney(v: Vox, x: number, z: number, y: number, h: number, color: string): void {
  for (let i = 0; i < h; i++) v.set(x, y + i, z, 'brick', tone(color, x, y + i, z, 0.07, 2));
  v.set(x, y + h, z, 'paint', tone(C.charcoal, x, y + h, z, 0.05));
}

function columns(v: Vox, xs: number[], z: number, y0: number, y1: number, color: string): void {
  for (const x of xs) {
    for (let y = y0; y <= y1; y++) v.set(x, y, z, 'concrete', tone(color, x, y, z, 0.04));
  }
}

function steps(v: Vox, x0: number, x1: number, z: number, y: number, color: string): void {
  paintBox(v, x0, x1, y, y, z, z, 'concrete', (x, yy, zz) => tone(color, x, yy, zz, 0.05));
}

function bakery(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const wall = '#f0d9b5';
  const trim = '#fff3df';
  const top = shopBody(v, W, D, 2, wall, trim, '#d9774a', '#9a5a3f', { upper: '#f6e6c8', door: 4 });
  awning(v, W, D, 3, '#e9a06b');
  pitchedRoof(v, W, D, top + 1, '#a8623f', trim);
  chimney(v, 2, 2, top + 2, 3, C.brickRed);
  // Gold bread sign board above the awning.
  for (let x = 3; x <= 5; x++) v.set(x, 4, D, 'paint', tone(C.gold, x, 4, D, 0.05));
  return finalize(
    'bakery',
    'Bakery',
    'building',
    'A warm corner bakery with a striped awning, pitched roof and a gold bread sign.',
    0.72,
    v.cells(),
  );
}

function butcherShop(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const wall = '#b85c4a';
  const trim = '#f4e7d4';
  const top = shopBody(v, W, D, 2, wall, trim, '#7e2f2a', '#5f4a44', { upper: '#c97a63', door: 4 });
  awning(v, W, D, 3, '#f1e3cf');
  pitchedRoof(v, W, D, top + 1, '#6b4a40', trim);
  chimney(v, 6, 2, top + 2, 2, C.brickDark);
  // Hanging white board with a red stripe.
  for (let x = 2; x <= 3; x++) v.set(x, 4, D, 'paint', tone(trim, x, 4, D, 0.04));
  v.set(2, 4, D, 'paint', tone('#b23a3a', 2, 4, D, 0.04));
  return finalize(
    'butcher-shop',
    'Butcher Shop',
    'building',
    'A red-brick butcher shop with a cream awning, hanging sign and steep tiled roof.',
    0.72,
    v.cells(),
  );
}

function bookshop(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const wall = '#3f5d6b';
  const trim = '#e9dfc8';
  const top = shopBody(v, W, D, 3, wall, trim, '#d9a441', '#4a4f55', { upper: '#4a6b7a', door: 4 });
  awning(v, W, D, 3, '#3f7b63');
  // Gold reading-room dormer on the roof.
  for (let x = 3; x <= 5; x++) {
    for (let y = top + 1; y <= top + 2; y++) v.set(x, y, D - 1, 'paint', tone(C.gold, x, y, D - 1, 0.05));
  }
  v.set(4, top + 2, D - 1, 'glass', glassTone(C.glassWarm, 4, top + 2, D - 1));
  chimney(v, 1, 2, top + 2, 2, C.brickDark);
  return finalize(
    'bookshop',
    'Bookshop',
    'building',
    'A tall navy bookshop with a green awning, gold sign and a small reading-room dormer.',
    0.72,
    v.cells(),
  );
}

function flowerShop(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const wall = '#cfe0c3';
  const trim = '#f7f4e8';
  const top = shopBody(v, W, D, 2, wall, trim, '#d96c8a', '#6f7f6a', { upper: '#dcead2', door: 4 });
  awning(v, W, D, 3, '#e88aa3');
  pitchedRoof(v, W, D, top + 1, '#6f7f6a', trim);
  // Flower boxes under the shop windows.
  for (const x of [1, 2, 6, 7]) {
    v.set(x, 0, D, 'wood', tone(C.wood, x, 0, D, 0.05));
    v.set(x, 1, D, 'paint', tone(x % 2 === 0 ? '#e88aa3' : '#f2c14e', x, 1, D, 0.05));
  }
  return finalize(
    'flower-shop',
    'Flower Shop',
    'building',
    'A pale green flower shop with a pink striped awning and flower boxes along the front.',
    0.72,
    v.cells(),
  );
}

function barberShop(): Blueprint {
  const v = new Vox();
  const W = 8;
  const D = 5;
  const wall = '#e9e4d8';
  const trim = '#ffffff';
  const top = shopBody(v, W, D, 2, wall, trim, '#2f6f73', '#6b6f75', { upper: '#f1ede3', door: 3 });
  awning(v, W, D, 3, '#c94f4f');
  // Barber pole beside the door: red, white and blue stripes.
  const pole = ['#c94f4f', '#ffffff', '#3f6fb5', '#c94f4f', '#ffffff', '#3f6fb5'];
  for (let y = 0; y < 4; y++) v.set(5, y, D, 'paint', tone(pole[y], 5, y, D, 0.04));
  v.set(5, 4, D, 'steel', tone(C.steel, 5, 4, D, 0.04));
  chimney(v, 1, 2, top + 2, 2, C.brickRed);
  return finalize(
    'barber-shop',
    'Barber Shop',
    'building',
    'A cream barber shop with a red awning and a striped red, white and blue barber pole.',
    0.72,
    v.cells(),
  );
}

function pharmacy(): Blueprint {
  const v = new Vox();
  const W = 9;
  const D = 5;
  const wall = '#eef1ec';
  const trim = '#ffffff';
  const top = shopBody(v, W, D, 3, wall, trim, '#2f8f5b', '#5d6b66', { upper: '#f4f7f2', door: 4 });
  awning(v, W, D, 3, '#4fae78');
  // Green cross sign above the roofline.
  const cross = '#2f8f5b';
  for (let y = top + 1; y <= top + 3; y++) v.set(4, y, D, 'paint', tone(cross, 4, y, D, 0.04));
  for (let x = 3; x <= 5; x++) v.set(x, top + 2, D, 'paint', tone(cross, x, top + 2, D, 0.04));
  chimney(v, 1, 2, top + 2, 2, C.brickDark);
  return finalize(
    'pharmacy',
    'Pharmacy',
    'building',
    'A clean white pharmacy with a green awning and a bright green cross above the roof.',
    0.72,
    v.cells(),
  );
}

function bank(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 6;
  const wall = '#d8d2c4';
  const trim = '#f0eadc';
  const top = shopBody(v, W, D, 2, wall, trim, '#b08a3e', '#8a857a', { upper: '#e2dccf', door: 5, doubleDoor: true });
  // Classical portico: columns, entablature and pediment.
  columns(v, [1, 3, 7, 9], D, 0, 3, trim);
  for (let x = 0; x <= W - 1; x++) v.set(x, 4, D, 'concrete', tone(trim, x, 4, D, 0.04));
  for (let r = 0; r < 3; r++) {
    for (let x = 1 + r; x <= W - 2 - r; x++) v.set(x, top + 1 + r, D, 'concrete', tone(trim, x, top + 1 + r, D, 0.04));
  }
  steps(v, 3, 7, D, 0, C.concreteLight);
  return finalize(
    'bank',
    'Bank',
    'building',
    'A stone bank with a columned portico, gold sign and a classical pediment.',
    0.72,
    v.cells(),
  );
}

function postOffice(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 5;
  const wall = '#b05a44';
  const trim = '#f0e2c8';
  const top = shopBody(v, W, D, 2, wall, trim, '#2f5d9e', '#6b5a52', { upper: '#c27058', door: 4 });
  awning(v, W, D, 3, '#2f5d9e');
  // Small clock tower over the entrance.
  for (let y = top + 1; y <= top + 4; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 4 || x === 6 || z === 1 || z === 3;
        if (edge) v.set(x, y, z, 'brick', tone(y === top + 4 ? C.brickDark : wall, x, y, z, 0.05, 2));
      }
    }
  }
  v.set(5, top + 3, 3, 'glass', glassTone(C.glassWarm, 5, top + 3, 3));
  v.set(5, top + 4, 3, 'paint', tone(C.gold, 5, top + 4, 3, 0.04));
  return finalize(
    'post-office',
    'Post Office',
    'building',
    'A red-brick post office with a blue awning, blue sign and a small clock tower.',
    0.72,
    v.cells(),
  );
}

function policeStation(): Blueprint {
  const v = new Vox();
  const W = 10;
  const D = 5;
  const wall = '#8fa3b5';
  const trim = '#eef1f4';
  const top = shopBody(v, W, D, 2, wall, trim, '#24476b', '#4f5b66', { upper: '#a3b6c7', door: 4 });
  awning(v, W, D, 3, '#24476b');
  // Blue and white light bar over the door.
  for (let x = 3; x <= 5; x++) v.set(x, 4, D, 'paint', tone(x % 2 === 0 ? '#3f7bd9' : '#ffffff', x, 4, D, 0.04));
  // Notice board beside the door.
  for (let y = 1; y <= 2; y++) v.set(7, y, D, 'paint', tone(trim, 7, y, D, 0.04));
  chimney(v, 1, 2, top + 2, 2, C.brickDark);
  return finalize(
    'police-station',
    'Police Station',
    'building',
    'A blue-grey police station with a dark blue awning, notice board and blue light bar.',
    0.72,
    v.cells(),
  );
}

function trainStation(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 6;
  const wall = '#c98a5e';
  const trim = '#f0e2c8';
  const top = shopBody(v, W, D, 2, wall, trim, '#3f5d6b', '#6f6a63', { upper: '#d69a70', door: 6, doubleDoor: true });
  // Platform canopy across the front.
  for (let x = 0; x <= W - 1; x++) v.set(x, 4, D, 'steel', tone(C.steelBlue, x, 4, D, 0.05));
  columns(v, [1, 4, 9, 11], D, 0, 3, C.steelDark);
  // Clock tower on the left side.
  for (let y = top + 1; y <= top + 6; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 1; z <= 3; z++) {
        const edge = x === 1 || x === 3 || z === 1 || z === 3;
        if (edge) v.set(x, y, z, 'brick', tone(y === top + 6 ? C.brickDark : wall, x, y, z, 0.05, 2));
      }
    }
  }
  v.set(2, top + 4, 3, 'glass', glassTone(C.glassWarm, 2, top + 4, 3));
  v.set(2, top + 5, 3, 'glass', glassTone(C.glassLight, 2, top + 5, 3));
  v.set(2, top + 7, 2, 'roof', tone('#6f6a63', 2, top + 7, 2, 0.05));
  return finalize(
    'train-station',
    'Train Station',
    'building',
    'A brick railway station with a front platform canopy, double doors and a tall clock tower.',
    0.72,
    v.cells(),
  );
}

function busGarage(): Blueprint {
  const v = new Vox();
  const W = 13;
  const D = 6;
  const wall = '#7f9a9c';
  const trim = '#d7dcd8';
  const top = shopBody(v, W, D, 2, wall, trim, '#d98a2b', '#5c6468', { upper: '#8faaac', door: 6 });
  // Three wide steel roller doors across the front.
  for (const x0 of [1, 5, 9]) {
    for (let x = x0; x <= x0 + 2; x++) {
      for (let y = 1; y <= 2; y++) v.set(x, y, D - 1, 'steel', tone(y % 2 === 0 ? C.steel : C.steelDark, x, y, D - 1, 0.05));
    }
  }
  // Yellow and dark safety stripe in front of the doors.
  for (let x = 1; x <= W - 2; x++) v.set(x, 4, D, 'paint', tone(x % 2 === 0 ? '#e0a83c' : C.charcoal, x, 4, D, 0.04));
  // Rooftop vents.
  for (const x of [2, 6, 10]) {
    for (let y = top + 1; y <= top + 2; y++) v.set(x, y, 2, 'steel', tone(C.steelDark, x, y, 2, 0.05));
  }
  return finalize(
    'bus-garage',
    'Bus Garage',
    'building',
    'A wide teal bus garage with three steel roller doors, a safety stripe and rooftop vents.',
    0.74,
    v.cells(),
  );
}

function cinema(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const wall = '#6b3f4a';
  const trim = '#e8d9b8';
  const top = shopBody(v, W, D, 2, wall, trim, '#e0a83c', '#3f3a40', { upper: '#7a4a56', door: 5, doubleDoor: true });
  // Marquee canopy with bulb dots.
  for (let x = 1; x <= W - 2; x++) {
    v.set(x, 3, D, 'paint', tone(x % 2 === 0 ? '#e0a83c' : C.creamLight, x, 3, D, 0.04));
    v.set(x, 4, D, 'paint', tone(C.charcoal, x, 4, D, 0.04));
  }
  for (let x = 2; x <= W - 3; x += 2) v.set(x, 4, D, 'paint', tone('#fff2c4', x, 4, D, 0.03));
  // Tall gold sign board above the roof.
  for (let x = 4; x <= 7; x++) {
    for (let y = top + 1; y <= top + 4; y++) {
      const border = x === 4 || x === 7 || y === top + 1 || y === top + 4;
      v.set(x, y, D - 1, 'paint', tone(border ? '#e0a83c' : '#8f2f3a', x, y, D - 1, 0.05));
    }
  }
  return finalize(
    'cinema',
    'Cinema',
    'building',
    'A maroon cinema with a gold marquee canopy, bulb lights and a tall rooftop sign.',
    0.72,
    v.cells(),
  );
}

function theatre(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 6;
  const wall = '#e3c9a8';
  const trim = '#f7ecd8';
  const top = shopBody(v, W, D, 2, wall, trim, '#b23a3a', '#7a4a3f', { upper: '#ecd6b8', door: 5 });
  // Red carpet awning and gold-trimmed columns.
  awning(v, W, D, 3, '#b23a3a');
  columns(v, [1, 3, 7, 9], D, 0, 2, trim);
  // Gold name board over the entrance.
  for (let x = 4; x <= 6; x++) v.set(x, 4, D, 'paint', tone(C.gold, x, 4, D, 0.05));
  // Rooftop fly tower.
  for (let y = top + 1; y <= top + 2; y++) {
    for (let x = 3; x <= 7; x++) {
      for (let z = 1; z <= 4; z++) {
        const edge = x === 3 || x === 7 || z === 1 || z === 4;
        if (edge) v.set(x, y, z, 'paint', tone(y === top + 2 ? '#7a4a3f' : wall, x, y, z, 0.04));
      }
    }
  }
  return finalize(
    'theatre',
    'Theatre',
    'building',
    'A cream theatre with a red carpet awning, gold-trimmed columns and a rooftop fly tower.',
    0.72,
    v.cells(),
  );
}

function museum(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const wall = '#d9d2c0';
  const trim = '#f2ecdc';
  const top = shopBody(v, W, D, 2, wall, trim, '#5d6b7a', '#8a8578', { upper: '#e2dccd', door: 5, doubleDoor: true });
  // Grand steps and a row of columns.
  steps(v, 2, 9, D, 0, C.concreteLight);
  columns(v, [1, 3, 8, 10], D, 1, 3, trim);
  for (let x = 0; x <= W - 1; x++) v.set(x, 4, D, 'concrete', tone(trim, x, 4, D, 0.04));
  // Low stone dome on the roof.
  for (let r = 0; r < 3; r++) {
    const x0 = 3 + r;
    const x1 = 8 - r;
    const z0 = r === 2 ? 2 : 1 + r;
    const z1 = r === 2 ? 3 : 4 - r;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        v.set(x, top + 1 + r, z, 'roof', tone(r === 2 ? C.gold : '#9a9588', x, top + 1 + r, z, 0.05));
      }
    }
  }
  return finalize(
    'museum',
    'Museum',
    'building',
    'A grand stone museum with front steps, a row of columns and a low rooftop dome.',
    0.72,
    v.cells(),
  );
}

function artGallery(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 5;
  const wall = '#f0efe9';
  const trim = '#d8d6ce';
  const top = shopBody(v, W, D, 2, wall, trim, '#d96c4a', '#9aa0a6', { upper: '#f6f5f0', door: 5 });
  // Colourful banner strip above the entrance.
  const banner = ['#d96c4a', '#e0a83c', '#4fae78', '#3f7bd9', '#9a6fc4'];
  for (let x = 1; x <= W - 2; x++) v.set(x, 4, D, 'paint', tone(banner[x % banner.length], x, 4, D, 0.04));
  // Glass skylight along the roof.
  for (let x = 2; x <= W - 3; x++) v.set(x, top, 2, 'glass', glassTone(C.glassLight, x, top, 2));
  // Sculpture plinth by the door.
  for (let y = 0; y <= 1; y++) v.set(8, y, D, 'concrete', tone(C.concreteLight, 8, y, D, 0.04));
  v.set(8, 2, D, 'paint', tone(C.gold, 8, 2, D, 0.05));
  return finalize(
    'art-gallery',
    'Art Gallery',
    'building',
    'A white modern art gallery with a colourful banner strip, glass skylight and a gold sculpture.',
    0.74,
    v.cells(),
  );
}

function communityHall(): Blueprint {
  const v = new Vox();
  const W = 11;
  const D = 6;
  const wall = '#c98f62';
  const trim = '#f0e0c4';
  const top = shopBody(v, W, D, 1, wall, trim, '#3f7b63', '#7a4f3d', { upper: '#d69f74', door: 5 });
  awning(v, W, D, 3, '#3f7b63');
  pitchedRoof(v, W, D, top + 1, '#7a4f3d', trim);
  // Bell tower over the entrance.
  for (let y = top + 1; y <= top + 5; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 2; z <= 4; z++) {
        const edge = x === 4 || x === 6 || z === 2 || z === 4;
        if (edge) v.set(x, y, z, 'wood', tone(y === top + 5 ? C.woodDark : C.wood, x, y, z, 0.05));
      }
    }
  }
  v.set(5, top + 4, 4, 'paint', tone(C.gold, 5, top + 4, 4, 0.05));
  for (let x = 4; x <= 6; x++) {
    for (let z = 2; z <= 4; z++) v.set(x, top + 6, z, 'roof', tone('#7a4f3d', x, top + 6, z, 0.05));
  }
  return finalize(
    'community-hall',
    'Community Hall',
    'building',
    'A timber-trimmed brick hall with a green awning, pitched roof and a small bell tower.',
    0.74,
    v.cells(),
  );
}

function courthouse(): Blueprint {
  const v = new Vox();
  const W = 12;
  const D = 6;
  const wall = '#cfc7b4';
  const trim = '#efe8d6';
  const top = shopBody(v, W, D, 3, wall, trim, '#7a5a3a', '#7d7a70', { upper: '#d9d2c1', door: 5, doubleDoor: true });
  steps(v, 2, 9, D, 0, C.concreteLight);
  columns(v, [1, 3, 8, 10], D, 1, 3, trim);
  for (let x = 0; x <= W - 1; x++) v.set(x, 4, D, 'concrete', tone(trim, x, 4, D, 0.04));
  // Pediment above the roof.
  for (let r = 0; r < 3; r++) {
    for (let x = 1 + r; x <= W - 2 - r; x++) v.set(x, top + 1 + r, D, 'concrete', tone(trim, x, top + 1 + r, D, 0.04));
  }
  // Flag pole on the roof.
  for (let y = top + 1; y <= top + 5; y++) v.set(10, y, 2, 'steel', tone(C.steel, 10, y, 2, 0.05));
  v.set(9, top + 5, 2, 'paint', tone('#b23a3a', 9, top + 5, 2, 0.05));
  v.set(9, top + 4, 2, 'paint', tone('#b23a3a', 9, top + 4, 2, 0.05));
  return finalize(
    'courthouse',
    'Courthouse',
    'building',
    'A stately stone courthouse with steps, columns, a classical pediment and a rooftop flag.',
    0.72,
    v.cells(),
  );
}

export function buildingsExtra3(): Blueprint[] {
  return [
    bakery(),
    butcherShop(),
    bookshop(),
    flowerShop(),
    barberShop(),
    pharmacy(),
    bank(),
    postOffice(),
    policeStation(),
    trainStation(),
    busGarage(),
    cinema(),
    theatre(),
    museum(),
    artGallery(),
    communityHall(),
    courthouse(),
  ];
}

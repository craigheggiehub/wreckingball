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
} from './blueprints';
import { tagged } from './tags';

/* Extra civic, sport and fun buildings. */

/** Flat roof slab at y with a low parapet at y+1. */
function flatCap(v: Vox, x0: number, x1: number, z0: number, z1: number, y: number, color: string, trim: string): void {
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      v.set(x, y, z, 'roof', tone(edge ? shade(color, -0.14) : color, x, y, z, 0.05));
      if (edge) v.set(x, y + 1, z, 'concrete', tone(trim, x, y + 1, z, 0.04));
    }
  }
}

/** Small 3-wide block letters for shop signs. */
const MINI: Record<string, string[]> = {
  A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'],
  C: ['.XX', 'X..', 'X..', 'X..', '.XX'],
  D: ['XX.', 'X.X', 'X.X', 'X.X', 'XX.'],
  E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'],
  G: ['.XX', 'X..', 'X.X', 'X.X', '.XX'],
  H: ['X.X', 'X.X', 'XXX', 'X.X', 'X.X'],
  I: ['X', 'X', 'X', 'X', 'X'],
  L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
  O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
  R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'],
  S: ['.XX', 'X..', '.XX', '..X', 'XX.'],
  T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
  Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'],
};

function signText(v: Vox, text: string, x0: number, yTop: number, z: number, color: string, mat: MatKey = 'paint'): void {
  let x = x0;
  for (const ch of text) {
    const glyph = MINI[ch];
    if (!glyph) {
      x += 2;
      continue;
    }
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] !== 'X') continue;
        v.set(x + c, yTop - r, z, mat, tone(color, x + c, yTop - r, z, 0.03));
      }
    }
    x += glyph[0].length + 1;
  }
}

function toyShop(): Blueprint {
  const v = new Vox();
  const cream = '#f6edd8';
  const red = '#d94b45';
  const yellow = '#f4c72e';
  const blue = '#2f6fb3';
  // Floor slab and ground-floor shell.
  for (let x = 0; x <= 10; x++) for (let z = 0; z <= 8; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.06));
  for (let y = 1; y <= 4; y++) {
    paintShell(v, 0, 10, y, 0, 8, 'paint', (x, yy, z) => {
      const post = (x === 0 || x === 10) && (z === 0 || z === 8);
      return tone(post ? red : cream, x, yy, z, 0.04);
    });
  }
  // Big display window and door on the front.
  for (const y of [1, 2, 3]) {
    for (const x of [1, 2, 3, 4]) v.set(x, y, 8, 'glass', glassTone(C.glassLight, x, y, 8));
    for (const x of [6, 7, 8]) v.set(x, y, 8, 'glass', glassTone(C.glassBlue, x, y, 8));
  }
  // Toys in the window made from bright blocks.
  v.set(2, 2, 8, 'paint', '#e2574c');
  v.set(3, 2, 8, 'paint', yellow);
  v.set(3, 3, 8, 'paint', blue);
  v.set(7, 2, 8, 'paint', yellow);
  v.set(1, 2, 0, 'glass', glassTone(C.glassLight, 1, 2, 0));
  v.set(1, 3, 0, 'glass', glassTone(C.glassLight, 1, 3, 0));
  // Striped awning over the window and door.
  for (let x = 1; x <= 8; x++) v.set(x, 4, 9, 'paint', tone(x % 2 === 0 ? '#f7f2e6' : red, x, 4, 9, 0.04));
  // Red floor band between the two storeys.
  for (let x = 0; x <= 10; x++) for (let z = 0; z <= 8; z++) v.set(x, 5, z, 'paint', tone(red, x, 5, z, 0.05));
  // Upper floor with yellow walls and blue corner bands.
  for (let y = 6; y <= 9; y++) {
    paintShell(v, 0, 10, y, 0, 8, 'paint', (x, yy, z) => {
      const post = (x === 0 || x === 10) && (z === 0 || z === 8);
      return tone(post ? blue : yellow, x, yy, z, 0.045);
    });
  }
  for (const x of [2, 3, 7, 8]) {
    for (const y of [7, 8]) v.set(x, y, 8, 'glass', glassPick(x, y, 8, 4));
  }
  for (const z of [3, 4, 5]) {
    for (const y of [7, 8]) {
      v.set(0, y, z, 'glass', glassPick(0, y, z, 5));
      v.set(10, y, z, 'glass', glassPick(10, y, z, 5));
    }
  }
  flatCap(v, 0, 10, 0, 8, 10, blue, '#f7f2e6');
  // Rooftop TOY sign board facing the front.
  for (let x = 0; x <= 10; x++) {
    for (let y = 11; y <= 16; y++) v.set(x, y, 7, 'dark', tone('#1f2a36', x, y, 7, 0.05));
  }
  signText(v, 'TOY', 0, 15, 7, yellow);
  // A toy brick sitting on the roof beside the sign.
  for (let x = 0; x <= 2; x++) for (let z = 0; z <= 2; z++) v.set(x, 11, z, 'paint', tone('#e2574c', x, 11, z, 0.05));
  v.set(0, 12, 0, 'paint', '#e2574c');
  v.set(2, 12, 2, 'paint', '#e2574c');
  return tagged(
    finalize('toy-shop', 'Toy Shop', 'building', 'A bright toy shop with a red and yellow front, striped awnings and a big TOY sign on the roof.', 0.58, v.cells()),
    'shop',
    'fun',
  );
}

function sweetShop(): Blueprint {
  const v = new Vox();
  const pink = '#f19ab5';
  const pale = '#ffe1ea';
  const white = '#fff6f8';
  const roofRed = '#e0506f';
  for (let x = 0; x <= 8; x++) for (let z = 0; z <= 7; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.06));
  for (let y = 1; y <= 3; y++) {
    paintShell(v, 0, 8, y, 0, 7, 'paint', (x, yy, z) => {
      const post = (x === 0 || x === 8) && (z === 0 || z === 7);
      return tone(post ? pale : pink, x, yy, z, 0.04);
    });
  }
  // Shop window with jars and a dark red door.
  for (const y of [1, 2]) {
    for (const x of [1, 2, 3, 4]) v.set(x, y, 7, 'glass', glassTone(C.glassLight, x, y, 7));
  }
  v.set(2, 2, 7, 'paint', '#f4c72e');
  v.set(3, 2, 7, 'paint', '#e0506f');
  for (let y = 1; y <= 3; y++) {
    for (const x of [6, 7]) v.set(x, y, 7, 'wood', tone('#8f3542', x, y, 7, 0.05));
  }
  // Striped pink and white awning.
  for (let x = 0; x <= 5; x++) v.set(x, 4, 8, 'paint', tone(x % 2 === 0 ? pink : white, x, 4, 8, 0.04));
  // Upper floor with white walls and pink trim.
  for (let x = 0; x <= 8; x++) for (let z = 0; z <= 7; z++) v.set(x, 4, z, 'paint', tone(white, x, 4, z, 0.03));
  for (let y = 5; y <= 7; y++) {
    paintShell(v, 0, 8, y, 0, 7, 'paint', (x, yy, z) => {
      const post = (x === 0 || x === 8) && (z === 0 || z === 7);
      return tone(post ? pink : white, x, yy, z, 0.04);
    });
  }
  for (const x of [2, 3, 5, 6]) for (const y of [5, 6]) v.set(x, y, 7, 'glass', glassPick(x, y, 7, 2));
  flatCap(v, 0, 8, 0, 7, 8, roofRed, white);
  // Giant swirl lollipop on the roof.
  for (let y = 9; y <= 11; y++) v.set(4, y, 4, 'steel', tone(C.steel, 4, y, 4, 0.05));
  for (let y = 12; y <= 16; y++) {
    for (let x = 1; x <= 7; x++) {
      for (const z of [3, 4]) {
        const dx = x - 4;
        const dy = y - 14;
        const r = Math.hypot(dx, dy);
        if (r > 2.7) continue;
        const swirl = (Math.floor(Math.atan2(dy, dx) * 1.6 + r * 1.1) % 2 + 2) % 2;
        v.set(x, y, z, 'paint', tone(swirl === 0 ? '#ff7aa2' : white, x, y, z, 0.03));
      }
    }
  }
  return tagged(
    finalize('sweet-shop', 'Sweet Shop', 'building', 'A pink sweet shop with a striped awning and a giant swirl lollipop on the roof.', 0.6, v.cells()),
    'shop',
    'fun',
  );
}

function spaceCentre(): Blueprint {
  const v = new Vox();
  const white = '#f0f2f3';
  const red = '#d9433a';
  const steel = '#8d979d';
  // Concrete launch pad.
  for (let x = 0; x <= 14; x++) {
    for (let z = 0; z <= 10; z++) v.set(x, 0, z, 'concrete', tone(z === 0 || z === 10 || x === 0 || x === 14 ? C.concreteDark : C.concrete, x, 0, z, 0.06));
  }
  // Assembly hangar on the left.
  for (let y = 1; y <= 10; y++) {
    paintShell(v, 0, 6, y, 0, 10, 'concrete', (x, yy, z) => {
      const band = yy === 4 || yy === 8;
      return tone(band ? C.steel : C.concreteLight, x, yy, z, 0.04);
    });
  }
  // Slatted hangar door on the front and small side windows.
  for (let y = 1; y <= 6; y++) {
    for (let x = 1; x <= 5; x++) {
      const slat = y % 2 === 0 ? '#6f7c86' : '#8896a0';
      v.set(x, y, 10, 'steel', tone(slat, x, y, 10, 0.05));
    }
  }
  for (const z of [3, 7]) for (const y of [5, 6]) v.set(0, y, z, 'glass', glassTone(C.glassBlue, 0, y, z));
  flatCap(v, 0, 6, 0, 10, 11, steel, '#d6dadd');
  // Rocket body, stripes and nose cone.
  for (let y = 1; y <= 14; y++) {
    for (let x = 10; x <= 12; x++) {
      for (let z = 4; z <= 6; z++) {
        let color = white;
        if (y === 3 || y === 4) color = '#3d6fb0';
        if (y === 9) color = red;
        if (y >= 12 && y <= 14 && z === 6 && x === 11) continue;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.035));
      }
    }
  }
  // Porthole window.
  v.set(11, 10, 6, 'glass', glassTone(C.glassLight, 11, 10, 6));
  // Nose cone.
  for (let x = 10; x <= 12; x++) {
    for (let z = 4; z <= 6; z++) v.set(x, 15, z, 'paint', tone(red, x, 15, z, 0.04));
  }
  for (let x = 10; x <= 12; x++) for (let z = 4; z <= 6; z++) v.set(x, 16, z, 'paint', tone(red, x, 16, z, 0.04));
  for (let y = 17; y <= 20; y++) v.set(11, y, 5, 'paint', tone(y === 20 ? '#f4c72e' : red, 11, y, 5, 0.04));
  // Fins.
  for (let y = 1; y <= 4; y++) {
    v.set(9, y, 5, 'paint', tone(red, 9, y, 5, 0.05));
    v.set(13, y, 5, 'paint', tone(red, 13, y, 5, 0.05));
    v.set(8, y, 5, 'paint', tone(red, 8, y, 5, 0.05));
    v.set(14, y, 5, 'paint', tone(red, 14, y, 5, 0.05));
    v.set(11, y, 7, 'paint', tone(red, 11, y, 7, 0.05));
    v.set(11, y, 8, 'paint', tone(red, 11, y, 8, 0.05));
  }
  // Steel service gantry with arms reaching the rocket.
  for (let y = 1; y <= 19; y++) {
    for (let x = 7; x <= 8; x++) {
      for (let z = 2; z <= 3; z++) {
        const brace = y % 3 === 0;
        v.set(x, y, z, 'steel', tone(brace ? C.steelDark : steel, x, y, z, 0.05));
      }
    }
  }
  for (const y of [8, 12, 15]) {
    for (let x = 7; x <= 9; x++) v.set(x, y, 5, 'steel', tone(steel, x, y, 5, 0.05));
  }
  v.set(8, 20, 2, 'steel', C.steelDark);
  return tagged(
    finalize('space-centre', 'Space Centre', 'building', 'A white rocket on its pad beside a steel gantry and a hangar with a big slatted door.', 0.58, v.cells()),
    'work',
    'fun',
  );
}

function lido(): Blueprint {
  const v = new Vox();
  // Tiled pool deck.
  for (let x = 0; x <= 14; x++) {
    for (let z = 0; z <= 10; z++) {
      const checker = (x + z) % 2 === 0;
      v.set(x, 0, z, 'concrete', tone(checker ? '#e3ded2' : '#cfc9bb', x, 0, z, 0.05));
    }
  }
  // Pool basin: blue water with white lane lines.
  for (let x = 2; x <= 12; x++) {
    for (let z = 4; z <= 9; z++) {
      const lane = z === 6 || z === 8;
      const col = lane ? '#f2f7fa' : (x + z) % 2 === 0 ? '#3fa7c9' : '#58b6d6';
      v.set(x, 0, z, lane ? 'paint' : 'glass', tone(col, x, 0, z, 0.04));
    }
  }
  // Pool edge trim.
  for (let x = 1; x <= 13; x++) {
    v.set(x, 1, 4, 'concrete', tone(C.creamLight, x, 1, 4, 0.04));
    v.set(x, 1, 10, 'concrete', tone(C.creamLight, x, 1, 10, 0.04));
  }
  for (let z = 4; z <= 10; z++) {
    v.set(1, 1, z, 'concrete', tone(C.creamLight, 1, 1, z, 0.04));
    v.set(13, 1, z, 'concrete', tone(C.creamLight, 13, 1, z, 0.04));
  }
  // Changing-room pavilion at the back left.
  for (let y = 1; y <= 5; y++) {
    paintShell(v, 0, 5, y, 0, 2, 'paint', (x, yy, z) => {
      const door = z === 2 && (x === 1 || x === 2) && yy <= 3;
      if (door) return tone('#2f6fb3', x, yy, z, 0.04);
      const win = z === 2 && x === 4 && (yy === 3 || yy === 4);
      if (win) return glassTone(C.glassLight, x, yy, z);
      const band = yy === 3;
      return tone(band ? '#e2574c' : '#f3ebda', x, yy, z, 0.04);
    });
  }
  flatCap(v, 0, 5, 0, 2, 6, '#e2574c', '#f3ebda');
  // Yellow slide tower on the right.
  for (let y = 1; y <= 5; y++) {
    v.set(12, y, 0, 'steel', tone(C.steel, 12, y, 0, 0.05));
    v.set(14, y, 0, 'steel', tone(C.steel, 14, y, 0, 0.05));
    v.set(12, y, 2, 'steel', tone(C.steel, 12, y, 2, 0.05));
    v.set(14, y, 2, 'steel', tone(C.steel, 14, y, 2, 0.05));
  }
  for (let x = 12; x <= 14; x++) for (let z = 0; z <= 2; z++) v.set(x, 5, z, 'steel', tone(C.steelDark, x, 5, z, 0.05));
  for (let i = 0; i <= 5; i++) {
    for (const x of [11, 12]) v.set(x, 5 - i, 2 + i, 'paint', tone('#f4c72e', x, 5 - i, 2 + i, 0.04));
  }
  for (let y = 1; y <= 4; y++) v.set(14, y, 3, 'steel', tone(C.steelDark, 14, y, 3, 0.05));
  // Loungers on the front deck.
  for (const x0 of [4, 9]) {
    v.set(x0, 1, 10, 'paint', tone('#2f6fb3', x0, 1, 10, 0.04));
    v.set(x0 + 1, 1, 10, 'paint', tone('#f7f2e6', x0 + 1, 1, 10, 0.04));
    v.set(x0 + 2, 1, 10, 'paint', tone('#2f6fb3', x0 + 2, 1, 10, 0.04));
  }
  return tagged(
    finalize('lido', 'Lido', 'building', 'An open-air lido with a blue pool, lane lines, a small pavilion and a yellow slide.', 0.56, v.cells()),
    'sport',
    'fun',
  );
}

function footballStadium(): Blueprint {
  const v = new Vox();
  const seatRed = '#d94b45';
  const seatWhite = '#f3ebda';
  // Base slab.
  for (let x = 0; x <= 16; x++) {
    for (let z = 0; z <= 12; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.05));
  }
  // Striped green pitch with white markings.
  for (let x = 3; x <= 13; x++) {
    for (let z = 3; z <= 10; z++) {
      const stripe = Math.floor(z / 2) % 2 === 0;
      let color = stripe ? '#3c8a4e' : '#4a9a5c';
      let mat: MatKey = 'paint';
      if (x === 3 || x === 13 || z === 3 || z === 10 || z === 6) {
        color = '#f4f6f2';
      }
      const dx = x - 8;
      const dz = z - 6.5;
      const r = Math.hypot(dx, dz);
      if (r > 2.3 && r < 2.9) color = '#f4f6f2';
      v.set(x, 0, z, mat, tone(color, x, 0, z, 0.04));
    }
  }
  // Stepped back stand.
  for (let z = 0; z <= 2; z++) {
    const top = 10 - z * 2;
    for (let x = 0; x <= 16; x++) {
      for (let y = 1; y <= top; y++) {
        const seat = y === top;
        const col = seat ? (Math.floor(x / 2) % 2 === 0 ? seatRed : seatWhite) : C.concrete;
        v.set(x, y, z, seat ? 'paint' : 'concrete', tone(col, x, y, z, 0.05));
      }
    }
  }
  // Stepped side stands.
  for (const [x0, xs] of [
    [0, [0, 1]],
    [16, [16, 15]],
  ] as Array<[number, number[]]>) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      const top = 9 - i * 2;
      for (let z = 3; z <= 10; z++) {
        for (let y = 1; y <= top; y++) {
          const seat = y === top;
          const col = seat ? (Math.floor(z / 2) % 2 === 0 ? seatRed : seatWhite) : C.concrete;
          v.set(x, y, z, seat ? 'paint' : 'concrete', tone(col, x, y, z, 0.05));
        }
      }
    }
    void x0;
  }
  // Cantilever roof over the back stand.
  for (let x = 0; x <= 16; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 11, z, 'roof', tone(C.steelDark, x, 11, z, 0.05));
    v.set(x, 11, 2, 'steel', tone(C.steel, x, 11, 2, 0.05));
  }
  // Scoreboard with the word GOAL on the back stand.
  for (let x = 0; x <= 16; x++) {
    for (let y = 12; y <= 16; y++) v.set(x, y, 0, 'dark', tone('#1d2833', x, y, 0, 0.06));
  }
  signText(v, 'GOAL', 1, 15, 0, '#ffd166');
  // Front floodlight masts.
  for (const x of [0, 16]) {
    for (let y = 1; y <= 12; y++) v.set(x, y, 12, 'steel', tone(C.steel, x, y, 12, 0.05));
    v.set(x, 13, 11, 'glass', glassTone(C.glassLight, x, 13, 11));
    v.set(x, 13, 12, 'glass', glassTone(C.glassLight, x, 13, 12));
    v.set(x === 0 ? 1 : 15, 13, 12, 'glass', glassTone(C.glassLight, x === 0 ? 1 : 15, 13, 12));
  }
  return tagged(
    finalize('football-stadium', 'Football Stadium', 'building', 'A football stadium with a striped green pitch, red and white stands and a GOAL scoreboard.', 0.52, v.cells()),
    'sport',
    'fun',
  );
}

function skiChalet(): Blueprint {
  const v = new Vox();
  const wood = '#a06d40';
  const woodDark = '#6f4a2c';
  const snow = '#f6fafc';
  // Stone base and timber log walls.
  for (let y = 0; y <= 6; y++) {
    paintShell(v, 0, 10, y, 0, 7, 'paint', (x, yy, z) => {
      const corner = (x === 0 || x === 10) && (z === 0 || z === 7);
      if (yy <= 1) return tone(corner ? C.concreteDark : C.concrete, x, yy, z, 0.06);
      if (corner) return tone(woodDark, x, yy, z, 0.05);
      return tone(yy % 2 === 0 ? wood : '#b98553', x, yy, z, 0.05);
    });
  }
  for (let x = 0; x <= 10; x++) for (let z = 0; z <= 7; z++) v.set(x, 2, z, 'wood', tone(woodDark, x, 2, z, 0.06));
  // Door, warm windows and red shutters on the front.
  for (let y = 2; y <= 4; y++) for (const x of [4, 5]) v.set(x, y, 7, 'wood', tone('#4d3320', x, y, 7, 0.05));
  for (const x0 of [1, 8]) {
    for (const y of [3, 4]) {
      v.set(x0, y, 7, 'glass', glassTone('#f6cd6b', x0, y, 7));
      v.set(x0 + 1, y, 7, 'glass', glassTone('#f6cd6b', x0 + 1, y, 7));
    }
    for (const y of [3, 4]) {
      v.set(x0 === 1 ? 0 : 10, y, 7, 'paint', tone('#b23a35', x0 === 1 ? 0 : 10, y, 7, 0.04));
      v.set(x0 === 1 ? 3 : 7, y, 7, 'paint', tone('#b23a35', x0 === 1 ? 3 : 7, y, 7, 0.04));
    }
  }
  // Wide upper-floor window.
  for (let x = 3; x <= 7; x++) for (const y of [5, 6]) v.set(x, y, 7, 'glass', glassPick(x, y, 7, 6));
  // Balcony deck and timber railing.
  for (let x = 0; x <= 10; x++) v.set(x, 4, 8, 'wood', tone('#b98553', x, 4, 8, 0.05));
  for (let x = 0; x <= 10; x++) {
    v.set(x, 5, 8, 'wood', tone(wood, x, 5, 8, 0.05));
    if (x % 2 === 0) v.set(x, 6, 8, 'wood', tone(woodDark, x, 6, 8, 0.05));
  }
  // Steep snow-covered roof with a ridge along x.
  for (let r = 0; r <= 3; r++) {
    for (let z = r; z <= 7 - r; z++) {
      for (let x = 0; x <= 10; x++) {
        const col = r === 0 && z === 0 ? woodDark : snow;
        v.set(x, 7 + r, z, r === 0 && z === 0 ? 'wood' : 'roof', tone(col, x, 7 + r, z, 0.04));
      }
    }
  }
  // Brick chimney with a snow cap.
  for (let y = 8; y <= 12; y++) {
    for (let x = 8; x <= 9; x++) {
      for (let z = 1; z <= 2; z++) v.set(x, y, z, 'brick', tone(y === 12 ? snow : '#9a5a45', x, y, z, 0.05));
    }
  }
  return tagged(
    finalize('ski-chalet', 'Ski Chalet', 'building', 'A timber ski chalet with red shutters, a snow-covered roof and a brick chimney.', 0.56, v.cells()),
    'home',
    'fun',
  );
}

function playCastle(): Blueprint {
  const v = new Vox();
  const sand = '#f2e3c2';
  const sandDark = '#d8c49c';
  // Base court.
  for (let x = 0; x <= 12; x++) for (let z = 0; z <= 10; z++) v.set(x, 0, z, 'concrete', tone(sandDark, x, 0, z, 0.05));
  // Outer walls.
  for (let y = 1; y <= 5; y++) {
    paintShell(v, 0, 12, y, 0, 10, 'concrete', (x, yy, z) => tone(yy === 5 ? sandDark : sand, x, yy, z, 0.05));
  }
  // Crenellations along the wall tops.
  for (let x = 0; x <= 12; x++) {
    for (const z of [0, 10]) {
      if ((x % 2 === 0 || x < 3 || x > 9) && !(z === 10 && x >= 5 && x <= 7)) v.set(x, 6, z, 'concrete', tone(sand, x, 6, z, 0.05));
    }
  }
  for (let z = 0; z <= 10; z++) {
    for (const x of [0, 12]) if (z % 2 === 0 || z < 3 || z > 7) v.set(x, 6, z, 'concrete', tone(sand, x, 6, z, 0.05));
  }
  // Arched gateway at the front.
  for (let y = 1; y <= 3; y++) for (let x = 5; x <= 7; x++) v.set(x, y, 10, 'dark', tone('#3d2b20', x, y, 10, 0.05));
  for (let x = 5; x <= 7; x++) v.set(x, 4, 10, 'dark', tone('#3d2b20', x, 4, 10, 0.05));
  // Four corner turrets with coloured cone roofs.
  const towers: Array<{ x0: number; z0: number; color: string; flag: string }> = [
    { x0: 0, z0: 0, color: '#e2574c', flag: '#f4c72e' },
    { x0: 10, z0: 0, color: '#3e7fc1', flag: '#f4c72e' },
    { x0: 0, z0: 8, color: '#f4c72e', flag: '#e2574c' },
    { x0: 10, z0: 8, color: '#2f9e8f', flag: '#f4c72e' },
  ];
  for (const t of towers) {
    for (let y = 1; y <= 11; y++) {
      for (let x = t.x0; x <= t.x0 + 2; x++) {
        for (let z = t.z0; z <= t.z0 + 2; z++) {
          const edge = x === t.x0 || x === t.x0 + 2 || z === t.z0 || z === t.z0 + 2;
          if (!edge) continue;
          const band = y === 5 || y === 9;
          v.set(x, y, z, 'concrete', tone(band ? t.color : sand, x, y, z, 0.05));
        }
      }
    }
    for (let x = t.x0; x <= t.x0 + 2; x++) for (let z = t.z0; z <= t.z0 + 2; z++) v.set(x, 12, z, 'concrete', tone(sandDark, x, 12, z, 0.05));
    for (let x = t.x0; x <= t.x0 + 2; x++) for (let z = t.z0; z <= t.z0 + 2; z++) v.set(x, 13, z, 'roof', tone(t.color, x, 13, z, 0.05));
    for (let x = t.x0; x <= t.x0 + 2; x++) for (let z = t.z0; z <= t.z0 + 2; z++) v.set(x, 14, z, 'roof', tone(t.color, x, 14, z, 0.05));
    for (let x = t.x0; x <= t.x0 + 2; x++) for (let z = t.z0; z <= t.z0 + 2; z++) v.set(x, 15, z, 'roof', tone(shade(t.color, -0.1), x, 15, z, 0.05));
    const cx = t.x0 + 1;
    const cz = t.z0 + 1;
    for (let y = 16; y <= 17; y++) v.set(cx, y, cz, 'roof', tone(t.color, cx, y, cz, 0.05));
    v.set(cx, 18, cz, 'steel', C.steel);
    v.set(cx + 1, 18, cz, 'paint', tone(t.flag, cx + 1, 18, cz, 0.04));
    v.set(cx + 1, 17, cz, 'paint', tone(t.flag, cx + 1, 17, cz, 0.04));
  }
  // Central keep with a blue spire.
  for (let y = 1; y <= 11; y++) {
    paintShell(v, 4, 8, y, 3, 7, 'concrete', (x, yy, z) => tone(yy === 11 ? '#e2574c' : sand, x, yy, z, 0.05));
  }
  for (const x of [5, 6, 7]) {
    for (const y of [7, 8]) v.set(x, y, 7, 'glass', glassTone('#f6cd6b', x, y, 7));
  }
  for (let x = 5; x <= 7; x++) for (let z = 4; z <= 6; z++) v.set(x, 12, z, 'concrete', tone(sandDark, x, 12, z, 0.05));
  for (let x = 4; x <= 8; x++) for (let z = 3; z <= 7; z++) v.set(x, 13, z, 'roof', tone('#3e7fc1', x, 13, z, 0.05));
  for (let x = 5; x <= 7; x++) for (let z = 4; z <= 6; z++) v.set(x, 14, z, 'roof', tone('#3e7fc1', x, 14, z, 0.05));
  for (let x = 5; x <= 7; x++) for (let z = 4; z <= 6; z++) v.set(x, 15, z, 'roof', tone('#3e7fc1', x, 15, z, 0.05));
  for (let y = 16; y <= 17; y++) v.set(6, y, 5, 'roof', tone('#3e7fc1', 6, y, 5, 0.05));
  return tagged(
    finalize('play-castle', 'Play Castle', 'building',     'A toy play castle with four coloured turrets, an arched gate and a tall central keep.', 0.5, v.cells()),
    'fun',
    'landmark',
    'toy',
  );
}

function cityHall(): Blueprint {
  const v = new Vox();
  const stone = '#eadfc9';
  const stoneDark = '#c7bda9';
  const white = '#f6f1e4';
  // Paved forecourt and steps.
  for (let x = 0; x <= 14; x++) for (let z = 0; z <= 11; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.06));
  for (let x = 1; x <= 13; x++) v.set(x, 1, 10, 'concrete', tone(stoneDark, x, 1, 10, 0.05));
  // Main stone block.
  for (let y = 1; y <= 10; y++) {
    paintShell(v, 0, 14, y, 0, 8, 'concrete', (x, yy, z) => {
      const band = yy === 1 || yy === 10;
      return tone(band ? stoneDark : stone, x, yy, z, 0.04);
    });
  }
  for (let x = 0; x <= 14; x++) for (let z = 0; z <= 8; z++) v.set(x, 11, z, 'roof', tone(C.steelBlue, x, 11, z, 0.05));
  // Front door and tall windows.
  for (let y = 1; y <= 4; y++) for (let x = 6; x <= 8; x++) v.set(x, y, 8, 'wood', tone('#6b4a30', x, y, 8, 0.05));
  for (const x0 of [2, 11]) {
    for (const y of [3, 4, 5, 6]) {
      v.set(x0, y, 8, 'glass', glassTone(C.glassDark, x0, y, 8));
      v.set(x0 + 1, y, 8, 'glass', glassTone(C.glassDark, x0 + 1, y, 8));
    }
  }
  // Columns across the entrance.
  for (const x of [1, 4, 7, 10, 13]) {
    for (let y = 1; y <= 7; y++) v.set(x, y, 9, 'concrete', tone(white, x, y, 9, 0.04));
  }
  for (let x = 0; x <= 14; x++) v.set(x, 8, 9, 'concrete', tone(stoneDark, x, 8, 9, 0.04));
  // Rooftop CITY sign.
  for (let x = 0; x <= 14; x++) {
    for (let y = 12; y <= 16; y++) v.set(x, y, 8, 'dark', tone('#1f2a36', x, y, 8, 0.05));
  }
  signText(v, 'CITY', 0, 15, 8, '#ffd166');
  // Domes and clock tower behind the sign.
  for (let y = 11; y <= 15; y++) {
    paintShell(v, 5, 9, y, 2, 6, 'concrete', (x, yy, z) => tone(stone, x, yy, z, 0.04));
  }
  for (let x = 4; x <= 10; x++) for (let z = 1; z <= 7; z++) v.set(x, 16, z, 'concrete', tone(stoneDark, x, 16, z, 0.05));
  for (let x = 5; x <= 9; x++) for (let z = 2; z <= 6; z++) v.set(x, 17, z, 'roof', tone('#4f9a82', x, 17, z, 0.05));
  for (let x = 5; x <= 9; x++) for (let z = 2; z <= 6; z++) v.set(x, 18, z, 'roof', tone('#4f9a82', x, 18, z, 0.05));
  for (let x = 6; x <= 8; x++) for (let z = 3; z <= 5; z++) v.set(x, 19, z, 'roof', tone('#4f9a82', x, 19, z, 0.05));
  v.set(7, 20, 4, 'roof', '#4f9a82');
  for (let y = 21; y <= 22; y++) v.set(7, y, 4, 'steel', tone(C.steel, 7, y, 4, 0.05));
  v.set(8, 22, 4, 'paint', tone('#d94b45', 8, 22, 4, 0.04));
  v.set(9, 22, 4, 'paint', tone('#d94b45', 9, 22, 4, 0.04));
  // Small clock face on the tower front.
  v.set(7, 13, 6, 'paint', tone('#fff8ea', 7, 13, 6, 0.02));
  v.set(6, 13, 6, 'paint', tone('#fff8ea', 6, 13, 6, 0.02));
  v.set(8, 13, 6, 'paint', tone('#fff8ea', 8, 13, 6, 0.02));
  v.set(7, 14, 6, 'paint', tone('#fff8ea', 7, 14, 6, 0.02));
  v.set(7, 13, 6, 'dark', '#2b3036');
  return tagged(
    finalize('city-hall', 'City Hall', 'building', 'A grand stone city hall with a columned entrance, a green domed tower and a CITY sign.', 0.58, v.cells()),
    'civic',
    'landmark',
  );
}

function artsCentre(): Blueprint {
  const v = new Vox();
  const white = '#f1f0ea';
  const brick = '#b76a4d';
  const palette = ['#e2574c', '#f4c72e', '#3e7fc1', '#2f9e8f', '#f19ab5', '#f3ebda'];
  // Paved apron.
  for (let x = 0; x <= 14; x++) for (let z = 0; z <= 9; z++) v.set(x, 0, z, 'concrete', tone(C.concreteDark, x, 0, z, 0.05));
  // Left gallery block with a glazed front.
  for (let y = 1; y <= 6; y++) {
    paintShell(v, 0, 10, y, 0, 8, 'concrete', (x, yy, z) => tone(yy === 1 ? C.concreteDark : white, x, yy, z, 0.04));
  }
  for (let x = 1; x <= 9; x++) {
    for (let y = 2; y <= 5; y++) v.set(x, y, 8, 'glass', glassPick(x, y, 8, 12));
  }
  for (let y = 1; y <= 2; y++) for (let x = 4; x <= 6; x++) v.set(x, y, 8, 'glass', glassTone(C.glassDark, x, y, 8));
  for (let x = 0; x <= 10; x++) for (let z = 0; z <= 8; z++) v.set(x, 7, z, 'roof', tone(C.steelDark, x, 7, z, 0.05));
  // ART sign on the left roof.
  for (let x = 0; x <= 10; x++) {
    for (let y = 8; y <= 12; y++) v.set(x, y, 7, 'dark', tone('#1f2a36', x, y, 7, 0.05));
  }
  signText(v, 'ART', 0, 11, 7, '#ffd166');
  // Right studio block with a colourful mosaic wall.
  for (let y = 1; y <= 10; y++) {
    paintShell(v, 11, 14, y, 2, 9, 'brick', (x, yy, z) => {
      if (z === 9 && yy >= 3 && yy <= 8) {
        const col = palette[(x * 3 + yy * 5) % palette.length];
        return tone(col, x, yy, z, 0.04);
      }
      const trim = yy === 10 ? C.charcoal : brick;
      return tone(trim, x, yy, z, 0.05);
    });
  }
  for (let x = 11; x <= 14; x++) for (let z = 2; z <= 9; z++) v.set(x, 11, z, 'roof', tone(C.steelDark, x, 11, z, 0.05));
  // Small mosaic window high on the studio side.
  v.set(14, 9, 5, 'glass', glassTone(C.glassLight, 14, 9, 5));
  v.set(14, 9, 6, 'glass', glassTone(C.glassLight, 14, 9, 6));
  return tagged(
    finalize('arts-centre', 'Arts Centre', 'building', 'A modern arts centre with a glass gallery, a colourful mosaic wall and an ART sign.', 0.58, v.cells()),
    'civic',
    'fun',
  );
}

function treehouse(): Blueprint {
  const v = new Vox();
  const wood = '#a06d40';
  const woodDark = '#6f4a2c';
  const plank = '#c39358';
  // Earth mound and roots.
  for (let x = 3; x <= 9; x++) for (let z = 2; z <= 8; z++) v.set(x, 0, z, 'concrete', tone(z === 2 || z === 8 || x === 3 || x === 9 ? '#6f5a3a' : '#7a5a3a', x, 0, z, 0.06));
  // Trunk.
  for (let y = 1; y <= 11; y++) {
    for (let x = 5; x <= 7; x++) {
      for (let z = 4; z <= 6; z++) {
        const edge = x === 5 || x === 7 || z === 4 || z === 6;
        if (!edge) continue;
        const bark = (x + y + z) % 3 === 0 ? woodDark : wood;
        v.set(x, y, z, 'wood', tone(bark, x, y, z, 0.06));
      }
    }
  }
  for (const [x, z] of [
    [4, 5],
    [4, 6],
    [8, 5],
    [8, 6],
    [6, 3],
    [5, 7],
  ] as Array<[number, number]>) {
    v.set(x, 1, z, 'wood', tone(woodDark, x, 1, z, 0.05));
  }
  // Leafy canopy shell around and behind the house.
  for (let y = 10; y <= 18; y++) {
    for (let x = 0; x <= 12; x++) {
      for (let z = 0; z <= 9; z++) {
        const dx = (x - 6) / 5.4;
        const dy = (y - 14) / 4.4;
        const dz = (z - 4.5) / 4.6;
        const d = dx * dx + dy * dy + dz * dz;
        if (d > 1 || d < 0.5) continue;
        // Leave the front of the house clear.
        if (x >= 3 && x <= 9 && z >= 6 && y >= 10 && y <= 14) continue;
        const shadePick = (x * 7 + y * 3 + z * 5) % 3;
        const leaf = shadePick === 0 ? '#2f7a45' : shadePick === 1 ? '#3f8f4f' : '#57a85c';
        v.set(x, y, z, 'paint', tone(leaf, x, y, z, 0.07));
      }
    }
  }
  // Platform deck on the trunk.
  for (let x = 3; x <= 9; x++) {
    for (let z = 4; z <= 9; z++) v.set(x, 7, z, 'wood', tone((x + z) % 2 === 0 ? plank : '#b07f47', x, 7, z, 0.05));
  }
  // Support struts under the platform.
  for (const [x, y, z] of [
    [3, 5, 8],
    [3, 6, 8],
    [9, 5, 8],
    [9, 6, 8],
    [4, 6, 4],
    [8, 6, 4],
  ] as Array<[number, number, number]>) {
    v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.05));
  }
  // Plank house on the platform.
  for (let y = 8; y <= 11; y++) {
    paintShell(v, 4, 8, y, 5, 8, 'wood', (x, yy, z) => {
      const corner = (x === 4 || x === 8) && (z === 5 || z === 8);
      return tone(corner ? woodDark : yy % 2 === 0 ? wood : plank, x, yy, z, 0.05);
    });
  }
  // Door, window and a red gable roof.
  for (let y = 8; y <= 9; y++) for (const x of [5, 6]) v.set(x, y, 8, 'dark', tone('#2f2118', x, y, 8, 0.05));
  v.set(7, 9, 8, 'glass', glassTone('#f6cd6b', 7, 9, 8));
  for (let y = 8; y <= 9; y++) v.set(4, y, 7, 'glass', glassTone('#f6cd6b', 4, y, 7));
  for (let x = 3; x <= 9; x++) for (let z = 4; z <= 9; z++) v.set(x, 12, z, 'roof', tone('#c24c3d', x, 12, z, 0.05));
  for (let x = 3; x <= 9; x++) for (let z = 5; z <= 8; z++) v.set(x, 13, z, 'roof', tone('#c24c3d', x, 13, z, 0.05));
  for (let x = 4; x <= 8; x++) for (let z = 6; z <= 7; z++) v.set(x, 14, z, 'roof', tone(shade('#c24c3d', -0.1), x, 14, z, 0.05));
  // Rope ladder down the front.
  for (let y = 1; y <= 7; y++) {
    v.set(5, y, 10, 'wood', tone('#d8b97f', 5, y, 10, 0.05));
    v.set(7, y, 10, 'wood', tone('#d8b97f', 7, y, 10, 0.05));
    if (y % 2 === 1) v.set(6, y, 10, 'wood', tone(plank, 6, y, 10, 0.05));
  }
  return tagged(
    finalize('treehouse', 'Treehouse', 'building', 'A wooden treehouse with a red roof, a leafy canopy and a rope ladder to the ground.', 0.54, v.cells()),
    'home',
    'fun',
  );
}

export function buildingsExtra6(): Blueprint[] {
  return [
    toyShop(),
    sweetShop(),
    spaceCentre(),
    lido(),
    footballStadium(),
    skiChalet(),
    playCastle(),
    cityHall(),
    artsCentre(),
    treehouse(),
  ];
}

import { Vox, finalize, paintBox, tone, type Blueprint } from './blueprints';
import { tagged } from './tags';

/* ------------------------------------------------------------------ */
/* Famous people: block-built caricature figures                       */
/* ------------------------------------------------------------------ */

/** Fills a solid box with paint and deterministic tone variation. */
function fill(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  color: string,
  amount = 0.045,
): void {
  paintBox(v, x0, x1, y0, y1, z0, z1, 'paint', (x, y, z) => tone(color, x, y, z, amount));
}

function ink(v: Vox, x: number, y: number, z: number, color = '#22262a'): void {
  v.set(x, y, z, 'rubber', color);
}

function make(id: string, name: string, description: string, unit: number, v: Vox): Blueprint {
  return tagged(finalize(id, name, 'object', description, unit, v.cells()), 'person');
}

function albertEinstein(): Blueprint {
  const v = new Vox();
  const skin = '#efc49a';
  const grey = '#737a82';
  const greyDark = '#5d646c';
  const hair = '#f2f0ea';
  const white = '#ece8dd';
  const red = '#a83b34';
  const shoe = '#262b30';
  // Shoes and grey trousers.
  fill(v, 1, 4, 0, 0, 1, 4, shoe, 0.06);
  fill(v, 6, 9, 0, 0, 1, 4, shoe, 0.06);
  fill(v, 1, 4, 1, 7, 1, 3, greyDark);
  fill(v, 6, 9, 1, 7, 1, 3, greyDark);
  // Grey suit jacket, shirt and tie.
  fill(v, 1, 9, 8, 15, 1, 3, grey);
  fill(v, 4, 6, 11, 15, 3, 3, white, 0.03);
  fill(v, 5, 5, 11, 14, 3, 3, red, 0.04);
  for (const y of [9, 11, 13]) ink(v, 8, y, 3, '#3a4046');
  // Arms and hands.
  fill(v, 0, 1, 9, 15, 1, 3, grey);
  fill(v, 9, 10, 9, 15, 1, 3, grey);
  fill(v, 0, 1, 8, 8, 1, 3, skin);
  fill(v, 9, 10, 8, 8, 1, 3, skin);
  // Neck and head.
  fill(v, 4, 6, 16, 16, 2, 3, skin);
  fill(v, 3, 7, 17, 17, 1, 3, skin);
  fill(v, 2, 8, 18, 22, 1, 3, skin);
  fill(v, 3, 7, 23, 23, 1, 3, skin);
  // Wild white hair: side tufts, back and spiky top.
  fill(v, 1, 1, 19, 22, 1, 3, hair, 0.05);
  fill(v, 9, 9, 19, 22, 1, 3, hair, 0.05);
  fill(v, 2, 8, 18, 23, 1, 1, hair, 0.05);
  fill(v, 2, 8, 23, 23, 1, 3, hair, 0.05);
  for (const [x, y] of [
    [2, 24],
    [4, 24],
    [5, 24],
    [7, 24],
    [8, 24],
    [3, 25],
    [6, 25],
  ] as Array<[number, number]>) {
    fill(v, x, x, y, y, 1, 3, hair, 0.05);
  }
  // Face: eyes, moustache, mouth and nose.
  ink(v, 3, 21, 3);
  ink(v, 7, 21, 3);
  fill(v, 3, 7, 19, 19, 3, 3, hair, 0.04);
  fill(v, 3, 3, 18, 18, 3, 3, hair, 0.04);
  fill(v, 7, 7, 18, 18, 3, 3, hair, 0.04);
  ink(v, 4, 18, 3, '#5a3b34');
  ink(v, 5, 18, 3, '#5a3b34');
  ink(v, 6, 18, 3, '#5a3b34');
  v.set(5, 20, 4, 'paint', tone('#e3b184', 5, 20, 4, 0.03));
  return make(
    'albert-einstein',
    'Albert Einstein',
    'Albert Einstein in a grey suit, with wild white hair and a white moustache.',
    0.18,
    v,
  );
}

function marieCurie(): Blueprint {
  const v = new Vox();
  const skin = '#f0c8a2';
  const dress = '#2a3142';
  const dressLight = '#343d52';
  const hair = '#3a2a22';
  const white = '#ece8dd';
  const vial = '#5fd7ff';
  // Shoes and long dark dress with a flared hem.
  fill(v, 1, 4, 0, 0, 1, 4, '#22262a', 0.06);
  fill(v, 6, 9, 0, 0, 1, 4, '#22262a', 0.06);
  fill(v, 0, 10, 1, 3, 1, 3, dressLight);
  fill(v, 1, 9, 4, 8, 1, 3, dress);
  fill(v, 2, 8, 9, 14, 1, 3, dress);
  fill(v, 2, 8, 14, 14, 3, 3, white, 0.03);
  for (const y of [10, 12]) ink(v, 7, y, 3, '#1c2230');
  // Arms and hands.
  fill(v, 1, 2, 9, 13, 1, 3, dressLight);
  fill(v, 8, 9, 9, 13, 1, 3, dressLight);
  fill(v, 1, 2, 8, 8, 1, 3, skin);
  fill(v, 8, 9, 8, 8, 1, 3, skin);
  // Glowing vial held out in front of the left hand.
  v.set(2, 8, 4, 'glass', vial);
  v.set(2, 9, 4, 'glass', vial);
  v.set(2, 10, 4, 'rubber', '#3b4046');
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Dark hair swept up into a bun.
  fill(v, 2, 8, 17, 21, 1, 1, hair, 0.05);
  fill(v, 2, 2, 18, 21, 1, 3, hair, 0.05);
  fill(v, 8, 8, 18, 21, 1, 3, hair, 0.05);
  fill(v, 2, 8, 21, 21, 1, 3, hair, 0.05);
  fill(v, 3, 7, 22, 22, 1, 3, hair, 0.05);
  fill(v, 4, 6, 23, 23, 1, 3, hair, 0.05);
  // Face: eyes and lips.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  ink(v, 4, 16, 3, '#a8453f');
  ink(v, 5, 16, 3, '#a8453f');
  ink(v, 6, 16, 3, '#a8453f');
  v.set(5, 18, 4, 'paint', tone('#e3b184', 5, 18, 4, 0.03));
  return make(
    'marie-curie',
    'Marie Curie',
    'Marie Curie in a long dark dress, holding a glowing blue vial.',
    0.18,
    v,
  );
}

function williamShakespeare(): Blueprint {
  const v = new Vox();
  const skin = '#efc49a';
  const doublet = '#7d2f3a';
  const doubletDark = '#65242e';
  const hose = '#4f3a34';
  const hair = '#5a3a28';
  const white = '#f4f0e4';
  const gold = '#f4c72e';
  // Shoes, hose and burgundy doublet.
  fill(v, 1, 4, 0, 0, 1, 4, '#262b30', 0.06);
  fill(v, 6, 9, 0, 0, 1, 4, '#262b30', 0.06);
  fill(v, 1, 4, 1, 6, 1, 3, hose);
  fill(v, 6, 9, 1, 6, 1, 3, hose);
  fill(v, 1, 9, 7, 13, 1, 3, doublet);
  fill(v, 1, 9, 7, 7, 1, 3, doubletDark);
  for (const y of [9, 11, 13]) ink(v, 5, y, 3, gold);
  // Arms and hands.
  fill(v, 0, 1, 8, 12, 1, 3, doublet);
  fill(v, 9, 10, 8, 12, 1, 3, doublet);
  fill(v, 0, 1, 7, 7, 1, 3, skin);
  fill(v, 9, 10, 7, 7, 1, 3, skin);
  // Wide white ruff collar.
  fill(v, 1, 9, 14, 14, 1, 3, white, 0.04);
  fill(v, 3, 7, 14, 14, 4, 4, white, 0.04);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 21, 1, 3, skin);
  fill(v, 3, 7, 22, 22, 1, 3, skin);
  // Balding head: hair only at the sides and back.
  fill(v, 2, 2, 18, 21, 1, 3, hair, 0.05);
  fill(v, 8, 8, 18, 21, 1, 3, hair, 0.05);
  fill(v, 2, 8, 17, 22, 1, 1, hair, 0.05);
  // Face: eyes, brows, moustache, small beard and nose.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  fill(v, 2, 3, 20, 20, 3, 3, hair, 0.04);
  fill(v, 7, 8, 20, 20, 3, 3, hair, 0.04);
  fill(v, 4, 6, 17, 17, 3, 3, hair, 0.04);
  fill(v, 3, 7, 16, 16, 3, 3, hair, 0.04);
  v.set(5, 18, 4, 'paint', tone('#e3b184', 5, 18, 4, 0.03));
  return make(
    'william-shakespeare',
    'William Shakespeare',
    'William Shakespeare in a burgundy doublet with a white ruff collar and a small brown beard.',
    0.18,
    v,
  );
}

function leonardoDaVinci(): Blueprint {
  const v = new Vox();
  const skin = '#eac09a';
  const robe = '#8a4a34';
  const robeDark = '#733c2a';
  const beard = '#e6e2da';
  const cap = '#6e3b2b';
  // Shoes and long red-brown robe.
  fill(v, 1, 4, 0, 0, 1, 4, '#3a2a22', 0.06);
  fill(v, 6, 9, 0, 0, 1, 4, '#3a2a22', 0.06);
  fill(v, 0, 10, 1, 3, 1, 3, robeDark);
  fill(v, 1, 9, 4, 8, 1, 3, robe);
  fill(v, 2, 8, 9, 14, 1, 3, robe);
  fill(v, 2, 8, 14, 14, 3, 3, robeDark);
  for (const y of [10, 12]) ink(v, 7, y, 3, '#4a2a1e');
  // Arms and hands.
  fill(v, 1, 2, 9, 13, 1, 3, robe);
  fill(v, 8, 9, 9, 13, 1, 3, robe);
  fill(v, 1, 2, 8, 8, 1, 3, skin);
  fill(v, 8, 9, 8, 8, 1, 3, skin);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Grey hair at the sides and back, then a soft cap.
  fill(v, 2, 2, 18, 20, 1, 3, '#dedad2', 0.05);
  fill(v, 8, 8, 18, 20, 1, 3, '#dedad2', 0.05);
  fill(v, 2, 8, 17, 21, 1, 1, '#dedad2', 0.05);
  fill(v, 1, 9, 22, 22, 1, 3, cap, 0.05);
  fill(v, 2, 8, 23, 23, 1, 3, cap, 0.05);
  fill(v, 3, 7, 24, 24, 1, 3, cap, 0.05);
  // Face: eyes, white moustache and a long white beard.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  fill(v, 3, 7, 18, 18, 3, 3, beard, 0.04);
  fill(v, 3, 7, 16, 17, 3, 3, beard, 0.04);
  fill(v, 4, 6, 14, 15, 3, 3, beard, 0.04);
  v.set(5, 19, 4, 'paint', tone('#d9ab84', 5, 19, 4, 0.03));
  return make(
    'leonardo-da-vinci',
    'Leonardo da Vinci',
    'Leonardo da Vinci in a red-brown robe, with a long white beard and a soft cap.',
    0.18,
    v,
  );
}

function cleopatra(): Blueprint {
  const v = new Vox();
  const skin = '#d9a06a';
  const white = '#f2ede1';
  const gold = '#f4c72e';
  const hair = '#1e1c20';
  // White dress with gold hem.
  fill(v, 1, 4, 0, 0, 1, 4, gold, 0.05);
  fill(v, 6, 9, 0, 0, 1, 4, gold, 0.05);
  fill(v, 0, 10, 1, 3, 1, 3, white);
  fill(v, 1, 9, 4, 8, 1, 3, white);
  fill(v, 2, 8, 9, 13, 1, 3, white);
  fill(v, 2, 8, 8, 8, 1, 3, gold, 0.04);
  // Arms with gold arm bands and hands.
  fill(v, 1, 2, 9, 12, 1, 3, skin);
  fill(v, 8, 9, 9, 12, 1, 3, skin);
  fill(v, 8, 9, 9, 9, 1, 3, gold, 0.04);
  fill(v, 1, 2, 8, 8, 1, 3, skin);
  fill(v, 8, 9, 8, 8, 1, 3, skin);
  // Gold collar.
  fill(v, 2, 8, 14, 14, 1, 3, gold, 0.04);
  fill(v, 3, 7, 13, 13, 3, 3, gold, 0.04);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Black hair with a gold band and braids with gold rings.
  fill(v, 2, 8, 17, 21, 1, 1, hair, 0.04);
  fill(v, 2, 8, 21, 22, 1, 3, hair, 0.04);
  fill(v, 3, 7, 23, 23, 1, 3, hair, 0.04);
  fill(v, 2, 8, 21, 21, 3, 3, gold, 0.04);
  fill(v, 4, 6, 22, 22, 3, 3, gold, 0.04);
  for (const x of [1, 9]) {
    fill(v, x, x, 15, 20, 1, 3, hair, 0.04);
    fill(v, x, x, 17, 17, 1, 3, gold, 0.04);
    fill(v, x, x, 20, 20, 1, 3, gold, 0.04);
  }
  // Face: kohl brows, eyes, red lips and nose.
  ink(v, 2, 19, 3, '#151417');
  ink(v, 3, 19, 3, '#151417');
  ink(v, 7, 19, 3, '#151417');
  ink(v, 8, 19, 3, '#151417');
  ink(v, 3, 18, 3);
  ink(v, 7, 18, 3);
  ink(v, 4, 16, 3, '#b83e45');
  ink(v, 5, 16, 3, '#b83e45');
  ink(v, 6, 16, 3, '#b83e45');
  v.set(5, 18, 4, 'paint', tone('#c78e5a', 5, 18, 4, 0.03));
  return make(
    'cleopatra',
    'Cleopatra',
    'Cleopatra in a white and gold dress, with braided black hair and a gold headdress.',
    0.18,
    v,
  );
}

function ameliaEarhart(): Blueprint {
  const v = new Vox();
  const skin = '#efc49a';
  const jacket = '#8a5a32';
  const jacketDark = '#6f4626';
  const trousers = '#b89a6a';
  const leather = '#6e4426';
  const scarf = '#f0e6d0';
  // Brown boots, tan trousers and leather flying jacket.
  fill(v, 1, 4, 0, 1, 1, 4, '#5a3a24', 0.06);
  fill(v, 6, 9, 0, 1, 1, 4, '#5a3a24', 0.06);
  fill(v, 1, 4, 2, 7, 1, 3, trousers);
  fill(v, 6, 9, 2, 7, 1, 3, trousers);
  fill(v, 1, 9, 8, 14, 1, 3, jacket);
  fill(v, 1, 9, 8, 8, 1, 3, jacketDark);
  fill(v, 5, 5, 9, 13, 3, 3, '#4a2e1a', 0.04);
  // Arms and hands.
  fill(v, 0, 1, 9, 13, 1, 3, jacket);
  fill(v, 9, 10, 9, 13, 1, 3, jacket);
  fill(v, 0, 1, 8, 8, 1, 3, skin);
  fill(v, 9, 10, 8, 8, 1, 3, skin);
  // Pale scarf wrapped round the neck with a trailing end.
  fill(v, 3, 7, 14, 14, 1, 3, scarf, 0.04);
  fill(v, 3, 4, 11, 13, 4, 4, scarf, 0.04);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Leather aviator cap with ear flaps.
  fill(v, 3, 7, 21, 21, 1, 3, leather, 0.05);
  fill(v, 2, 8, 22, 22, 1, 3, leather, 0.05);
  fill(v, 3, 7, 23, 23, 1, 3, leather, 0.05);
  fill(v, 2, 8, 16, 21, 1, 1, leather, 0.05);
  for (const x of [1, 9]) {
    fill(v, x, x, 16, 20, 1, 3, leather, 0.05);
  }
  // Goggles pushed up above the eyes.
  fill(v, 2, 8, 20, 20, 3, 3, '#2c2c30', 0.04);
  v.set(3, 20, 3, 'glass', '#9fd6e0');
  v.set(7, 20, 3, 'glass', '#9fd6e0');
  // Face: eyes, smile and nose.
  ink(v, 3, 18, 3);
  ink(v, 7, 18, 3);
  ink(v, 4, 16, 3, '#b0524a');
  ink(v, 5, 16, 3, '#b0524a');
  ink(v, 6, 16, 3, '#b0524a');
  v.set(5, 17, 4, 'paint', tone('#e3b184', 5, 17, 4, 0.03));
  return make(
    'amelia-earhart',
    'Amelia Earhart',
    'Amelia Earhart in a brown leather flying jacket, aviator cap, goggles and scarf.',
    0.18,
    v,
  );
}

function mahatmaGandhi(): Blueprint {
  const v = new Vox();
  const skin = '#c98d5e';
  const white = '#f4f0e6';
  const shawl = '#e7dfcd';
  const frame = '#c9a23c';
  // Bare feet and thin legs.
  fill(v, 2, 4, 0, 0, 1, 4, skin);
  fill(v, 6, 8, 0, 0, 1, 4, skin);
  fill(v, 2, 4, 1, 2, 1, 3, skin);
  fill(v, 6, 8, 1, 2, 1, 3, skin);
  // White dhoti and shawl-wrapped torso.
  fill(v, 1, 9, 3, 8, 1, 3, white);
  fill(v, 2, 8, 9, 14, 1, 3, white);
  fill(v, 2, 3, 14, 14, 3, 3, shawl, 0.04);
  fill(v, 4, 5, 12, 13, 3, 3, shawl, 0.04);
  fill(v, 6, 7, 11, 12, 3, 3, shawl, 0.04);
  fill(v, 8, 9, 10, 11, 3, 3, shawl, 0.04);
  // Bare thin arms and hands.
  fill(v, 0, 1, 9, 12, 1, 3, skin);
  fill(v, 9, 10, 9, 12, 1, 3, skin);
  fill(v, 0, 1, 8, 8, 1, 3, skin);
  fill(v, 9, 10, 8, 8, 1, 3, skin);
  fill(v, 0, 10, 13, 14, 1, 2, white);
  // Neck and bald head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  fill(v, 1, 1, 18, 19, 2, 2, skin);
  fill(v, 9, 9, 18, 19, 2, 2, skin);
  // Round gold glasses and a smile.
  ink(v, 2, 19, 3, frame);
  v.set(3, 19, 3, 'glass', '#d8eef2');
  ink(v, 4, 19, 3, frame);
  ink(v, 5, 19, 3, frame);
  ink(v, 6, 19, 3, frame);
  v.set(7, 19, 3, 'glass', '#d8eef2');
  ink(v, 8, 19, 3, frame);
  ink(v, 4, 17, 3, '#6e3a2a');
  ink(v, 5, 17, 3, '#6e3a2a');
  ink(v, 6, 17, 3, '#6e3a2a');
  v.set(5, 18, 4, 'paint', tone('#b87d50', 5, 18, 4, 0.03));
  return make(
    'mahatma-gandhi',
    'Mahatma Gandhi',
    'Mahatma Gandhi with a bald head and round glasses, wrapped in a white shawl and dhoti.',
    0.18,
    v,
  );
}

function nelsonMandela(): Blueprint {
  const v = new Vox();
  const skin = '#8d5a3c';
  const trousers = '#3c4248';
  const hair = '#b9b9b6';
  const palette = ['#e0a23a', '#c96a2e', '#8f3b2e', '#e8c15a'];
  const shirtAt = (x: number, y: number, z: number): string => {
    const pick = (x * 3 + y * 2 + z * 5) % palette.length;
    return tone(palette[pick], x, y, z, 0.04);
  };
  const shirt = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) v.set(x, y, z, 'paint', shirtAt(x, y, z));
      }
    }
  };
  // Shoes and charcoal trousers.
  fill(v, 1, 4, 0, 0, 1, 4, '#22262a', 0.06);
  fill(v, 6, 9, 0, 0, 1, 4, '#22262a', 0.06);
  fill(v, 1, 4, 1, 7, 1, 3, trousers);
  fill(v, 6, 9, 1, 7, 1, 3, trousers);
  // Warm patterned shirt.
  shirt(1, 9, 8, 14, 1, 3);
  shirt(0, 1, 9, 13, 1, 3);
  shirt(9, 10, 9, 13, 1, 3);
  fill(v, 4, 6, 14, 14, 3, 3, skin);
  // Hands.
  fill(v, 0, 1, 8, 8, 1, 3, skin);
  fill(v, 9, 10, 8, 8, 1, 3, skin);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 3, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 21, 1, 3, skin);
  fill(v, 3, 7, 22, 22, 1, 3, skin);
  // Short grey hair.
  fill(v, 2, 8, 22, 22, 1, 3, hair, 0.05);
  fill(v, 3, 7, 23, 23, 1, 3, hair, 0.05);
  fill(v, 2, 8, 19, 22, 1, 1, hair, 0.05);
  fill(v, 2, 2, 20, 21, 1, 3, hair, 0.05);
  fill(v, 8, 8, 20, 21, 1, 3, hair, 0.05);
  // Face: eyes, brows, a wide smile and nose.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  fill(v, 2, 3, 20, 20, 3, 3, hair, 0.04);
  fill(v, 7, 8, 20, 20, 3, 3, hair, 0.04);
  ink(v, 3, 17, 3);
  for (let x = 4; x <= 6; x++) v.set(x, 17, 3, 'paint', '#f4efe2');
  ink(v, 7, 17, 3);
  v.set(5, 18, 4, 'paint', tone('#76482f', 5, 18, 4, 0.03));
  return make(
    'nelson-mandela',
    'Nelson Mandela',
    'Nelson Mandela in a warm patterned shirt, with short grey hair and a wide smile.',
    0.18,
    v,
  );
}

function mozart(): Blueprint {
  const v = new Vox();
  const skin = '#f0c8a2';
  const coat = '#b3343a';
  const coatDark = '#92282e';
  const breeches = '#ece7da';
  const wig = '#f2eee4';
  const gold = '#f4c72e';
  const white = '#f8f4ea';
  // Buckled shoes, cream breeches and red coat.
  fill(v, 1, 4, 0, 0, 1, 4, '#262b30', 0.05);
  fill(v, 6, 9, 0, 0, 1, 4, '#262b30', 0.05);
  ink(v, 2, 0, 4, gold);
  ink(v, 7, 0, 4, gold);
  fill(v, 1, 4, 1, 7, 1, 3, breeches);
  fill(v, 6, 9, 1, 7, 1, 3, breeches);
  fill(v, 1, 9, 8, 15, 1, 3, coat);
  fill(v, 1, 9, 8, 8, 1, 3, coatDark);
  fill(v, 4, 6, 13, 15, 3, 3, white, 0.03);
  for (const y of [9, 11]) ink(v, 3, y, 3, gold);
  for (const y of [10, 12]) ink(v, 7, y, 3, gold);
  // Arms with white cuffs and hands.
  fill(v, 0, 1, 9, 14, 1, 3, coat);
  fill(v, 9, 10, 9, 14, 1, 3, coat);
  fill(v, 0, 1, 8, 8, 1, 3, white, 0.03);
  fill(v, 9, 10, 8, 8, 1, 3, white, 0.03);
  fill(v, 1, 1, 7, 7, 1, 3, skin);
  fill(v, 9, 9, 7, 7, 1, 3, skin);
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 2, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Powdered white wig: top, front hairline and side rolls.
  fill(v, 2, 8, 21, 21, 1, 3, wig, 0.04);
  fill(v, 2, 8, 22, 22, 1, 3, wig, 0.04);
  fill(v, 3, 7, 23, 23, 1, 3, wig, 0.04);
  fill(v, 2, 8, 16, 21, 1, 1, wig, 0.04);
  for (const x of [0, 1, 9, 10]) {
    fill(v, x, x, 17, 20, 1, 3, wig, 0.05);
  }
  fill(v, 0, 1, 17, 17, 1, 3, '#dcd7ca', 0.04);
  fill(v, 9, 10, 17, 17, 1, 3, '#dcd7ca', 0.04);
  // Face: eyes, rosy cheeks, mouth and nose.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  v.set(2, 18, 3, 'paint', tone('#e8a08a', 2, 18, 3, 0.03));
  v.set(8, 18, 3, 'paint', tone('#e8a08a', 8, 18, 3, 0.03));
  ink(v, 4, 16, 3, '#b0524a');
  ink(v, 5, 16, 3, '#b0524a');
  ink(v, 6, 16, 3, '#b0524a');
  v.set(5, 18, 4, 'paint', tone('#e3b184', 5, 18, 4, 0.03));
  return make(
    'mozart',
    'Wolfgang Amadeus Mozart',
    'Mozart in a red coat and white cravat, wearing a powdered white wig with side rolls.',
    0.18,
    v,
  );
}

function isaacNewton(): Blueprint {
  const v = new Vox();
  const skin = '#efc49a';
  const coat = '#3a3f5c';
  const coatDark = '#2c3049';
  const breeches = '#4a4f57';
  const wig = '#b8b6b0';
  const wigLight = '#d2d0ca';
  const white = '#f8f4ea';
  const gold = '#f4c72e';
  // Buckled shoes, breeches and dark coat.
  fill(v, 1, 4, 0, 0, 1, 4, '#262b30', 0.05);
  fill(v, 6, 9, 0, 0, 1, 4, '#262b30', 0.05);
  ink(v, 2, 0, 4, gold);
  ink(v, 7, 0, 4, gold);
  fill(v, 1, 4, 1, 7, 1, 3, breeches);
  fill(v, 6, 9, 1, 7, 1, 3, breeches);
  fill(v, 1, 9, 8, 15, 1, 3, coat);
  fill(v, 1, 9, 8, 8, 1, 3, coatDark);
  fill(v, 4, 6, 13, 15, 3, 3, white, 0.03);
  for (const y of [9, 11]) ink(v, 3, y, 3, gold);
  for (const y of [10, 12]) ink(v, 7, y, 3, gold);
  // Arms with white cuffs and hands.
  fill(v, 0, 1, 9, 14, 1, 3, coat);
  fill(v, 9, 10, 9, 14, 1, 3, coat);
  fill(v, 0, 1, 8, 8, 1, 3, white, 0.03);
  fill(v, 9, 10, 8, 8, 1, 3, white, 0.03);
  fill(v, 1, 1, 7, 7, 1, 3, skin);
  fill(v, 9, 9, 7, 7, 1, 3, skin);
  // Red apple held in the left hand.
  for (const y of [7, 8]) {
    for (const x of [0, 1]) v.set(x, y, 4, 'paint', tone('#c7372f', x, y, 4, 0.06));
  }
  v.set(1, 9, 4, 'dark', '#4a3220');
  v.set(0, 9, 4, 'paint', '#4d8c3f');
  // Neck and head.
  fill(v, 4, 6, 15, 15, 2, 2, skin);
  fill(v, 3, 7, 16, 16, 1, 3, skin);
  fill(v, 2, 8, 17, 20, 1, 3, skin);
  fill(v, 3, 7, 21, 21, 1, 3, skin);
  // Long curled grey wig: top, sides down to the shoulders and back.
  fill(v, 2, 8, 21, 21, 1, 3, wig, 0.04);
  fill(v, 2, 8, 22, 22, 1, 3, wig, 0.04);
  fill(v, 3, 7, 23, 23, 1, 3, wig, 0.04);
  fill(v, 2, 8, 13, 21, 1, 1, wig, 0.05);
  for (const x of [1, 9]) {
    for (let y = 13; y <= 20; y++) {
      fill(v, x, x, y, y, 1, 3, y % 2 === 0 ? wig : wigLight, 0.05);
    }
  }
  // Face: eyes, brows, mouth and nose.
  ink(v, 3, 19, 3);
  ink(v, 7, 19, 3);
  fill(v, 2, 3, 20, 20, 3, 3, wig, 0.04);
  fill(v, 7, 8, 20, 20, 3, 3, wig, 0.04);
  ink(v, 4, 16, 3, '#a8453f');
  ink(v, 5, 16, 3, '#a8453f');
  ink(v, 6, 16, 3, '#a8453f');
  v.set(5, 18, 4, 'paint', tone('#e3b184', 5, 18, 4, 0.03));
  return make(
    'isaac-newton',
    'Isaac Newton',
    'Isaac Newton in a dark coat and white cravat, with a long grey wig and a red apple.',
    0.18,
    v,
  );
}

export function peopleExtra(): Blueprint[] {
  return [
    albertEinstein(),
    marieCurie(),
    williamShakespeare(),
    leonardoDaVinci(),
    cleopatra(),
    ameliaEarhart(),
    mahatmaGandhi(),
    nelsonMandela(),
    mozart(),
    isaacNewton(),
  ];
}

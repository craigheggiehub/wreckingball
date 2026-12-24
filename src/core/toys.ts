import { Vox, finalize, tone, paintBox, type Blueprint, type MatKey } from './blueprints';
import { tagged } from './tags';

/* ------------------------------------------------------------------ */
/* Giant toys                                                          */
/* ------------------------------------------------------------------ */

/** Fills a solid box with a single toned colour. */
function fill(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: MatKey,
  color: string,
  amount = 0.05,
): void {
  paintBox(v, x0, x1, y0, y1, z0, z1, mat, (x, y, z) => tone(color, x, y, z, amount));
}

const BLOCK_FONT: Record<string, string[]> = {
  A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'],
  B: ['XX.', 'X.X', 'XX.', 'X.X', 'XX.'],
  C: ['XX.', 'X..', 'X..', 'X..', 'XX.'],
};

/** Stamps block letters onto a +z face, top row first. */
function stampLetters(v: Vox, text: string, x0: number, yTop: number, z: number, color: string): void {
  for (const ch of text) {
    const glyph = BLOCK_FONT[ch];
    if (glyph) {
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] !== 'X') continue;
          const x = x0 + c;
          const y = yTop - r;
          v.set(x, y, z, 'paint', tone(color, x, y, z, 0.03));
        }
      }
    }
    x0 += 4;
  }
}

function teddyBear(): Blueprint {
  const v = new Vox();
  const fur = '#9a6238';
  const furDark = '#7d4d2a';
  const pad = '#e2b98a';
  const red = '#d8433c';
  const ink = '#2a2622';

  // Legs and pale foot pads.
  fill(v, 1, 3, 0, 3, 1, 4, 'paint', fur, 0.06);
  fill(v, 7, 9, 0, 3, 1, 4, 'paint', fur, 0.06);
  fill(v, 1, 3, 0, 2, 5, 5, 'paint', pad, 0.04);
  fill(v, 7, 9, 0, 2, 5, 5, 'paint', pad, 0.04);

  // Body and tummy patch.
  fill(v, 2, 8, 3, 10, 1, 4, 'paint', fur, 0.05);
  fill(v, 4, 6, 4, 9, 5, 5, 'paint', pad, 0.04);

  // Arms.
  fill(v, 0, 1, 6, 10, 1, 4, 'paint', furDark, 0.05);
  fill(v, 9, 10, 6, 10, 1, 4, 'paint', furDark, 0.05);

  // Head and round ears.
  fill(v, 2, 8, 10, 16, 1, 4, 'paint', fur, 0.05);
  fill(v, 2, 3, 15, 17, 1, 4, 'paint', fur, 0.05);
  fill(v, 7, 8, 15, 17, 1, 4, 'paint', fur, 0.05);
  v.set(2, 16, 4, 'paint', tone(pad, 2, 16, 4, 0.04));
  v.set(8, 16, 4, 'paint', tone(pad, 8, 16, 4, 0.04));

  // Eyes, snout, nose and mouth.
  v.set(3, 14, 4, 'rubber', ink);
  v.set(7, 14, 4, 'rubber', ink);
  fill(v, 4, 6, 11, 13, 5, 5, 'paint', pad, 0.04);
  v.set(5, 13, 5, 'rubber', ink);
  v.set(5, 11, 5, 'rubber', ink);

  // Red bow tie in front of the neck.
  for (const [x, y] of [[3, 9], [4, 9], [6, 9], [7, 9], [4, 10], [6, 10], [5, 10]] as Array<[number, number]>) {
    v.set(x, y, 5, 'paint', tone(red, x, y, 5, 0.05));
  }
  return tagged(
    finalize('teddy-bear', 'Teddy Bear', 'object', 'A soft brown teddy bear with round ears, a pale snout and a red bow tie.', 0.14, v.cells()),
    'toy',
  );
}

function toyRobot(): Blueprint {
  const v = new Vox();
  const tin = '#8d9aa5';
  const tinDark = '#5d6a75';
  const tinLight = '#c4ced5';
  const yellow = '#f2b632';
  const red = '#d8433c';
  const green = '#3f9b52';
  const ink = '#22262a';

  // Feet, legs and belt.
  fill(v, 1, 3, 0, 1, 0, 3, 'steel', tinDark, 0.06);
  fill(v, 6, 8, 0, 1, 0, 3, 'steel', tinDark, 0.06);
  fill(v, 2, 3, 2, 4, 1, 3, 'steel', tin, 0.05);
  fill(v, 6, 7, 2, 4, 1, 3, 'steel', tin, 0.05);

  // Boxy body with a belt, chest dial and two buttons.
  fill(v, 1, 8, 5, 11, 1, 3, 'steel', tin, 0.05);
  fill(v, 1, 8, 5, 5, 1, 3, 'steel', tinDark, 0.05);
  fill(v, 4, 5, 8, 9, 3, 3, 'paint', yellow, 0.04);
  v.set(5, 9, 3, 'rubber', ink);
  v.set(3, 6, 4, 'paint', red);
  v.set(6, 6, 4, 'paint', green);

  // Arms with pincer claws.
  for (const x of [0, 9]) {
    fill(v, x, x, 6, 9, 1, 3, 'steel', tin, 0.05);
    fill(v, x, x, 4, 5, 1, 1, 'steel', tinDark, 0.05);
    fill(v, x, x, 4, 5, 3, 3, 'steel', tinDark, 0.05);
    v.set(x, 5, 2, 'steel', tone(tinDark, x, 5, 2, 0.05));
  }

  // Head, glowing eyes, grille mouth and ear bolts.
  fill(v, 2, 7, 12, 16, 1, 3, 'steel', tinLight, 0.04);
  for (const x of [3, 6]) {
    v.set(x, 14, 3, 'glass', tone('#7fe7ff', x, 14, 3, 0.04));
    v.set(x, 15, 3, 'glass', tone('#7fe7ff', x, 15, 3, 0.04));
  }
  fill(v, 3, 6, 13, 13, 3, 3, 'rubber', ink, 0.03);
  v.set(1, 14, 2, 'paint', yellow);
  v.set(8, 14, 2, 'paint', yellow);

  // Antenna with a red ball.
  v.set(4, 17, 2, 'steel', tone(tinDark, 4, 17, 2, 0.05));
  v.set(4, 18, 2, 'steel', tone(tinDark, 4, 18, 2, 0.05));
  v.set(4, 19, 2, 'paint', tone(red, 4, 19, 2, 0.05));

  return tagged(
    finalize('toy-robot', 'Toy Robot', 'object', 'A boxy tin toy robot with a chest dial, pincer claws, glowing eyes and an antenna.', 0.13, v.cells()),
    'toy',
  );
}

function rockingHorse(): Blueprint {
  const v = new Vox();
  const white = '#f2ede3';
  const wood = '#a56a3a';
  const woodDark = '#7b4a26';
  const mane = '#b3743c';
  const red = '#d8433c';
  const ink = '#22262a';

  // Two curved wooden rockers running along x.
  for (let x = 0; x <= 13; x++) {
    const lift = Math.max(0, 2 - Math.min(x, 13 - x));
    for (const z of [1, 4]) {
      for (let t = 0; t <= 1; t++) {
        v.set(x, lift + t, z, 'wood', tone(lift > 0 ? woodDark : wood, x, lift + t, z, 0.06));
      }
    }
  }
  // Support posts from rockers to belly.
  for (const x of [4, 9]) fill(v, x, x, 2, 5, 2, 3, 'wood', woodDark, 0.05);

  // Legs, hooves, body, red saddle and tail.
  for (const [a, b] of [[3, 4], [9, 10]]) {
    fill(v, a, b, 2, 5, 1, 4, 'paint', white, 0.04);
    fill(v, a, b, 2, 2, 1, 4, 'paint', '#6f6a63', 0.05);
  }
  fill(v, 3, 10, 6, 9, 1, 4, 'paint', white, 0.04);
  fill(v, 5, 8, 9, 10, 1, 4, 'paint', red, 0.05);
  fill(v, 1, 2, 7, 10, 2, 3, 'paint', mane, 0.06);
  v.set(1, 10, 2, 'paint', tone(mane, 1, 10, 2, 0.06));
  v.set(1, 10, 3, 'paint', tone(mane, 1, 10, 3, 0.06));

  // Neck, mane and head.
  fill(v, 9, 11, 9, 12, 1, 4, 'paint', white, 0.04);
  fill(v, 9, 9, 10, 15, 1, 4, 'paint', mane, 0.06);
  fill(v, 10, 13, 11, 14, 1, 4, 'paint', white, 0.04);
  fill(v, 12, 13, 11, 12, 1, 4, 'paint', white, 0.04);
  fill(v, 10, 10, 15, 16, 2, 3, 'paint', white, 0.04);
  fill(v, 12, 12, 15, 16, 2, 3, 'paint', white, 0.04);
  v.set(11, 15, 2, 'paint', tone(mane, 11, 15, 2, 0.06));
  v.set(11, 15, 3, 'paint', tone(mane, 11, 15, 3, 0.06));

  // Eye and nostril on the front face.
  v.set(11, 13, 4, 'rubber', ink);
  v.set(13, 12, 4, 'rubber', ink);

  return tagged(
    finalize('rocking-horse', 'Rocking Horse', 'object', 'A white toy horse with a red saddle and a brown mane, rocking on curved wooden rails.', 0.14, v.cells()),
    'toy',
  );
}

function alphabetBlocks(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const blue = '#2f77c9';
  const yellow = '#f2b632';
  const cream = '#f5efe0';
  const ink = '#3a2f1f';

  // Two blocks on the ground, one on top.
  fill(v, 0, 4, 0, 4, 0, 4, 'paint', red, 0.05);
  fill(v, 6, 10, 0, 4, 0, 4, 'paint', blue, 0.05);
  fill(v, 3, 7, 5, 9, 0, 4, 'paint', yellow, 0.05);

  // Big letters on the front faces.
  stampLetters(v, 'B', 1, 4, 4, cream);
  stampLetters(v, 'C', 7, 4, 4, cream);
  stampLetters(v, 'A', 4, 9, 4, ink);

  return tagged(
    finalize('alphabet-blocks', 'Alphabet Blocks', 'object', 'Three giant painted play blocks stacked up, with the letters A, B and C on the front.', 0.16, v.cells()),
    'toy',
  );
}

function toyTrain(): Blueprint {
  const v = new Vox();
  const blue = '#2f77c9';
  const blueDark = '#1f5797';
  const red = '#d8433c';
  const yellow = '#f2b632';
  const black = '#2a2f34';
  const steel = '#b7c0c7';

  // Three pairs of wheels on both sides.
  for (const cx of [2, 6, 13]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        for (const z of [0, 5]) {
          const hub = dx === 0 && dy === 0;
          v.set(cx + dx, 1 + dy, z, hub ? 'paint' : 'rubber', tone(hub ? yellow : black, cx + dx, 1 + dy, z, 0.05));
        }
      }
    }
  }

  // Chassis and red buffer beam.
  fill(v, 1, 17, 3, 4, 1, 4, 'steel', '#3d464e', 0.05);
  fill(v, 0, 0, 3, 4, 1, 4, 'paint', red, 0.05);

  // Blue boiler with yellow bands, dark smokebox and a headlamp.
  fill(v, 1, 10, 5, 10, 1, 4, 'paint', blue, 0.05);
  fill(v, 3, 3, 5, 10, 1, 4, 'paint', yellow, 0.04);
  fill(v, 7, 7, 5, 10, 1, 4, 'paint', yellow, 0.04);
  fill(v, 1, 2, 5, 10, 1, 4, 'paint', black, 0.05);
  fill(v, 0, 0, 7, 8, 2, 3, 'paint', yellow, 0.04);

  // Funnel and steam dome.
  fill(v, 7, 8, 11, 12, 2, 3, 'dark', black, 0.05);
  fill(v, 7, 8, 13, 13, 1, 4, 'paint', yellow, 0.04);
  fill(v, 4, 5, 11, 11, 2, 3, 'paint', yellow, 0.04);

  // Red cab with glass side windows and a blue roof.
  fill(v, 11, 16, 5, 12, 1, 4, 'paint', red, 0.05);
  for (const z of [1, 4]) {
    for (let x = 12; x <= 14; x++) {
      for (let y = 8; y <= 10; y++) v.set(x, y, z, 'glass', tone('#9fd3e6', x, y, z, 0.06));
    }
  }
  fill(v, 10, 17, 13, 13, 0, 5, 'paint', blueDark, 0.05);

  // Brass chimney cap trim.
  v.set(2, 9, 1, 'steel', tone(steel, 2, 9, 1, 0.05));

  return tagged(
    finalize('toy-train', 'Toy Train', 'object', 'A colourful wind-up steam engine with a blue boiler, red cab, yellow bands and dark wheels.', 0.13, v.cells()),
    'toy',
  );
}

function toySoldier(): Blueprint {
  const v = new Vox();
  const red = '#c9302c';
  const navy = '#28446b';
  const black = '#22262a';
  const gold = '#e9b53a';
  const skin = '#efc49a';
  const white = '#f4efe4';
  const rosy = '#e58c7a';
  const ink = '#22262a';

  // Black boots and navy trousers.
  fill(v, 1, 4, 0, 2, 0, 4, 'rubber', black, 0.05);
  fill(v, 6, 9, 0, 2, 0, 4, 'rubber', black, 0.05);
  fill(v, 1, 4, 3, 8, 1, 3, 'paint', navy, 0.05);
  fill(v, 6, 9, 3, 8, 1, 3, 'paint', navy, 0.05);
  fill(v, 4, 6, 8, 8, 1, 3, 'paint', navy, 0.05);

  // Red coat with crossed white belts and gold buttons.
  fill(v, 1, 9, 9, 16, 1, 3, 'paint', red, 0.05);
  for (let i = 0; i <= 6; i++) {
    const y = 15 - i;
    v.set(2 + i, y, 3, 'paint', tone(white, 2 + i, y, 3, 0.03));
    v.set(8 - i, y, 3, 'paint', tone(white, 8 - i, y, 3, 0.03));
  }
  for (const y of [10, 14, 16]) v.set(5, y, 3, 'paint', tone(gold, 5, y, 3, 0.04));

  // Straight arms with white cuffs.
  for (const x of [0, 10]) {
    fill(v, x, x, 10, 15, 1, 3, 'paint', red, 0.05);
    fill(v, x, x, 9, 9, 1, 3, 'paint', white, 0.03);
  }

  // Rifle held upright on the right side.
  fill(v, 10, 10, 2, 17, 4, 4, 'wood', '#9a6435', 0.05);
  fill(v, 10, 10, 14, 18, 4, 4, 'steel', '#aeb7bd', 0.05);
  v.set(10, 18, 4, 'steel', tone('#cfd6db', 10, 18, 4, 0.04));

  // Face with rosy cheeks.
  fill(v, 3, 7, 17, 21, 1, 3, 'paint', skin, 0.04);
  v.set(4, 20, 3, 'rubber', ink);
  v.set(6, 20, 3, 'rubber', ink);
  v.set(3, 19, 3, 'paint', tone(rosy, 3, 19, 3, 0.04));
  v.set(7, 19, 3, 'paint', tone(rosy, 7, 19, 3, 0.04));
  fill(v, 4, 6, 18, 18, 3, 3, 'paint', '#7a2a24', 0.03);

  // Tall black bearskin hat with a gold band and a red plume.
  fill(v, 2, 8, 22, 25, 1, 3, 'paint', black, 0.07);
  fill(v, 3, 7, 22, 22, 3, 3, 'paint', gold, 0.04);
  v.set(5, 26, 2, 'paint', tone(red, 5, 26, 2, 0.05));
  v.set(4, 26, 2, 'paint', tone(red, 4, 26, 2, 0.05));
  v.set(6, 26, 2, 'paint', tone(red, 6, 26, 2, 0.05));
  v.set(5, 27, 2, 'paint', tone(red, 5, 27, 2, 0.05));

  return tagged(
    finalize('toy-soldier', 'Toy Soldier', 'object', 'A tall toy guard in a red coat and black bearskin hat, holding a rifle at his side.', 0.1, v.cells()),
    'toy',
  );
}

function spinningTop(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const blue = '#2f77c9';
  const yellow = '#f2b632';
  const wood = '#c48a4e';

  // Striped cone with a blue rim, widening then tapering toward the peg.
  const levels: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 4],
    [5, 3],
    [6, 2],
    [7, 1],
  ];
  for (const [y, r] of levels) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 8; z++) {
        const dx = x - 4;
        const dz = z - 4;
        if (dx * dx + dz * dz > r * r + 0.4) continue;
        const sector = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI / 4)) % 2;
        let color = y === 4 ? blue : y === 0 ? yellow : sector === 0 ? red : yellow;
        if (y === 3 && dx * dx + dz * dz > 5) color = blue;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
      }
    }
  }

  // Wooden handle peg with a yellow knob.
  fill(v, 4, 4, 8, 9, 4, 4, 'wood', wood, 0.05);
  v.set(4, 10, 4, 'paint', tone(yellow, 4, 10, 4, 0.04));

  return tagged(
    finalize('spinning-top', 'Spinning Top', 'object', 'A wide spinning top with red and yellow stripes, a blue rim and a wooden handle peg.', 0.14, v.cells()),
    'toy',
  );
}

function puzzleCube(): Blueprint {
  const v = new Vox();
  const W = '#f4f4f4';
  const Y = '#f2b632';
  const R = '#e0403a';
  const O = '#ef7f28';
  const B = '#2f77c9';
  const G = '#3f9b52';
  const inner = '#1f2327';

  const front = [
    [W, R, B],
    [Y, W, G],
    [O, B, R],
  ];
  const back = [
    [G, O, W],
    [B, Y, R],
    [W, G, O],
  ];
  const right = [
    [R, Y, G],
    [W, O, B],
    [Y, R, W],
  ];
  const left = [
    [B, W, O],
    [G, R, Y],
    [W, B, G],
  ];
  const top = [
    [Y, W, R],
    [G, O, B],
    [W, Y, G],
  ];
  const bottom = [
    [O, B, W],
    [Y, G, R],
    [B, W, O],
  ];

  // 6 x 6 x 6 cube of 2 x 2 x 2 cubies, each face a 3 x 3 sticker grid.
  for (let y = 0; y <= 5; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 5; z++) {
        const row = 2 - Math.floor(y / 2);
        const col = Math.floor(x / 2);
        const depth = Math.floor(z / 2);
        let color = inner;
        if (y === 5) color = top[Math.floor(z / 2)][col];
        else if (y === 0) color = bottom[2 - Math.floor(z / 2)][col];
        else if (z === 5) color = front[row][col];
        else if (z === 0) color = back[row][col];
        else if (x === 5) color = right[row][depth];
        else if (x === 0) color = left[row][depth];
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.04));
      }
    }
  }

  return tagged(
    finalize('puzzle-cube', 'Puzzle Cube', 'object', 'A colourful twisty puzzle cube with a mixed 3 by 3 grid of bright stickers on every face.', 0.22, v.cells()),
    'toy',
  );
}

function toyDrum(): Blueprint {
  const v = new Vox();
  const red = '#c9302c';
  const cream = '#f3ead8';
  const blue = '#2f77c9';
  const wood = '#d9a05b';

  // Round drum shell with blue rims, red wrap and a cream zigzag band.
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 8; z++) {
        const dx = x - 4;
        const dz = z - 4;
        const r2 = dx * dx + dz * dz;
        if (r2 > 16.4) continue;
        const edge = r2 > 10;
        let color = red;
        if (y === 7) color = edge ? blue : cream;
        else if (y === 0 || (y === 6 && edge)) color = blue;
        else if ((y === 3 && (x + z) % 4 < 2) || (y === 4 && (x + z) % 4 >= 2)) color = cream;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
      }
    }
  }

  // Two crossed drumsticks resting on the drum head.
  const stickOne: Array<[number, number]> = [[2, 2], [3, 3], [4, 4], [5, 5], [6, 6]];
  const stickTwo: Array<[number, number]> = [[6, 2], [5, 3], [4, 4], [3, 5], [2, 6]];
  for (const [x, z] of stickOne) {
    const tip = (x === 2 && z === 2) || (x === 6 && z === 6);
    v.set(x, 8, z, tip ? 'paint' : 'wood', tone(tip ? red : wood, x, 8, z, 0.05));
  }
  for (const [x, z] of stickTwo) {
    const tip = (x === 6 && z === 2) || (x === 2 && z === 6);
    v.set(x, 8, z, tip ? 'paint' : 'wood', tone(tip ? red : wood, x, 8, z, 0.05));
  }

  return tagged(
    finalize('toy-drum', 'Toy Drum', 'object', 'A round red toy drum with a cream zigzag band, blue rims and two crossed wooden sticks.', 0.15, v.cells()),
    'toy',
  );
}

function yoYo(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const yellow = '#f2b632';
  const blue = '#2f77c9';
  const string = '#f3ead8';

  // Two round halves with a blue hub between them.
  for (let y = 0; y <= 8; y++) {
    for (let x = 0; x <= 8; x++) {
      const dx = x - 4;
      const dy = y - 4;
      const r2 = dx * dx + dy * dy;
      if (r2 > 16.4) continue;
      const color = r2 > 10 ? red : r2 > 3 ? yellow : blue;
      for (const z of [0, 1, 3, 4]) v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
    }
  }
  for (let y = 2; y <= 6; y++) {
    for (let x = 2; x <= 6; x++) {
      const dx = x - 4;
      const dy = y - 4;
      if (dx * dx + dy * dy > 4.4) continue;
      v.set(x, y, 2, 'paint', tone(blue, x, y, 2, 0.05));
    }
  }

  // String rising from the groove, then a loop at the top.
  for (let y = 9; y <= 12; y++) v.set(4, y, 2, 'paint', tone(string, 4, y, 2, 0.03));
  for (let y = 12; y <= 18; y++) {
    for (let x = 2; x <= 6; x++) {
      const t = ((x - 4) / 2) ** 2 + ((y - 15) / 3) ** 2;
      if (t > 1 || t < 0.45) continue;
      v.set(x, y, 2, 'paint', tone(string, x, y, 2, 0.03));
    }
  }

  return tagged(
    finalize('yo-yo', 'Yo-Yo', 'object', 'A big red and yellow yo-yo with a blue hub and a long pale string looped over the top.', 0.12, v.cells()),
    'toy',
  );
}

function jackInTheBox(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const yellow = '#f2b632';
  const blue = '#2f77c9';
  const skin = '#efc49a';
  const steel = '#b7c0c7';
  const gold = '#e9b53a';
  const ink = '#22262a';

  const argyle = (a: number, b: number): boolean => (a + b) % 4 === 0 || (a - b + 400) % 4 === 0;

  // Patterned box with a blue base.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 5; z++) {
        const color = y === 0 ? blue : argyle(x + z, y) ? yellow : red;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
      }
    }
  }

  // Open lid standing up at the back hinge, blue border and patterned face.
  for (let y = 5; y <= 10; y++) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 1; z++) {
        const color = x === 0 || x === 8 || y === 10 ? blue : argyle(x, y) ? yellow : red;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
      }
    }
  }

  // Steel spring rising from the middle of the box.
  for (let y = 5; y <= 8; y++) {
    const x = y % 2 === 0 ? 4 : 3;
    v.set(x, y, 3, 'steel', tone(steel, x, y, 3, 0.05));
    v.set(x + 1, y, 3, 'steel', tone(steel, x + 1, y, 3, 0.05));
  }

  // Jester head with eyes, red nose and a grin.
  fill(v, 3, 5, 9, 12, 2, 4, 'paint', skin, 0.04);
  v.set(3, 11, 4, 'rubber', ink);
  v.set(5, 11, 4, 'rubber', ink);
  v.set(4, 10, 4, 'paint', tone(red, 4, 10, 4, 0.04));
  fill(v, 3, 5, 9, 9, 4, 4, 'paint', '#7a2a24', 0.03);

  // Three-pointed jester hat with gold bells.
  for (let x = 2; x <= 6; x++) {
    for (let z = 2; z <= 4; z++) {
      const color = x < 4 ? blue : x === 4 ? yellow : red;
      v.set(x, 13, z, 'paint', tone(color, x, 13, z, 0.05));
    }
  }
  for (const [x, y, z, color] of [
    [2, 14, 3, blue],
    [1, 15, 3, blue],
    [6, 14, 3, red],
    [7, 15, 3, red],
    [4, 14, 2, yellow],
    [4, 14, 4, yellow],
    [4, 15, 2, yellow],
    [4, 15, 4, yellow],
    [4, 16, 3, yellow],
    [1, 16, 3, gold],
    [7, 16, 3, gold],
    [4, 17, 3, gold],
  ] as Array<[number, number, number, string]>) {
    v.set(x, y, z, 'paint', tone(color, x, y, z, 0.05));
  }

  return tagged(
    finalize('jack-in-the-box', 'Jack-in-the-Box', 'object', 'A red and yellow patterned box with its lid open and a grinning jester on a steel spring.', 0.13, v.cells()),
    'toy',
  );
}

function toyRocket(): Blueprint {
  const v = new Vox();
  const white = '#f4f1ea';
  const red = '#d8433c';
  const yellow = '#f2b632';
  const orange = '#f0832f';
  const steel = '#9aa4ac';
  const glass = '#8fd4ea';

  const layers: Array<[number, number, string]> = [
    [2, 1.8, white],
    [3, 1.8, white],
    [4, 3.3, white],
    [5, 3.3, white],
    [6, 3.3, white],
    [7, 3.3, white],
    [8, 3.3, white],
    [9, 3.3, white],
    [10, 3.3, red],
    [11, 3.3, red],
    [12, 2.4, white],
    [13, 2.4, white],
    [14, 2.4, red],
    [15, 1.4, red],
    [16, 1.4, red],
  ];
  for (const [y, r, color] of layers) {
    for (let x = 0; x <= 8; x++) {
      for (let z = 0; z <= 8; z++) {
        const dx = x - 4;
        const dz = z - 4;
        if (dx * dx + dz * dz > r * r + 0.4) continue;
        v.set(x, y, z, 'paint', tone(color, x, y, z, 0.04));
      }
    }
  }
  v.set(4, 17, 4, 'paint', tone(red, 4, 17, 4, 0.04));

  // Porthole on the front with a steel frame.
  v.set(4, 9, 7, 'glass', tone(glass, 4, 9, 7, 0.04));
  v.set(4, 10, 7, 'glass', tone(glass, 4, 10, 7, 0.04));
  v.set(4, 8, 7, 'steel', tone(steel, 4, 8, 7, 0.05));
  v.set(4, 11, 7, 'steel', tone(steel, 4, 11, 7, 0.05));

  // Red side fins, widening toward the base.
  for (const [side, inner] of [[0, 1], [8, 7]] as Array<[number, number]>) {
    for (let y = 2; y <= 5; y++) {
      for (let z = 3; z <= 5; z++) {
        v.set(side, y, z, 'paint', tone(red, side, y, z, 0.05));
        if (y <= 3) v.set(inner, y, z, 'paint', tone(red, inner, y, z, 0.05));
      }
    }
  }

  // Exhaust flame under the base.
  for (let x = 3; x <= 5; x++) {
    for (let z = 3; z <= 5; z++) {
      const corner = (x === 3 || x === 5) && (z === 3 || z === 5);
      v.set(x, 1, z, 'paint', tone(corner ? orange : yellow, x, 1, z, 0.06));
    }
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 3; z <= 5; z++) {
      if ((x === 3 || x === 5) && (z === 3 || z === 5)) continue;
      v.set(x, 0, z, 'paint', tone(x === 4 && z === 4 ? yellow : orange, x, 0, z, 0.06));
    }
  }

  return tagged(
    finalize('toy-rocket', 'Toy Rocket', 'object', 'A chunky white and red toy rocket with a glass porthole, red fins and a burning flame.', 0.14, v.cells()),
    'toy',
  );
}

function toyCowboy(): Blueprint {
  const v = new Vox();
  const denim = '#3f69b0';
  const shirt = '#c8934f';
  const skin = '#efc49a';
  const brown = '#7a4b26';
  const dark = '#4a2f1b';
  const red = '#d8433c';
  const ink = '#22262a';

  // Boots and blue jeans.
  fill(v, 1, 3, 0, 1, 1, 4, 'paint', dark);
  fill(v, 6, 8, 0, 1, 1, 4, 'paint', dark);
  fill(v, 1, 3, 2, 7, 1, 3, 'paint', denim);
  fill(v, 6, 8, 2, 7, 1, 3, 'paint', denim);

  // Belt with a gold buckle.
  fill(v, 1, 8, 8, 8, 1, 3, 'paint', dark);
  v.set(4, 8, 3, 'paint', tone('#f2b632', 4, 8, 3, 0.03));
  v.set(5, 8, 3, 'paint', tone('#f2b632', 5, 8, 3, 0.03));

  // Tan shirt with a pale placket, arms and hands.
  fill(v, 1, 8, 9, 13, 1, 3, 'paint', shirt);
  fill(v, 4, 5, 9, 13, 3, 3, 'paint', '#f1e3c2');
  fill(v, 0, 0, 9, 13, 1, 3, 'paint', shirt);
  fill(v, 9, 9, 9, 13, 1, 3, 'paint', shirt);
  fill(v, 0, 0, 8, 8, 1, 3, 'paint', skin);
  fill(v, 9, 9, 8, 8, 1, 3, 'paint', skin);

  // Red neckerchief.
  fill(v, 2, 7, 14, 14, 1, 3, 'paint', red);

  // Head with eyes, nose and moustache.
  fill(v, 2, 7, 15, 20, 1, 3, 'paint', skin);
  v.set(3, 18, 3, 'rubber', ink);
  v.set(6, 18, 3, 'rubber', ink);
  v.set(4, 17, 3, 'paint', tone(skin, 4, 17, 3, 0.04));
  v.set(5, 17, 3, 'paint', tone(skin, 5, 17, 3, 0.04));
  fill(v, 3, 6, 16, 16, 3, 3, 'paint', ink);

  // Wide-brimmed brown hat with a dark band.
  fill(v, 0, 9, 21, 21, 1, 4, 'paint', brown);
  fill(v, 3, 6, 22, 22, 1, 3, 'paint', dark);
  fill(v, 3, 6, 23, 24, 1, 3, 'paint', brown);
  return tagged(
    finalize('cowboy-figure', 'Cowboy Figure', 'object', 'A toy cowboy figure in a wide brown hat, red neckerchief, tan shirt and blue jeans.', 0.1, v.cells()),
    'toy',
  );
}

function westChief(): Blueprint {
  const v = new Vox();
  const tan = '#b98750';
  const skin = '#d99a6a';
  const dark = '#2f2a24';
  const red = '#c8372e';
  const gold = '#f2b632';
  const ink = '#22262a';

  // Moccasins, legs and red belt with a gold buckle.
  fill(v, 2, 3, 0, 1, 1, 4, 'paint', '#a8753c');
  fill(v, 6, 7, 0, 1, 1, 4, 'paint', '#a8753c');
  fill(v, 2, 3, 2, 6, 1, 3, 'paint', tan);
  fill(v, 6, 7, 2, 6, 1, 3, 'paint', tan);
  fill(v, 1, 8, 7, 7, 1, 3, 'paint', red);
  v.set(4, 7, 3, 'paint', gold);
  v.set(5, 7, 3, 'paint', gold);

  // Tan jacket, pale shirt front and turquoise beads.
  fill(v, 1, 8, 8, 13, 1, 3, 'paint', tan);
  fill(v, 4, 5, 8, 12, 3, 3, 'paint', '#f1e3c2');
  for (const x of [3, 4, 5, 6]) v.set(x, 13, 3, 'paint', tone('#3fb3b0', x, 13, 3, 0.04));

  // Arms and hands.
  fill(v, 0, 0, 8, 13, 1, 3, 'paint', tan);
  fill(v, 9, 9, 8, 13, 1, 3, 'paint', tan);
  fill(v, 0, 0, 7, 7, 1, 3, 'paint', skin);
  fill(v, 9, 9, 7, 7, 1, 3, 'paint', skin);

  // Long dark hair, head and face.
  fill(v, 1, 8, 13, 18, 0, 1, 'paint', dark);
  fill(v, 1, 1, 13, 18, 1, 2, 'paint', dark);
  fill(v, 8, 8, 13, 18, 1, 2, 'paint', dark);
  fill(v, 2, 7, 14, 18, 2, 3, 'paint', skin);
  v.set(3, 17, 3, 'rubber', ink);
  v.set(6, 17, 3, 'rubber', ink);
  v.set(4, 15, 3, 'paint', dark);
  v.set(5, 15, 3, 'paint', dark);

  // Red and yellow headband.
  fill(v, 1, 8, 19, 19, 1, 3, 'paint', red);
  v.set(3, 19, 3, 'paint', gold);
  v.set(6, 19, 3, 'paint', gold);

  // Tall fan of white feathers with coloured tips.
  const feathers: Array<[number, number, string]> = [
    [1, 3, '#3f8fc0'],
    [2, 4, '#f2b632'],
    [3, 5, '#d8433c'],
    [4, 6, '#d8433c'],
    [5, 6, '#f2b632'],
    [6, 5, '#2f9e8f'],
    [7, 4, '#d8433c'],
    [8, 3, '#3f8fc0'],
  ];
  for (const [x, h, tip] of feathers) {
    for (let i = 0; i < h; i++) {
      const col = i >= h - 2 ? tip : '#f3eee2';
      for (const z of [1, 2]) v.set(x, 20 + i, z, 'paint', tone(col, x, 20 + i, z, 0.05));
    }
  }
  return tagged(
    finalize('west-chief', 'Wild West Chief', 'object', 'A toy Wild West chief figure with a tall feathered headdress, tan jacket and red headband.', 0.092, v.cells()),
    'toy',
  );
}

function armySoldier(): Blueprint {
  const v = new Vox();
  const olive = '#6b7a45';
  const oliveDark = '#4f5d33';
  const skin = '#d9a878';
  const brown = '#5b3b22';
  const ink = '#22262a';

  // Green base plate.
  fill(v, 0, 9, 0, 0, 0, 5, 'paint', oliveDark);

  // Boots and trousers.
  fill(v, 2, 3, 1, 2, 1, 3, 'paint', brown);
  fill(v, 6, 7, 1, 2, 1, 3, 'paint', brown);
  fill(v, 2, 3, 3, 6, 1, 3, 'paint', olive);
  fill(v, 6, 7, 3, 6, 1, 3, 'paint', olive);

  // Jacket with a belt, pockets, arms and hands.
  fill(v, 1, 8, 7, 11, 1, 3, 'paint', olive);
  fill(v, 1, 8, 7, 7, 1, 3, 'paint', brown);
  fill(v, 2, 3, 9, 10, 3, 3, 'paint', oliveDark);
  fill(v, 6, 7, 9, 10, 3, 3, 'paint', oliveDark);
  fill(v, 0, 0, 7, 11, 1, 3, 'paint', olive);
  fill(v, 9, 9, 7, 11, 1, 3, 'paint', olive);

  // Head with eyes and a helmet.
  fill(v, 2, 7, 12, 15, 1, 3, 'paint', skin);
  v.set(3, 14, 3, 'rubber', ink);
  v.set(6, 14, 3, 'rubber', ink);
  fill(v, 1, 8, 16, 17, 0, 4, 'paint', oliveDark);
  fill(v, 2, 7, 18, 18, 1, 3, 'paint', oliveDark);

  // Rifle held at his side.
  fill(v, 8, 8, 3, 17, 4, 4, 'paint', '#2f2a24');
  fill(v, 8, 8, 3, 5, 4, 4, 'paint', brown);
  return tagged(
    finalize('army-soldier', 'Army Soldier', 'object', 'A green plastic toy soldier on a base plate, with a helmet and a rifle at his side.', 0.12, v.cells()),
    'toy',
  );
}

function rayGun(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const silver = '#c7d0d6';
  const yellow = '#f2b632';
  const blue = '#2f4f8a';
  const ink = '#1c2025';

  // Silver barrel lying flat, with rounded edges, yellow bands and a dark muzzle.
  for (let x = 8; x <= 23; x++) {
    for (let y = 1; y <= 6; y++) {
      for (let z = 2; z <= 7; z++) {
        const corner = (y === 1 || y === 6) && (z === 2 || z === 7);
        if (corner) continue;
        const hole = x === 23 && y >= 2 && y <= 5 && z >= 3 && z <= 6;
        let col = silver;
        if (hole) col = ink;
        else if (x === 12 || x === 13 || x === 18 || x === 19) col = yellow;
        v.set(x, y, z, hole ? 'dark' : 'paint', tone(col, x, y, z, 0.04));
      }
    }
  }

  // Red body with a yellow rear cap and a blue grip.
  fill(v, 0, 8, 0, 7, 1, 8, 'paint', red);
  fill(v, 0, 0, 1, 6, 2, 7, 'paint', yellow);
  fill(v, 1, 4, 2, 5, 9, 12, 'paint', blue);
  fill(v, 5, 5, 3, 4, 9, 9, 'paint', yellow);
  fill(v, 2, 6, 1, 1, 8, 8, 'paint', yellow);
  return tagged(
    finalize('ray-gun', 'Ray Gun', 'object', 'A retro toy ray gun lying flat, with a red body, silver barrel, yellow bands and a blue grip.', 0.1, v.cells()),
    'toy',
  );
}

function tricycle(): Blueprint {
  const v = new Vox();
  const tire = '#26282c';
  const hub = '#c7ccd0';
  const red = '#d8433c';
  const yellow = '#f2b632';
  const steel = '#8d979d';

  // Big front wheel: ring in the y-z plane.
  for (let y = 0; y <= 9; y++) {
    for (let z = 10; z <= 18; z++) {
      const r = Math.hypot(y - 4.5, z - 14);
      if (r < 3.1 || r > 4.7) continue;
      v.set(6, y, z, 'rubber', tone(tire, 6, y, z, 0.04));
      v.set(7, y, z, 'rubber', tone(tire, 7, y, z, 0.04));
    }
  }
  fill(v, 6, 7, 4, 5, 13, 15, 'paint', hub);
  fill(v, 6, 7, 4, 5, 10, 18, 'paint', steel);
  fill(v, 6, 7, 1, 8, 14, 14, 'paint', steel);

  // Two small rear wheels and the rear axle.
  for (const x of [1, 11]) {
    for (let y = 0; y <= 6; y++) {
      for (let z = 0; z <= 6; z++) {
        const r = Math.hypot(y - 3, z - 3);
        if (r < 2.2 || r > 3.6) continue;
        for (const dx of [0, 1]) v.set(x + dx, y, z, 'rubber', tone(tire, x + dx, y, z, 0.04));
      }
    }
    fill(v, x, x + 1, 2, 4, 2, 4, 'paint', hub);
  }
  fill(v, 2, 11, 3, 3, 3, 3, 'paint', steel);

  // Red frame, front fork, steel handlebar stem and handlebars with red grips.
  fill(v, 6, 7, 4, 4, 4, 13, 'paint', red);
  fill(v, 6, 7, 5, 9, 12, 13, 'paint', red);
  fill(v, 6, 7, 10, 12, 12, 13, 'paint', steel);
  fill(v, 3, 10, 12, 12, 12, 13, 'paint', steel);
  fill(v, 3, 4, 12, 12, 13, 14, 'paint', red);
  fill(v, 9, 10, 12, 12, 13, 14, 'paint', red);

  // Seat post and yellow saddle.
  fill(v, 6, 7, 5, 8, 5, 6, 'paint', red);
  fill(v, 5, 8, 9, 9, 4, 6, 'paint', yellow);

  // Pedals on the front axle.
  fill(v, 4, 5, 5, 5, 14, 14, 'paint', tire);
  fill(v, 8, 9, 4, 4, 14, 14, 'paint', tire);
  return tagged(
    finalize('tricycle', 'Tricycle', 'object', 'A red child tricycle with a big front wheel, two small rear wheels, a yellow saddle and steel handlebars.', 0.115, v.cells()),
    'toy',
  );
}

function fashionDoll(): Blueprint {
  const v = new Vox();
  const pink = '#f27ba8';
  const pinkDark = '#e0638f';
  const skin = '#efc49a';
  const hair = '#f4d55a';
  const gold = '#f2b632';
  const ink = '#22262a';

  // Pink shoes and legs.
  fill(v, 2, 3, 0, 1, 2, 4, 'paint', pinkDark);
  fill(v, 5, 6, 0, 1, 2, 4, 'paint', pinkDark);
  fill(v, 2, 3, 2, 8, 2, 3, 'paint', skin);
  fill(v, 5, 6, 2, 8, 2, 3, 'paint', skin);

  // Flared pink dress with a darker hem.
  fill(v, 0, 7, 8, 9, 1, 4, 'paint', pinkDark);
  fill(v, 1, 6, 10, 11, 1, 4, 'paint', pink);
  fill(v, 2, 5, 12, 12, 1, 4, 'paint', pink);

  // Gold belt, bodice, arms and hands.
  fill(v, 2, 5, 13, 13, 1, 3, 'paint', gold);
  fill(v, 2, 5, 14, 16, 1, 3, 'paint', pink);
  fill(v, 1, 1, 13, 16, 1, 3, 'paint', skin);
  fill(v, 6, 6, 13, 16, 1, 3, 'paint', skin);

  // Neck, head, long blonde hair and face.
  fill(v, 3, 4, 17, 17, 1, 3, 'paint', skin);
  fill(v, 1, 6, 18, 22, 1, 4, 'paint', skin);
  fill(v, 0, 0, 18, 24, 1, 3, 'paint', hair);
  fill(v, 7, 7, 18, 24, 1, 3, 'paint', hair);
  fill(v, 1, 6, 18, 23, 0, 0, 'paint', hair);
  fill(v, 1, 6, 23, 24, 1, 4, 'paint', hair);
  v.set(2, 21, 4, 'rubber', ink);
  v.set(5, 21, 4, 'rubber', ink);
  fill(v, 3, 4, 19, 19, 4, 4, 'paint', '#d8433c');
  return tagged(
    finalize('fashion-doll', 'Fashion Doll', 'object', 'A fashion doll in a long pink dress with a gold belt, long blonde hair and pink shoes.', 0.1, v.cells()),
    'toy',
  );
}

function toyCatapult(): Blueprint {
  const v = new Vox();
  const wood = '#a06d40';
  const woodDark = '#7d4d2a';
  const woodLight = '#c39358';
  const tire = '#26282c';
  const yellow = '#f2b632';
  const stone = '#8d979d';

  // Four wheels with yellow hubs.
  for (const z0 of [1, 9]) {
    for (const x0 of [0, 8]) {
      for (let y = 0; y <= 3; y++) {
        for (let z = z0; z <= z0 + 3; z++) {
          const corner = (y === 0 || y === 3) && (z === z0 || z === z0 + 3);
          if (corner) continue;
          fill(v, x0, x0 + 1, y, y, z, z, 'paint', tire);
        }
      }
      fill(v, x0, x0 + 1, 1, 2, z0 + 1, z0 + 2, 'paint', yellow);
    }
  }

  // Axles and wooden base frame.
  fill(v, 1, 8, 1, 1, 3, 3, 'paint', woodDark);
  fill(v, 1, 8, 1, 1, 11, 11, 'paint', woodDark);
  fill(v, 1, 8, 4, 5, 1, 12, 'paint', wood);
  fill(v, 1, 2, 4, 5, 1, 12, 'paint', woodDark);
  fill(v, 7, 8, 4, 5, 1, 12, 'paint', woodDark);

  // Upright posts and crossbar.
  fill(v, 2, 2, 6, 12, 5, 6, 'paint', woodDark);
  fill(v, 7, 7, 6, 12, 5, 6, 'paint', woodDark);
  fill(v, 2, 7, 12, 12, 5, 6, 'paint', wood);

  // Throwing arm cocked back, with a cup and a grey stone at the top.
  for (let z = 1; z <= 11; z++) {
    const y = 4 + z;
    fill(v, 4, 5, y, y, z, z, 'paint', woodLight);
  }
  fill(v, 3, 6, 15, 15, 11, 12, 'paint', woodDark);
  fill(v, 3, 3, 16, 16, 11, 12, 'paint', woodDark);
  fill(v, 6, 6, 16, 16, 11, 12, 'paint', woodDark);
  fill(v, 4, 5, 16, 17, 11, 11, 'paint', stone);
  return tagged(
    finalize('toy-catapult', 'Toy Catapult', 'object', 'A wooden toy catapult on four wheels, with a cocked arm, a cup and a grey stone ready to launch.', 0.133, v.cells()),
    'toy',
  );
}

function peaShooter(): Blueprint {
  const v = new Vox();
  const green = '#6fae4a';
  const greenDark = '#4a7d33';
  const pea = '#62ba4c';
  const red = '#e2574c';
  const ink = '#1f2a1a';

  // Hollow green tube lying on the ground.
  for (let z = 2; z <= 16; z++) {
    for (let y = 0; y <= 3; y++) {
      for (let x = 3; x <= 6; x++) {
        const corner = (x === 3 || x === 6) && (y === 0 || y === 3);
        if (corner) continue;
        let col = green;
        if (z === 2 || z === 3 || z === 10 || z === 11) col = greenDark;
        if (z === 16) col = ink;
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.04));
      }
    }
  }
  fill(v, 4, 5, 1, 2, 15, 15, 'paint', ink);
  fill(v, 4, 5, 1, 2, 0, 1, 'paint', red);

  // Green peas beside the tube.
  for (const [px, pz] of [[8, 4], [8, 9], [7, 13]] as Array<[number, number]>) {
    fill(v, px, px + 1, 0, 1, pz, pz + 1, 'paint', pea);
  }
  return tagged(
    finalize('pea-shooter', 'Pea Shooter', 'object', 'A green toy pea shooter pipe lying on the ground with a red mouthpiece and green peas beside it.', 0.18, v.cells()),
    'toy',
  );
}

function constructionTruck(): Blueprint {
  const v = new Vox();
  const yellow = '#f2b632';
  const orange = '#e8802e';
  const orangeDark = '#b85a1f';
  const chassis = '#3b3f45';
  const tire = '#26282c';
  const hub = '#c7ccd0';
  const glass = '#8fc7e8';
  const sand = '#c9b07a';

  // Six wheels: rear and front pairs on both sides.
  for (const x0 of [0, 10]) {
    for (const z0 of [2, 13]) {
      for (let y = 0; y <= 4; y++) {
        for (let z = z0; z <= z0 + 3; z++) {
          const corner = (y === 0 || y === 4) && (z === z0 || z === z0 + 3);
          if (corner) continue;
          fill(v, x0, x0 + 1, y, y, z, z, 'paint', tire);
        }
      }
      fill(v, x0, x0 + 1, 1, 3, z0 + 1, z0 + 2, 'paint', hub);
    }
  }

  // Chassis, yellow cab, blue windows and red roof beacon.
  fill(v, 2, 9, 4, 5, 0, 19, 'paint', chassis);
  fill(v, 2, 9, 6, 11, 13, 19, 'paint', yellow);
  fill(v, 3, 8, 7, 10, 19, 19, 'paint', glass);
  fill(v, 2, 2, 7, 9, 15, 17, 'paint', glass);
  fill(v, 9, 9, 7, 9, 15, 17, 'paint', glass);
  fill(v, 4, 7, 5, 6, 19, 19, 'paint', chassis);
  v.set(3, 6, 19, 'glass', glass);
  v.set(8, 6, 19, 'glass', glass);
  fill(v, 5, 6, 12, 13, 14, 15, 'paint', '#e2574c');

  // Orange tipper bed with a sand pile and a steel ram to the cab.
  fill(v, 1, 10, 6, 6, 1, 11, 'paint', orangeDark);
  fill(v, 1, 1, 7, 9, 1, 11, 'paint', orange);
  fill(v, 10, 10, 7, 9, 1, 11, 'paint', orange);
  fill(v, 2, 9, 7, 9, 1, 1, 'paint', orange);
  fill(v, 2, 9, 7, 9, 11, 11, 'paint', orange);
  fill(v, 1, 1, 10, 10, 1, 11, 'paint', orangeDark);
  fill(v, 10, 10, 10, 10, 1, 11, 'paint', orangeDark);
  fill(v, 1, 10, 10, 10, 1, 1, 'paint', orangeDark);
  fill(v, 1, 10, 10, 10, 11, 11, 'paint', orangeDark);
  fill(v, 3, 8, 7, 8, 4, 8, 'paint', sand);
  fill(v, 4, 7, 9, 9, 5, 7, 'paint', sand);
  fill(v, 4, 7, 10, 10, 11, 13, 'paint', hub);
  return tagged(
    finalize('construction-truck', 'Construction Truck', 'object', 'A toy dump truck with a yellow cab, six black wheels and an orange tipper bed full of sand.', 0.14, v.cells()),
    'toy',
  );
}

function toyBoat(): Blueprint {
  const v = new Vox();
  const red = '#d8433c';
  const white = '#f3f1ea';
  const wood = '#c39358';
  const blue = '#2f5fa8';
  const glass = '#8fc7e8';

  // Red hull with a white stripe and a pointed bow.
  fill(v, 1, 8, 0, 3, 1, 15, 'paint', red);
  fill(v, 1, 8, 2, 2, 1, 15, 'paint', white);
  fill(v, 2, 7, 0, 2, 16, 16, 'paint', red);
  fill(v, 4, 5, 1, 2, 17, 17, 'paint', red);

  // Portholes on both sides.
  for (const x of [1, 8]) for (const z of [4, 7, 10, 13]) v.set(x, 1, z, 'glass', glass);

  // Wooden deck and white cabin with blue windows and a red roof.
  fill(v, 2, 7, 4, 4, 2, 14, 'paint', wood);
  fill(v, 3, 6, 5, 8, 5, 10, 'paint', white);
  fill(v, 4, 5, 6, 7, 10, 10, 'glass', glass);
  fill(v, 3, 3, 6, 7, 6, 8, 'glass', glass);
  fill(v, 6, 6, 6, 7, 6, 8, 'glass', glass);
  fill(v, 3, 6, 9, 9, 5, 10, 'paint', red);

  // Blue funnel with a red top and black band behind the cabin.
  fill(v, 4, 5, 5, 10, 2, 3, 'paint', blue);
  fill(v, 4, 5, 10, 10, 2, 3, 'paint', '#23272c');
  fill(v, 4, 5, 11, 11, 2, 3, 'paint', '#e2574c');

  // Life ring on the deck.
  fill(v, 7, 7, 5, 5, 11, 12, 'paint', red);
  fill(v, 7, 7, 6, 6, 11, 12, 'paint', white);
  return tagged(
    finalize('toy-boat', 'Toy Boat', 'object', 'A toy boat with a red hull, white cabin, blue funnel and a pointed bow.', 0.14, v.cells()),
    'toy',
  );
}

function toyPirateShip(): Blueprint {
  const v = new Vox();
  const brown = '#8a5a2f';
  const brownDark = '#5f3c1f';
  const wood = '#c39358';
  const white = '#f3eee2';
  const ink = '#23272c';
  const red = '#d8433c';
  const gold = '#f2b632';

  // Long brown hull with a raised stern, a gold trim and a pointed bow.
  fill(v, 1, 10, 0, 4, 1, 19, 'paint', brown);
  fill(v, 2, 9, 0, 4, 20, 20, 'paint', brown);
  fill(v, 4, 7, 1, 4, 21, 21, 'paint', brown);
  fill(v, 2, 9, 4, 4, 5, 19, 'paint', wood);
  fill(v, 1, 10, 5, 7, 1, 4, 'paint', brownDark);
  fill(v, 1, 10, 8, 8, 1, 4, 'paint', gold);
  fill(v, 2, 9, 8, 8, 2, 3, 'paint', brownDark);

  // Side rail and cannon ports.
  for (const x of [1, 10]) {
    fill(v, x, x, 5, 6, 5, 19, 'paint', brownDark);
  }
  for (const z of [7, 12, 17]) {
    v.set(1, 3, z, 'dark', ink);
    v.set(10, 3, z, 'dark', ink);
  }

  // Mast, crow's nest and main sail with a black skull mark.
  fill(v, 5, 6, 5, 24, 9, 10, 'paint', brownDark);
  fill(v, 4, 7, 19, 19, 8, 11, 'paint', wood);
  fill(v, 4, 4, 20, 20, 8, 11, 'paint', brownDark);
  fill(v, 7, 7, 20, 20, 8, 11, 'paint', brownDark);
  fill(v, 4, 7, 20, 20, 8, 8, 'paint', brownDark);
  fill(v, 4, 7, 20, 20, 11, 11, 'paint', brownDark);
  fill(v, 2, 9, 11, 17, 11, 11, 'paint', white);
  fill(v, 4, 7, 17, 17, 11, 11, 'paint', ink);
  fill(v, 3, 8, 15, 16, 11, 11, 'paint', ink);
  v.set(4, 16, 11, 'paint', white);
  v.set(7, 16, 11, 'paint', white);
  v.set(4, 15, 11, 'paint', white);
  v.set(7, 15, 11, 'paint', white);
  fill(v, 4, 4, 14, 14, 11, 11, 'paint', ink);
  fill(v, 6, 6, 14, 14, 11, 11, 'paint', ink);

  // Small top sail and a red flag at the mast top.
  fill(v, 3, 8, 21, 23, 11, 11, 'paint', white);
  fill(v, 7, 9, 24, 25, 9, 9, 'paint', red);
  return tagged(
    finalize('toy-pirate-ship', 'Toy Pirate Ship', 'object', 'A toy pirate ship with a brown hull, a mast with white sails and a skull mark, and a red flag.', 0.11, v.cells()),
    'toy',
  );
}

function plumberRed(): Blueprint {
  const v = new Vox();
  const blue = '#2f5fc0';
  const red = '#d8433c';
  const skin = '#efc49a';
  const brown = '#6b4526';
  const white = '#f3f1ea';
  const yellow = '#f2b632';
  const ink = '#22262a';

  // Brown shoes and blue overall legs.
  fill(v, 1, 3, 0, 1, 1, 4, 'paint', brown);
  fill(v, 6, 8, 0, 1, 1, 4, 'paint', brown);
  fill(v, 1, 3, 2, 6, 1, 3, 'paint', blue);
  fill(v, 6, 8, 2, 6, 1, 3, 'paint', blue);

  // Blue overalls, red shirt top, straps and yellow buttons.
  fill(v, 1, 8, 7, 12, 1, 3, 'paint', blue);
  fill(v, 1, 8, 13, 15, 1, 3, 'paint', red);
  fill(v, 2, 3, 13, 14, 1, 3, 'paint', blue);
  fill(v, 6, 7, 13, 14, 1, 3, 'paint', blue);
  v.set(3, 13, 3, 'paint', yellow);
  v.set(6, 13, 3, 'paint', yellow);

  // Arms and white gloves.
  fill(v, 0, 0, 12, 15, 1, 3, 'paint', red);
  fill(v, 9, 9, 12, 15, 1, 3, 'paint', red);
  fill(v, 0, 0, 11, 11, 1, 3, 'paint', white);
  fill(v, 9, 9, 11, 11, 1, 3, 'paint', white);

  // Head, eyes, big nose and black moustache.
  fill(v, 2, 7, 16, 20, 1, 4, 'paint', skin);
  v.set(3, 19, 4, 'rubber', ink);
  v.set(6, 19, 4, 'rubber', ink);
  fill(v, 4, 5, 18, 18, 5, 5, 'paint', skin);
  fill(v, 3, 6, 17, 17, 4, 4, 'paint', ink);

  // Red cap with a front brim.
  fill(v, 2, 7, 21, 21, 1, 3, 'paint', red);
  fill(v, 2, 8, 21, 21, 4, 4, 'paint', red);
  fill(v, 3, 6, 22, 22, 1, 3, 'paint', red);
  return tagged(
    finalize('plumber-red', 'Red Plumber', 'object', 'A toy plumber figure in a red cap and shirt, blue overalls with yellow buttons and a black moustache.', 0.1, v.cells()),
    'toy',
  );
}

function plumberGreen(): Blueprint {
  const v = new Vox();
  const blue = '#3a4fa0';
  const green = '#3f9a4a';
  const skin = '#efc49a';
  const brown = '#6b4526';
  const white = '#f3f1ea';
  const yellow = '#f2b632';
  const ink = '#22262a';

  fill(v, 1, 3, 0, 1, 1, 4, 'paint', brown);
  fill(v, 6, 8, 0, 1, 1, 4, 'paint', brown);
  fill(v, 1, 3, 2, 8, 1, 3, 'paint', blue);
  fill(v, 6, 8, 2, 8, 1, 3, 'paint', blue);
  fill(v, 1, 8, 9, 14, 1, 3, 'paint', blue);
  fill(v, 1, 8, 15, 17, 1, 3, 'paint', green);
  fill(v, 2, 3, 15, 16, 1, 3, 'paint', blue);
  fill(v, 6, 7, 15, 16, 1, 3, 'paint', blue);
  v.set(3, 15, 3, 'paint', yellow);
  v.set(6, 15, 3, 'paint', yellow);
  fill(v, 0, 0, 14, 17, 1, 3, 'paint', green);
  fill(v, 9, 9, 14, 17, 1, 3, 'paint', green);
  fill(v, 0, 0, 13, 13, 1, 3, 'paint', white);
  fill(v, 9, 9, 13, 13, 1, 3, 'paint', white);
  fill(v, 2, 7, 18, 22, 1, 4, 'paint', skin);
  v.set(3, 21, 4, 'rubber', ink);
  v.set(6, 21, 4, 'rubber', ink);
  fill(v, 4, 5, 20, 20, 5, 5, 'paint', skin);
  fill(v, 3, 6, 19, 19, 4, 4, 'paint', ink);
  fill(v, 2, 7, 23, 23, 1, 3, 'paint', green);
  fill(v, 2, 8, 23, 23, 4, 4, 'paint', green);
  fill(v, 3, 6, 24, 24, 1, 3, 'paint', green);
  return tagged(
    finalize('plumber-green', 'Green Plumber', 'object', 'A tall toy plumber figure in a green cap and shirt, blue overalls with yellow buttons and a dark moustache.', 0.096, v.cells()),
    'toy',
  );
}

function pocketMonster(): Blueprint {
  const v = new Vox();
  const yellow = '#f4c72e';
  const yellowDark = '#d9a51f';
  const cream = '#f6e3a1';
  const ink = '#23272c';
  const red = '#e0483e';
  const white = '#f3f1ea';

  // Small yellow creature with pointy black-tipped ears and red cheeks.
  fill(v, 1, 5, 0, 0, 3, 5, 'paint', yellowDark);
  fill(v, 1, 5, 1, 4, 2, 5, 'paint', yellow);
  fill(v, 2, 4, 1, 3, 5, 5, 'paint', cream);
  fill(v, 0, 0, 2, 3, 3, 4, 'paint', yellow);
  fill(v, 6, 6, 2, 3, 3, 4, 'paint', yellow);
  fill(v, 1, 5, 4, 6, 2, 5, 'paint', yellow);
  fill(v, 1, 2, 7, 7, 3, 4, 'paint', yellow);
  fill(v, 4, 5, 7, 7, 3, 4, 'paint', yellow);
  fill(v, 1, 2, 8, 8, 3, 4, 'paint', ink);
  fill(v, 4, 5, 8, 8, 3, 4, 'paint', ink);
  v.set(2, 6, 5, 'rubber', ink);
  v.set(4, 6, 5, 'rubber', ink);
  v.set(1, 5, 5, 'paint', red);
  v.set(5, 5, 5, 'paint', red);
  v.set(3, 5, 5, 'rubber', ink);

  // Zigzag tail behind the creature.
  const tail: Array<[number, number, number, string]> = [
    [4, 1, 1, yellowDark],
    [4, 2, 1, yellowDark],
    [5, 2, 0, yellow],
    [5, 3, 0, yellow],
    [6, 3, 0, yellowDark],
    [6, 4, 0, yellowDark],
  ];
  for (const [x, y, z, col] of tail) v.set(x, y, z, 'paint', tone(col, x, y, z, 0.04));

  // Red and white monster capsule ball with a dark band and white button.
  for (let x = 9; x <= 17; x++) {
    for (let y = 0; y <= 7; y++) {
      for (let z = 0; z <= 8; z++) {
        const dx = x - 13;
        const dy = y - 3;
        const dz = z - 4;
        const r2 = dx * dx + dy * dy + dz * dz;
        if (r2 > 12) continue;
        let col = white;
        if (dy > 0) col = red;
        else if (dy === 0) col = dx === 0 && dz === 3 ? white : ink;
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.04));
      }
    }
  }
  return tagged(
    finalize('pocket-monster', 'Pocket Monster', 'object', 'A red-and-white monster capsule ball next to a small yellow creature with pointy ears and red cheeks.', 0.17, v.cells()),
    'toy',
  );
}

export function toysExtra(): Blueprint[] {
  return [
    teddyBear(),
    toyRobot(),
    rockingHorse(),
    alphabetBlocks(),
    toyTrain(),
    toySoldier(),
    spinningTop(),
    puzzleCube(),
    toyDrum(),
    yoYo(),
    jackInTheBox(),
    toyRocket(),
    toyCowboy(),
    westChief(),
    armySoldier(),
    rayGun(),
    tricycle(),
    fashionDoll(),
    toyCatapult(),
    peaShooter(),
    constructionTruck(),
    toyBoat(),
    toyPirateShip(),
    plumberRed(),
    plumberGreen(),
    pocketMonster(),
  ];
}

import { Vox, finalize, tone, glassTone, type Blueprint, type MatKey } from './blueprints';
import { tagged } from './tags';

/* ------------------------------------------------------------------ */
/* Odd and oversized props                                             */
/* ------------------------------------------------------------------ */

/** Fills an ellipsoid with a colour callback. `inner` skips the core to make a shell. */
function ellipsoid(
  v: Vox,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  mat: MatKey,
  color: (x: number, y: number, z: number) => string | null,
  inner = 0,
): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
        if (d > 1 || d < inner) continue;
        const col = color(x, y, z);
        if (col) v.set(x, y, z, mat, col);
      }
    }
  }
}

function giantRubberDuck(): Blueprint {
  const v = new Vox();
  const yellow = '#f6c62b';
  const yellowLight = '#ffe066';
  const yellowDark = '#d9a51f';
  const orange = '#f07f1f';
  const orangeDark = '#c9611a';
  const ink = '#22262a';

  // Round body with a darker belly.
  ellipsoid(v, 0, 3, 0, 4.3, 3.1, 3.6, 'paint', (x, y, z) => {
    const base = y === 0 || x < -3 ? yellowDark : yellow;
    return tone(base, x, y, z, 0.05);
  });
  // Folded wings on each side.
  for (const sx of [-4, 4]) {
    for (let y = 3; y <= 4; y++) {
      for (let z = -1; z <= 2; z++) v.set(sx, y, z, 'paint', tone(yellowLight, sx, y, z, 0.05));
    }
  }
  // Raised tail at the back.
  for (let x = -1; x <= 1; x++) {
    for (let y = 4; y <= 5; y++) v.set(x, y, -4, 'paint', tone(yellow, x, y, -4, 0.05));
  }
  v.set(0, 6, -4, 'paint', tone(yellowLight, 0, 6, -4, 0.05));

  // Round head.
  ellipsoid(v, 0, 8, 1, 2.8, 2.7, 2.6, 'paint', (x, y, z) => tone(y <= 6 ? yellowDark : yellow, x, y, z, 0.05));
  // Eyes on the front of the head.
  for (const x of [-1, 1]) {
    for (let y = 8; y <= 9; y++) v.set(x, y, 3, 'rubber', ink);
  }
  // Orange bill, with a darker lower half.
  for (let x = -1; x <= 1; x++) {
    for (let z = 4; z <= 5; z++) {
      v.set(x, 7, z, 'paint', tone(orange, x, 7, z, 0.05));
      v.set(x, 6, z, 'paint', tone(orangeDark, x, 6, z, 0.05));
    }
  }
  v.set(0, 6, 6, 'paint', tone(orangeDark, 0, 6, 6, 0.05));

  return tagged(
    finalize('giant-rubber-duck', 'Giant Rubber Duck', 'object', 'A giant yellow rubber duck with an orange bill, round body and stubby wings.', 0.24, v.cells()),
    'random',
  );
}

function giantDoughnut(): Blueprint {
  const v = new Vox();
  const dough = '#d9a05b';
  const doughDark = '#b47c3d';
  const icing = '#f28bb0';
  const icingDark = '#d96b92';
  const sprinkles = ['#ffffff', '#6fd0f0', '#ffe066', '#7ad46a'];
  const cy = 5.9;
  const outer = 5.9;
  const hole = 2.3;

  // Ring standing upright, 4 blocks deep.
  for (let y = 0; y <= 12; y++) {
    for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, y - cy);
      if (d > outer || d < hole) continue;
      for (let z = 0; z <= 3; z++) {
        let col = tone(dough, x, y, z, 0.07);
        if (z === 3) col = tone(icing, x, y, z, 0.06);
        else if (z === 2 && (d > hole + 1.1 || (x + 2 * y + 60) % 5 === 0)) col = tone(icingDark, x, y, z, 0.06);
        else if (z <= 1 && d > hole + 0.7 && d < outer - 0.7) col = tone(doughDark, x, y, z, 0.06);
        v.set(x + 6, y, z, 'paint', col);
      }
    }
  }
  // Sprinkles on the iced front face.
  const spots: Array<[number, number]> = [
    [4, 6], [3, 8], [0, 10], [-3, 8], [-4, 5], [-3, 2],
    [0, 2], [3, 2], [4, 4], [2, 4], [-2, 4], [-4, 7], [4, 8],
  ];
  spots.forEach(([x, y], i) => {
    const col = sprinkles[i % sprinkles.length];
    v.set(x + 6, y, 3, 'paint', tone(col, x + 6, y, 3, 0.04));
  });

  return tagged(
    finalize('giant-doughnut', 'Giant Doughnut', 'object', 'A giant ring doughnut with pink icing and colourful sprinkles.', 0.22, v.cells()),
    'random',
  );
}

function iceLolly(): Blueprint {
  const v = new Vox();
  const wood = '#c99a5b';
  // Two wooden sticks.
  for (const x of [2, 4]) {
    for (let y = 0; y <= 4; y++) v.set(x, y, 1, 'wood', tone(wood, x, y, 1, 0.06));
  }
  // Layered ice slab with a rounded top.
  for (let y = 5; y <= 16; y++) {
    let x0 = 0;
    let x1 = 6;
    if (y === 5 || y === 16) {
      x0 = 1;
      x1 = 5;
    }
    const base = y <= 8 ? '#e8506a' : y <= 12 ? '#f7e6a8' : '#4fb8e8';
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = z === 0 || z === 2 || x === x0 || x === x1;
        v.set(x, y, z, 'paint', tone(base, x, y, z, edge ? 0.07 : 0.04));
      }
    }
  }

  return tagged(
    finalize('ice-lolly', 'Ice Lolly', 'object', 'A tall ice lolly with pink, cream and blue layers on two wooden sticks.', 0.2, v.cells()),
    'random',
  );
}

function shipAnchor(): Blueprint {
  const v = new Vox();
  const iron = '#3a4148';
  const ironLight = '#525c65';
  const rust = '#7a4a33';
  const put = (x: number, y: number): void => {
    for (let z = 0; z <= 1; z++) {
      const base = (x * 3 + y * 5 + z * 7) % 23 === 0 ? rust : y > 14 ? ironLight : iron;
      v.set(x, y, z, 'steel', tone(base, x, y, z, 0.06));
    }
  };

  // Top ring.
  for (let y = 16; y <= 21; y++) {
    for (let x = 2; x <= 8; x++) {
      const d = Math.hypot(x - 5, y - 18.5);
      if (d >= 1.7 && d <= 2.9) put(x, y);
    }
  }
  // Shank.
  for (let y = 3; y <= 16; y++) {
    for (let x = 4; x <= 6; x++) put(x, y);
  }
  // Crossbar stock with ball ends.
  for (let x = 1; x <= 9; x++) put(x, 13);
  put(0, 13);
  put(10, 13);
  // Curved arms at the crown.
  for (let y = 3; y <= 7; y++) {
    for (let x = 0; x <= 10; x++) {
      const d = Math.hypot(x - 5, y - 7);
      if (d >= 3.3 && d <= 4.7) put(x, y);
    }
  }
  put(5, 2);
  // Pointed flukes at each arm tip.
  for (const x of [0, 1]) {
    for (const y of [8, 9]) put(x, y);
  }
  put(1, 10);
  for (const x of [9, 10]) {
    for (const y of [8, 9]) put(x, y);
  }
  put(9, 10);

  return tagged(
    finalize('ship-anchor', "Ship's Anchor", 'object', "A heavy dark steel ship's anchor with a top ring, crossbar and curved flukes.", 0.18, v.cells()),
    'random',
  );
}

function treasureChest(): Blueprint {
  const v = new Vox();
  const wood = '#8b5a2b';
  const woodDark = '#6f4522';
  const woodLight = '#a06b35';
  const gold = '#f4c430';
  const goldDark = '#c9931f';
  const W = 9;
  const D = 5;

  // Solid wooden body with a darker base.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        v.set(x, y, z, 'wood', tone(y === 0 ? woodDark : wood, x, y, z, 0.07));
      }
    }
  }
  // Gold straps on the front and back.
  for (const y of [0, 1, 2, 3]) {
    for (const x of [1, 7]) {
      v.set(x, y, 0, 'paint', tone(goldDark, x, y, 0, 0.05));
      v.set(x, y, D - 1, 'paint', tone(gold, x, y, D - 1, 0.05));
    }
  }
  // Rounded lid with matching gold straps.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) v.set(x, 4, z, 'wood', tone(x === 1 || x === 7 ? gold : woodLight, x, 4, z, 0.06));
  }
  for (let x = 0; x < W; x++) {
    for (let z = 1; z <= D - 2; z++) v.set(x, 5, z, 'wood', tone(x === 1 || x === 7 ? gold : woodLight, x, 5, z, 0.06));
  }
  for (let x = 1; x <= W - 2; x++) {
    for (let z = 1; z <= D - 2; z++) v.set(x, 6, z, 'wood', tone(x === 1 || x === 7 ? gold : woodLight, x, 6, z, 0.06));
  }
  // Gold lock plate and keyhole.
  for (let y = 2; y <= 4; y++) v.set(4, y, D - 1, 'paint', tone(gold, 4, y, D - 1, 0.04));
  v.set(4, 3, D - 1, 'rubber', '#2a2018');

  // Gold coins spilled at the front.
  const coin = (x: number, y: number, z: number): void =>
    v.set(x, y, z, 'paint', tone((x + y + z) % 2 ? gold : goldDark, x, y, z, 0.05));
  const flat: Array<[number, number]> = [[2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [3, 6], [4, 6], [5, 6]];
  for (const [x, z] of flat) coin(x, 0, z);
  for (const [x, z] of [[3, 5], [4, 5], [5, 5], [4, 6]]) coin(x, 1, z);
  coin(4, 2, 5);

  return tagged(
    finalize('treasure-chest', 'Treasure Chest', 'object', 'A wooden treasure chest with gold straps, a lock and spilled gold coins.', 0.24, v.cells()),
    'random',
  );
}

function genieLamp(): Blueprint {
  const v = new Vox();
  const gold = '#f4c430';
  const goldLight = '#ffe066';
  const goldDark = '#c9931f';
  const bar = (x: number, y: number, base = gold): void => {
    for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(base, x, y, z, 0.05));
  };

  // Squat body, centred at (5, 3, 2).
  ellipsoid(v, 5, 3, 2, 4.2, 2.6, 2.3, 'paint', (x, y, z) => tone(y <= 1 ? goldDark : y >= 4 ? goldLight : gold, x, y, z, 0.05));
  // Foot and lid with a small finial.
  bar(5, 0, goldDark);
  for (let x = 4; x <= 6; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 6, z, 'paint', tone(goldLight, x, 6, z, 0.05));
  }
  v.set(5, 7, 2, 'paint', tone(gold, 5, 7, 2, 0.04));
  // Long spout on the right with a dark opening at the tip.
  const spout: Array<[number, number]> = [[9, 3], [10, 3], [10, 4], [11, 4], [11, 5], [12, 5]];
  for (const [x, y] of spout) bar(x, y, y >= 5 ? goldLight : gold);
  bar(12, 6, goldDark);
  v.set(12, 6, 2, 'rubber', '#2f2318');
  // Looped handle on the left.
  for (const [x, y] of [[-1, 3], [-1, 4], [-1, 5], [0, 5], [0, 3]] as Array<[number, number]>) {
    bar(x, y, goldDark);
  }

  const bp = finalize('genie-lamp', 'Genie Lamp', 'object', 'A shiny gold oil lamp with a long spout, looped handle and small lid.', 0.22, v.cells());
  return tagged(bp, 'random');
}

function cauldron(): Blueprint {
  const v = new Vox();
  const iron = '#2c3138';
  const ironLight = '#454d57';
  const brew = '#58c94a';
  const brewLight = '#9ff07a';
  const brewDark = '#3d9a36';
  const cx = 5;
  const cz = 4;
  const rimY = 8;

  // Four short legs.
  for (const [x, z] of [[3, 2], [7, 2], [3, 6], [7, 6]] as Array<[number, number]>) {
    for (let y = 0; y <= 1; y++) v.set(x, y, z, 'dark', tone(iron, x, y, z, 0.06));
  }
  // Round iron bowl, widest at the rim.
  for (let y = 2; y <= rimY; y++) {
    const r = y === 2 ? 3.4 : y === 3 ? 4.2 : y === rimY ? 5.0 : 4.8;
    for (let x = -5; x <= 5; x++) {
      for (let z = -4; z <= 4; z++) {
        const d = Math.hypot(x, z);
        if (d > r) continue;
        if (y === rimY) {
          if (d <= 4.0) {
            const b = (x * 5 + z * 7 + 30) % 11;
            const col = b === 0 ? brewLight : b < 3 ? brewDark : brew;
            v.set(cx + x, y, cz + z, 'paint', tone(col, x, y, z, 0.07));
            if (b === 0) v.set(cx + x, y + 1, cz + z, 'paint', tone(brewLight, x, y + 1, z, 0.06));
            else if (b === 4) v.set(cx + x, y + 1, cz + z, 'paint', tone(brew, x, y + 1, z, 0.06));
          } else {
            v.set(cx + x, y, cz + z, 'dark', tone(ironLight, x, y, z, 0.06));
          }
        } else {
          const band = y === 4 || y === 5 ? iron : ironLight;
          v.set(cx + x, y, cz + z, 'dark', tone(band, x, y, z, 0.06));
        }
      }
    }
  }

  return tagged(
    finalize('cauldron', "Witch's Cauldron", 'object', 'A black iron cauldron on four legs, full of bubbling green brew.', 0.22, v.cells()),
    'random',
  );
}

function giantPencil(): Blueprint {
  const v = new Vox();
  const yellow = '#f6c62b';
  const yellowTop = '#ffd84a';
  const yellowBottom = '#d9a51f';
  const pink = '#ef8fa3';
  const steel = '#b6bfc5';
  const wood = '#e3b97a';
  const lead = '#2f3236';

  // Hexagonal pencil section in y (centred on y = 2) and z (centred on z = 2).
  const hex: Array<[number, number]> = [];
  const diamond: Array<[number, number]> = [];
  const square: Array<[number, number]> = [];
  const cross: Array<[number, number]> = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dz = -2; dz <= 2; dz++) {
      const sum = Math.abs(dy) + Math.abs(dz);
      if (sum <= 3) hex.push([dy, dz]);
      if (sum <= 2) diamond.push([dy, dz]);
      if (Math.abs(dy) <= 1 && Math.abs(dz) <= 1) square.push([dy, dz]);
      if (sum <= 1) cross.push([dy, dz]);
    }
  }
  const put = (x: number, cells: Array<[number, number]>, mat: MatKey, base: string, amt = 0.05): void => {
    for (const [dy, dz] of cells) v.set(x, 2 + dy, 2 + dz, mat, tone(base, x, 2 + dy, 2 + dz, amt));
  };

  put(0, diamond, 'paint', pink);
  put(1, hex, 'paint', pink);
  put(2, hex, 'steel', steel, 0.07);
  put(3, hex, 'steel', steel, 0.07);
  for (let x = 4; x <= 13; x++) {
    for (const [dy, dz] of hex) {
      const base = dy === 2 ? yellowTop : dy === -2 ? yellowBottom : yellow;
      v.set(x, 2 + dy, 2 + dz, 'paint', tone(base, x, 2 + dy, 2 + dz, 0.05));
    }
  }
  put(14, hex, 'paint', wood);
  put(15, square, 'paint', wood);
  put(16, cross, 'paint', wood);
  put(17, [[0, 0]], 'dark', lead);

  return tagged(
    finalize('giant-pencil', 'Giant Pencil', 'object', 'A huge yellow pencil with a pink eraser, steel band and sharpened wooden tip.', 0.2, v.cells()),
    'random',
  );
}

function giantTeacup(): Blueprint {
  const v = new Vox();
  const white = '#f4f1e8';
  const whiteShade = '#dcd8cc';
  const blue = '#3e7fc4';
  const tea = '#a5672f';
  const cx = 5;
  const cz = 4;

  // Saucer.
  for (let x = -6; x <= 6; x++) {
    for (let z = -5; z <= 5; z++) {
      const d = Math.hypot(x / 6.2, z / 5.2);
      if (d <= 1) v.set(cx + x, 0, cz + z, 'paint', tone(whiteShade, x, 0, z, 0.04));
      if (d <= 0.82) v.set(cx + x, 1, cz + z, 'paint', tone(white, x, 1, z, 0.04));
    }
  }
  // Cup bowl with two blue stripe bands and tea inside.
  for (let y = 2; y <= 8; y++) {
    const r = y === 2 ? 2.6 : y === 3 ? 3.1 : y <= 6 ? 3.6 : 4.0;
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        const d = Math.hypot(x, z);
        if (d > r) continue;
        const wall = d > r - 1.05;
        if (!wall && y >= 4) {
          if (y === 7) v.set(cx + x, y, cz + z, 'paint', tone(tea, x, y, z, 0.05));
          continue;
        }
        let col = white;
        if (y === 8 || y === 5) col = blue;
        else if (y === 3) col = whiteShade;
        v.set(cx + x, y, cz + z, 'paint', tone(col, x, y, z, 0.04));
      }
    }
  }
  // Handle on the right.
  const handle = (x: number, y: number): void => {
    for (let z = cz - 1; z <= cz + 1; z++) v.set(x, y, z, 'paint', tone(white, x, y, z, 0.04));
  };
  for (let dx = 4; dx <= 6; dx++) {
    handle(cx + dx, 5);
    handle(cx + dx, 8);
  }
  handle(cx + 6, 6);
  handle(cx + 6, 7);
  // Steam above the tea.
  const steam: Array<[number, number]> = [[cx, 9], [cx + 1, 10], [cx, 11], [cx - 1, 12]];
  for (const [x, y] of steam) v.set(x, y, cz, 'paint', tone('#e9eef2', x, y, cz, 0.04));

  return tagged(
    finalize('giant-teacup', 'Giant Teacup', 'object', 'A giant white teacup with blue stripes, a curved handle, saucer and steam.', 0.2, v.cells()),
    'random',
  );
}

function meteorite(): Blueprint {
  const v = new Vox();
  const rock = '#4a4640';
  const rockDark = '#3a3733';
  const rockLight = '#5c5850';
  const hot = '#ff7a1f';
  const hotCore = '#ffc23a';

  // Pitted space rock with glowing cracks.
  for (let y = 0; y <= 9; y++) {
    for (let x = 0; x <= 10; x++) {
      for (let z = 0; z <= 8; z++) {
        const d = ((x - 5) / 4.7) ** 2 + ((y - 4.2) / 4.2) ** 2 + ((z - 4) / 4.3) ** 2;
        if (d > 1) continue;
        if ((x * 7 + y * 13 + z * 17 + x * y * 3) % 11 === 0 && d > 0.55) continue;
        const crack = (x * 3 + y * 5 + z * 7) % 13;
        let mat: MatKey = 'dark';
        let col = rock;
        if (crack === 0) {
          mat = 'paint';
          col = hot;
        } else if (crack === 1) {
          mat = 'paint';
          col = hotCore;
        } else if (d > 0.78) col = rockLight;
        else if (d < 0.35) col = rockDark;
        v.set(x, y, z, mat, tone(col, x, y, z, 0.07));
      }
    }
  }

  return tagged(
    finalize('meteorite', 'Meteorite', 'object', 'A dark space rock with glowing orange cracks across its surface.', 0.22, v.cells()),
    'random',
  );
}

function tumbleweed(): Blueprint {
  const v = new Vox();
  const twig = '#a98455';
  const twigDark = '#7f6140';
  const twigLight = '#c9a46e';

  // Hollow shell of tangled twigs with a few strands inside.
  for (let y = 0; y <= 10; y++) {
    for (let x = 0; x <= 10; x++) {
      for (let z = 0; z <= 10; z++) {
        const r = Math.hypot(x - 5, y - 5, z - 5);
        const h = (x * 5 + y * 7 + z * 11) % 17;
        let hit = false;
        if (r >= 4.0 && r <= 5.3 && (x + 2 * y + 3 * z) % 3 !== 0) hit = true;
        else if (r >= 2.2 && r < 4.0 && h === 0) hit = true;
        if (!hit) continue;
        const col = r > 4.6 ? twigLight : r < 3.2 ? twigDark : twig;
        v.set(x, y, z, 'wood', tone(col, x, y, z, 0.08));
      }
    }
  }

  return tagged(
    finalize('tumbleweed', 'Tumbleweed', 'object', 'A round tangle of dry brown twigs, ready to roll.', 0.22, v.cells()),
    'random',
  );
}

function giantBoot(): Blueprint {
  const v = new Vox();
  const leather = '#8b5a2b';
  const leatherDark = '#6f4522';
  const leatherLight = '#a06b35';
  const sole = '#2b2a28';
  const lace = '#efe2bf';
  const W = 5;
  const D = 9;

  // Thick dark sole.
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      if (z === D - 1 && (x === 0 || x === W - 1)) continue;
      v.set(x, 0, z, 'rubber', tone(sole, x, 0, z, 0.06));
      v.set(x, 1, z, 'rubber', tone('#3a3836', x, 1, z, 0.05));
    }
  }
  // Foot with a rounded toe cap.
  for (let y = 2; y <= 4; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        if (z === D - 1 && (x === 0 || x === W - 1)) continue;
        if (z <= 2 && y === 4) continue;
        let col = leather;
        if (z >= 6) col = y === 4 ? leatherLight : leather;
        if (z === 0) col = leatherDark;
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.07));
      }
    }
  }
  // Tall ankle shaft.
  for (let y = 5; y <= 10; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= 3; z++) {
        let col = leather;
        if (z === 0 || x === 0 || x === W - 1) col = leatherDark;
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.07));
      }
    }
  }
  // Dark opening at the top of the boot.
  for (let x = 1; x <= 3; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 10, z, 'dark', tone('#33261a', x, 10, z, 0.05));
  }
  // Pale laces up the front.
  for (let y = 6; y <= 9; y++) {
    if (y % 2 === 0) {
      for (let x = 1; x <= 3; x++) v.set(x, y, 4, 'paint', tone(lace, x, y, 4, 0.04));
    } else {
      v.set(2, y, 4, 'paint', tone(lace, 2, y, 4, 0.04));
    }
  }

  return tagged(
    finalize('giant-boot', 'Giant Boot', 'object', 'A giant brown leather work boot with a thick sole, rounded toe and pale laces.', 0.22, v.cells()),
    'random',
  );
}

function gardenGnome(): Blueprint {
  const v = new Vox();
  const skin = '#eec39a';
  const red = '#d63a34';
  const redDark = '#a92a26';
  const blue = '#3f78c4';
  const beard = '#f2f0ea';
  const brown = '#4a3524';
  const belt = '#3a2c22';
  const ink = '#22262a';

  // Little boots.
  for (const x of [1, 2, 6, 7]) {
    for (let z = 1; z <= 4; z++) v.set(x, 0, z, 'rubber', tone(brown, x, 0, z, 0.06));
    for (let z = 1; z <= 3; z++) v.set(x, 1, z, 'rubber', tone(brown, x, 1, z, 0.06));
  }
  // Blue tunic with a dark belt.
  for (let y = 2; y <= 7; y++) {
    const half = y <= 3 ? 2 : 3;
    for (let x = 4 - half; x <= 4 + half; x++) {
      for (let z = 1; z <= 3; z++) {
        v.set(x, y, z, 'paint', tone(y === 4 ? belt : blue, x, y, z, 0.05));
      }
    }
  }
  // Arms and hands.
  for (let y = 4; y <= 6; y++) {
    v.set(0, y, 2, 'paint', tone(blue, 0, y, 2, 0.05));
    v.set(8, y, 2, 'paint', tone(blue, 8, y, 2, 0.05));
  }
  v.set(0, 3, 2, 'paint', tone(skin, 0, 3, 2, 0.04));
  v.set(8, 3, 2, 'paint', tone(skin, 8, 3, 2, 0.04));
  // Head with eyes and a round nose.
  for (let y = 8; y <= 11; y++) {
    for (let x = 2; x <= 6; x++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(skin, x, y, z, 0.04));
    }
  }
  v.set(3, 10, 3, 'rubber', ink);
  v.set(5, 10, 3, 'rubber', ink);
  v.set(4, 9, 4, 'paint', tone(skin, 4, 9, 4, 0.04));
  // White beard over the chin and chest.
  for (let x = 2; x <= 6; x++) {
    for (let y = 7; y <= 8; y++) {
      v.set(x, y, 3, 'paint', tone(beard, x, y, 3, 0.04));
      v.set(x, y, 4, 'paint', tone(beard, x, y, 4, 0.04));
    }
  }
  for (let x = 3; x <= 5; x++) {
    v.set(x, 6, 3, 'paint', tone(beard, x, 6, 3, 0.04));
    v.set(x, 6, 4, 'paint', tone(beard, x, 6, 4, 0.04));
  }
  for (let x = 3; x <= 5; x++) v.set(x, 5, 4, 'paint', tone(beard, x, 5, 4, 0.04));
  // Tall pointed red hat.
  for (let x = 1; x <= 7; x++) {
    for (let z = 1; z <= 4; z++) v.set(x, 12, z, 'paint', tone(redDark, x, 12, z, 0.05));
  }
  for (let x = 2; x <= 6; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 13, z, 'paint', tone(red, x, 13, z, 0.05));
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 14, z, 'paint', tone(red, x, 14, z, 0.05));
  }
  for (let x = 3; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 15, z, 'paint', tone(red, x, 15, z, 0.05));
  }
  for (let x = 4; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 16, z, 'paint', tone(red, x, 16, z, 0.05));
  }

  return tagged(
    finalize('garden-gnome', 'Garden Gnome', 'object', 'A garden gnome with a tall red hat, white beard and blue tunic.', 0.18, v.cells()),
    'random',
  );
}

function discoBall(): Blueprint {
  const v = new Vox();
  const mirror = '#c7d0d6';
  const mirrorDark = '#9aa6ae';
  const sparkle: Record<number, string> = { 0: '#ff7ab8', 7: '#5fd8ff', 15: '#ffe066' };

  // Mirrored ball.
  for (let y = 3; y <= 11; y++) {
    for (let x = 1; x <= 9; x++) {
      for (let z = 0; z <= 8; z++) {
        const d = ((x - 5) / 4) ** 2 + ((y - 7) / 4) ** 2 + ((z - 4) / 4) ** 2;
        if (d > 1) continue;
        const h = (x * 3 + y * 5 + z * 7 + x * y) % 23;
        if (sparkle[h] !== undefined) {
          v.set(x, y, z, 'glass', tone(sparkle[h], x, y, z, 0.05));
        } else {
          const checker = (x + y + z) % 2 === 0;
          v.set(x, y, z, 'steel', tone(checker ? mirror : mirrorDark, x, y, z, 0.05));
        }
      }
    }
  }
  // Short stand.
  for (let x = 2; x <= 8; x++) {
    for (let z = 1; z <= 7; z++) {
      if (Math.abs(x - 5) + Math.abs(z - 4) > 3) continue;
      v.set(x, 0, z, 'dark', tone('#2c3138', x, 0, z, 0.05));
    }
  }
  for (let y = 1; y <= 2; y++) v.set(5, y, 4, 'steel', tone('#515a61', 5, y, 4, 0.05));

  return tagged(
    finalize('disco-ball', 'Disco Ball', 'object', 'A silver mirrored disco ball on a short stand, flecked with bright coloured tiles.', 0.22, v.cells()),
    'random',
  );
}

function goldBars(): Blueprint {
  const v = new Vox();
  const gold = '#f4c430';
  const goldLight = '#ffe066';
  const goldDark = '#c9931f';

  // One ingot: 4 wide, 3 deep and 2 tall, with a narrower top row.
  const ingot = (x0: number, y0: number): void => {
    for (let x = 0; x < 4; x++) {
      for (let z = 0; z < 3; z++) {
        const edge = x === 0 || x === 3 || z === 0 || z === 2;
        v.set(x0 + x, y0, z, 'paint', tone(edge ? goldDark : gold, x0 + x, y0, z, 0.05));
        if (x >= 1 && x <= 2) {
          v.set(x0 + x, y0 + 1, z, 'paint', tone(z === 1 ? goldLight : gold, x0 + x, y0 + 1, z, 0.05));
        }
      }
    }
  };

  // Three rows: three bars, then two, then one.
  ingot(0, 0);
  ingot(4, 0);
  ingot(8, 0);
  ingot(2, 2);
  ingot(6, 2);
  ingot(4, 4);
  // A couple of loose coins in front.
  v.set(5, 0, 3, 'paint', tone(gold, 5, 0, 3, 0.05));
  v.set(6, 0, 3, 'paint', tone(goldDark, 6, 0, 3, 0.05));

  return tagged(
    finalize('gold-bars', 'Gold Bars', 'object', 'A neat pyramid of six shiny gold bars with a couple of loose coins.', 0.2, v.cells()),
    'random',
  );
}

function flyingSaucer(): Blueprint {
  const v = new Vox();
  const silver = '#b9c2c8';
  const silverLight = '#d7dee2';
  const silverDark = '#7f8a92';
  const hull = '#59646d';
  const green = '#5fd35f';
  const greenDark = '#3da13d';
  const lights = ['#ffd23f', '#ff5a4f', '#5fd8ff'];
  const ink = '#22262a';
  const cx = 6;
  const cz = 4;
  const rx = 6.2;
  const rz = 4.2;

  // Saucer hull: wide rim, raised deck.
  for (let y = 2; y <= 5; y++) {
    for (let x = 0; x <= 12; x++) {
      for (let z = 0; z <= 8; z++) {
        const d = Math.sqrt(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2);
        if (y === 2) {
          if (d <= 0.86) v.set(x, y, z, 'dark', tone(hull, x, y, z, 0.05));
        } else if (y === 3) {
          if (d > 0.93) v.set(x, y, z, 'glass', tone(lights[(x + 2 * z) % 3], x, y, z, 0.05));
          else if (d <= 1) v.set(x, y, z, 'steel', tone(d > 0.9 ? silverDark : silver, x, y, z, 0.05));
        } else if (y === 4) {
          if (d <= 0.9) v.set(x, y, z, 'steel', tone(d > 0.78 ? silver : silverLight, x, y, z, 0.05));
        } else if (y === 5) {
          if (d <= 0.58) v.set(x, y, z, 'steel', tone(silverDark, x, y, z, 0.05));
        }
      }
    }
  }
  // Four short legs.
  for (const [x, z] of [[2, 2], [10, 2], [2, 6], [10, 6]] as Array<[number, number]>) {
    for (let y = 0; y <= 1; y++) v.set(x, y, z, 'steel', tone('#3d464e', x, y, z, 0.05));
  }
  // Hollow glass dome.
  for (let y = 5; y <= 9; y++) {
    for (let x = 2; x <= 10; x++) {
      for (let z = 1; z <= 7; z++) {
        const d = ((x - 6) / 3) ** 2 + ((y - 5.2) / 3.6) ** 2 + ((z - 4) / 2.7) ** 2;
        if (d > 1 || d < 0.62) continue;
        v.set(x, y, z, 'glass', glassTone('#a9dceb', x, y, z));
      }
    }
  }
  // Green alien pilot inside the dome.
  for (let x = 5; x <= 7; x++) {
    for (let z = 3; z <= 5; z++) v.set(x, 6, z, 'paint', tone(green, x, 6, z, 0.05));
  }
  v.set(4, 6, 4, 'paint', tone(greenDark, 4, 6, 4, 0.05));
  v.set(8, 6, 4, 'paint', tone(greenDark, 8, 6, 4, 0.05));
  for (let x = 5; x <= 7; x++) {
    for (let z = 3; z <= 5; z++) v.set(x, 7, z, 'paint', tone(green, x, 7, z, 0.05));
  }
  v.set(5, 7, 5, 'rubber', ink);
  v.set(7, 7, 5, 'rubber', ink);

  return tagged(
    finalize('ufo', 'Flying Saucer', 'object', 'A silver flying saucer on four short legs, with a glass dome and a green alien inside.', 0.22, v.cells()),
    'random',
  );
}

export function randomItemsExtra(): Blueprint[] {
  return [
    giantRubberDuck(),
    giantDoughnut(),
    iceLolly(),
    shipAnchor(),
    treasureChest(),
    genieLamp(),
    cauldron(),
    giantPencil(),
    giantTeacup(),
    meteorite(),
    tumbleweed(),
    giantBoot(),
    gardenGnome(),
    discoBall(),
    goldBars(),
    flyingSaucer(),
  ];
}

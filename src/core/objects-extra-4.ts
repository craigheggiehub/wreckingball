import { C, Vox, finalize, tone, type Blueprint, type MatKey } from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra worksite, street, garden and amusement props                  */
/* ------------------------------------------------------------------ */

/** Fills a solid box with deterministic per-cell tone variation. */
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
  amount = 0.05,
): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) v.set(x, y, z, mat, tone(color, x, y, z, amount));
    }
  }
}

function palletJack(): Blueprint {
  const v = new Vox();
  const yellow = '#e8a52c';
  const yellowDark = '#c5821b';
  // Two steel forks with load rollers under the tips.
  for (const z of [0, 2]) {
    for (let x = 0; x <= 4; x++) {
      v.set(x, 1, z, 'steel', tone((x + z) % 2 === 0 ? C.steel : C.steelDark, x, 1, z, 0.06));
    }
    v.set(0, 0, z, 'rubber', '#1c2024');
    v.set(1, 0, z, 'rubber', '#23282d');
  }
  // Hydraulic pump housing at the rear.
  for (let y = 1; y <= 2; y++) {
    for (let x = 5; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        v.set(x, y, z, 'paint', tone(y === 2 ? yellow : yellowDark, x, y, z, 0.06));
      }
    }
  }
  v.set(5, 0, 1, 'rubber', '#1c2024');
  v.set(6, 0, 1, 'dark', C.charcoal);
  // Steering tiller with a dark grip loop.
  for (let y = 3; y <= 5; y++) v.set(6, y, 1, 'dark', tone(C.charcoal, 6, y, 1, 0.05));
  v.set(5, 6, 1, 'dark', C.charcoal);
  v.set(6, 6, 1, 'rubber', '#1c2024');
  return finalize('pallet-jack', 'Pallet Jack', 'object', 'A yellow hydraulic pallet jack with two steel forks, load rollers and a tall tiller handle.', 0.38, v.cells());
}

function concretePipeSection(): Blueprint {
  const v = new Vox();
  const stone = C.concrete;
  const stoneDark = C.concreteDark;
  // Upright hollow culvert ring, three courses tall.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 6; z++) {
        const dx = x - 3;
        const dz = z - 3;
        const r2 = dx * dx + dz * dz;
        if (r2 > 9.4 || r2 < 1.4) continue;
        const inner = r2 < 5;
        const band = y === 1 || y === 3;
        v.set(x, y, z, 'concrete', tone(inner ? stoneDark : band ? '#a9a59c' : stone, x, y, z, 0.07));
      }
    }
  }
  // Steel lifting hook set into the rim.
  v.set(3, 4, 0, 'steel', tone(C.steelDark, 3, 4, 0, 0.05));
  return finalize('concrete-pipe-section', 'Concrete Pipe Section', 'object', 'A large upright concrete culvert ring with a dark hollow bore and a steel lifting hook.', 0.44, v.cells());
}

function cableReel(): Blueprint {
  const v = new Vox();
  const wood = '#b78a52';
  const woodDark = '#8f6838';
  // Two timber cheeks with a lighter cable drum between them.
  for (const z of [0, 3]) {
    for (let y = 0; y <= 6; y++) {
      for (let x = 0; x <= 6; x++) {
        const dx = x - 3;
        const dy = y - 3;
        const r2 = dx * dx + dy * dy;
        if (r2 > 9.4 || r2 < 1) continue;
        const stripe = (x + y) % 2 === 0;
        v.set(x, y, z, 'wood', tone(stripe ? wood : woodDark, x, y, z, 0.07));
      }
    }
  }
  for (const z of [1, 2]) {
    for (let y = 0; y <= 6; y++) {
      for (let x = 0; x <= 6; x++) {
        const dx = x - 3;
        const dy = y - 3;
        const r2 = dx * dx + dy * dy;
        if (r2 > 6.2 || r2 < 0.6) continue;
        // Thick wrapped cable with a lighter steel hub.
        const hub = r2 < 1.5;
        v.set(x, y, z, hub ? 'steel' : 'rubber', tone(hub ? C.steelDark : '#2a2f34', x, y, z, 0.06));
      }
    }
  }
  // Timber chocks wedge the reel on the ground.
  v.set(0, 0, 4, 'wood', tone(woodDark, 0, 0, 4, 0.06));
  v.set(6, 0, 4, 'wood', tone(woodDark, 6, 0, 4, 0.06));
  return finalize('cable-reel', 'Cable Reel', 'object', 'A large timber cable reel with dark rubber cable wound around a steel hub.', 0.42, v.cells());
}

function steelCoil(): Blueprint {
  const v = new Vox();
  const steel = '#8d979d';
  const steelLight = '#b6c0c6';
  const steelDark = '#606a71';
  // Flat rolled coil with concentric layers and a hollow eye.
  for (let y = 0; y <= 2; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 6; z++) {
        const dx = x - 3;
        const dz = z - 3;
        const r2 = dx * dx + dz * dz;
        if (r2 > 9.4 || r2 < 0.8) continue;
        const layer = Math.floor(Math.sqrt(r2)) % 2 === 0;
        v.set(x, y, z, 'steel', tone(layer ? steel : steelDark, x, y, z, 0.06));
      }
    }
  }
  // Bright top rim and two dark strapping bands.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 6; z++) {
      const dx = x - 3;
      const dz = z - 3;
      const r2 = dx * dx + dz * dz;
      if (r2 > 9.4 || r2 < 0.8) continue;
      if (r2 > 6.2) v.set(x, 2, z, 'steel', tone(steelLight, x, 2, z, 0.05));
      if ((x === 2 || x === 4) && r2 > 1.8) v.set(x, 2, z, 'dark', tone(C.charcoal, x, 2, z, 0.04));
    }
  }
  return finalize('steel-coil', 'Steel Coil', 'object', 'A heavy flat coil of rolled sheet steel with concentric layers, a bright rim and dark straps.', 0.44, v.cells());
}

function excavatorBucket(): Blueprint {
  const v = new Vox();
  const shell = '#3d454c';
  const shellWorn = '#59636b';
  const edge = '#aab3b8';
  // Open-front scoop: curved back, two cheeks, floor and cutting edge.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 6; x++) {
      const topTaper = y === 4 && (x === 0 || x === 6);
      if (topTaper) continue;
      v.set(x, y, 0, 'steel', tone(y === 4 ? shellWorn : shell, x, y, 0, 0.07));
    }
  }
  for (const x of [0, 6]) {
    for (let y = 0; y <= 4; y++) {
      for (let z = 0; z <= 3; z++) {
        if (y === 4 && z >= 3) continue;
        v.set(x, y, z, 'steel', tone((y + z) % 2 === 0 ? shell : shellWorn, x, y, z, 0.07));
      }
    }
  }
  for (let x = 0; x <= 6; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 0, z, 'steel', tone(shell, x, 0, z, 0.06));
    v.set(x, 0, 4, 'steel', tone(edge, x, 0, 4, 0.05));
  }
  // Four digging teeth along the lip.
  for (const x of [0, 2, 4, 6]) v.set(x, 0, 5, 'steel', tone(C.steel, x, 0, 5, 0.05));
  // Mounting ears on the back plate.
  for (const x of [1, 3, 5]) {
    v.set(x, 5, 0, 'steel', tone(C.steelDark, x, 5, 0, 0.05));
  }
  v.set(3, 6, 0, 'steel', tone(C.steel, 3, 6, 0, 0.05));
  return finalize('excavator-bucket', 'Excavator Bucket', 'object', 'A heavy steel digging bucket with an open mouth, four bright teeth and mounting ears on top.', 0.46, v.cells());
}

function siteOfficeCabin(): Blueprint {
  const v = new Vox();
  const wall = '#ece7da';
  const wallShade = '#d8d2c2';
  const stripe = '#3d7f8d';
  const trim = '#39444d';
  const W = 8;
  const D = 4;
  const FRONT = D;
  // Steel skids under the floor.
  for (let x = 0; x <= W; x++) {
    for (const z of [1, 3]) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
  }
  // Walls with teal waist stripe, door and windows.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= W; x++) {
      for (let z = 0; z <= D; z++) {
        const ex = x === 0 || x === W;
        const ez = z === 0 || z === FRONT;
        if (!ex && !ez) continue;
        const corner = ex && ez;
        if (corner) {
          v.set(x, y, z, 'paint', tone(trim, x, y, z, 0.05));
          continue;
        }
        if (z === FRONT && x === 2 && y <= 3) {
          v.set(x, y, z, 'wood', tone(y === 3 ? C.woodDark : '#a87444', x, y, z, 0.06));
          continue;
        }
        if (z === FRONT && x >= 5 && x <= 7 && (y === 2 || y === 3)) {
          v.set(x, y, z, 'glass', tone((x + y) % 2 === 0 ? C.glassBlue : C.glassTeal, x, y, z, 0.06));
          continue;
        }
        if (ex && z === 2 && (y === 2 || y === 3)) {
          v.set(x, y, z, 'glass', tone(C.glassBlue, x, y, z, 0.06));
          continue;
        }
        const band = y === 2 ? stripe : y === 4 ? wallShade : wall;
        v.set(x, y, z, 'paint', tone(band, x, y, z, 0.04));
      }
    }
  }
  // Flat roof slab with dark trim and a roof-mounted air conditioner.
  for (let x = 0; x <= W; x++) {
    for (let z = 0; z <= D; z++) {
      const rim = x === 0 || x === W || z === 0 || z === D;
      v.set(x, 5, z, 'roof', tone(rim ? trim : '#c9c6be', x, 5, z, 0.05));
    }
  }
  box(v, 5, 7, 6, 7, 1, 2, 'steel', '#aeb6bb', 0.05);
  v.set(6, 7, 2, 'dark', C.charcoal);
  // Small steel step in front of the door.
  for (let x = 1; x <= 3; x++) v.set(x, 1, FRONT + 1, 'steel', tone(C.steelDark, x, 1, FRONT + 1, 0.06));
  return finalize('site-office-cabin', 'Site Office Cabin', 'object', 'A portable cream site cabin on steel skids with a teal stripe, door, windows and a roof air conditioner.', 0.44, v.cells());
}

function recycleBins(): Blueprint {
  const v = new Vox();
  const colors = ['#3f8a5c', '#3d76a8', '#d9a13a'];
  const lids = ['#2f6b47', '#2d5c85', '#b07d22'];
  colors.forEach((col, i) => {
    const x0 = i * 3;
    const x1 = x0 + 2;
    // Wheelie bin body with sloped lid and a label plate.
    for (let y = 0; y <= 3; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= 2; z++) {
          const edge = x === x0 || x === x1 || z === 0 || z === 2;
          if (!edge && y < 3) continue;
          const label = z === 2 && y === 2 && x === x0 + 1;
          v.set(x, y, z, 'paint', tone(label ? C.creamLight : col, x, y, z, 0.06));
        }
      }
    }
    box(v, x0, x1, 4, 4, 0, 2, 'paint', lids[i], 0.05);
    v.set(x0 + 1, 4, 3, 'dark', C.charcoal);
    // Rubber wheels at the front bottom corners.
    v.set(x0, 0, 0, 'rubber', '#1c2024');
    v.set(x1, 0, 0, 'rubber', '#1c2024');
  });
  return finalize('recycle-bins', 'Recycling Bins', 'object', 'Three wheelie bins in green, blue and yellow with dark lids, label plates and rubber wheels.', 0.38, v.cells());
}

function mailboxStand(): Blueprint {
  const v = new Vox();
  const colors = ['#3f648c', '#b7453b', '#3f7f63'];
  const wood = '#a3723f';
  // Two timber posts and a mounting rail.
  for (const x of [0, 7]) {
    for (let y = 0; y <= 3; y++) v.set(x, y, 0, 'wood', tone(C.woodDark, x, y, 0, 0.06));
  }
  for (let x = 0; x <= 7; x++) v.set(x, 3, 0, 'wood', tone(wood, x, 3, 0, 0.05));
  for (let x = 0; x <= 7; x++) v.set(x, 6, 1, 'roof', tone('#5c666e', x, 6, 1, 0.05));
  // Three classic mailboxes with slots and raised flags.
  [0, 3, 6].forEach((x0, i) => {
    box(v, x0, x0 + 1, 4, 5, 0, 1, 'paint', colors[i], 0.05);
    // Front door panel with a dark letter slot.
    v.set(x0, 4, 2, 'paint', tone(colors[i], x0, 4, 2, 0.04));
    v.set(x0 + 1, 4, 2, 'paint', tone(colors[i], x0 + 1, 4, 2, 0.04));
    v.set(x0, 5, 2, 'dark', C.charcoal);
    v.set(x0 + 1, 5, 2, 'paint', tone(colors[i], x0 + 1, 5, 2, 0.04));
    // Red flag beside each box.
    v.set(x0 + 1, 5, 0, 'glass', '#c8372d');
    v.set(x0 + 1, 4, 2, 'paint', tone(C.gold, x0 + 1, 4, 2, 0.05));
  });
  return finalize('mailbox-stand', 'Mailbox Stand', 'object', 'A row of three coloured mailboxes with letter slots and red flags under a wooden shelter.', 0.38, v.cells());
}

function chalkboardSign(): Blueprint {
  const v = new Vox();
  const wood = '#b88752';
  const woodDark = '#8d6238';
  const slate = '#27333a';
  const chalk = '#e8e2d2';
  // A-frame front board that leans back toward the top.
  for (let y = 0; y <= 5; y++) {
    const z = 3 - Math.floor(y / 2);
    for (let x = 0; x <= 5; x++) {
      const frame = x === 0 || x === 5 || y === 5 || y === 0;
      const line = !frame && y === 3 && (x === 1 || x === 3 || x === 4);
      const line2 = !frame && y === 2 && (x === 1 || x === 2 || x === 4);
      const col = line || line2 ? chalk : frame ? woodDark : slate;
      v.set(x, y, z, frame ? 'wood' : line || line2 ? 'paint' : 'dark', tone(col, x, y, z, 0.05));
    }
  }
  // Back legs and top hinge bar.
  for (const x of [0, 5]) {
    for (let y = 0; y <= 4; y++) {
      const z = y < 2 ? 0 : 1;
      v.set(x, y, z, 'wood', tone(wood, x, y, z, 0.06));
    }
  }
  for (let x = 0; x <= 5; x++) {
    v.set(x, 1, 0, 'wood', tone(wood, x, 1, 0, 0.05));
    v.set(x, 0, 0, 'wood', tone(woodDark, x, 0, 0, 0.05));
  }
  return finalize('chalkboard-sign', 'Chalkboard Sign', 'object', 'A timber A-frame sign with a dark chalkboard face and two lines of chalk lettering.', 0.36, v.cells());
}

function speakerStack(): Blueprint {
  const v = new Vox();
  const cab = '#23282d';
  const cabEdge = '#3a424a';
  const cone = '#14181b';
  const trim = '#c9a24a';
  // Large bass cabinet.
  box(v, 0, 3, 0, 5, 0, 2, 'dark', cab, 0.06);
  for (let x = 0; x <= 3; x++) {
    for (let y = 0; y <= 5; y++) {
      v.set(x, y, 3, 'dark', tone(x === 0 || x === 3 || y === 0 || y === 5 ? cabEdge : cab, x, y, 3, 0.05));
    }
  }
  // Big woofer with a pale surround and dust cap.
  for (let x = 0; x <= 3; x++) {
    for (let y = 1; y <= 4; y++) {
      const r = Math.abs(x - 1.5) + Math.abs(y - 2.5);
      if (r > 2) continue;
      const ring = r > 1.2;
      v.set(x, y, 3, ring ? 'steel' : 'rubber', tone(ring ? C.steelDark : cone, x, y, 3, 0.05));
    }
  }
  v.set(1, 2, 3, 'paint', tone(trim, 1, 2, 3, 0.05));
  v.set(2, 2, 3, 'paint', tone(trim, 2, 2, 3, 0.05));
  // Mid/high cabinet stacked on top.
  box(v, 0, 3, 6, 8, 0, 2, 'dark', cab, 0.06);
  for (let x = 0; x <= 3; x++) {
    for (let y = 6; y <= 8; y++) {
      const corner = (x === 0 || x === 3) && (y === 6 || y === 8);
      v.set(x, y, 3, 'dark', tone(corner ? cabEdge : cab, x, y, 3, 0.05));
    }
  }
  // Horn tweeter and two small drivers.
  v.set(0, 8, 3, 'paint', tone(trim, 0, 8, 3, 0.05));
  v.set(1, 8, 3, 'dark', tone(cabEdge, 1, 8, 3, 0.05));
  v.set(2, 8, 3, 'rubber', tone(cone, 2, 8, 3, 0.05));
  v.set(1, 7, 3, 'rubber', tone(cone, 1, 7, 3, 0.05));
  v.set(2, 7, 3, 'rubber', tone(cone, 2, 7, 3, 0.05));
  v.set(1, 6, 3, 'dark', tone(cabEdge, 1, 6, 3, 0.05));
  v.set(2, 6, 3, 'dark', tone(cabEdge, 2, 6, 3, 0.05));
  // Steel carry handles on both sides.
  box(v, -1, -1, 7, 7, 0, 1, 'steel', C.steelDark, 0.05);
  box(v, 4, 4, 7, 7, 0, 1, 'steel', C.steelDark, 0.05);
  return finalize('speaker-stack', 'Speaker Stack', 'object', 'A stacked pair of dark PA speakers with a big woofer, horn tweeter, gold trim and carry handles.', 0.42, v.cells());
}

function jukebox(): Blueprint {
  const v = new Vox();
  const wood = '#7d4c2e';
  const woodDark = '#5d3620';
  const chrome = '#c8d0d5';
  const glow = '#f4b84b';
  // Wooden cabinet with a rounded arch top.
  for (let y = 0; y <= 6; y++) {
    const x0 = y === 6 ? 1 : 0;
    const x1 = y === 6 ? 4 : 5;
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === x0 || x === x1 || z === 0 || z === 2;
        v.set(x, y, z, 'wood', tone(edge ? woodDark : wood, x, y, z, 0.07));
      }
    }
  }
  box(v, 2, 3, 7, 7, 0, 2, 'wood', woodDark, 0.06);
  // Front face: chrome speaker grille, glowing bubble tubes and gold trim.
  for (let x = 1; x <= 4; x++) {
    for (let y = 1; y <= 5; y++) {
      if (x === 1 || x === 4) {
        const tube = (y === 2 || y === 3 || y === 4) && ((x + y) % 2 === 0 || x === 1);
        v.set(x, y, 2, tube ? 'glass' : 'paint', tone(tube ? C.glassWarm : chrome, x, y, 2, 0.05));
      } else {
        const arch = (y === 2 || y === 3) && x <= 3;
        v.set(x, y, 2, 'steel', tone(arch ? C.steelDark : chrome, x, y, 2, 0.06));
      }
    }
  }
  // Title strip and coin slot.
  for (let x = 1; x <= 4; x++) v.set(x, 5, 2, 'paint', tone(glow, x, 5, 2, 0.05));
  v.set(2, 1, 2, 'dark', C.charcoal);
  v.set(3, 1, 2, 'steel', tone(C.steel, 3, 1, 2, 0.05));
  return finalize('jukebox', 'Jukebox', 'object', 'A retro wooden jukebox with an arched top, chrome grille and glowing bubble tubes.', 0.42, v.cells());
}

function arcadeCabinet(): Blueprint {
  const v = new Vox();
  const body = '#2f3f6e';
  const bodyDark = '#1f2b4d';
  const accent = '#e8c24a';
  const red = '#d24a3a';
  // Cabinet with a marquee and a control shelf.
  box(v, 0, 3, 0, 6, 0, 2, 'paint', body, 0.05);
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 6, z, 'paint', tone(accent, x, 6, z, 0.05));
      v.set(x, 0, z, 'dark', tone(bodyDark, x, 0, z, 0.05));
    }
    // Side stripes.
    v.set(0, 3, 0, 'paint', tone(accent, 0, 3, 0, 0.05));
    v.set(3, 3, 0, 'paint', tone(accent, 3, 3, 0, 0.05));
    v.set(0, 4, 0, 'paint', tone(accent, 0, 4, 0, 0.05));
    v.set(3, 4, 0, 'paint', tone(accent, 3, 4, 0, 0.05));
  }
  // Front face at z=2: kick panel, coin door, glowing screen, marquee.
  for (let x = 0; x <= 3; x++) {
    for (let y = 1; y <= 5; y++) {
      let mat: MatKey = 'paint';
      let col = bodyDark;
      if (y === 1 || y === 2) {
        mat = x === 1 || x === 2 ? 'steel' : 'paint';
        col = x === 1 || x === 2 ? C.steelDark : bodyDark;
      } else if (y === 3 || y === 4) {
        mat = 'glass';
        col = x === 0 || x === 3 ? '#10263a' : y === 3 ? C.glassTeal : C.glassLight;
      } else if (y === 5) {
        mat = 'paint';
        col = accent;
      }
      v.set(x, y, 2, mat, tone(col, x, y, 2, 0.05));
    }
  }
  // Control shelf with joystick and buttons.
  for (let x = 0; x <= 3; x++) v.set(x, 4, 3, 'dark', tone(bodyDark, x, 4, 3, 0.05));
  v.set(1, 5, 3, 'steel', tone(C.steel, 1, 5, 3, 0.05));
  v.set(1, 6, 3, 'paint', tone(red, 1, 6, 3, 0.05));
  v.set(2, 5, 3, 'paint', tone(accent, 2, 5, 3, 0.05));
  v.set(3, 5, 3, 'paint', tone(C.glassTeal, 3, 5, 3, 0.05));
  return finalize('arcade-cabinet', 'Arcade Cabinet', 'object', 'A blue arcade cabinet with gold stripes, a glowing screen and a control shelf with joystick and buttons.', 0.42, v.cells());
}

function popcornCart(): Blueprint {
  const v = new Vox();
  const red = '#c83f36';
  const cream = '#f3ead8';
  const gold = '#f0b84a';
  // Wheels and striped cart body.
  for (const x of [1, 4]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
  for (let y = 1; y <= 2; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const stripe = x % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? red : cream, x, y, z, 0.05));
      }
    }
  }
  // Steel counter, glass popping box and warm popcorn.
  box(v, 0, 5, 3, 3, 0, 2, 'steel', C.steelDark, 0.05);
  box(v, 0, 5, 4, 5, 0, 2, 'glass', C.glassLight, 0.06);
  box(v, 1, 4, 4, 4, 1, 1, 'paint', '#f5d47a', 0.08);
  // Striped canopy on corner posts.
  for (const x of [0, 5]) {
    for (let y = 4; y <= 5; y++) v.set(x, y, 1, 'steel', tone(C.steelDark, x, y, 1, 0.05));
    v.set(x, 6, 1, 'paint', tone(gold, x, 6, 1, 0.05));
  }
  for (let x = 0; x <= 5; x++) {
    v.set(x, 6, 0, 'paint', tone(x % 2 === 0 ? red : cream, x, 6, 0, 0.05));
    v.set(x, 6, 2, 'paint', tone(x % 2 === 0 ? red : cream, x, 6, 2, 0.05));
  }
  // Push handle at the side.
  v.set(6, 2, 1, 'steel', tone(C.steel, 6, 2, 1, 0.05));
  v.set(6, 3, 1, 'dark', C.charcoal);
  return finalize('popcorn-cart', 'Popcorn Cart', 'object', 'A red-and-cream striped popcorn cart with glass popping box, golden popcorn and a candy-striped canopy.', 0.42, v.cells());
}

function balloonStand(): Blueprint {
  const v = new Vox();
  const balloonColors = ['#d94a3f', '#f2b23a', '#3d8fa3', '#7d6bc4', '#e98670', '#4f9a5c', '#3f6fb0'];
  // Weighted timber base and steel pole.
  box(v, 0, 3, 0, 0, 0, 2, 'wood', C.woodDark, 0.06);
  for (let y = 1; y <= 6; y++) v.set(2, y, 1, 'steel', tone(C.steelDark, 2, y, 1, 0.05));
  // Balloon blobs clustered around the pole top.
  const balloons: Array<[number, number, number, number]> = [
    [0, 7, 0, 0],
    [3, 7, 1, 1],
    [1, 8, 2, 2],
    [2, 10, 0, 3],
    [4, 9, 0, 4],
    [-1, 9, 1, 5],
    [1, 11, 1, 6],
    [3, 11, 2, 0],
    [0, 10, 2, 4],
  ];
  balloons.forEach(([cx, cy, cz, ci], i) => {
    const col = balloonColors[ci % balloonColors.length];
    for (let dx = 0; dx <= 1; dx++) {
      for (let dy = 0; dy <= 1; dy++) {
        for (let dz = 0; dz <= 1; dz++) {
          const corner = (dx === 0 || dx === 1) && (dy === 0 || dy === 1) && (dz === 0 || dz === 1);
          // Round the corners by skipping some cells for a softer silhouette.
          if (corner && (dx + dy + dz + i) % 4 === 0) continue;
          v.set(cx + dx, cy + dy, cz + dz, 'paint', tone(col, cx + dx, cy + dy, cz + dz, 0.07));
        }
      }
    }
  });
  // Loose strings down toward the pole.
  for (const [x, y, z] of [
    [1, 7, 1],
    [2, 7, 2],
    [2, 9, 1],
    [3, 9, 2],
  ] as Array<[number, number, number]>) {
    v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.04));
  }
  return finalize('balloon-stand', 'Balloon Stand', 'object', 'A weighted stand with a steel pole and a cluster of bright balloons tied at the top.', 0.36, v.cells());
}

function flowerStand(): Blueprint {
  const v = new Vox();
  const wood = '#b98a55';
  const woodDark = '#8f6638';
  const bucket = '#aab3b8';
  const awningA = '#e98670';
  const awningB = '#f3ead8';
  // Back board, legs and two stepped display shelves.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 7; x++) v.set(x, y, 0, 'wood', tone(y === 4 ? woodDark : wood, x, y, 0, 0.06));
  }
  for (const x of [0, 7]) {
    for (let y = 0; y <= 4; y++) v.set(x, y, 2, 'wood', tone(woodDark, x, y, 2, 0.06));
  }
  box(v, 0, 7, 1, 1, 1, 2, 'wood', wood, 0.05);
  box(v, 0, 7, 3, 3, 1, 2, 'wood', woodDark, 0.05);
  // Lower row of buckets with flowers.
  const lower = ['#e2685a', '#f2c24a', '#e79bb0', '#f3ead8'];
  for (let i = 0; i < 4; i++) {
    const x = i * 2;
    box(v, x, x + 1, 2, 2, 1, 1, 'steel', bucket, 0.05);
    v.set(x, 3, 1, 'paint', tone(lower[i], x, 3, 1, 0.06));
    v.set(x + 1, 3, 1, 'paint', tone(lower[(i + 1) % 4], x + 1, 3, 1, 0.06));
    v.set(x, 3, 2, 'wood', tone('#4f8a4f', x, 3, 2, 0.08));
  }
  // Upper shelf buckets.
  for (let i = 0; i < 4; i++) {
    const x = i * 2;
    box(v, x, x + 1, 4, 4, 1, 1, 'steel', bucket, 0.05);
    v.set(x, 5, 1, 'paint', tone(lower[(i + 2) % 4], x, 5, 1, 0.06));
    v.set(x + 1, 5, 1, 'paint', tone(lower[(i + 3) % 4], x + 1, 5, 1, 0.06));
  }
  // Striped awning over the stand.
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 3; z++) {
      const stripe = Math.floor((x + z) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? awningA : awningB, x, 6, z, 0.05));
    }
  }
  return finalize('flower-stand', 'Flower Stand', 'object', 'A timber flower stand with two shelves of galvanized buckets, bright blooms and a striped awning.', 0.38, v.cells());
}

function workbench(): Blueprint {
  const v = new Vox();
  const wood = '#b07a46';
  const woodLight = '#c99560';
  const woodDark = '#7d552f';
  // Legs, lower shelf and thick top.
  for (const x of [0, 7]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 2; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  box(v, 0, 7, 1, 1, 0, 2, 'wood', wood, 0.06);
  box(v, 0, 7, 3, 3, 0, 2, 'wood', woodLight, 0.06);
  // Back pegboard with hanging tools.
  for (let y = 4; y <= 6; y++) {
    for (let x = 0; x <= 7; x++) v.set(x, y, 0, 'wood', tone(y === 6 ? woodDark : wood, x, y, 0, 0.05));
  }
  // Tools on the board: wrench, saw and hammer.
  v.set(1, 5, 1, 'steel', tone(C.steel, 1, 5, 1, 0.05));
  v.set(1, 4, 1, 'steel', tone(C.steel, 1, 4, 1, 0.05));
  v.set(2, 5, 1, 'steel', tone(C.steelDark, 2, 5, 1, 0.05));
  for (let x = 3; x <= 5; x++) v.set(x, 5, 1, 'steel', tone(C.steel, x, 5, 1, 0.06));
  for (let y = 4; y <= 5; y++) v.set(4, y, 1, 'wood', tone(C.woodDark, 4, y, 1, 0.05));
  v.set(6, 5, 1, 'steel', tone(C.steelDark, 6, 5, 1, 0.05));
  v.set(6, 4, 1, 'steel', tone(C.steel, 6, 4, 1, 0.05));
  // Vise, red toolbox and a plank on the top.
  box(v, 6, 7, 4, 4, 1, 2, 'steel', C.steelDark, 0.05);
  v.set(6, 5, 2, 'steel', tone(C.steel, 6, 5, 2, 0.05));
  box(v, 1, 3, 4, 4, 1, 2, 'paint', '#c8463a', 0.05);
  v.set(2, 5, 1, 'steel', tone(C.steel, 2, 5, 1, 0.05));
  for (let x = 4; x <= 5; x++) v.set(x, 4, 2, 'wood', tone(wood, x, 4, 2, 0.06));
  return finalize('workbench', 'Workbench', 'object', 'A sturdy timber workbench with a lower shelf, pegboard tools, a red toolbox and a steel vise.', 0.4, v.cells());
}

function streetClock(): Blueprint {
  const v = new Vox();
  const iron = '#2f3a3f';
  const ironLight = '#48565d';
  const face = '#f1e7cf';
  const gold = '#d8ad4a';
  // Stepped stone plinth and fluted post.
  box(v, 1, 5, 0, 0, 0, 2, 'concrete', C.concreteDark, 0.06);
  box(v, 2, 4, 1, 1, 0, 2, 'concrete', C.concrete, 0.05);
  for (let y = 2; y <= 6; y++) v.set(3, y, 1, 'steel', tone(iron, 3, y, 1, 0.06));
  v.set(3, 3, 2, 'steel', tone(ironLight, 3, 3, 2, 0.05));
  // Clock head: dark iron case with cream faces on both sides.
  for (let y = 7; y <= 11; y++) {
    for (let x = 1; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const dx = x - 3;
        const dy = y - 9;
        if (dx * dx + dy * dy > 6.2) continue;
        const isFace = (z === 0 || z === 2) && dx * dx + dy * dy <= 4.2;
        if (isFace) {
          // Hands and hour marks on the cream dial.
          const hand = (dx === 0 && dy >= 0) || (dy === 0 && dx <= 1);
          const mark = dx * dx + dy * dy >= 3.4;
          v.set(x, y, z, 'paint', tone(hand ? iron : mark ? gold : face, x, y, z, 0.04));
        } else {
          v.set(x, y, z, 'steel', tone((x + y + z) % 2 === 0 ? iron : ironLight, x, y, z, 0.05));
        }
      }
    }
  }
  // Finial cap on top.
  box(v, 2, 4, 12, 12, 1, 1, 'steel', iron, 0.05);
  v.set(3, 13, 1, 'paint', tone(gold, 3, 13, 1, 0.05));
  return finalize('street-clock', 'Street Clock', 'object', 'A tall cast-iron street clock on a stone plinth with cream dials, gold hands and a gold finial.', 0.42, v.cells());
}

function flagpole(): Blueprint {
  const v = new Vox();
  const pole = '#b9c1c6';
  const flagA = '#2f7f93';
  const flagB = '#f3ead8';
  const flagC = '#e8a839';
  // Concrete footing and stepped base.
  box(v, 1, 5, 0, 0, 0, 2, 'concrete', C.concrete, 0.06);
  box(v, 2, 4, 1, 1, 0, 2, 'concrete', C.concreteLight, 0.05);
  // Tall steel pole with a gold ball on top.
  for (let y = 2; y <= 12; y++) v.set(3, y, 1, 'steel', tone(pole, 3, y, 1, 0.05));
  v.set(3, 13, 1, 'paint', tone(C.gold, 3, 13, 1, 0.05));
  // Waving flag: three colour bands with a stepped fly edge.
  for (let x = 4; x <= 8; x++) {
    for (let y = 8; y <= 11; y++) {
      const wave = x >= 8 && y === 8 ? 0 : 1;
      if (!wave) continue;
      const band = y >= 11 ? flagA : y >= 9 ? flagB : flagC;
      v.set(x, y, 1, 'paint', tone(band, x, y, 1, 0.06));
    }
  }
  // Small cleat at the pole base.
  v.set(4, 3, 1, 'steel', tone(C.steelDark, 4, 3, 1, 0.05));
  return finalize('flagpole', 'Flagpole', 'object', 'A tall steel flagpole on a concrete base with a gold ball finial and a waving teal, cream and gold flag.', 0.42, v.cells());
}

function gazebo(): Blueprint {
  const v = new Vox();
  const white = '#f0ece2';
  const stone = C.concreteLight;
  const roofA = '#8f4a3b';
  const roofB = '#7a3d30';
  // Raised octagonal stone deck with front step.
  box(v, 1, 5, 0, 0, 1, 5, 'concrete', stone, 0.05);
  box(v, 2, 4, 0, 0, 6, 6, 'concrete', C.concrete, 0.05);
  for (const [x, z] of [
    [1, 1],
    [5, 1],
    [1, 5],
    [5, 5],
  ] as Array<[number, number]>) {
    for (let y = 1; y <= 6; y++) v.set(x, y, z, 'paint', tone(white, x, y, z, 0.05));
  }
  // Low railings between the posts, open at the front.
  for (const z of [1, 5]) {
    for (let x = 2; x <= 4; x++) {
      v.set(x, 1, z, 'paint', tone(white, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.05));
    }
  }
  for (const x of [1, 5]) {
    for (let z = 2; z <= 4; z++) {
      v.set(x, 1, z, 'paint', tone(white, x, 1, z, 0.05));
      if (z !== 3) v.set(x, 2, z, 'paint', tone(white, x, 2, z, 0.05));
    }
  }
  // Top beams and a stepped roof with a finial.
  for (let x = 1; x <= 5; x++) {
    v.set(x, 7, 1, 'paint', tone(white, x, 7, 1, 0.05));
    v.set(x, 7, 5, 'paint', tone(white, x, 7, 5, 0.05));
  }
  for (let z = 2; z <= 4; z++) {
    v.set(1, 7, z, 'paint', tone(white, 1, 7, z, 0.05));
    v.set(5, 7, z, 'paint', tone(white, 5, 7, z, 0.05));
  }
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 6; z++) {
      const edge = x === 0 || x === 6 || z === 0 || z === 6;
      v.set(x, 8, z, 'roof', tone(edge ? roofB : roofA, x, 8, z, 0.07));
    }
  }
  for (let x = 1; x <= 5; x++) {
    for (let z = 1; z <= 5; z++) v.set(x, 9, z, 'roof', tone((x + z) % 2 === 0 ? roofA : roofB, x, 9, z, 0.07));
  }
  for (let x = 2; x <= 4; x++) {
    for (let z = 2; z <= 4; z++) v.set(x, 10, z, 'roof', tone(roofA, x, 10, z, 0.07));
  }
  v.set(3, 11, 3, 'paint', tone(C.gold, 3, 11, 3, 0.05));
  return finalize('gazebo', 'Gazebo', 'object', 'A white garden gazebo with a stone deck, open front, railings and a tiered terracotta roof.', 0.42, v.cells());
}

function photoBooth(): Blueprint {
  const v = new Vox();
  const wall = '#3f8794';
  const wallDark = '#2c6470';
  const curtain = '#8a4a9c';
  const curtainDark = '#6c387c';
  // Three solid walls and a floor.
  box(v, 0, 4, 0, 0, 0, 3, 'dark', C.charcoal, 0.05);
  for (let y = 1; y <= 6; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 3; z++) {
        const ex = x === 0 || x === 4;
        const ez = z === 0 || z === 3;
        if (!ex && !ez) continue;
        if (z === 3 && x >= 1 && x <= 3 && y <= 5) {
          // Beaded curtain across the entrance, with a gap in the middle.
          const gap = y <= 2 && x === 2;
          if (!gap) v.set(x, y, z, 'paint', tone((x + y) % 2 === 0 ? curtain : curtainDark, x, y, z, 0.07));
          continue;
        }
        const stripe = y % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? wall : wallDark, x, y, z, 0.05));
      }
    }
  }
  // Marquee header with warm bulbs and a dark roof cap.
  for (let x = 0; x <= 4; x++) {
    v.set(x, 6, 3, 'paint', tone(C.gold, x, 6, 3, 0.05));
    for (let z = 0; z <= 3; z++) v.set(x, 7, z, 'dark', tone(C.charcoal, x, 7, z, 0.05));
  }
  for (let x = 0; x <= 4; x += 2) v.set(x, 7, 4, 'glass', tone(C.glassWarm, x, 7, 4, 0.05));
  // Small stool inside.
  box(v, 2, 3, 1, 1, 1, 1, 'paint', '#c8463a', 0.05);
  return finalize('photo-booth', 'Photo Booth', 'object', 'A teal photo booth with a beaded purple curtain, gold marquee bulbs and a red stool inside.', 0.42, v.cells());
}

function ticketBooth(): Blueprint {
  const v = new Vox();
  const red = '#b8403a';
  const cream = '#f2ead8';
  const dark = '#3a3f45';
  // Lower counter walls with striped paint.
  for (let y = 0; y <= 2; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 2; z++) {
        const edge = x === 0 || x === 4 || z === 0 || z === 2;
        if (!edge) continue;
        const stripe = (x + y) % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? red : cream, x, y, z, 0.05));
      }
    }
  }
  // Glass windows above with cream mullions and dark frame.
  for (let y = 3; y <= 4; y++) {
    for (let x = 0; x <= 4; x++) {
      for (const z of [0, 2]) {
        const frame = x === 0 || x === 4 || x === 2 || y === 3;
        v.set(x, y, z, frame ? 'paint' : 'glass', tone(frame ? cream : C.glassLight, x, y, z, 0.05));
      }
    }
    for (const x of [0, 4]) {
      for (let z = 0; z <= 2; z++) v.set(x, y, z, 'paint', tone(cream, x, y, z, 0.05));
    }
  }
  // Serving ledge sticking out of the front window.
  for (let x = 0; x <= 4; x++) v.set(x, 3, 3, 'wood', tone(C.wood, x, 3, 3, 0.05));
  // Sign board and striped canopy roof.
  box(v, 0, 4, 5, 5, 0, 2, 'paint', cream, 0.05);
  for (let x = 0; x <= 4; x++) v.set(x, 5, 2, 'paint', tone(red, x, 5, 2, 0.05));
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 3; z++) {
      const edge = x === 0 || x === 4 || z === 0 || z === 3;
      const stripe = (x + z) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(edge ? dark : stripe ? red : cream, x, 6, z, 0.05));
    }
  }
  v.set(2, 7, 1, 'paint', tone(C.gold, 2, 7, 1, 0.05));
  return finalize('ticket-booth', 'Ticket Booth', 'object', 'A red-and-cream striped ticket kiosk with glass windows, a serving ledge and a striped canopy roof.', 0.42, v.cells());
}

function dogHouse(): Blueprint {
  const v = new Vox();
  const wall = '#e8dcc2';
  const wallShade = '#d0c2a4';
  const roof = '#a8453a';
  const roofDark = '#853329';
  // Low walls with a dark doorway opening at the front.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x <= 4; x++) {
      for (let z = 0; z <= 3; z++) {
        const ex = x === 0 || x === 4;
        const ez = z === 0 || z === 3;
        if (!ex && !ez) continue;
        if (z === 3 && (x === 1 || x === 2 || x === 3) && y >= 1 && y <= 3) {
          if (y === 3) v.set(x, y, z, 'paint', tone(wallShade, x, y, z, 0.05));
          continue;
        }
        v.set(x, y, z, 'wood', tone(y === 0 ? wallShade : wall, x, y, z, 0.05));
      }
    }
  }
  // Interior back wall so the doorway reads dark.
  for (let x = 1; x <= 3; x++) {
    for (let y = 1; y <= 3; y++) v.set(x, y, 0, 'dark', tone('#1f252b', x, y, 0, 0.05));
  }
  // Stepped gable roof running front to back.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 4; z++) {
      v.set(x, 4, z, 'roof', tone(x % 2 === 0 ? roof : roofDark, x, 4, z, 0.07));
    }
  }
  for (let x = 1; x <= 3; x++) {
    for (let z = 0; z <= 4; z++) {
      v.set(x, 5, z, 'roof', tone(roof, x, 5, z, 0.07));
    }
  }
  for (let z = 0; z <= 4; z++) v.set(2, 6, z, 'roof', tone(roofDark, 2, 6, z, 0.07));
  // Name bone above the doorway.
  v.set(1, 5, 4, 'paint', tone(C.gold, 1, 5, 4, 0.05));
  v.set(3, 5, 4, 'paint', tone(C.gold, 3, 5, 4, 0.05));
  v.set(2, 5, 4, 'roof', tone(roof, 2, 5, 4, 0.05));
  return finalize('dog-house', 'Dog House', 'object', 'A cream timber dog house with a red gable roof and a dark arched doorway.', 0.42, v.cells());
}

function chickenCoop(): Blueprint {
  const v = new Vox();
  const wood = '#b98852';
  const woodDark = '#8c6338';
  const mesh = '#3c454c';
  // Legs raise the coop off the ground.
  for (const x of [0, 6]) {
    for (const z of [0, 3]) {
      for (let y = 0; y <= 2; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  // Coop box with plank walls and a wire-mesh front window.
  for (let y = 3; y <= 5; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 3; z++) {
        const ex = x === 0 || x === 6;
        const ez = z === 0 || z === 3;
        if (!ex && !ez) continue;
        if (z === 3 && x >= 1 && x <= 2 && y >= 3 && y <= 5) {
          const frame = x === 1 || y === 3 || y === 5;
          v.set(x, y, z, frame ? 'wood' : 'steel', tone(frame ? woodDark : mesh, x, y, z, 0.06));
          continue;
        }
        const plank = (y + (z === 0 ? 1 : 0)) % 2 === 0;
        v.set(x, y, z, 'wood', tone(plank ? wood : woodDark, x, y, z, 0.06));
      }
    }
  }
  // Nesting box on the right side with a sloping lid.
  box(v, 7, 8, 3, 4, 0, 2, 'wood', wood, 0.06);
  box(v, 7, 8, 5, 5, 0, 2, 'roof', '#7a3d30', 0.06);
  v.set(8, 4, 1, 'dark', tone(mesh, 8, 4, 1, 0.05));
  // Ramp from the doorway down to the ground.
  for (let i = 0; i < 3; i++) {
    for (let x = 1; x <= 2; x++) {
      v.set(x, 2 - i, 4 + i, 'wood', tone((x + i) % 2 === 0 ? wood : woodDark, x, 2 - i, 4 + i, 0.06));
    }
  }
  // Sloped roof with a ridge and a small weather vane.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 4; z++) {
      const edge = z === 0 || z === 4 || x === 0 || x === 8;
      v.set(x, 6, z, 'roof', tone(edge ? '#5f666c' : '#7a3d30', x, 6, z, 0.07));
    }
  }
  for (let x = 1; x <= 7; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 7, z, 'roof', tone((x + z) % 2 === 0 ? '#7a3d30' : '#643127', x, 7, z, 0.07));
  }
  v.set(4, 8, 2, 'steel', tone(C.steel, 4, 8, 2, 0.05));
  v.set(4, 9, 2, 'paint', tone(C.gold, 4, 9, 2, 0.05));
  return finalize('chicken-coop', 'Chicken Coop', 'object', 'A raised timber chicken coop with a mesh window, side nesting box, ramp and a red-brown roof.', 0.4, v.cells());
}

function beehive(): Blueprint {
  const v = new Vox();
  const cream = '#e9d9a8';
  const creamDark = '#cbb680';
  const wood = '#b78b55';
  const roof = '#5f6d78';
  // Legs and base board with a honey-coloured landing strip.
  for (const [x, z] of [
    [0, 0],
    [4, 0],
    [0, 2],
    [4, 2],
  ] as Array<[number, number]>) {
    v.set(x, 0, z, 'wood', tone(C.woodDark, x, 0, z, 0.06));
  }
  box(v, 0, 4, 1, 1, 0, 2, 'wood', wood, 0.06);
  box(v, 1, 3, 1, 1, 3, 3, 'wood', '#e0b45a', 0.06);
  // Three stacked hive boxes with dark hand-hold bands.
  for (let layer = 0; layer < 3; layer++) {
    const y0 = 2 + layer * 2;
    for (let y = y0; y <= y0 + 1; y++) {
      for (let x = 0; x <= 4; x++) {
        for (let z = 0; z <= 2; z++) {
          const seam = y === y0;
          const entrance = layer === 0 && y === y0 && z === 2 && (x === 2);
          if (entrance) {
            v.set(x, y, z, 'dark', C.charcoal);
            continue;
          }
          const edge = x === 0 || x === 4 || z === 0 || z === 2;
          v.set(x, y, z, 'paint', tone(seam ? creamDark : edge ? cream : creamDark, x, y, z, 0.05));
        }
      }
    }
  }
  // Hipped metal roof and top vent.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 0 || x === 4 || z === 0 || z === 2;
      v.set(x, 8, z, 'roof', tone(edge ? '#4c5963' : roof, x, 8, z, 0.06));
    }
  }
  box(v, 1, 3, 9, 9, 0, 2, 'roof', roof, 0.06);
  v.set(2, 10, 1, 'paint', tone(C.gold, 2, 10, 1, 0.05));
  // A few bees hovering near the entrance.
  v.set(3, 3, 4, 'paint', tone(C.gold, 3, 3, 4, 0.05));
  v.set(0, 4, 4, 'paint', tone(C.gold, 0, 4, 4, 0.05));
  return finalize('beehive', 'Beehive', 'object', 'A stacked wooden beehive with cream boxes, a honey landing strip and a metal roof.', 0.38, v.cells());
}

function scarecrow(): Blueprint {
  const v = new Vox();
  const pole = '#8c6338';
  const shirtA = '#c8463a';
  const shirtB = '#a83a30';
  const straw = '#e8c25c';
  const hat = '#b58a52';
  // Support pole planted in the ground.
  for (let y = 0; y <= 7; y++) v.set(2, y, 1, 'wood', tone(pole, 2, y, 1, 0.06));
  // Crossbar with straw hands sticking out past the sleeves.
  for (let x = 0; x <= 4; x++) v.set(x, 6, 1, 'wood', tone(pole, x, 6, 1, 0.05));
  v.set(0, 6, 1, 'paint', tone(straw, 0, 6, 1, 0.08));
  v.set(0, 5, 1, 'paint', tone(straw, 0, 5, 1, 0.08));
  v.set(4, 6, 1, 'paint', tone(straw, 4, 6, 1, 0.08));
  v.set(4, 5, 1, 'paint', tone(straw, 4, 5, 1, 0.08));
  // Checked shirt torso.
  for (let y = 4; y <= 6; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        const corner = (x === 1 || x === 3) && (z === 0 || z === 2);
        if (corner) continue;
        const check = (x + y + z) % 2 === 0;
        v.set(x, y, z, 'paint', tone(check ? shirtA : shirtB, x, y, z, 0.06));
      }
    }
  }
  // Straw tufts at the cuffs and hem.
  v.set(1, 3, 1, 'paint', tone(straw, 1, 3, 1, 0.08));
  v.set(3, 3, 1, 'paint', tone(straw, 3, 3, 1, 0.08));
  // Burlap sack head with stitched eyes and a warm smile.
  for (let y = 7; y <= 8; y++) {
    for (let x = 1; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        if ((x === 1 || x === 3) && (z === 0 || z === 2)) continue;
        v.set(x, y, z, 'paint', tone(C.sand, x, y, z, 0.05));
      }
    }
  }
  v.set(1, 8, 2, 'dark', C.charcoal);
  v.set(3, 8, 2, 'dark', C.charcoal);
  v.set(2, 7, 2, 'paint', tone(shirtA, 2, 7, 2, 0.05));
  // Straw hat with a wide brim and dark band.
  for (let x = 0; x <= 4; x++) v.set(x, 9, 1, 'paint', tone(hat, x, 9, 1, 0.06));
  box(v, 1, 3, 10, 10, 1, 1, 'paint', hat, 0.06);
  v.set(2, 9, 2, 'paint', tone(shirtA, 2, 9, 2, 0.05));
  return finalize('scarecrow', 'Scarecrow', 'object', 'A friendly scarecrow in a red checked shirt and straw hat with straw hands on a timber pole.', 0.4, v.cells());
}

function milkChurns(): Blueprint {
  const v = new Vox();
  const steel = '#b7c0c5';
  const steelDark = '#8a949a';
  const lid = '#6a747b';
  // Four churns clustered in two staggered rows.
  const churns: Array<[number, number]> = [
    [0, 0],
    [3, 0],
    [1, 3],
    [4, 3],
  ];
  churns.forEach(([cx, cz], i) => {
    const base = i % 2 === 0 ? steel : steelDark;
    // Cylindrical body.
    for (let y = 0; y <= 3; y++) {
      for (let dx = 0; dx <= 1; dx++) {
        for (let dz = 0; dz <= 1; dz++) {
          const band = y === 2;
          v.set(cx + dx, y, cz + dz, 'steel', tone(band ? steelDark : base, cx + dx, y, cz + dz, 0.06));
        }
      }
    }
    // Tapered shoulder and lid.
    v.set(cx, 4, cz, 'steel', tone(steel, cx, 4, cz, 0.05));
    v.set(cx + 1, 4, cz + 1, 'steel', tone(steel, cx + 1, 4, cz + 1, 0.05));
    v.set(cx + 1, 4, cz, 'steel', tone(steelDark, cx + 1, 4, cz, 0.05));
    v.set(cx, 4, cz + 1, 'steel', tone(steelDark, cx, 4, cz + 1, 0.05));
    box(v, cx, cx + 1, 5, 5, cz, cz + 1, 'paint', lid, 0.05);
  });
  return finalize('milk-churns', 'Milk Churns', 'object', 'A cluster of four tall steel milk churns with banded bodies and dark lids.', 0.38, v.cells());
}

function anvil(): Blueprint {
  const v = new Vox();
  const iron = '#353c42';
  const ironLight = '#5a646c';
  const face = '#8f999f';
  const stump = '#9b6b3f';
  const stumpDark = '#744c2a';
  // Rounded timber stump base.
  for (let y = 0; y <= 2; y++) {
    for (let x = 1; x <= 4; x++) {
      for (let z = 1; z <= 4; z++) {
        const corner = (x === 1 || x === 4) && (z === 1 || z === 4);
        if (corner && y > 1) continue;
        const ring = (x + z + y) % 2 === 0;
        v.set(x, y, z, 'wood', tone(ring ? stump : stumpDark, x, y, z, 0.07));
      }
    }
  }
  // Anvil foot, waist, horn and bright working face.
  box(v, 2, 3, 3, 3, 1, 3, 'steel', iron, 0.06);
  box(v, 2, 3, 4, 4, 1, 2, 'steel', iron, 0.06);
  for (let x = 0; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) {
      if (x === 0 && z === 2) continue;
      v.set(x, 5, z, 'steel', tone(x <= 1 ? iron : ironLight, x, 5, z, 0.06));
    }
  }
  for (let x = 1; x <= 4; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 6, z, 'steel', tone(face, x, 6, z, 0.05));
  }
  // Tapered horn tip and heel.
  v.set(0, 6, 1, 'steel', tone(face, 0, 6, 1, 0.05));
  v.set(6, 5, 1, 'steel', tone(iron, 6, 5, 1, 0.05));
  // Hammer leaning against the stump.
  v.set(5, 3, 3, 'wood', tone(C.woodDark, 5, 3, 3, 0.05));
  v.set(5, 4, 3, 'wood', tone(C.wood, 5, 4, 3, 0.05));
  box(v, 4, 5, 5, 5, 3, 3, 'steel', ironLight, 0.05);
  return finalize('anvil', 'Anvil', 'object', 'A blacksmith anvil with a bright working face and horn, mounted on a timber stump beside a hammer.', 0.36, v.cells());
}

function skateRamp(): Blueprint {
  const v = new Vox();
  const ply = '#d2a56a';
  const plyEdge = '#a87b48';
  const side = '#3f7f93';
  const coping = '#aeb7bd';
  // Curved ramp deck rising toward the back with solid painted side walls.
  for (let z = 0; z <= 6; z++) {
    const topY = 5 - Math.floor((z * 5) / 7);
    for (let x = 0; x <= 6; x++) {
      const edge = x === 0 || x === 6;
      if (edge) {
        for (let y = 0; y <= topY; y++) v.set(x, y, z, 'paint', tone(y === topY ? plyEdge : side, x, y, z, 0.06));
      } else {
        const stripe = (z + (x > 3 ? 1 : 0)) % 2 === 0;
        v.set(x, topY, z, 'wood', tone(stripe ? ply : plyEdge, x, topY, z, 0.06));
      }
    }
  }
  // Steel coping along the top lip and a grinding rail on the deck edge.
  for (let x = 1; x <= 5; x++) v.set(x, 6, 0, 'steel', tone(coping, x, 6, 0, 0.05));
  for (let z = 4; z <= 5; z++) v.set(0, 3 - (z - 4), z, 'steel', tone(C.steelDark, 0, 3 - (z - 4), z, 0.05));
  // Support legs under the high end.
  for (const x of [1, 5]) v.set(x, 0, 1, 'wood', tone(C.woodDark, x, 0, 1, 0.05));
  return finalize('skate-ramp', 'Skate Ramp', 'object', 'A wooden skate launch ramp with a curved plywood deck, steel coping and teal side panels.', 0.44, v.cells());
}

function punchingBag(): Blueprint {
  const v = new Vox();
  const frame = '#3a444c';
  const frameLight = '#56636c';
  const bag = '#8f2f2a';
  const bagDark = '#6f221f';
  const strap = '#e8ddc4';
  // Steel frame: floor bar, two uprights and a top beam.
  box(v, 0, 5, 0, 0, 0, 2, 'steel', frame, 0.06);
  for (const x of [0, 5]) {
    for (let y = 1; y <= 8; y++) v.set(x, y, 1, 'steel', tone(frameLight, x, y, 1, 0.06));
  }
  for (let x = 0; x <= 5; x++) v.set(x, 8, 1, 'steel', tone(frame, x, 8, 1, 0.05));
  // Chain hanger and the hanging heavy bag.
  for (const x of [2, 3]) {
    v.set(x, 7, 1, 'steel', tone(C.steel, x, 7, 1, 0.05));
    v.set(x, 2, 1, 'rubber', tone(bagDark, x, 2, 1, 0.05));
  }
  for (let y = 3; y <= 6; y++) {
    for (let x = 2; x <= 3; x++) {
      for (let z = 0; z <= 2; z++) {
        const corner = (x === 2 || x === 3) && (z === 0 || z === 2);
        if (corner && (y === 3 || y === 6)) continue;
        const band = y === 5 || y === 4;
        const label = z === 2 && y === 5 && x === 2;
        v.set(x, y, z, 'rubber', tone(label ? strap : band ? bagDark : bag, x, y, z, 0.06));
      }
    }
  }
  return finalize('punching-bag', 'Punching Bag', 'object', 'A red heavy punching bag with a pale strap hanging from a steel gym frame.', 0.42, v.cells());
}

function poolTable(): Blueprint {
  const v = new Vox();
  const wood = '#7d4a28';
  const woodDark = '#5d351c';
  const felt = '#3f7b5c';
  const feltDark = '#2f6248';
  // Legs and heavy cabinet.
  for (const x of [0, 8]) {
    for (const z of [0, 4]) {
      for (let y = 0; y <= 1; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  box(v, 0, 8, 2, 2, 0, 4, 'wood', wood, 0.06);
  // Felt bed inside a dark timber rail, with corner and side pockets.
  for (let x = 0; x <= 8; x++) {
    for (let z = 0; z <= 4; z++) {
      const rail = x === 0 || x === 8 || z === 0 || z === 4;
      if (rail) {
        const pocket = (x === 0 || x === 8) && (z === 0 || z === 4);
        const sidePocket = (z === 0 || z === 4) && x === 4;
        v.set(x, 3, z, pocket || sidePocket ? 'rubber' : 'wood', tone(pocket || sidePocket ? '#1c2024' : woodDark, x, 3, z, 0.05));
      } else {
        const cushion = z === 1 || z === 3 ? feltDark : felt;
        v.set(x, 3, z, 'paint', tone(cushion, x, 3, z, 0.06));
      }
    }
  }
  // Balls on the felt and a cue resting on the rail.
  const balls: Array<[number, number, string]> = [
    [2, 2, '#f2c24a'],
    [3, 1, '#c8372d'],
    [4, 2, '#3d76a8'],
    [5, 3, '#7d6bc4'],
    [6, 2, '#f3ebda'],
  ];
  balls.forEach(([x, z, col]) => v.set(x, 4, z, 'paint', tone(col, x, 4, z, 0.05)));
  for (let x = 1; x <= 3; x++) v.set(x, 4, 0, 'wood', tone('#d9b47a', x, 4, 0, 0.05));
  return finalize('pool-table', 'Pool Table', 'object', 'A timber pool table with green felt, dark pockets, a triangle of coloured balls and a cue on the rail.', 0.42, v.cells());
}

export function objectsExtra4(): Blueprint[] {
  return [
    palletJack(),
    concretePipeSection(),
    cableReel(),
    steelCoil(),
    excavatorBucket(),
    siteOfficeCabin(),
    recycleBins(),
    mailboxStand(),
    chalkboardSign(),
    speakerStack(),
    jukebox(),
    arcadeCabinet(),
    popcornCart(),
    balloonStand(),
    flowerStand(),
    workbench(),
    streetClock(),
    flagpole(),
    gazebo(),
    photoBooth(),
    ticketBooth(),
    dogHouse(),
    chickenCoop(),
    beehive(),
    scarecrow(),
    milkChurns(),
    anvil(),
    skateRamp(),
    punchingBag(),
    poolTable(),
  ];
}

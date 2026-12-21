import {
  C,
  Vox,
  finalize,
  tone,
  glassTone,
  paintBox,
  shade,
  type Blueprint,
  type MatKey,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra street, park and site props                                   */
/* ------------------------------------------------------------------ */

function parkBench(): Blueprint {
  const v = new Vox();
  const wood = '#a56d3f';
  const woodLight = '#bb8452';
  const iron = '#3a4248';
  // Iron legs and armrests.
  for (const x of [0, 5]) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) v.set(x, y, z, 'steel', tone(iron, x, y, z, 0.06));
    }
  }
  // Seat slats.
  for (let x = 0; x <= 5; x++) {
    v.set(x, 1, 1, 'wood', tone(x % 2 === 0 ? wood : woodLight, x, 1, 1, 0.06));
    v.set(x, 1, 0, 'wood', tone(wood, x, 1, 0, 0.06));
  }
  // Backrest and top rail.
  for (let x = 0; x <= 5; x++) {
    v.set(x, 2, 0, 'wood', tone(x % 2 === 0 ? woodLight : wood, x, 2, 0, 0.06));
    v.set(x, 3, 0, 'wood', tone(x % 2 === 0 ? wood : woodLight, x, 3, 0, 0.06));
  }
  // Armrests.
  for (const x of [0, 5]) v.set(x, 2, 1, 'steel', tone(iron, x, 2, 1, 0.05));
  return finalize('park-bench', 'Park Bench', 'object', 'A timber park bench with iron legs, armrests and a slatted back.', 0.38, v.cells());
}

function picnicTable(): Blueprint {
  const v = new Vox();
  const wood = '#a56d3f';
  const woodLight = '#c08a56';
  const dark = '#5a4636';
  // Table top x=0..5, z=1..2, y=2 and benches at z=0 and z=3, y=1.
  for (let x = 0; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 2, z, 'wood', tone((x + z) % 2 === 0 ? woodLight : wood, x, 2, z, 0.07));
    v.set(x, 1, 0, 'wood', tone(x % 2 === 0 ? wood : woodLight, x, 1, 0, 0.06));
    v.set(x, 1, 3, 'wood', tone(x % 2 === 0 ? woodLight : wood, x, 1, 3, 0.06));
  }
  // A-frame legs.
  for (const x of [1, 4]) {
    for (let z = 0; z <= 3; z++) {
      v.set(x, 0, z, 'wood', tone(dark, x, 0, z, 0.06));
      if (z === 1 || z === 2) v.set(x, 1, z, 'wood', tone(dark, x, 1, z, 0.06));
    }
  }
  // Plate, cup and a ketchup bottle on the table.
  v.set(2, 3, 1, 'paint', tone(C.creamLight, 2, 3, 1, 0.03));
  v.set(3, 3, 2, 'paint', tone(C.terracotta, 3, 3, 2, 0.04));
  v.set(4, 3, 1, 'paint', tone('#c8372d', 4, 3, 1, 0.04));
  return finalize('picnic-table', 'Picnic Table', 'object', 'A sturdy timber picnic table with two attached benches.', 0.42, v.cells());
}

function marketStall(): Blueprint {
  const v = new Vox();
  const frame = '#6a4a30';
  const cloth = '#c94f3d';
  const clothLight = '#f3e7d2';
  // Four timber posts.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 3; y++) v.set(x, y, z, 'wood', tone(frame, x, y, z, 0.06));
    }
  }
  // Counter with painted front cloth.
  for (let x = 1; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 1, z, 'wood', tone(x % 2 === 0 ? '#b67e4d' : '#9a6a3f', x, 1, z, 0.06));
    v.set(x, 0, 2, 'paint', tone('#3f7c61', x, 0, 2, 0.05));
  }
  // Produce crates on the counter.
  const crates: Array<[number, string]> = [
    [1, '#d9a13a'],
    [3, '#4f8a4f'],
    [4, '#c9503a'],
  ];
  for (const [x, col] of crates) {
    v.set(x, 2, 1, 'wood', tone('#8a5f3a', x, 2, 1, 0.06));
    v.set(x, 3, 1, 'paint', tone(col, x, 3, 1, 0.08, 2));
  }
  // Striped canopy.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z > 0 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 4, z, 'paint', tone(stripe ? cloth : clothLight, x, 4, z, 0.04));
    }
  }
  // Scalloped awning edge.
  for (let x = 0; x <= 6; x++) {
    v.set(x, 3, 2, 'paint', tone(x % 2 === 0 ? cloth : clothLight, x, 3, 2, 0.03));
  }
  return finalize('market-stall', 'Market Stall', 'object', 'A timber market stall with produce crates and a striped red-and-cream canopy.', 0.4, v.cells());
}

function cafeSet(): Blueprint {
  const v = new Vox();
  const metal = '#3c454c';
  const top = '#e9dfcd';
  // Small round table at x=2, z=1.
  for (const z of [0, 2]) v.set(2, 0, z, 'steel', tone(metal, 2, 0, z, 0.05));
  v.set(2, 0, 1, 'steel', tone(metal, 2, 0, 1, 0.05));
  v.set(2, 1, 1, 'steel', tone(C.steelDark, 2, 1, 1, 0.05));
  const tableTop: Array<[number, number]> = [
    [2, 1],
    [1, 1],
    [3, 1],
    [2, 0],
    [2, 2],
  ];
  for (const [x, z] of tableTop) v.set(x, 2, z, 'paint', tone(top, x, 2, z, 0.04));
  // Cup on the table.
  v.set(2, 3, 1, 'paint', tone(C.terracotta, 2, 3, 1, 0.04));
  // Left chair.
  v.set(0, 0, 1, 'steel', tone(metal, 0, 0, 1, 0.05));
  v.set(0, 1, 0, 'steel', tone(metal, 0, 1, 0, 0.05));
  v.set(0, 1, 1, 'wood', tone(C.wood, 0, 1, 1, 0.06));
  v.set(0, 2, 0, 'wood', tone(C.woodDark, 0, 2, 0, 0.06));
  // Right chair.
  v.set(4, 0, 1, 'steel', tone(metal, 4, 0, 1, 0.05));
  v.set(4, 1, 0, 'steel', tone(metal, 4, 1, 0, 0.05));
  v.set(4, 1, 1, 'wood', tone(C.wood, 4, 1, 1, 0.06));
  v.set(4, 2, 0, 'wood', tone(C.woodDark, 4, 2, 0, 0.06));
  return finalize('cafe-set', 'Cafe Set', 'object', 'A small cafe table with two timber chairs and a cup.', 0.36, v.cells());
}

function vendingMachine(): Blueprint {
  const v = new Vox();
  const body = '#c9473b';
  const trim = '#2c343b';
  for (let y = 0; y <= 5; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 1; z++) {
        let mat: MatKey = 'paint';
        let color = tone(body, x, y, z, 0.05);
        if (y === 0) color = tone(trim, x, y, z, 0.05);
        if (y === 5) color = z === 1 ? tone(C.accent, x, y, z, 0.04) : tone(body, x, y, z, 0.05);
        if (z === 1) {
          if (y >= 2 && y <= 4 && x <= 1) {
            // Glass front with rows of brightly coloured cans.
            mat = 'glass';
            const pick = (x + y) % 3;
            color = glassTone(pick === 0 ? C.glassLight : pick === 1 ? C.orange : C.glassTeal, x, y, z);
          } else if (y === 1) {
            mat = 'dark';
            color = tone('#15191d', x, y, z, 0.02);
          } else if (y === 3 && x === 2) {
            mat = 'paint';
            color = C.steelDark;
          }
        }
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Keypad, lit coin slot and steel dispenser flap.
  v.set(2, 4, 1, 'glass', tone(C.glassLight, 2, 4, 1, 0.04));
  v.set(2, 2, 1, 'paint', tone(C.accent, 2, 2, 1, 0.04));
  v.set(1, 1, 1, 'paint', tone(C.steel, 1, 1, 1, 0.05));
  return finalize('vending-machine', 'Vending Machine', 'object', 'A red vending machine with a lit front window, keypad and snack slot.', 0.4, v.cells());
}

function cashMachine(): Blueprint {
  const v = new Vox();
  const body = '#2f6f78';
  const trim = '#232a30';
  // Kiosk body x=0..2, y=1..4, z=0..1.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 1; z++) {
        let mat: MatKey = 'paint';
        let color = tone(body, x, y, z, 0.05);
        if (z === 1) {
          if (y === 3 && x === 1) {
            mat = 'glass';
            color = glassTone(C.glassBlue, x, y, z);
          } else if (y === 2 && x === 1) {
            color = C.steel;
          } else if (y === 2 && x === 2) {
            color = tone(C.accent, x, y, z, 0.04);
          } else if (y === 4) {
            color = tone(trim, x, y, z, 0.04);
          }
        }
        if (y === 1) color = tone(trim, x, y, z, 0.05);
        v.set(x, y, z, mat, color);
      }
    }
  }
  // Base and lit sign on top.
  paintBox(v, 0, 2, 0, 0, 0, 1, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  v.set(1, 5, 1, 'paint', tone(C.accent, 1, 5, 1, 0.04));
  v.set(1, 5, 0, 'paint', tone(trim, 1, 5, 0, 0.05));
  return finalize('cash-machine', 'Cash Machine', 'object', 'A teal cash machine with a lit screen, keypad and card slot.', 0.38, v.cells());
}

function phoneBox(): Blueprint {
  const v = new Vox();
  const red = '#c8322b';
  const redDark = '#9e2620';
  paintBox(v, 0, 2, 0, 0, 0, 2, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  // Red frame with glass panes on every side.
  for (let y = 1; y <= 4; y++) {
    for (let x = 0; x <= 2; x++) {
      for (let z = 0; z <= 2; z++) {
        const edgeX = x === 0 || x === 2;
        const edgeZ = z === 0 || z === 2;
        if (!edgeX && !edgeZ) continue;
        const corner = edgeX && edgeZ;
        if (corner) {
          v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
        } else if (x === 1 && (z === 0 || z === 2)) {
          const bar = y === 3;
          v.set(x, y, z, bar ? 'paint' : 'glass', bar ? tone(redDark, x, y, z, 0.04) : glassTone(C.glassLight, x, y, z));
        } else {
          const bar = y === 3;
          v.set(x, y, z, bar ? 'paint' : 'glass', bar ? tone(redDark, x, y, z, 0.04) : glassTone(C.glassTeal, x, y, z));
        }
      }
    }
  }
  // Door handle.
  v.set(2, 2, 2, 'steel', tone(C.steel, 2, 2, 2, 0.05));
  // Roof and lit sign.
  paintBox(v, 0, 2, 5, 5, 0, 2, 'paint', (x, y, z) => tone(redDark, x, y, z, 0.05));
  v.set(1, 6, 0, 'paint', tone(red, 1, 6, 0, 0.04));
  v.set(1, 6, 1, 'glass', glassTone(C.glassWarm, 1, 6, 1));
  v.set(1, 6, 2, 'paint', tone(red, 1, 6, 2, 0.04));
  return finalize('phone-box', 'Phone Box', 'object', 'A red phone box with glass panes on all sides and a lit roof sign.', 0.38, v.cells());
}

function postBox(): Blueprint {
  const v = new Vox();
  const red = '#c8322b';
  const redDark = '#99241f';
  const cross: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ];
  for (const [x, z] of cross) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
  for (let y = 1; y <= 4; y++) {
    for (const [x, z] of cross) v.set(x, y, z, 'paint', tone(red, x, y, z, 0.05));
  }
  // Letter slot, notice plate and side cap on the front (+z).
  v.set(1, 4, 2, 'dark', '#15191d');
  v.set(1, 3, 2, 'paint', tone(C.creamLight, 1, 3, 2, 0.03));
  v.set(0, 2, 1, 'steel', tone(C.steelDark, 0, 2, 1, 0.05));
  // Domed cap.
  for (const [x, z] of cross) v.set(x, 5, z, 'paint', tone(redDark, x, 5, z, 0.05));
  v.set(1, 6, 1, 'paint', tone(redDark, 1, 6, 1, 0.04));
  return finalize('post-box', 'Post Box', 'object', 'A classic red pillar post box with a dark letter slot and a domed cap.', 0.38, v.cells());
}

function newspaperStand(): Blueprint {
  const v = new Vox();
  const wood = '#8a5a36';
  const woodDark = '#5f3f28';
  const awning = '#2f7f86';
  paintBox(v, 0, 3, 0, 0, 0, 2, 'dark', (x, y, z) => tone(C.charcoal, x, y, z, 0.05));
  // Back wall and side panels.
  for (let x = 0; x <= 3; x++) {
    for (let y = 1; y <= 3; y++) v.set(x, y, 0, 'wood', tone(wood, x, y, 0, 0.06));
  }
  for (const x of [0, 3]) {
    for (let y = 1; y <= 2; y++) v.set(x, y, 1, 'wood', tone(woodDark, x, y, 1, 0.06));
  }
  // Sloped display shelves with papers.
  for (let x = 1; x <= 2; x++) {
    v.set(x, 1, 1, 'wood', tone(woodDark, x, 1, 1, 0.05));
    v.set(x, 1, 2, 'wood', tone(woodDark, x, 1, 2, 0.05));
    v.set(x, 2, 1, 'paint', tone(x === 1 ? C.creamLight : C.cream, x, 2, 1, 0.03));
    v.set(x, 2, 2, 'wood', tone(wood, x, 2, 2, 0.05));
  }
  v.set(1, 3, 1, 'paint', tone(C.terracotta, 1, 3, 1, 0.04));
  v.set(2, 3, 1, 'paint', tone(C.glassBlue, 2, 3, 1, 0.04));
  // Striped teal-and-cream awning with a scalloped front edge.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = (x + z) % 2 === 0;
      v.set(x, 4, z, 'paint', tone(stripe ? awning : C.creamLight, x, 4, z, 0.04));
    }
    v.set(x, 3, 2, 'paint', tone(x % 2 === 0 ? awning : C.creamLight, x, 3, 2, 0.03));
  }
  return finalize('newspaper-stand', 'Newspaper Stand', 'object', 'A timber news kiosk with shelves of papers and a striped teal awning.', 0.38, v.cells());
}

function shoppingCart(): Blueprint {
  const v = new Vox();
  const wire = '#aeb6bb';
  const wireDark = '#6f787e';
  for (const x of [0, 3]) {
    for (const z of [0, 1]) v.set(x, 0, z, 'rubber', '#1c2024');
  }
  // Basket floor and wire walls.
  for (let x = 0; x <= 2; x++) {
    for (let z = 0; z <= 1; z++) {
      v.set(x, 1, z, 'steel', tone(wire, x, 1, z, 0.06));
      v.set(x, 2, z, 'steel', tone(wireDark, x, 2, z, 0.06));
    }
  }
  // Front rail and handle.
  for (const z of [0, 1]) {
    v.set(0, 2, z, 'steel', tone(wire, 0, 2, z, 0.05));
    v.set(3, 1, z, 'steel', tone(wireDark, 3, 1, z, 0.05));
    v.set(3, 2, z, 'steel', tone(wire, 3, 2, z, 0.05));
    v.set(3, 3, z, 'paint', tone(C.accent, 3, 3, z, 0.04));
  }
  // Groceries in the basket.
  v.set(1, 2, 0, 'paint', tone(C.orange, 1, 2, 0, 0.05));
  v.set(2, 2, 1, 'paint', tone('#4f8a4f', 2, 2, 1, 0.05));
  return finalize('shopping-cart', 'Shopping Cart', 'object', 'A steel shopping cart with four wheels, an amber handle and a few groceries.', 0.38, v.cells());
}

function trashBags(): Blueprint {
  const v = new Vox();
  const bag = (ox: number, oz: number, w: number, d: number, base: string, salt: number, knotX: number, knotZ: number): void => {
    for (let y = 0; y <= 1; y++) {
      for (let x = ox; x < ox + w; x++) {
        for (let z = oz; z < oz + d; z++) v.set(x, y, z, 'paint', tone(base, x, y, z, 0.09, salt));
      }
    }
    for (let x = ox; x < ox + w; x++) {
      for (let z = oz; z < oz + d; z++) {
        const rim = w === 1 || d === 1 || x === ox || x === ox + w - 1 || z === oz || z === oz + d - 1;
        if (rim) v.set(x, 2, z, 'paint', tone(shade(base, 0.1), x, 2, z, 0.08, salt));
      }
    }
    v.set(knotX, 3, knotZ, 'paint', tone(shade(base, 0.18), knotX, 3, knotZ, 0.05, salt));
  };
  bag(0, 0, 2, 2, '#2c3238', 1, 0, 0);
  bag(2, 0, 2, 2, '#343c44', 2, 3, 0);
  bag(1, 2, 2, 1, '#3f6f5a', 3, 1, 2);
  bag(0, 2, 1, 1, '#4a7a60', 4, 0, 2);
  return finalize('trash-bags', 'Trash Bags', 'object', 'A pile of tied rubbish bags in charcoal and green.', 0.38, v.cells());
}

function woodenFence(): Blueprint {
  const v = new Vox();
  const wood = '#b07c4c';
  const woodDark = '#855a36';
  // Three thick posts.
  for (const x of [0, 3, 6]) {
    for (const z of [0, 1]) {
      for (let y = 0; y <= 3; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  // Rails across the back.
  for (const y of [1, 2]) {
    for (let x = 0; x <= 6; x++) v.set(x, y, 0, 'wood', tone(woodDark, x, y, 0, 0.06));
  }
  // Picket palings with pointed tops.
  for (let x = 1; x <= 5; x++) {
    if (x === 3) continue;
    for (let y = 1; y <= 3; y++) {
      v.set(x, y, 1, 'wood', tone((x + y) % 2 === 0 ? wood : shade(wood, -0.06), x, y, 1, 0.06));
    }
    v.set(x, 4, 1, 'wood', tone(wood, x, 4, 1, 0.05));
  }
  // Finials on the posts.
  for (const x of [0, 3, 6]) v.set(x, 4, 1, 'wood', tone(shade(woodDark, 0.1), x, 4, 1, 0.05));
  return finalize('wooden-fence', 'Wooden Fence', 'object', 'A timber picket fence with three posts, palings and pointed tops.', 0.4, v.cells());
}

function roadBarrier(): Blueprint {
  const v = new Vox();
  const orange = '#e8732f';
  const white = '#f0e7d6';
  // Alternating striped body.
  for (let x = 0; x <= 6; x++) {
    const color = x % 2 === 0 ? orange : white;
    v.set(x, 0, 1, 'paint', tone(color, x, 0, 1, 0.05));
    v.set(x, 1, 1, 'paint', tone(color, x, 1, 1, 0.05));
    v.set(x, 2, 1, 'paint', tone(x % 2 === 0 ? white : orange, x, 2, 1, 0.05));
  }
  // Wide dark feet.
  for (const x of [0, 3, 6]) {
    for (const z of [0, 2]) {
      v.set(x, 0, z, 'dark', tone(C.charcoal, x, 0, z, 0.05));
      v.set(x, 1, z, 'dark', tone(C.charcoal, x, 1, z, 0.05));
    }
  }
  // Amber warning lights on top.
  for (const x of [0, 3, 6]) v.set(x, 3, 1, 'glass', glassTone(C.glassWarm, x, 3, 1));
  return finalize('road-barrier', 'Road Barrier', 'object', 'A striped plastic road barrier with wide feet and amber lights.', 0.36, v.cells());
}

function trafficLight(): Blueprint {
  const v = new Vox();
  const pole = '#4a535a';
  const box = '#262d33';
  // Base plate and pole.
  paintBox(v, 0, 2, 0, 0, 0, 1, 'steel', (x, y, z) => tone(pole, x, y, z, 0.06));
  for (let y = 1; y <= 5; y++) v.set(1, y, 1, 'steel', tone(pole, 1, y, 1, 0.05));
  // Signal head x=0..2, y=6..9, z=0..1.
  paintBox(v, 0, 2, 6, 9, 0, 1, 'dark', (x, y, z) => tone(box, x, y, z, 0.06));
  // Lenses on the front face (+z).
  v.set(1, 8, 1, 'glass', tone('#e2463a', 1, 8, 1, 0.03));
  v.set(1, 7, 1, 'glass', tone(C.glassWarm, 1, 7, 1, 0.03));
  v.set(1, 6, 1, 'glass', tone('#4fbf6a', 1, 6, 1, 0.03));
  // Top visor.
  v.set(1, 9, 1, 'dark', tone('#1a2025', 1, 9, 1, 0.04));
  return finalize('traffic-light', 'Traffic Light', 'object', 'A tall steel traffic light with red, amber and green lenses.', 0.4, v.cells());
}

function roadSign(): Blueprint {
  const v = new Vox();
  const pole = '#5a636a';
  const blue = '#2c6fb5';
  // Base and pole.
  paintBox(v, 0, 1, 0, 0, 0, 0, 'steel', (x, y, z) => tone(pole, x, y, z, 0.06));
  for (let y = 1; y <= 4; y++) v.set(1, y, 0, 'steel', tone(pole, 1, y, 0, 0.05));
  // Blue direction board with a white border, arrow and a small amber plate.
  for (let x = 0; x <= 3; x++) {
    for (let y = 4; y <= 6; y++) {
      const border = x === 0 || x === 3 || y === 4 || y === 6;
      v.set(x, y, 0, 'paint', tone(border ? C.creamLight : blue, x, y, 0, 0.04));
    }
  }
  v.set(1, 5, 0, 'paint', tone(C.creamLight, 1, 5, 0, 0.03));
  v.set(2, 5, 0, 'paint', tone(C.creamLight, 2, 5, 0, 0.03));
  v.set(0, 2, 0, 'paint', tone(C.accent, 0, 2, 0, 0.04));
  v.set(2, 2, 0, 'paint', tone(C.accent, 2, 2, 0, 0.04));
  return finalize('road-sign', 'Road Sign', 'object', 'A blue road direction sign with a white arrow on a steel pole.', 0.42, v.cells());
}

function fireHydrant(): Blueprint {
  const v = new Vox();
  const red = '#c8372d';
  const redDark = '#99261f';
  const cross: Array<[number, number]> = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ];
  for (const [x, z] of cross) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.06));
  for (let y = 1; y <= 2; y++) {
    for (const [x, z] of cross) v.set(x, y, z, 'paint', tone(y === 2 ? redDark : red, x, y, z, 0.06));
  }
  // Side caps and gold front nozzle.
  v.set(0, 2, 1, 'steel', tone(C.steel, 0, 2, 1, 0.05));
  v.set(2, 2, 1, 'steel', tone(C.steel, 2, 2, 1, 0.05));
  v.set(1, 2, 2, 'paint', tone(C.gold, 1, 2, 2, 0.04));
  // Domed shoulder and top nut.
  v.set(1, 3, 1, 'paint', tone(red, 1, 3, 1, 0.05));
  v.set(1, 3, 0, 'paint', tone(redDark, 1, 3, 0, 0.05));
  v.set(1, 3, 2, 'paint', tone(redDark, 1, 3, 2, 0.05));
  v.set(0, 3, 1, 'paint', tone(redDark, 0, 3, 1, 0.05));
  v.set(2, 3, 1, 'paint', tone(redDark, 2, 3, 1, 0.05));
  v.set(1, 4, 1, 'paint', tone(C.gold, 1, 4, 1, 0.04));
  return finalize('fire-hydrant', 'Fire Hydrant', 'object', 'A red fire hydrant with steel caps and a gold nozzle and top nut.', 0.34, v.cells());
}

function woodPile(): Blueprint {
  const v = new Vox();
  const logs = ['#a4713f', '#8a5c33', '#b5834f', '#75502e'];
  const rows: Array<{ y: number; z: number; x0: number; x1: number }> = [
    { y: 0, z: 0, x0: 0, x1: 4 },
    { y: 0, z: 1, x0: 0, x1: 4 },
    { y: 1, z: 0, x0: 1, x1: 3 },
    { y: 1, z: 1, x0: 1, x1: 3 },
    { y: 2, z: 0, x0: 2, x1: 2 },
    { y: 2, z: 1, x0: 2, x1: 2 },
  ];
  for (const row of rows) {
    for (let x = row.x0; x <= row.x1; x++) {
      const base = logs[(x + row.y) % logs.length];
      v.set(x, row.y, row.z, 'wood', tone(base, x, row.y, row.z, 0.08));
    }
  }
  // Pale end grain facing front and two split logs on the sides.
  for (let x = 0; x <= 4; x++) {
    v.set(x, 0, 1, 'wood', tone(x % 2 === 0 ? '#c79b63' : '#b08350', x, 0, 1, 0.06));
  }
  v.set(0, 1, 0, 'wood', tone('#c79b63', 0, 1, 0, 0.05));
  v.set(4, 1, 1, 'wood', tone('#b08350', 4, 1, 1, 0.05));
  return finalize('wood-pile', 'Wood Pile', 'object', 'A neatly stacked pile of cut logs with pale end grain.', 0.4, v.cells());
}

function cardboardBoxes(): Blueprint {
  const v = new Vox();
  const card = '#bf9765';
  const cardLight = '#d4af80';
  const cardDark = '#9c774a';
  const tape = '#e6d3ae';
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, base: string, salt: number, tapeX?: number): void => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
          const edge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
          let color = tone(edge ? base : shade(base, -0.08), x, y, z, 0.07, salt);
          if (y === y1 && tapeX !== undefined && x === tapeX) color = tone(tape, x, y, z, 0.04, salt);
          v.set(x, y, z, 'paint', color);
        }
      }
    }
  };
  box(0, 2, 0, 2, 0, 1, card, 1, 1);
  box(3, 4, 0, 1, 0, 1, cardLight, 2);
  box(1, 2, 3, 3, 0, 1, cardDark, 3, 1);
  // An open flap on the big box.
  v.set(0, 3, 0, 'paint', tone(cardDark, 0, 3, 0, 0.05));
  return finalize('cardboard-boxes', 'Cardboard Boxes', 'object', 'A stack of taped cardboard boxes of different sizes.', 0.36, v.cells());
}

function hayBales(): Blueprint {
  const v = new Vox();
  const straw = '#d6b157';
  const strawDark = '#b88f3c';
  const twine = '#8a6a3a';
  const bale = (x0: number, x1: number, y0: number, y1: number, salt: number, ties: number[]): void => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 0; z <= 1; z++) {
          const tie = ties.includes(x) && (y === y0 || y === y1 || z === 1);
          const base = tie ? twine : (x + y + z) % 2 === 0 ? straw : strawDark;
          v.set(x, y, z, tie ? 'wood' : 'paint', tone(base, x, y, z, 0.08, salt));
        }
      }
    }
  };
  bale(0, 2, 0, 1, 1, [1]);
  bale(3, 4, 0, 1, 2, [3]);
  bale(1, 3, 2, 3, 3, [2]);
  return finalize('hay-bales', 'Hay Bales', 'object', 'Three straw hay bales stacked with twine ties.', 0.42, v.cells());
}

function busShelter(): Blueprint {
  const v = new Vox();
  const frame = '#3c454c';
  const roof = '#2f363c';
  // Base frame.
  for (let x = 0; x <= 6; x++) v.set(x, 0, 0, 'steel', tone(frame, x, 0, 0, 0.06));
  for (const x of [0, 6]) {
    for (const z of [1, 2]) v.set(x, 0, z, 'steel', tone(frame, x, 0, z, 0.06));
  }
  // Back wall (z=0): steel posts and glass panes.
  for (const x of [0, 3, 6]) {
    for (let y = 1; y <= 3; y++) v.set(x, y, 0, 'steel', tone(frame, x, y, 0, 0.05));
  }
  for (const x of [1, 2, 4, 5]) {
    for (let y = 1; y <= 3; y++) v.set(x, y, 0, 'glass', glassTone(y === 1 ? C.glassBlue : C.glassTeal, x, y, 0));
  }
  // Side panels: glass inner, steel corner post at the front.
  for (const x of [0, 6]) {
    for (let y = 1; y <= 3; y++) {
      v.set(x, y, 1, 'glass', glassTone(C.glassLight, x, y, 1));
      v.set(x, y, 2, 'steel', tone(frame, x, y, 2, 0.05));
    }
  }
  // Bench.
  for (let x = 1; x <= 5; x++) v.set(x, 1, 1, 'wood', tone(x % 2 === 0 ? C.wood : C.woodDark, x, 1, 1, 0.06));
  for (const x of [1, 5]) v.set(x, 0, 1, 'steel', tone(frame, x, 0, 1, 0.05));
  // Roof with amber front fascia.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      if (z === 2) v.set(x, 4, z, 'paint', tone(x % 2 === 0 ? C.accent : C.creamLight, x, 4, z, 0.04));
      else v.set(x, 4, z, 'roof', tone(roof, x, 4, z, 0.05));
    }
  }
  // Route sign on top.
  v.set(3, 5, 0, 'paint', tone(C.creamLight, 3, 5, 0, 0.03));
  v.set(3, 5, 1, 'paint', tone(C.creamLight, 3, 5, 1, 0.03));
  return finalize('bus-shelter', 'Bus Shelter', 'object', 'A glass bus shelter with a steel roof, timber bench and amber fascia.', 0.4, v.cells());
}

function bbqGrill(): Blueprint {
  const v = new Vox();
  const iron = '#2f363c';
  const steel = '#9aa3a9';
  // Legs.
  for (const x of [0, 1]) {
    for (const z of [0, 1]) {
      v.set(x, 0, z, 'steel', tone(iron, x, 0, z, 0.06));
      v.set(x, 1, z, 'steel', tone(iron, x, 1, z, 0.06));
    }
  }
  // Kettle bowl with glowing coals.
  v.set(0, 2, 0, 'dark', tone(iron, 0, 2, 0, 0.05));
  v.set(0, 2, 1, 'dark', tone(iron, 0, 2, 1, 0.05));
  v.set(1, 2, 0, 'paint', tone('#e8702f', 1, 2, 0, 0.08));
  v.set(1, 2, 1, 'paint', tone('#c9502a', 1, 2, 1, 0.08));
  // Grate.
  v.set(0, 3, 0, 'steel', tone(steel, 0, 3, 0, 0.05));
  v.set(0, 3, 1, 'steel', tone(steel, 0, 3, 1, 0.05));
  v.set(1, 3, 0, 'dark', tone(iron, 1, 3, 0, 0.05));
  v.set(1, 3, 1, 'dark', tone(iron, 1, 3, 1, 0.05));
  // Handle.
  v.set(0, 4, 1, 'steel', tone(iron, 0, 4, 1, 0.05));
  v.set(1, 4, 1, 'steel', tone(iron, 1, 4, 1, 0.05));
  // Wooden side shelf on a steel leg.
  v.set(2, 2, 0, 'wood', tone(C.wood, 2, 2, 0, 0.06));
  v.set(2, 2, 1, 'wood', tone(C.wood, 2, 2, 1, 0.06));
  v.set(2, 0, 1, 'steel', tone(iron, 2, 0, 1, 0.05));
  v.set(2, 1, 1, 'steel', tone(iron, 2, 1, 1, 0.05));
  return finalize('bbq-grill', 'BBQ Grill', 'object', 'A charcoal kettle grill with glowing coals and a wooden side shelf.', 0.38, v.cells());
}

function gardenStatue(): Blueprint {
  const v = new Vox();
  const stone = '#cfc9bc';
  const stoneDark = '#9d988d';
  const stoneLight = '#e6e0d3';
  // Plinth.
  paintBox(v, 0, 2, 0, 0, 0, 2, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  paintBox(v, 0, 2, 1, 1, 0, 2, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  // Flowing robe and shoulders.
  for (const [x, z] of [
    [1, 1],
    [1, 0],
    [1, 2],
    [0, 1],
    [2, 1],
  ] as Array<[number, number]>) {
    const base = x === 1 && z === 1 ? stone : stoneDark;
    v.set(x, 2, z, 'concrete', tone(base, x, 2, z, 0.05));
  }
  for (let y = 3; y <= 4; y++) {
    v.set(1, y, 0, 'concrete', tone(stoneLight, 1, y, 0, 0.04));
    v.set(1, y, 1, 'concrete', tone(stone, 1, y, 1, 0.05));
    v.set(1, y, 2, 'concrete', tone(stoneLight, 1, y, 2, 0.04));
  }
  // Outstretched arms, one holding a gold bowl.
  v.set(0, 4, 1, 'concrete', tone(stoneLight, 0, 4, 1, 0.04));
  v.set(2, 4, 1, 'concrete', tone(stoneLight, 2, 4, 1, 0.04));
  v.set(2, 5, 1, 'paint', tone(C.gold, 2, 5, 1, 0.04));
  // Head and gold leaf crown.
  v.set(1, 5, 1, 'concrete', tone(stoneLight, 1, 5, 1, 0.04));
  v.set(1, 6, 0, 'paint', tone(C.gold, 1, 6, 0, 0.04));
  v.set(1, 6, 1, 'paint', tone(C.gold, 1, 6, 1, 0.04));
  v.set(1, 6, 2, 'paint', tone(C.gold, 1, 6, 2, 0.04));
  return finalize('garden-statue', 'Garden Statue', 'object', 'A pale stone garden statue on a plinth with gold details.', 0.4, v.cells());
}

export function moreObjects(): Blueprint[] {
  return [
    parkBench(),
    picnicTable(),
    marketStall(),
    cafeSet(),
    vendingMachine(),
    cashMachine(),
    phoneBox(),
    postBox(),
    newspaperStand(),
    shoppingCart(),
    trashBags(),
    woodenFence(),
    roadBarrier(),
    trafficLight(),
    roadSign(),
    fireHydrant(),
    woodPile(),
    cardboardBoxes(),
    hayBales(),
    busShelter(),
    bbqGrill(),
    gardenStatue(),
  ];
}

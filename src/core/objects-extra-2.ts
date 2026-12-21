import {
  C,
  Vox,
  finalize,
  tone,
  paintBox,
  paintShell,
  type Blueprint,
} from './blueprints';

/* ------------------------------------------------------------------ */
/* Playground, garden, street-food and beach props                     */
/* ------------------------------------------------------------------ */

function swingSet(): Blueprint {
  const v = new Vox();
  const frame = '#4d7ea8';
  const frameDark = '#365f82';
  const beam = '#f2b23a';
  // A-frame ends at x=0 and x=6.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 3; y++) v.set(x, y, z, 'steel', tone(frameDark, x, y, z, 0.06));
    }
    v.set(x, 4, 1, 'steel', tone(frame, x, 4, 1, 0.05));
  }
  // Top beam and two swings.
  for (let x = 0; x <= 6; x++) v.set(x, 4, 1, 'steel', tone(beam, x, 4, 1, 0.05));
  for (const x of [2, 4]) {
    v.set(x, 3, 1, 'steel', tone(C.steel, x, 3, 1, 0.05));
    v.set(x, 2, 1, 'steel', tone(C.steel, x, 2, 1, 0.05));
    v.set(x, 1, 1, 'rubber', tone('#c94f3d', x, 1, 1, 0.05));
  }
  return finalize('swing-set', 'Swing Set', 'object', 'A blue steel swing set with two red seats hanging from a yellow top beam.', 0.4, v.cells());
}

function slide(): Blueprint {
  const v = new Vox();
  const tower = '#d9a13a';
  const towerDark = '#a87724';
  const chute = '#3f8fb0';
  // Tower posts and platform.
  for (const z of [0, 2]) {
    for (let y = 0; y <= 4; y++) v.set(1, y, z, 'steel', tone(towerDark, 1, y, z, 0.06));
  }
  paintBox(v, 1, 2, 3, 3, 0, 2, 'steel', (x, y, z) => tone(tower, x, y, z, 0.06));
  // Back panel and small roof.
  for (let z = 0; z <= 2; z++) v.set(1, 4, z, 'paint', tone('#c94f3d', 1, 4, z, 0.05));
  for (let x = 1; x <= 2; x++) v.set(x, 5, 1, 'paint', tone('#c94f3d', x, 5, 1, 0.05));
  // Ladder at the back.
  for (let y = 0; y <= 2; y++) v.set(0, y, 1, 'steel', tone(C.steelDark, 0, y, 1, 0.05));
  // Sloping slide chute.
  const steps: Array<[number, number]> = [
    [3, 3],
    [4, 3],
    [4, 2],
    [5, 2],
    [5, 1],
    [6, 1],
  ];
  for (const [x, y] of steps) {
    v.set(x, y, 1, 'steel', tone(chute, x, y, 1, 0.06));
    v.set(x, y, 0, 'steel', tone('#2f6f8c', x, y, 0, 0.06));
    v.set(x, y, 2, 'steel', tone('#2f6f8c', x, y, 2, 0.06));
  }
  return finalize('slide', 'Playground Slide', 'object', 'A playground slide with a yellow tower, a ladder and a long blue chute.', 0.4, v.cells());
}

function seesaw(): Blueprint {
  const v = new Vox();
  const wood = '#b5763f';
  const woodLight = '#cd9154';
  const metal = '#3d6f9a';
  // Steel fulcrum and base.
  for (let z = 0; z <= 2; z++) {
    v.set(3, 0, z, 'steel', tone(C.steelDark, 3, 0, z, 0.05));
    v.set(3, 1, z, 'steel', tone(metal, 3, 1, z, 0.05));
  }
  // Plank and end handles.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 2, z, 'wood', tone((x + z) % 2 === 0 ? wood : woodLight, x, 2, z, 0.06));
    }
  }
  for (const x of [0, 6]) {
    v.set(x, 3, 1, 'steel', tone(metal, x, 3, 1, 0.05));
    v.set(x, 4, 1, 'steel', tone(C.steel, x, 4, 1, 0.05));
  }
  return finalize('seesaw', 'Seesaw', 'object', 'A timber seesaw plank balanced on a blue steel fulcrum with tall end handles.', 0.4, v.cells());
}

function sandbox(): Blueprint {
  const v = new Vox();
  const wood = '#b47a45';
  const woodDark = '#946034';
  const sand = '#e6cf9d';
  // Timber frame two blocks tall around the sand.
  for (let y = 0; y <= 1; y++) {
    paintShell(v, 0, 6, y, 0, 3, 'wood', (x, yy, z) => tone((x + z + yy) % 2 === 0 ? wood : woodDark, x, yy, z, 0.06));
  }
  // Sand floor.
  paintBox(v, 1, 5, 0, 0, 1, 2, 'paint', (x, y, z) => tone(sand, x, y, z, 0.06));
  // Bucket, spade and a little sand mound.
  v.set(2, 1, 1, 'paint', tone('#c94f3d', 2, 1, 1, 0.05));
  v.set(2, 2, 1, 'paint', tone('#e9dfcd', 2, 2, 1, 0.04));
  v.set(4, 1, 2, 'paint', tone('#3f8fb0', 4, 1, 2, 0.05));
  v.set(4, 1, 1, 'paint', tone(sand, 4, 1, 1, 0.05));
  return finalize('sandbox', 'Sandbox', 'object', 'A timber sandbox filled with pale sand, with a red bucket and a blue spade.', 0.4, v.cells());
}

function birdBath(): Blueprint {
  const v = new Vox();
  const stone = '#d5d0c4';
  const stoneDark = '#a9a59b';
  const water = '#7fc7d9';
  // Base, stem and wide bowl.
  paintBox(v, 1, 3, 0, 0, 1, 1, 'concrete', (x, y, z) => tone(stoneDark, x, y, z, 0.06));
  for (let y = 1; y <= 3; y++) v.set(2, y, 1, 'concrete', tone(stone, 2, y, 1, 0.05));
  paintBox(v, 1, 3, 4, 4, 0, 2, 'concrete', (x, y, z) => tone(stone, x, y, z, 0.05));
  v.set(0, 4, 1, 'concrete', tone(stoneDark, 0, 4, 1, 0.05));
  v.set(4, 4, 1, 'concrete', tone(stoneDark, 4, 4, 1, 0.05));
  // Water in the bowl and a small blue bird on the rim.
  v.set(2, 4, 1, 'glass', tone(water, 2, 4, 1, 0.04));
  v.set(3, 5, 0, 'paint', tone('#4d83ac', 3, 5, 0, 0.05));
  v.set(3, 5, 1, 'paint', tone('#f2d06b', 3, 5, 1, 0.05));
  return finalize('bird-bath', 'Bird Bath', 'object', 'A stone bird bath with a wide water bowl and a small blue bird on the rim.', 0.36, v.cells());
}

function flowerPot(): Blueprint {
  const v = new Vox();
  const pot = '#c06a45';
  const potLight = '#d9845c';
  const leaf = '#4f8a4f';
  // Pot base and rim.
  v.set(1, 0, 1, 'paint', tone(potLight, 1, 0, 1, 0.05));
  for (const [x, z] of [
    [1, 1],
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ]) {
    v.set(x, 1, z, 'paint', tone(pot, x, 1, z, 0.06));
  }
  paintBox(v, 0, 2, 2, 2, 0, 2, 'paint', (x, y, z) => tone(x === 1 && z === 1 ? '#5a3d2b' : potLight, x, y, z, 0.05));
  // Stems, leaves and blooms.
  for (const x of [0, 1, 2]) v.set(x, 3, 1, 'wood', tone(leaf, x, 3, 1, 0.08));
  v.set(0, 4, 1, 'paint', tone('#e98670', 0, 4, 1, 0.05));
  v.set(1, 4, 1, 'paint', tone('#f4b84b', 1, 4, 1, 0.05));
  v.set(2, 4, 1, 'paint', tone('#8f7fd0', 2, 4, 1, 0.05));
  v.set(1, 3, 0, 'paint', tone(leaf, 1, 3, 0, 0.08));
  v.set(1, 3, 2, 'paint', tone(leaf, 1, 3, 2, 0.08));
  return finalize('flower-pot', 'Flower Pot', 'object', 'A terracotta flower pot with three bright blooms and green leaves.', 0.34, v.cells());
}

function hedge(): Blueprint {
  const v = new Vox();
  const leaf = '#4a7f45';
  const leafDark = '#3a6838';
  const leafLight = '#5f9652';
  for (let y = 0; y <= 2; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        if (y === 2 && (x === 0 || x === 6) && (z === 0 || z === 2)) continue;
        const col = (x + z + y) % 3 === 0 ? leafLight : (x + z) % 2 === 0 ? leaf : leafDark;
        v.set(x, y, z, 'wood', tone(col, x, y, z, 0.08));
      }
    }
  }
  // Small flowers dotted along the top.
  v.set(1, 2, 1, 'paint', tone('#e98670', 1, 2, 1, 0.05));
  v.set(4, 2, 0, 'paint', tone('#f4b84b', 4, 2, 0, 0.05));
  v.set(5, 2, 2, 'paint', tone('#f3ebda', 5, 2, 2, 0.04));
  return finalize('hedge', 'Hedge', 'object', 'A clipped green garden hedge with a few small flowers on top.', 0.4, v.cells());
}

function shrub(): Blueprint {
  const v = new Vox();
  const leaf = '#4f8a4f';
  const leafDark = '#3c6e3e';
  const leafLight = '#6aa35c';
  // Low rounded bush.
  for (let x = 1; x <= 3; x++) v.set(x, 0, 1, 'wood', tone(leafDark, x, 0, 1, 0.07));
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'wood', tone((x + z) % 2 === 0 ? leaf : leafDark, x, 1, z, 0.08));
      if ((x === 0 || x === 4) && (z === 0 || z === 2)) continue;
      v.set(x, 2, z, 'wood', tone((x + z) % 3 === 0 ? leafLight : leaf, x, 2, z, 0.08));
    }
  }
  for (let x = 1; x <= 3; x++) v.set(x, 3, 1, 'wood', tone(leafLight, x, 3, 1, 0.08));
  // Red berries.
  v.set(1, 2, 1, 'paint', tone('#c94f3d', 1, 2, 1, 0.05));
  v.set(3, 2, 1, 'paint', tone('#c94f3d', 3, 2, 1, 0.05));
  return finalize('shrub', 'Shrub', 'object', 'A rounded garden shrub with layered green leaves and two red berries.', 0.36, v.cells());
}

function iceCreamCart(): Blueprint {
  const v = new Vox();
  const pink = '#f29bb0';
  const cream = '#f6efdf';
  const teal = '#4f9aa8';
  // Wheels.
  for (const x of [1, 4]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', tone('#1c2024', x, 0, z, 0.05));
  }
  // Striped cart body and counter.
  for (let y = 1; y <= 2; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const stripe = Math.floor(x / 2) % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? pink : cream, x, y, z, 0.05));
      }
    }
  }
  paintBox(v, 0, 5, 3, 3, 0, 2, 'steel', (x, y, z) => tone(C.steel, x, y, z, 0.05));
  // Freezer box and a giant cone on the counter.
  paintBox(v, 1, 2, 4, 4, 1, 1, 'paint', (x, y, z) => tone(teal, x, y, z, 0.05));
  v.set(4, 4, 1, 'wood', tone('#d9a15b', 4, 4, 1, 0.05));
  v.set(4, 5, 1, 'paint', tone(pink, 4, 5, 1, 0.05));
  // Canopy posts and striped roof.
  for (const x of [0, 5]) {
    for (const z of [0, 2]) {
      for (let y = 4; y <= 5; y++) v.set(x, y, z, 'steel', tone(C.steelDark, x, y, z, 0.05));
    }
  }
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? pink : cream, x, 6, z, 0.04));
    }
  }
  return finalize('ice-cream-cart', 'Ice Cream Cart', 'object', 'A pink-and-cream ice cream cart with a striped canopy and a giant cone on the counter.', 0.42, v.cells());
}

function coffeeCart(): Blueprint {
  const v = new Vox();
  const wood = '#8a5a36';
  const woodLight = '#a9754a';
  const teal = '#3f7c74';
  const cream = '#efe3cc';
  // Wheels.
  for (const x of [1, 4]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', tone('#1c2024', x, 0, z, 0.05));
  }
  // Timber body with teal panels.
  for (let y = 1; y <= 2; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const panel = y === 2 && x >= 1 && x <= 4 && z === 2;
        v.set(x, y, z, 'wood', tone(panel ? teal : (x + y) % 2 === 0 ? wood : woodLight, x, y, z, 0.06));
      }
    }
  }
  paintBox(v, 0, 5, 3, 3, 0, 2, 'wood', (x, y, z) => tone(woodLight, x, y, z, 0.05));
  // Espresso machine and cups.
  paintBox(v, 1, 2, 4, 4, 1, 1, 'steel', (x, y, z) => tone(C.steelDark, x, y, z, 0.05));
  v.set(1, 5, 1, 'steel', tone(C.steel, 1, 5, 1, 0.05));
  v.set(4, 4, 1, 'paint', tone(cream, 4, 4, 1, 0.04));
  v.set(4, 4, 2, 'paint', tone(cream, 4, 4, 2, 0.04));
  // Posts, sign board and striped awning.
  for (const x of [0, 5]) {
    for (const z of [0, 2]) {
      for (let y = 4; y <= 5; y++) v.set(x, y, z, 'wood', tone(wood, x, y, z, 0.05));
    }
  }
  for (let x = 1; x <= 4; x++) v.set(x, 5, 0, 'paint', tone(teal, x, 5, 0, 0.05));
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? teal : cream, x, 6, z, 0.04));
    }
  }
  return finalize('coffee-cart', 'Coffee Cart', 'object', 'A timber coffee cart with an espresso machine, cups and a teal striped awning.', 0.42, v.cells());
}

function hotDogStand(): Blueprint {
  const v = new Vox();
  const red = '#c94f3d';
  const yellow = '#f2b23a';
  const cream = '#f6efdf';
  // Wheels.
  for (const x of [1, 4]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'rubber', tone('#1c2024', x, 0, z, 0.05));
  }
  // Red and yellow cart body with a steel counter.
  for (let y = 1; y <= 2; y++) {
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 2; z++) {
        const stripe = Math.floor(x / 2) % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? red : yellow, x, y, z, 0.05));
      }
    }
  }
  paintBox(v, 0, 5, 3, 3, 0, 2, 'steel', (x, y, z) => tone(C.steel, x, y, z, 0.05));
  // Hot dogs on the counter.
  v.set(1, 4, 1, 'wood', tone('#d9a15b', 1, 4, 1, 0.05));
  v.set(2, 4, 1, 'paint', tone('#a8452f', 2, 4, 1, 0.05));
  v.set(4, 4, 1, 'wood', tone('#d9a15b', 4, 4, 1, 0.05));
  v.set(4, 4, 2, 'paint', tone('#a8452f', 4, 4, 2, 0.05));
  // Umbrella pole and striped canopy.
  for (let y = 4; y <= 5; y++) v.set(2, y, 1, 'steel', tone(C.steelDark, 2, y, 1, 0.05));
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? red : cream, x, 6, z, 0.04));
    }
  }
  for (let x = 1; x <= 4; x++) v.set(x, 7, 1, 'paint', tone(x % 2 === 0 ? cream : red, x, 7, 1, 0.04));
  return finalize('hot-dog-stand', 'Hot Dog Stand', 'object', 'A red-and-yellow hot dog cart with a big striped umbrella and hot dogs on the counter.', 0.42, v.cells());
}

function fruitStand(): Blueprint {
  const v = new Vox();
  const wood = '#a56d3f';
  const woodDark = '#7c4f2c';
  const green = '#3f7c61';
  const cream = '#f3ebda';
  // Legs and table top.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 1; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  paintBox(v, 0, 6, 2, 2, 0, 2, 'wood', (x, y, z) => tone((x + z) % 2 === 0 ? wood : '#b98050', x, y, z, 0.06));
  // Produce crates and fruit.
  for (const x of [0, 1, 3, 5, 6]) v.set(x, 3, 1, 'wood', tone(woodDark, x, 3, 1, 0.06));
  v.set(0, 4, 1, 'paint', tone('#f2a83a', 0, 4, 1, 0.06));
  v.set(1, 4, 1, 'paint', tone('#f2a83a', 1, 4, 1, 0.06));
  v.set(3, 4, 1, 'paint', tone('#c94f3d', 3, 4, 1, 0.06));
  v.set(5, 4, 1, 'paint', tone('#6aa35c', 5, 4, 1, 0.06));
  v.set(6, 4, 1, 'paint', tone('#6aa35c', 6, 4, 1, 0.06));
  // Posts and striped green-and-cream canopy.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 3; y <= 4; y++) v.set(x, y, z, 'wood', tone(wood, x, y, z, 0.05));
    }
  }
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 5, z, 'paint', tone(stripe ? green : cream, x, 5, z, 0.04));
    }
  }
  return finalize('fruit-stand', 'Fruit Stand', 'object', 'A timber fruit stand with crates of oranges, apples and greens under a green striped canopy.', 0.4, v.cells());
}

function bookStall(): Blueprint {
  const v = new Vox();
  const wood = '#8a5a36';
  const woodDark = '#6a4226';
  const books = ['#c94f3d', '#3f7c61', '#4d83ac', '#f2b23a', '#8f7fd0', '#e98670'];
  // Legs and table top.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 1; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  paintBox(v, 0, 6, 2, 2, 0, 2, 'wood', (x, y, z) => tone((x + z) % 2 === 0 ? wood : '#a06c42', x, y, z, 0.06));
  // Tall back posts and shelves.
  for (const x of [0, 6]) {
    for (let y = 3; y <= 5; y++) v.set(x, y, 0, 'wood', tone(woodDark, x, y, 0, 0.06));
  }
  for (const y of [3, 4, 5]) {
    for (let x = 0; x <= 6; x++) v.set(x, y, 0, 'wood', tone(wood, x, y, 0, 0.05));
  }
  // Rows of colourful books on the shelves.
  for (const y of [4, 5]) {
    for (let x = 1; x <= 5; x++) {
      v.set(x, y, 0, 'paint', tone(books[(x + y) % books.length], x, y, 0, 0.06));
    }
  }
  // Book stacks on the table.
  for (let x = 1; x <= 5; x++) {
    if (x === 3) continue;
    v.set(x, 3, 1, 'paint', tone(books[x % books.length], x, 3, 1, 0.06));
  }
  v.set(2, 4, 1, 'paint', tone(books[1], 2, 4, 1, 0.06));
  v.set(4, 4, 2, 'paint', tone(books[3], 4, 4, 2, 0.06));
  return finalize('book-stall', 'Book Stall', 'object', 'A timber book stall with shelves of colourful books and stacks on the table.', 0.4, v.cells());
}

function umbrellaTable(): Blueprint {
  const v = new Vox();
  const metal = '#3c454c';
  const top = '#e9dfcd';
  const red = '#c94f3d';
  const cream = '#f6efdf';
  // Table base, stem and round top.
  v.set(2, 0, 1, 'steel', tone(metal, 2, 0, 1, 0.05));
  v.set(2, 1, 1, 'steel', tone(metal, 2, 1, 1, 0.05));
  paintBox(v, 1, 3, 2, 2, 0, 2, 'paint', (x, y, z) => tone(top, x, y, z, 0.04));
  // Two small stools either side.
  for (const x of [0, 4]) {
    v.set(x, 0, 1, 'steel', tone(metal, x, 0, 1, 0.05));
    v.set(x, 1, 1, 'wood', tone('#a56d3f', x, 1, 1, 0.05));
  }
  // Parasol pole and striped canopy.
  for (let y = 3; y <= 5; y++) v.set(2, y, 1, 'steel', tone(C.steel, 2, y, 1, 0.05));
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? red : cream, x, 6, z, 0.04));
    }
  }
  for (let x = 1; x <= 3; x++) v.set(x, 7, 1, 'paint', tone(x === 2 ? cream : red, x, 7, 1, 0.04));
  return finalize('umbrella-table', 'Umbrella Table', 'object', 'A cafe table with two stools under a red-and-cream striped parasol.', 0.42, v.cells());
}

function deckChair(): Blueprint {
  const v = new Vox();
  const wood = '#c49a64';
  const woodDark = '#9c7443';
  const fabric = '#e2664f';
  const fabricLight = '#f4d7bd';
  // Side rails and legs.
  for (const z of [0, 2]) {
    for (let x = 0; x <= 4; x++) v.set(x, 0, z, 'wood', tone(woodDark, x, 0, z, 0.06));
    for (let y = 1; y <= 3; y++) v.set(0, y, z, 'wood', tone(woodDark, 0, y, z, 0.06));
    v.set(4, 1, z, 'wood', tone(wood, 4, 1, z, 0.06));
  }
  // Sloping seat fabric.
  for (let x = 1; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 1, z, 'paint', tone(x % 2 === 0 ? fabric : fabricLight, x, 1, z, 0.05));
    }
  }
  // Backrest fabric.
  for (const y of [2, 3]) {
    for (let z = 0; z <= 2; z++) {
      v.set(0, y, z, 'paint', tone(y === 2 ? fabric : fabricLight, 0, y, z, 0.05));
    }
  }
  return finalize('deck-chair', 'Deck Chair', 'object', 'A folding timber deck chair with red-and-cream striped fabric.', 0.34, v.cells());
}

function surfboardRack(): Blueprint {
  const v = new Vox();
  const wood = '#a56d3f';
  const woodDark = '#7c4f2c';
  const boards: Array<[number, string, string]> = [
    [1, '#3f9aa8', '#f3ebda'],
    [3, '#f2b23a', '#c94f3d'],
    [5, '#c94f3d', '#f3ebda'],
  ];
  // Rack posts and rails.
  for (const x of [0, 6]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 2; y++) v.set(x, y, z, 'wood', tone(woodDark, x, y, z, 0.06));
    }
  }
  for (const y of [1, 2]) {
    for (let x = 0; x <= 6; x++) {
      for (const z of [0, 2]) v.set(x, y, z, 'wood', tone(wood, x, y, z, 0.05));
    }
  }
  // Three upright surfboards with coloured centre stripes.
  for (const [x, base, stripe] of boards) {
    for (let y = 0; y <= 5; y++) {
      v.set(x, y, 1, 'paint', tone(y === 2 || y === 3 ? stripe : base, x, y, 1, 0.05));
    }
    v.set(x, 6, 1, 'paint', tone(base, x, 6, 1, 0.05));
  }
  return finalize('surfboard-rack', 'Surfboard Rack', 'object', 'A timber rack holding three bright surfboards upright.', 0.4, v.cells());
}

function kayak(): Blueprint {
  const v = new Vox();
  const hull = '#d6a13a';
  const hullDark = '#a87724';
  const trim = '#2f4a57';
  // Shaped hull resting on the ground.
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'paint', tone(hullDark, x, 0, z, 0.06));
  }
  v.set(0, 0, 1, 'paint', tone(hullDark, 0, 0, 1, 0.06));
  v.set(6, 0, 1, 'paint', tone(hullDark, 6, 0, 1, 0.06));
  // Upper gunwale with pointed bow and stern.
  v.set(0, 1, 1, 'paint', tone(hull, 0, 1, 1, 0.05));
  v.set(6, 1, 1, 'paint', tone(hull, 6, 1, 1, 0.05));
  for (let x = 1; x <= 5; x++) {
    v.set(x, 1, 0, 'paint', tone(hull, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'paint', tone(hull, x, 1, 2, 0.05));
    if (x === 1 || x === 5) v.set(x, 1, 1, 'paint', tone(hull, x, 1, 1, 0.05));
  }
  // Dark cockpit opening.
  for (let x = 2; x <= 4; x++) v.set(x, 0, 1, 'dark', tone(trim, x, 0, 1, 0.05));
  // Double paddle resting on top.
  for (let x = 0; x <= 6; x++) v.set(x, 2, 1, 'wood', tone('#b98050', x, 2, 1, 0.05));
  for (const x of [0, 6]) {
    v.set(x, 2, 0, 'paint', tone(C.creamLight, x, 2, 0, 0.04));
    v.set(x, 2, 2, 'paint', tone(C.creamLight, x, 2, 2, 0.04));
  }
  return finalize('kayak', 'Kayak', 'object', 'A yellow kayak with a dark cockpit and a double paddle resting across it.', 0.36, v.cells());
}

function rowBoat(): Blueprint {
  const v = new Vox();
  const hull = '#3f7c9a';
  const stripe = '#f3ebda';
  const wood = '#b98050';
  const woodDark = '#8a5a36';
  // Keel and lower hull.
  for (let x = 0; x <= 6; x++) v.set(x, 0, 1, 'paint', tone(hull, x, 0, 1, 0.06));
  for (let x = 1; x <= 5; x++) {
    v.set(x, 0, 0, 'paint', tone(hull, x, 0, 0, 0.06));
    v.set(x, 0, 2, 'paint', tone(hull, x, 0, 2, 0.06));
  }
  // Raised bow and stern with a pale stripe along the sides.
  v.set(0, 1, 1, 'paint', tone(stripe, 0, 1, 1, 0.04));
  v.set(6, 1, 1, 'paint', tone(stripe, 6, 1, 1, 0.04));
  for (let x = 1; x <= 5; x++) {
    v.set(x, 1, 0, 'paint', tone(stripe, x, 1, 0, 0.05));
    v.set(x, 1, 2, 'paint', tone(stripe, x, 1, 2, 0.05));
  }
  // Wooden benches and floor boards.
  for (const x of [1, 3, 5]) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'wood', tone(wood, x, 1, z, 0.06));
  }
  for (let x = 2; x <= 4; x++) v.set(x, 0, 1, 'wood', tone(woodDark, x, 0, 1, 0.06));
  // Two oars laid along the benches.
  for (const z of [0, 2]) {
    for (let x = 1; x <= 4; x++) v.set(x, 2, z, 'wood', tone(wood, x, 2, z, 0.05));
    v.set(4, 2, z, 'paint', tone(C.creamLight, 4, 2, z, 0.04));
  }
  return finalize('row-boat', 'Row Boat', 'object', 'A blue rowing boat with pale stripes, wooden benches and two oars.', 0.4, v.cells());
}

function dinghy(): Blueprint {
  const v = new Vox();
  const tube = '#e2703a';
  const tubeDark = '#b8552a';
  const wood = '#b98050';
  // Inflatable tubes around the boat.
  for (let x = 0; x <= 4; x++) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 1; y++) v.set(x, y, z, 'rubber', tone((x + y) % 2 === 0 ? tube : tubeDark, x, y, z, 0.06));
    }
  }
  for (const x of [0, 4]) {
    for (let y = 0; y <= 1; y++) v.set(x, y, 1, 'rubber', tone(tubeDark, x, y, 1, 0.06));
  }
  // Floor boards and one bench.
  for (let x = 1; x <= 3; x++) v.set(x, 0, 1, 'wood', tone(wood, x, 0, 1, 0.06));
  v.set(2, 1, 1, 'wood', tone(wood, 2, 1, 1, 0.06));
  // Small outboard motor at the stern.
  v.set(0, 2, 1, 'steel', tone(C.steel, 0, 2, 1, 0.05));
  v.set(0, 3, 1, 'dark', tone(C.charcoal, 0, 3, 1, 0.05));
  v.set(1, 3, 1, 'steel', tone(C.steelDark, 1, 3, 1, 0.05));
  return finalize('dinghy', 'Dinghy', 'object', 'A small orange inflatable dinghy with wooden floor boards and an outboard motor.', 0.38, v.cells());
}

function beachUmbrella(): Blueprint {
  const v = new Vox();
  const teal = '#3f9aa8';
  const cream = '#f6efdf';
  // Little sand mound and pole.
  paintBox(v, 1, 3, 0, 0, 0, 2, 'paint', (x, y, z) => tone('#e6cf9d', x, y, z, 0.06));
  for (let y = 1; y <= 5; y++) v.set(2, y, 1, 'steel', tone(C.steel, 2, y, 1, 0.05));
  // Striped canopy with a raised crown.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const stripe = Math.floor((x + (z === 1 ? 1 : 0)) / 2) % 2 === 0;
      v.set(x, 6, z, 'paint', tone(stripe ? teal : cream, x, 6, z, 0.04));
    }
  }
  for (let x = 1; x <= 3; x++) v.set(x, 7, 1, 'paint', tone(x === 2 ? cream : teal, x, 7, 1, 0.04));
  return finalize('beach-umbrella', 'Beach Umbrella', 'object', 'A teal-and-cream striped beach umbrella planted in a small mound of sand.', 0.42, v.cells());
}

function lifeguardChair(): Blueprint {
  const v = new Vox();
  const white = '#f1ece0';
  const whiteDim = '#d5cfc1';
  const red = '#c94f3d';
  // Four tall legs.
  for (const x of [0, 3]) {
    for (const z of [0, 2]) {
      for (let y = 0; y <= 3; y++) v.set(x, y, z, 'wood', tone(whiteDim, x, y, z, 0.05));
    }
  }
  // Platform, red seat and backrest.
  paintBox(v, 0, 3, 4, 4, 0, 2, 'wood', (x, y, z) => tone(white, x, y, z, 0.05));
  for (let x = 0; x <= 3; x++) v.set(x, 5, 1, 'paint', tone(red, x, 5, 1, 0.05));
  for (const y of [5, 6]) {
    for (let z = 0; z <= 2; z++) v.set(0, y, z, 'wood', tone(white, 0, y, z, 0.05));
  }
  // Armrests.
  for (let x = 0; x <= 3; x++) {
    v.set(x, 5, 0, 'wood', tone(whiteDim, x, 5, 0, 0.05));
    v.set(x, 5, 2, 'wood', tone(whiteDim, x, 5, 2, 0.05));
  }
  // Ladder on the front side.
  for (const z of [0, 2]) {
    for (let y = 0; y <= 3; y++) v.set(4, y, z, 'wood', tone(whiteDim, 4, y, z, 0.05));
  }
  for (const y of [1, 2, 3]) v.set(4, y, 1, 'wood', tone(white, 4, y, 1, 0.05));
  // Red roof on four corner posts.
  for (const x of [0, 3]) {
    for (const z of [0, 2]) {
      for (let y = 6; y <= 6; y++) v.set(x, y, z, 'wood', tone(whiteDim, x, y, z, 0.05));
    }
  }
  paintBox(v, 0, 3, 7, 7, 0, 2, 'paint', (x, y, z) => tone(red, x, y, z, 0.05));
  return finalize('lifeguard-chair', 'Lifeguard Chair', 'object', 'A tall white lifeguard chair with a red seat, a ladder and a red roof.', 0.42, v.cells());
}

function campfire(): Blueprint {
  const v = new Vox();
  const stone = '#9a958b';
  const stoneDark = '#7a766e';
  // Ring of stones around an ash bed.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const edge = x === 0 || x === 4 || z === 0 || z === 2;
      if (edge) v.set(x, 0, z, 'concrete', tone((x + z) % 2 === 0 ? stone : stoneDark, x, 0, z, 0.07));
      else v.set(x, 0, z, 'dark', tone('#3a3632', x, 0, z, 0.05));
    }
  }
  // Crossed logs.
  for (let x = 1; x <= 3; x++) v.set(x, 1, 1, 'wood', tone('#7c4f2c', x, 1, 1, 0.07));
  v.set(2, 1, 0, 'wood', tone('#67452b', 2, 1, 0, 0.06));
  v.set(2, 1, 2, 'wood', tone('#67452b', 2, 1, 2, 0.06));
  // Flames.
  v.set(2, 2, 1, 'paint', tone('#ec7c36', 2, 2, 1, 0.05));
  v.set(2, 3, 1, 'paint', tone('#f4b84b', 2, 3, 1, 0.05));
  v.set(2, 4, 1, 'paint', tone('#f7d774', 2, 4, 1, 0.05));
  return finalize('campfire', 'Campfire', 'object', 'A ring of stones around a small log fire with orange and yellow flames.', 0.36, v.cells());
}

function tent(): Blueprint {
  const v = new Vox();
  const canvas = '#e08a3c';
  const canvasLight = '#f1c27a';
  // A-frame ridge tent with striped canvas.
  for (let x = 0; x <= 4; x++) {
    const col = x % 2 === 0 ? canvas : canvasLight;
    for (let y = 0; y <= 2; y++) {
      v.set(x, y, 0, 'paint', tone(col, x, y, 0, 0.05));
      v.set(x, y, 2, 'paint', tone(col, x, y, 2, 0.05));
    }
    for (let y = 0; y <= 4; y++) v.set(x, y, 1, 'paint', tone(col, x, y, 1, 0.05));
  }
  // Dark doorway on the front and ridge poles.
  v.set(2, 0, 2, 'dark', tone(C.charcoal, 2, 0, 2, 0.05));
  v.set(2, 1, 2, 'dark', tone(C.charcoal, 2, 1, 2, 0.05));
  v.set(0, 5, 1, 'steel', tone(C.steelDark, 0, 5, 1, 0.05));
  v.set(4, 5, 1, 'steel', tone(C.steelDark, 4, 5, 1, 0.05));
  return finalize('tent', 'Tent', 'object', 'A striped orange ridge tent with a dark doorway and two steel poles.', 0.42, v.cells());
}

function campingChair(): Blueprint {
  const v = new Vox();
  const frame = '#3c454c';
  const fabric = '#3f7c61';
  const fabricLight = '#5a9a7c';
  // Steel legs.
  for (const x of [0, 2]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'steel', tone(frame, x, 0, z, 0.05));
  }
  // Seat and backrest fabric.
  for (let x = 0; x <= 2; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 1, z, 'paint', tone((x + z) % 2 === 0 ? fabric : fabricLight, x, 1, z, 0.05));
    v.set(x, 2, 0, 'paint', tone(fabric, x, 2, 0, 0.05));
    v.set(x, 3, 0, 'paint', tone(fabricLight, x, 3, 0, 0.05));
  }
  // Armrests.
  for (let z = 0; z <= 2; z++) {
    v.set(0, 2, z, 'steel', tone(C.steel, 0, 2, z, 0.05));
    v.set(2, 2, z, 'steel', tone(C.steel, 2, 2, z, 0.05));
  }
  return finalize('camping-chair', 'Camping Chair', 'object', 'A folding camping chair with a green fabric seat, backrest and steel armrests.', 0.36, v.cells());
}

function birdhouse(): Blueprint {
  const v = new Vox();
  const wood = '#b98050';
  const woodDark = '#8a5a36';
  const roof = '#b75c3d';
  // Tall post.
  for (let y = 0; y <= 3; y++) v.set(1, y, 1, 'wood', tone(woodDark, 1, y, 1, 0.06));
  // Little house box.
  paintBox(v, 0, 2, 4, 6, 0, 2, 'wood', (x, y, z) => tone((x + y + z) % 2 === 0 ? wood : '#c9925f', x, y, z, 0.06));
  // Round doorway and perch.
  v.set(1, 5, 2, 'dark', tone(C.charcoal, 1, 5, 2, 0.05));
  v.set(1, 4, 3, 'wood', tone(woodDark, 1, 4, 3, 0.05));
  // Pitched roof.
  paintBox(v, 0, 2, 7, 7, 0, 2, 'paint', (x, y, z) => tone(roof, x, y, z, 0.06));
  v.set(1, 8, 1, 'paint', tone('#8f4630', 1, 8, 1, 0.05));
  return finalize('birdhouse', 'Birdhouse', 'object', 'A wooden birdhouse on a tall post with a dark doorway, a perch and a red roof.', 0.34, v.cells());
}

export function objectsExtra2(): Blueprint[] {
  return [
    swingSet(),
    slide(),
    seesaw(),
    sandbox(),
    birdBath(),
    flowerPot(),
    hedge(),
    shrub(),
    iceCreamCart(),
    coffeeCart(),
    hotDogStand(),
    fruitStand(),
    bookStall(),
    umbrellaTable(),
    deckChair(),
    surfboardRack(),
    kayak(),
    rowBoat(),
    dinghy(),
    beachUmbrella(),
    lifeguardChair(),
    campfire(),
    tent(),
    campingChair(),
    birdhouse(),
  ];
}

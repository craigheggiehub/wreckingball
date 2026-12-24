import { Vox, finalize, tone, paintBox, type Blueprint } from './blueprints';
import { tagged } from './tags';

/* ------------------------------------------------------------------ */
/* Block-built animals                                                 */
/* ------------------------------------------------------------------ */

/** Solid coloured box with per-cell tone variation. */
function fill(
  v: Vox,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  color: string,
  amount = 0.05,
): void {
  paintBox(v, x0, x1, y0, y1, z0, z1, 'paint', (x, y, z) => tone(color, x, y, z, amount));
}

function eyes(v: Vox, xs: number[], y: number, z: number, color = '#1c2025'): void {
  for (const x of xs) v.set(x, y, z, 'rubber', color);
}

function dog(): Blueprint {
  const v = new Vox();
  const fur = '#b07a45';
  const furDark = '#8a5a2d';
  const cream = '#f0dcb8';
  // Four legs.
  for (const x of [2, 3, 7, 8]) {
    for (let y = 0; y <= 3; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y === 0 ? furDark : fur, x, y, z, 0.05));
    }
  }
  // Body with a cream chest.
  fill(v, 1, 9, 4, 8, 1, 3, fur);
  fill(v, 2, 8, 4, 5, 3, 3, cream);
  // Head, muzzle, nose and floppy ears.
  fill(v, 3, 7, 8, 12, 1, 4, fur);
  fill(v, 4, 6, 8, 9, 4, 5, cream);
  v.set(5, 9, 5, 'rubber', '#221c18');
  eyes(v, [4, 6], 11, 4);
  for (const x of [2, 3, 7, 8]) {
    for (let y = 9; y <= 12; y++) v.set(x, y, 2, 'paint', tone(furDark, x, y, 2, 0.05));
  }
  // Upturned tail.
  for (let y = 9; y <= 11; y++) {
    v.set(9, y, 0, 'paint', tone(fur, 9, y, 0, 0.05));
    v.set(10, y, 0, 'paint', tone(y === 11 ? cream : fur, 10, y, 0, 0.05));
  }
  return tagged(
    finalize('dog', 'Dog', 'object', 'A friendly brown dog with floppy ears, a cream chest and an upturned tail.', 0.42, v.cells()),
    'animal',
  );
}

function cat(): Blueprint {
  const v = new Vox();
  const orange = '#e0903f';
  const cream = '#f5ead2';
  const pink = '#e88a9a';
  const dark = '#8a5220';
  // Sitting body with a white chest and front paws.
  fill(v, 2, 6, 0, 6, 1, 3, orange);
  fill(v, 3, 5, 1, 5, 3, 3, cream);
  fill(v, 2, 3, 0, 1, 3, 4, cream);
  fill(v, 5, 6, 0, 1, 3, 4, cream);
  // Head, ears and face.
  fill(v, 2, 6, 7, 10, 1, 4, orange);
  for (const [x, y] of [[2, 11], [3, 11], [2, 12], [5, 11], [6, 11], [6, 12]] as Array<[number, number]>) {
    v.set(x, y, 1, 'paint', tone(orange, x, y, 1, 0.05));
    v.set(x, y, 2, 'paint', tone(orange, x, y, 2, 0.05));
  }
  v.set(2, 11, 2, 'paint', pink);
  v.set(6, 11, 2, 'paint', pink);
  eyes(v, [3, 5], 9, 4, '#7ccf4a');
  v.set(4, 8, 4, 'rubber', pink);
  v.set(1, 8, 4, 'paint', cream);
  v.set(7, 8, 4, 'paint', cream);
  // Curled tail.
  for (let y = 0; y <= 3; y++) {
    v.set(7, y, 1, 'paint', tone(orange, 7, y, 1, 0.05));
    v.set(7, y, 0, 'paint', tone(y === 3 ? dark : orange, 7, y, 0, 0.05));
  }
  return tagged(
    finalize('cat', 'Cat', 'object', 'A sitting orange tabby cat with a white chest, pointed ears and green eyes.', 0.42, v.cells()),
    'animal',
  );
}

function rabbit(): Blueprint {
  const v = new Vox();
  const fur = '#b9a28c';
  const cream = '#f3e8d8';
  const pink = '#e9aab5';
  // Body, chest and feet.
  fill(v, 1, 5, 0, 5, 1, 3, fur);
  fill(v, 2, 4, 1, 3, 3, 3, cream);
  fill(v, 1, 2, 0, 0, 3, 4, fur);
  fill(v, 4, 5, 0, 0, 3, 4, fur);
  // Head and face.
  fill(v, 1, 5, 6, 9, 1, 4, fur);
  eyes(v, [2, 4], 8, 4);
  v.set(3, 7, 4, 'rubber', pink);
  fill(v, 2, 4, 6, 6, 4, 4, cream);
  // Long ears with pink inners.
  for (let y = 10; y <= 13; y++) {
    for (const x of [1, 2, 4, 5]) v.set(x, y, 1, 'paint', tone(fur, x, y, 1, 0.05));
    v.set(2, y, 2, 'paint', pink);
    v.set(4, y, 2, 'paint', pink);
  }
  // Fluffy tail.
  v.set(6, 1, 0, 'paint', tone(cream, 6, 1, 0, 0.04));
  v.set(6, 2, 0, 'paint', tone(cream, 6, 2, 0, 0.04));
  return tagged(
    finalize('rabbit', 'Rabbit', 'object', 'A grey-brown rabbit with long pink-lined ears, a cream chest and a fluffy tail.', 0.4, v.cells()),
    'animal',
  );
}

function elephant(): Blueprint {
  const v = new Vox();
  const grey = '#8e979e';
  const greyDark = '#747e86';
  const ivory = '#f5efe0';
  // Body and legs.
  fill(v, 3, 9, 4, 10, 1, 4, grey);
  for (const x of [3, 4, 8, 9]) {
    for (let y = 0; y <= 3; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y === 0 ? greyDark : grey, x, y, z, 0.05));
    }
  }
  // Head and big ears.
  fill(v, 2, 10, 7, 13, 2, 6, grey);
  for (const x of [0, 1, 11, 12]) {
    for (let y = 7; y <= 11; y++) {
      for (let z = 2; z <= 4; z++) v.set(x, y, z, 'paint', tone(greyDark, x, y, z, 0.05));
    }
  }
  // Trunk curling down and forward.
  fill(v, 5, 7, 4, 8, 5, 6, grey);
  fill(v, 5, 7, 2, 3, 6, 7, grey);
  fill(v, 5, 6, 1, 1, 6, 7, grey);
  // Tusks and eyes.
  for (const x of [4, 8]) {
    v.set(x, 6, 6, 'paint', ivory);
    v.set(x, 7, 6, 'paint', ivory);
    v.set(x, 6, 7, 'paint', ivory);
  }
  eyes(v, [4, 8], 11, 6);
  // Tail.
  for (let y = 6; y <= 8; y++) v.set(10, y, 1, 'paint', tone(greyDark, 10, y, 1, 0.05));
  return tagged(
    finalize('elephant', 'Elephant', 'object', 'A grey elephant with wide ears, ivory tusks and a long curling trunk.', 0.4, v.cells()),
    'animal',
  );
}

function giraffe(): Blueprint {
  const v = new Vox();
  const yellow = '#e5b23c';
  const brown = '#9a6427';
  const dark = '#3a2a18';
  // Long legs with dark hooves.
  for (const x of [2, 3, 5, 6]) {
    for (let y = 0; y <= 8; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y === 0 ? dark : yellow, x, y, z, 0.05));
    }
  }
  for (const [x, y] of [[2, 6], [5, 7], [6, 4], [3, 3], [2, 4], [6, 6]] as Array<[number, number]>) {
    v.set(x, y, 3, 'paint', brown);
  }
  // Body and neck with brown patches.
  fill(v, 1, 7, 9, 12, 1, 4, yellow);
  for (const [x, y] of [[2, 11], [4, 10], [6, 11], [3, 12], [5, 12]] as Array<[number, number]>) {
    v.set(x, y, 4, 'paint', brown);
  }
  fill(v, 3, 5, 13, 21, 1, 3, yellow);
  for (const [x, y] of [[3, 15], [4, 17], [5, 19], [3, 20], [5, 14], [4, 21]] as Array<[number, number]>) {
    v.set(x, y, 3, 'paint', brown);
  }
  // Dark mane down the back of the neck.
  for (let y = 13; y <= 21; y++) {
    for (const x of [3, 4, 5]) v.set(x, y, 0, 'paint', tone(dark, x, y, 0, 0.05));
  }
  // Head, horns, ears and face.
  fill(v, 2, 6, 22, 24, 1, 4, yellow);
  fill(v, 3, 5, 22, 22, 4, 4, '#f2dfa8');
  v.set(3, 25, 2, 'paint', yellow);
  v.set(3, 26, 2, 'paint', dark);
  v.set(5, 25, 2, 'paint', yellow);
  v.set(5, 26, 2, 'paint', dark);
  v.set(1, 23, 2, 'paint', yellow);
  v.set(7, 23, 2, 'paint', yellow);
  eyes(v, [3, 5], 23, 4);
  // Tail with a dark tuft.
  for (let y = 10; y <= 12; y++) v.set(8, y, 1, 'paint', tone(yellow, 8, y, 1, 0.05));
  v.set(8, 9, 1, 'paint', dark);
  return tagged(
    finalize('giraffe', 'Giraffe', 'object', 'A tall yellow giraffe with brown patches, a long neck and two small horns.', 0.36, v.cells()),
    'animal',
  );
}

function lion(): Blueprint {
  const v = new Vox();
  const gold = '#dba648';
  const mane = '#7c4a1e';
  const cream = '#f3e3c4';
  const dark = '#3d2a1c';
  // Body and legs.
  fill(v, 2, 8, 3, 8, 1, 3, gold);
  fill(v, 3, 7, 3, 5, 3, 3, cream);
  for (const x of [2, 3, 7, 8]) {
    for (let y = 0; y <= 2; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y === 0 ? dark : gold, x, y, z, 0.05));
    }
  }
  // Head.
  fill(v, 3, 7, 8, 12, 2, 5, gold);
  // Full mane around the head.
  fill(v, 1, 9, 6, 13, 1, 1, mane);
  for (const x of [1, 2, 8, 9]) {
    for (let y = 7; y <= 12; y++) {
      for (let z = 2; z <= 4; z++) v.set(x, y, z, 'paint', tone(mane, x, y, z, 0.06));
    }
  }
  fill(v, 2, 8, 13, 13, 2, 4, mane);
  fill(v, 2, 8, 12, 12, 5, 5, mane);
  for (const x of [2, 8]) {
    for (let y = 8; y <= 12; y++) v.set(x, y, 5, 'paint', tone(mane, x, y, 5, 0.06));
  }
  // Muzzle, nose and eyes.
  fill(v, 4, 6, 8, 9, 5, 5, cream);
  v.set(5, 9, 5, 'rubber', dark);
  eyes(v, [4, 6], 10, 5);
  // Tail with a dark tuft.
  for (let y = 8; y <= 10; y++) v.set(9, y, 0, 'paint', tone(gold, 9, y, 0, 0.05));
  v.set(10, 10, 0, 'paint', mane);
  v.set(10, 11, 0, 'paint', mane);
  return tagged(
    finalize('lion', 'Lion', 'object', 'A golden lion with a thick dark mane, cream muzzle and a tufted tail.', 0.42, v.cells()),
    'animal',
  );
}

function panda(): Blueprint {
  const v = new Vox();
  const white = '#f2f2ee';
  const black = '#25292e';
  // White body with black legs and arms.
  fill(v, 2, 6, 0, 7, 1, 4, white);
  for (const x of [2, 3, 5, 6]) {
    for (let y = 0; y <= 2; y++) {
      for (let z = 1; z <= 4; z++) v.set(x, y, z, 'paint', tone(black, x, y, z, 0.06));
    }
  }
  for (const x of [1, 2, 6, 7]) {
    for (let y = 3; y <= 6; y++) {
      for (let z = 1; z <= 4; z++) v.set(x, y, z, 'paint', tone(black, x, y, z, 0.06));
    }
  }
  // Head and black ears.
  fill(v, 1, 7, 8, 12, 1, 4, white);
  for (const x of [1, 2, 6, 7]) {
    v.set(x, 13, 1, 'paint', black);
    v.set(x, 13, 2, 'paint', black);
  }
  v.set(2, 14, 1, 'paint', black);
  v.set(6, 14, 1, 'paint', black);
  // Black eye patches with bright eyes, and a black nose.
  for (const x of [2, 3, 5, 6]) {
    for (let y = 10; y <= 11; y++) v.set(x, y, 4, 'paint', tone(black, x, y, 4, 0.05));
  }
  v.set(3, 10, 4, 'paint', white);
  v.set(5, 10, 4, 'paint', white);
  v.set(4, 9, 4, 'rubber', black);
  return tagged(
    finalize('panda', 'Panda', 'object', 'A round black-and-white panda with black eye patches and small round ears.', 0.42, v.cells()),
    'animal',
  );
}

function penguin(): Blueprint {
  const v = new Vox();
  const black = '#262d36';
  const white = '#f3f1ea';
  const orange = '#e88a2c';
  // Body with a white belly.
  fill(v, 1, 5, 0, 8, 1, 4, black);
  fill(v, 2, 4, 1, 7, 4, 4, white);
  // Flippers.
  for (const x of [0, 6]) {
    for (let y = 3; y <= 6; y++) {
      for (let z = 2; z <= 3; z++) v.set(x, y, z, 'paint', tone(black, x, y, z, 0.05));
    }
  }
  // Head with a white face patch.
  fill(v, 1, 5, 8, 11, 1, 4, black);
  fill(v, 2, 4, 9, 10, 4, 4, white);
  eyes(v, [2, 4], 10, 4);
  // Orange beak and webbed feet.
  for (const y of [8, 9]) v.set(3, y, 5, 'paint', tone(orange, 3, y, 5, 0.05));
  for (const x of [1, 2, 4, 5]) {
    for (let z = 3; z <= 5; z++) v.set(x, 0, z, 'paint', tone(orange, x, 0, z, 0.05));
  }
  return tagged(
    finalize('penguin', 'Penguin', 'object', 'A black-and-white penguin with a white belly, orange beak and orange feet.', 0.42, v.cells()),
    'animal',
  );
}

function kangaroo(): Blueprint {
  const v = new Vox();
  const fur = '#b17a45';
  const cream = '#efd9b8';
  const pink = '#d99a9a';
  const dark = '#6b4522';
  // Long feet and strong hind legs.
  fill(v, 1, 4, 0, 0, 2, 5, fur);
  fill(v, 6, 9, 0, 0, 2, 5, fur);
  fill(v, 2, 3, 1, 5, 1, 3, fur);
  fill(v, 7, 8, 1, 5, 1, 3, fur);
  v.set(4, 0, 5, 'paint', dark);
  v.set(6, 0, 5, 'paint', dark);
  // Upright body with a cream belly.
  fill(v, 4, 6, 3, 11, 1, 4, fur);
  fill(v, 4, 6, 4, 9, 4, 4, cream);
  // Small arms and paws.
  fill(v, 2, 3, 7, 9, 3, 4, fur);
  fill(v, 7, 8, 7, 9, 3, 4, fur);
  v.set(3, 6, 4, 'paint', dark);
  v.set(7, 6, 4, 'paint', dark);
  // Head, long ears and muzzle.
  fill(v, 3, 7, 12, 15, 1, 4, fur);
  for (const x of [3, 4, 6, 7]) {
    for (let y = 16; y <= 18; y++) v.set(x, y, 1, 'paint', tone(fur, x, y, 1, 0.05));
    v.set(x, 17, 1, 'paint', tone(fur, x, 17, 1, 0.05));
  }
  for (let y = 16; y <= 18; y++) {
    v.set(4, y, 2, 'paint', pink);
    v.set(6, y, 2, 'paint', pink);
  }
  fill(v, 4, 6, 12, 13, 4, 4, cream);
  v.set(5, 13, 5, 'rubber', dark);
  eyes(v, [4, 6], 14, 4);
  // Thick tail sweeping behind.
  fill(v, 0, 3, 0, 1, 0, 1, fur);
  fill(v, 2, 3, 2, 3, 0, 1, fur);
  return tagged(
    finalize('kangaroo', 'Kangaroo', 'object', 'A brown kangaroo standing tall with long ears, big feet and a thick tail.', 0.4, v.cells()),
    'animal',
  );
}

function polarBear(): Blueprint {
  const v = new Vox();
  const white = '#eef1f2';
  const shade = '#cfdbe2';
  const dark = '#22262a';
  // Body, legs and tail.
  fill(v, 2, 10, 4, 8, 1, 4, white);
  fill(v, 3, 9, 4, 5, 4, 4, shade);
  for (const x of [2, 3, 9, 10]) {
    for (let y = 0; y <= 3; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y === 0 ? shade : white, x, y, z, 0.04));
    }
  }
  fill(v, 11, 11, 6, 7, 1, 2, white);
  // Head, ears, muzzle and nose.
  fill(v, 4, 8, 8, 12, 2, 5, white);
  for (const x of [4, 5, 7, 8]) {
    v.set(x, 13, 2, 'paint', white);
    v.set(x, 13, 3, 'paint', white);
  }
  fill(v, 5, 7, 8, 9, 5, 6, white);
  v.set(6, 9, 6, 'rubber', dark);
  eyes(v, [5, 7], 11, 5);
  return tagged(
    finalize('polar-bear', 'Polar Bear', 'object', 'A big white polar bear with small round ears and a black nose.', 0.4, v.cells()),
    'animal',
  );
}

function parrot(): Blueprint {
  const v = new Vox();
  const red = '#d83a30';
  const blue = '#2f6fc4';
  const yellow = '#f3c53a';
  const white = '#f2efe6';
  // Body and chest.
  fill(v, 2, 4, 2, 8, 1, 3, red);
  fill(v, 3, 3, 3, 6, 3, 3, '#e6632e');
  // Wings with yellow tips.
  for (const x of [1, 5]) {
    for (let y = 3; y <= 7; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(blue, x, y, z, 0.05));
    }
    v.set(x, 2, 2, 'paint', yellow);
    v.set(x, 3, 3, 'paint', yellow);
  }
  // Head, cheeks and eyes.
  fill(v, 1, 5, 9, 12, 1, 4, red);
  v.set(3, 13, 2, 'paint', red);
  v.set(1, 10, 4, 'paint', white);
  v.set(5, 10, 4, 'paint', white);
  eyes(v, [2, 4], 10, 4);
  // Hooked yellow beak.
  for (const y of [8, 9, 10]) v.set(3, y, 5, 'paint', tone(yellow, 3, y, 5, 0.05));
  v.set(3, 8, 4, 'paint', yellow);
  // Long blue and red tail and dark feet.
  for (let y = 0; y <= 2; y++) {
    v.set(3, y, 0, 'paint', tone(blue, 3, y, 0, 0.05));
    v.set(4, y, 0, 'paint', tone(red, 4, y, 0, 0.05));
  }
  v.set(3, 1, 2, 'rubber', '#2a2a2a');
  return tagged(
    finalize('parrot', 'Parrot', 'object', 'A bright red parrot with blue wings, a hooked yellow beak and a long tail.', 0.4, v.cells()),
    'animal',
  );
}

function owl(): Blueprint {
  const v = new Vox();
  const brown = '#8a6a4a';
  const dark = '#5f462e';
  const cream = '#e8d7b8';
  const yellow = '#f2cd45';
  const orange = '#e8922e';
  // Round body with a speckled cream belly.
  fill(v, 1, 6, 0, 6, 1, 4, brown);
  for (let y = 1; y <= 5; y++) {
    for (let x = 2; x <= 5; x++) {
      v.set(x, y, 4, 'paint', tone((x + y) % 2 === 0 ? cream : dark, x, y, 4, 0.05));
    }
  }
  // Head and ear tufts.
  fill(v, 1, 6, 7, 10, 1, 4, brown);
  for (const x of [1, 6]) {
    v.set(x, 11, 2, 'paint', dark);
    v.set(x, 12, 2, 'paint', dark);
  }
  // Big yellow eyes with dark pupils and an orange beak.
  for (const y of [8, 9]) {
    for (const x of [1, 2, 5, 6]) v.set(x, y, 4, 'paint', yellow);
  }
  v.set(2, 8, 4, 'rubber', '#1c2025');
  v.set(5, 8, 4, 'rubber', '#1c2025');
  for (const x of [3, 4]) v.set(x, 7, 4, 'paint', orange);
  v.set(3, 7, 5, 'paint', orange);
  v.set(4, 7, 5, 'paint', orange);
  // Dark folded wings and orange feet.
  for (const x of [0, 7]) {
    for (let y = 2; y <= 6; y++) {
      for (let z = 2; z <= 3; z++) v.set(x, y, z, 'paint', tone(dark, x, y, z, 0.05));
    }
  }
  v.set(2, 0, 4, 'paint', orange);
  v.set(5, 0, 4, 'paint', orange);
  return tagged(
    finalize('owl', 'Owl', 'object', 'A brown owl with big yellow eyes, ear tufts and a speckled cream belly.', 0.4, v.cells()),
    'animal',
  );
}

function turtle(): Blueprint {
  const v = new Vox();
  const green = '#6fa24c';
  const shell = '#3f7a4e';
  const shellDark = '#2f5a3a';
  const plastron = '#d8bd6a';
  // Four legs.
  for (const x of [1, 2, 8, 9]) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(green, x, y, z, 0.05));
    }
  }
  // Flat underside and rim.
  fill(v, 1, 9, 2, 2, 0, 4, green);
  fill(v, 2, 8, 2, 2, 4, 4, plastron);
  // Domed shell with a dark block pattern.
  const dome: Array<[number, number, number, number]> = [
    [1, 9, 3, 4],
    [2, 8, 4, 3],
    [3, 7, 5, 3],
    [4, 6, 6, 2],
  ];
  for (const [x0, x1, y, half] of dome) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 2 - half; z <= 2 + half; z++) {
        const spot = (x + y + z) % 3 === 0;
        v.set(x, y, z, 'paint', tone(spot ? shellDark : shell, x, y, z, 0.06));
      }
    }
  }
  // Head out in front with eyes and a small tail.
  fill(v, 4, 6, 2, 4, 5, 6, green);
  eyes(v, [4, 6], 4, 6);
  v.set(5, 3, 6, 'paint', '#3d6b2d');
  v.set(10, 1, 0, 'paint', green);
  return tagged(
    finalize('turtle', 'Turtle', 'object', 'A green turtle with a domed dark-green shell, stubby legs and a small tail.', 0.4, v.cells()),
    'animal',
  );
}

function dinosaur(): Blueprint {
  const v = new Vox();
  const green = '#4c9a58';
  const dark = '#35743f';
  const belly = '#cddb8a';
  const white = '#f5f0dd';
  // Tail sweeping back.
  fill(v, 0, 1, 3, 4, 1, 2, green);
  fill(v, 2, 3, 3, 5, 1, 3, green);
  fill(v, 4, 5, 3, 6, 1, 3, green);
  // Body with a pale belly.
  fill(v, 4, 9, 4, 10, 1, 4, green);
  fill(v, 5, 8, 5, 9, 4, 4, belly);
  // Strong hind legs and clawed feet.
  for (const x of [4, 5, 6, 8, 9, 10]) {
    for (let y = 0; y <= 4; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(y <= 1 ? dark : green, x, y, z, 0.05));
    }
  }
  for (const x of [4, 5, 6, 8, 9, 10]) {
    v.set(x, 0, 4, 'paint', tone(dark, x, 0, 4, 0.05));
    v.set(x, 0, 5, 'paint', tone(dark, x, 0, 5, 0.05));
  }
  v.set(4, 0, 5, 'paint', white);
  v.set(6, 0, 5, 'paint', white);
  v.set(8, 0, 5, 'paint', white);
  v.set(10, 0, 5, 'paint', white);
  // Little arms on the chest.
  fill(v, 3, 4, 7, 8, 3, 4, dark);
  fill(v, 8, 9, 7, 8, 3, 4, dark);
  // Back spikes.
  for (const [x, y, z] of [[1, 5, 1], [3, 6, 1], [5, 11, 1], [7, 11, 1]] as Array<[number, number, number]>) {
    v.set(x, y, z, 'paint', dark);
  }
  // Neck and big head.
  fill(v, 5, 7, 10, 13, 2, 4, green);
  fill(v, 4, 8, 14, 18, 2, 5, green);
  // Snout with nostrils, eyes, lower jaw and teeth.
  fill(v, 5, 7, 15, 16, 5, 6, green);
  v.set(5, 16, 6, 'rubber', '#1c2025');
  v.set(7, 16, 6, 'rubber', '#1c2025');
  eyes(v, [4, 8], 17, 5, '#f2d24b');
  fill(v, 4, 8, 12, 13, 2, 4, dark);
  for (const x of [4, 6, 8]) v.set(x, 13, 5, 'paint', white);
  for (const x of [5, 7]) v.set(x, 13, 5, 'paint', '#253d2b');
  return tagged(
    finalize('dinosaur', 'Dinosaur', 'object', 'A green T-rex style dinosaur with a big toothy head, short arms and a long tail.', 0.4, v.cells()),
    'animal',
  );
}

function frog(): Blueprint {
  const v = new Vox();
  const green = '#5db34a';
  const greenDark = '#3f8a37';
  const cream = '#d9e38a';
  const white = '#f5f2e2';
  // Squat body with a pale throat.
  fill(v, 1, 7, 0, 4, 0, 4, green);
  fill(v, 2, 6, 0, 1, 4, 4, cream);
  // Folded back legs and front legs.
  for (const x of [0, 1, 7, 8]) {
    for (let y = 0; y <= 2; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(greenDark, x, y, z, 0.06));
    }
    v.set(x, 0, 4, 'paint', greenDark);
  }
  for (const x of [2, 3, 5, 6]) {
    v.set(x, 0, 5, 'paint', tone(green, x, 0, 5, 0.05));
    v.set(x, 1, 5, 'paint', tone(green, x, 1, 5, 0.05));
  }
  // Bulging eyes on top of the head.
  for (const x of [2, 3, 5, 6]) {
    for (let y = 5; y <= 6; y++) {
      for (let z = 1; z <= 3; z++) v.set(x, y, z, 'paint', tone(green, x, y, z, 0.05));
    }
  }
  v.set(2, 5, 3, 'paint', white);
  v.set(3, 5, 3, 'rubber', '#1c2025');
  v.set(6, 5, 3, 'paint', white);
  v.set(5, 5, 3, 'rubber', '#1c2025');
  // Wide smile line with upturned corners.
  for (const x of [3, 4, 5]) v.set(x, 2, 4, 'paint', greenDark);
  v.set(2, 3, 4, 'paint', greenDark);
  v.set(6, 3, 4, 'paint', greenDark);
  return tagged(
    finalize('frog', 'Frog', 'object', 'A squat green frog with bulging eyes on top and a wide smile.', 0.38, v.cells()),
    'animal',
  );
}

function monkey(): Blueprint {
  const v = new Vox();
  const brown = '#8a5a33';
  const tan = '#e3c199';
  const pink = '#d9a08f';
  const dark = '#4a2f1a';
  // Body and cream belly.
  fill(v, 2, 6, 0, 5, 1, 4, brown);
  fill(v, 3, 5, 1, 4, 4, 4, tan);
  // Feet.
  fill(v, 2, 3, 0, 1, 4, 5, brown);
  fill(v, 5, 6, 0, 1, 4, 5, brown);
  // Head, tan face, eyes and nose.
  fill(v, 1, 7, 6, 10, 1, 5, brown);
  fill(v, 2, 6, 6, 9, 5, 5, tan);
  eyes(v, [3, 5], 8, 5);
  v.set(4, 7, 5, 'rubber', dark);
  // Big round ears with pink inners.
  for (const x of [0, 8]) {
    for (let y = 8; y <= 9; y++) {
      v.set(x, y, 2, 'paint', tone(brown, x, y, 2, 0.05));
      v.set(x, y, 3, 'paint', pink);
    }
  }
  // Long arms with tan hands on the ground.
  for (const x of [0, 1, 7, 8]) {
    for (let y = 2; y <= 5; y++) {
      for (let z = 2; z <= 3; z++) v.set(x, y, z, 'paint', tone(brown, x, y, z, 0.05));
    }
  }
  for (const x of [0, 1, 7, 8]) {
    for (let z = 2; z <= 4; z++) {
      v.set(x, 0, z, 'paint', tone(tan, x, 0, z, 0.05));
      v.set(x, 1, z, 'paint', tone(tan, x, 1, z, 0.05));
    }
  }
  // Curled tail.
  for (let y = 0; y <= 3; y++) v.set(7, y, 0, 'paint', tone(brown, 7, y, 0, 0.05));
  for (let y = 3; y <= 5; y++) v.set(8, y, 0, 'paint', tone(brown, 8, y, 0, 0.05));
  v.set(8, 5, 1, 'paint', brown);
  return tagged(
    finalize('monkey', 'Monkey', 'object', 'A brown monkey with big round ears, a tan face, long arms and a curled tail.', 0.4, v.cells()),
    'animal',
  );
}

export function animalsExtra(): Blueprint[] {
  return [
    dog(),
    cat(),
    rabbit(),
    elephant(),
    giraffe(),
    lion(),
    panda(),
    penguin(),
    kangaroo(),
    polarBear(),
    parrot(),
    owl(),
    turtle(),
    dinosaur(),
    frog(),
    monkey(),
  ];
}

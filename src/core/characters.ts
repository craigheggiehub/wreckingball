import { C, Vox, finalize, tone, paintBox, type Blueprint, type MatKey } from './blueprints';
import { tagged } from './tags';

/* ------------------------------------------------------------------ */
/* Film-style character figures (public-domain legends and archetypes) */
/* ------------------------------------------------------------------ */

/** Fills a solid box with deterministic per-cell tone variation. */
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

/** Sets one cell with a small tone variation. */
function dot(v: Vox, x: number, y: number, z: number, mat: MatKey, color: string, amount = 0.04): void {
  v.set(x, y, z, mat, tone(color, x, y, z, amount));
}

const INK = '#22262a';
const SKIN = '#efc49a';
const SKIN_DARK = '#d9a878';

function sherlockHolmes(): Blueprint {
  const v = new Vox();
  const coat = '#8a6a4a';
  const coatDark = '#6e5238';
  const tweed = '#9a7a55';
  const trouser = '#4a4f55';
  const glass = '#b7dfe6';
  // Shoes and trousers.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', '#22262a');
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', '#22262a');
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', trouser);
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', trouser);
  // Coat with a flared skirt and tweed cape shoulders.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', coat);
  fill(v, -5, 5, 6, 9, 1, 3, 'paint', coatDark);
  fill(v, -5, 5, 13, 14, 1, 3, 'paint', tweed);
  dot(v, -2, 13, 3, 'paint', coatDark);
  dot(v, 2, 13, 3, 'paint', coatDark);
  dot(v, 0, 11, 3, 'paint', coatDark);
  dot(v, 0, 9, 3, 'paint', coatDark);
  // Arms and hands.
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', coat);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', coat);
  dot(v, -6, 7, 2, 'paint', SKIN);
  dot(v, 6, 7, 3, 'paint', SKIN);
  // Magnifying glass held up in front of the right hand.
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const r2 = dx * dx + dy * dy;
      if (r2 < 1) continue;
      if (r2 <= 5) dot(v, 7 + dx, 8 + dy, 4, 'steel', '#c2c9cf');
      if (r2 <= 2) dot(v, 7 + dx, 8 + dy, 4, 'glass', glass);
    }
  }
  for (let y = 3; y <= 5; y++) dot(v, 7, y, 4, 'wood', '#7a5533');
  // Head and face.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, 0, 18, 4, 'paint', SKIN_DARK);
  dot(v, -1, 17, 3, 'rubber', INK);
  dot(v, 0, 17, 3, 'rubber', INK);
  dot(v, 1, 17, 3, 'rubber', INK);
  // Tweed deerstalker cap with front and back brims and ear flaps.
  fill(v, -4, 4, 23, 24, 1, 3, 'paint', tweed);
  fill(v, -3, 3, 25, 25, 1, 3, 'paint', tweed);
  dot(v, 0, 26, 2, 'paint', coatDark);
  fill(v, -2, 2, 23, 23, 4, 4, 'paint', coatDark);
  fill(v, -2, 2, 23, 23, 0, 0, 'paint', coatDark);
  fill(v, -5, -5, 21, 23, 1, 3, 'paint', tweed);
  fill(v, 5, 5, 21, 23, 1, 3, 'paint', tweed);
  return tagged(
    finalize('sherlock-holmes', 'Sherlock Holmes', 'object', 'A detective in a tweed deerstalker cap and coat, holding a magnifying glass.', 0.42, v.cells()),
    'character',
  );
}

function dracula(): Blueprint {
  const v = new Vox();
  const skin = '#e8dccf';
  const hair = '#1b1d21';
  const cape = '#23262b';
  const lining = '#9c2b2b';
  const shirt = '#f2ede2';
  const suit = '#2b2f36';
  // Shoes and suit legs.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', '#14161a');
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', '#14161a');
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', suit);
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', suit);
  // Suit with a white shirt front and red cravat.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', suit);
  fill(v, -1, 1, 10, 14, 1, 3, 'paint', shirt);
  dot(v, 0, 13, 3, 'paint', lining);
  dot(v, 0, 14, 3, 'paint', lining);
  // Arms and pale hands.
  fill(v, -6, -5, 8, 12, 1, 3, 'paint', suit);
  fill(v, 5, 6, 8, 12, 1, 3, 'paint', suit);
  dot(v, -6, 7, 2, 'paint', skin);
  dot(v, 6, 7, 2, 'paint', skin);
  // Cape shoulders and long back panel.
  fill(v, -6, 6, 12, 14, 0, 3, 'paint', cape);
  fill(v, -6, 6, 3, 11, 0, 0, 'paint', cape);
  // Tall red-lined collar rising behind the head.
  fill(v, -6, -5, 20, 25, 0, 1, 'paint', cape);
  fill(v, 5, 6, 20, 25, 0, 1, 'paint', cape);
  fill(v, -4, 4, 23, 25, 0, 0, 'paint', cape);
  fill(v, -5, -4, 21, 25, 1, 1, 'paint', lining);
  fill(v, 4, 5, 21, 25, 1, 1, 'paint', lining);
  fill(v, -4, 4, 23, 24, 1, 1, 'paint', lining);
  // Head and slicked-back black hair with a widow's peak.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', skin);
  fill(v, -4, 4, 23, 24, 1, 3, 'paint', hair);
  fill(v, -4, -4, 19, 22, 1, 2, 'paint', hair);
  fill(v, 4, 4, 19, 22, 1, 2, 'paint', hair);
  dot(v, 0, 22, 3, 'paint', hair);
  dot(v, -3, 22, 3, 'paint', hair);
  dot(v, 3, 22, 3, 'paint', hair);
  // Face: narrowed eyes, nose, dark lips and white fangs.
  for (const x of [-2, 2]) {
    for (const y of [20, 21]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, -3, 22, 3, 'paint', hair);
  dot(v, 3, 22, 3, 'paint', hair);
  dot(v, 0, 19, 4, 'paint', '#d7c7b6');
  for (const x of [-1, 0, 1]) dot(v, x, 17, 3, 'rubber', '#7b1f1f');
  dot(v, -1, 16, 3, 'paint', '#f7f2e6');
  dot(v, 1, 16, 3, 'paint', '#f7f2e6');
  return tagged(
    finalize('dracula', 'Dracula', 'object', 'A pale count with slick black hair, a high-collared cape and sharp fangs.', 0.42, v.cells()),
    'character',
  );
}

function frankensteinMonster(): Blueprint {
  const v = new Vox();
  const skin = '#7fa860';
  const skinDark = '#6b8f4f';
  const hair = '#23262a';
  const jacket = '#3a3f45';
  const trouser = '#2e3237';
  const bolt = '#b9c0c5';
  // Big boots and legs.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', '#1c1f23');
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', '#1c1f23');
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', trouser);
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', trouser);
  // Wide torso in a dark jacket with a grey shirt front.
  fill(v, -5, 5, 7, 14, 1, 3, 'paint', jacket);
  fill(v, -1, 1, 11, 14, 3, 3, 'paint', '#596068');
  // Long arms and big green hands.
  fill(v, -7, -6, 8, 12, 1, 3, 'paint', jacket);
  fill(v, 6, 7, 8, 12, 1, 3, 'paint', jacket);
  fill(v, -7, -6, 6, 7, 1, 3, 'paint', skinDark);
  fill(v, 6, 7, 6, 7, 1, 3, 'paint', skinDark);
  // Neck and steel bolts.
  fill(v, -1, 1, 15, 15, 1, 3, 'paint', skinDark);
  for (const x of [-7, -6, 6, 7]) dot(v, x, 15, 2, 'steel', bolt);
  // Flat-topped head.
  fill(v, -5, 5, 16, 23, 1, 3, 'paint', skin);
  fill(v, -5, 5, 23, 24, 1, 3, 'paint', hair);
  // Heavy brows, eyes, nose and stitched mouth.
  for (const x of [-3, -2, 2, 3]) dot(v, x, 21, 3, 'rubber', hair);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, 0, 19, 4, 'paint', skinDark);
  dot(v, -2, 17, 3, 'rubber', INK);
  dot(v, 0, 17, 3, 'rubber', INK);
  dot(v, 2, 17, 3, 'rubber', INK);
  dot(v, 0, 18, 3, 'rubber', INK);
  return tagged(
    finalize('frankenstein-monster', "Frankenstein's Monster", 'object', 'A green-skinned giant with neck bolts, a flat head and a dark jacket.', 0.42, v.cells()),
    'character',
  );
}

function robinHood(): Blueprint {
  const v = new Vox();
  const green = '#2f7d4a';
  const greenDark = '#25633b';
  const tan = '#c9a36b';
  const brown = '#6e4a2c';
  const boot = '#4a3220';
  const feather = '#d94a3a';
  const bow = '#9a6a3f';
  // Boots and tan breeches.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', boot);
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', boot);
  fill(v, -4, -1, 2, 5, 1, 3, 'paint', tan);
  fill(v, 1, 4, 2, 5, 1, 3, 'paint', tan);
  // Green tunic with a flared hem, dark collar and belt.
  fill(v, -4, 4, 6, 14, 1, 3, 'paint', green);
  fill(v, -5, 5, 6, 9, 1, 3, 'paint', green);
  fill(v, -5, 5, 13, 14, 1, 3, 'paint', greenDark);
  fill(v, -4, 4, 8, 8, 1, 3, 'paint', brown);
  dot(v, 0, 8, 3, 'paint', C.gold);
  // Arms and hands.
  fill(v, -6, -5, 8, 12, 1, 3, 'paint', greenDark);
  fill(v, 5, 6, 8, 12, 1, 3, 'paint', greenDark);
  dot(v, -6, 7, 2, 'paint', SKIN);
  dot(v, 6, 9, 2, 'paint', SKIN);
  // Head and face.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, 0, 18, 4, 'paint', SKIN_DARK);
  dot(v, -1, 17, 3, 'paint', '#8a5a3a');
  dot(v, 0, 17, 3, 'paint', '#8a5a3a');
  dot(v, 1, 17, 3, 'paint', '#8a5a3a');
  // Green cap with a red feather.
  fill(v, -5, 5, 23, 23, 1, 3, 'paint', green);
  fill(v, -4, 4, 24, 24, 1, 3, 'paint', greenDark);
  dot(v, 0, 25, 2, 'paint', greenDark);
  dot(v, 4, 24, 2, 'paint', feather);
  dot(v, 5, 25, 2, 'paint', feather);
  dot(v, 5, 26, 2, 'paint', feather);
  dot(v, 6, 27, 2, 'paint', feather);
  // Tall wooden bow with a pale string.
  for (let y = 5; y <= 15; y++) {
    const bx = y === 5 || y === 6 || y === 14 || y === 15 ? 8 : 9;
    dot(v, bx, y, 3, 'wood', bow);
    dot(v, 7, y, 3, 'paint', '#d9d4c8', 0.02);
  }
  return tagged(
    finalize('robin-hood', 'Robin Hood', 'object', 'An outlaw in a green feathered cap and tunic, holding a tall wooden bow.', 0.42, v.cells()),
    'character',
  );
}

function captainHook(): Blueprint {
  const v = new Vox();
  const coat = '#b3312e';
  const gold = '#f0c04a';
  const dark = '#1b1d21';
  const white = '#f2ede2';
  const steel = '#c2c9cf';
  // Black boots and white breeches.
  fill(v, -4, -1, 0, 2, 1, 4, 'rubber', '#1c1f23');
  fill(v, 1, 4, 0, 2, 1, 4, 'rubber', '#1c1f23');
  fill(v, -4, -1, 3, 6, 1, 3, 'paint', white);
  fill(v, 1, 4, 3, 6, 1, 3, 'paint', white);
  // Red coat with gold buttons, gold epaulettes and a white cravat.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', coat);
  fill(v, -5, 5, 7, 9, 1, 3, 'paint', coat);
  for (const y of [10, 12]) {
    dot(v, -1, y, 3, 'paint', gold);
    dot(v, 1, y, 3, 'paint', gold);
  }
  dot(v, 0, 13, 3, 'paint', white);
  dot(v, 0, 14, 3, 'paint', white);
  dot(v, -5, 14, 2, 'paint', gold);
  dot(v, 5, 14, 2, 'paint', gold);
  // Arms: right hand, left steel hook.
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', coat);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', coat);
  dot(v, 6, 7, 2, 'paint', SKIN);
  dot(v, -6, 8, 3, 'steel', steel);
  dot(v, -6, 7, 3, 'steel', steel);
  dot(v, -7, 6, 3, 'steel', steel);
  dot(v, -8, 6, 3, 'steel', steel);
  dot(v, -8, 7, 3, 'steel', steel);
  // Head, moustache and black curls.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, 0, 19, 4, 'paint', SKIN_DARK);
  for (const x of [-2, -1, 1, 2]) dot(v, x, 17, 3, 'rubber', dark);
  fill(v, -5, -4, 17, 22, 0, 2, 'paint', dark);
  fill(v, 4, 5, 17, 22, 0, 2, 'paint', dark);
  fill(v, -4, 4, 18, 22, 0, 0, 'paint', dark);
  fill(v, -5, -5, 15, 16, 1, 2, 'paint', dark);
  fill(v, 5, 5, 15, 16, 1, 2, 'paint', dark);
  // Big black tricorn hat with gold trim.
  fill(v, -6, 6, 23, 23, 1, 3, 'paint', dark);
  fill(v, -3, 3, 24, 25, 1, 3, 'paint', dark);
  dot(v, -5, 24, 2, 'paint', dark);
  dot(v, 5, 24, 2, 'paint', dark);
  dot(v, -6, 24, 2, 'paint', dark);
  dot(v, 6, 24, 2, 'paint', dark);
  fill(v, -5, 5, 23, 23, 3, 3, 'paint', gold);
  dot(v, 0, 25, 3, 'paint', gold);
  return tagged(
    finalize('captain-hook', 'Captain Hook', 'object', 'A red-coated captain in a big black hat, with a steel hook for a hand.', 0.42, v.cells()),
    'character',
  );
}

function merlin(): Blueprint {
  const v = new Vox();
  const blue = '#2f5fa8';
  const blueDark = '#234a85';
  const white = '#f2efe6';
  const gold = '#f4c72e';
  // Shoes peeking out under the long robe.
  fill(v, -3, -1, 0, 0, 1, 4, 'rubber', '#3a2c20');
  fill(v, 1, 3, 0, 0, 1, 4, 'rubber', '#3a2c20');
  // Long flared robe with gold stars and a rope belt.
  fill(v, -6, 6, 1, 6, 1, 3, 'paint', blue);
  fill(v, -5, 5, 7, 9, 1, 3, 'paint', blue);
  fill(v, -5, 5, 10, 10, 1, 3, 'paint', '#c9a36b');
  fill(v, -4, 4, 11, 14, 1, 3, 'paint', blue);
  dot(v, -2, 8, 3, 'paint', gold);
  dot(v, 2, 5, 3, 'paint', gold);
  dot(v, -4, 3, 3, 'paint', gold);
  dot(v, 3, 9, 3, 'paint', gold);
  // Wide sleeves and hands.
  fill(v, -7, -5, 8, 13, 1, 3, 'paint', blueDark);
  fill(v, 5, 7, 8, 13, 1, 3, 'paint', blueDark);
  dot(v, -7, 7, 2, 'paint', SKIN);
  dot(v, 7, 8, 2, 'paint', SKIN);
  // Head, eyes, nose, white hair and a long beard.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [20, 21]) dot(v, x, y, 3, 'rubber', INK);
  }
  fill(v, -5, -5, 18, 22, 1, 2, 'paint', white);
  fill(v, 5, 5, 18, 22, 1, 2, 'paint', white);
  for (const x of [-3, -2, 2, 3]) dot(v, x, 22, 3, 'paint', white);
  dot(v, 0, 20, 4, 'paint', SKIN);
  fill(v, -3, 3, 15, 18, 1, 3, 'paint', white);
  fill(v, -2, 2, 13, 14, 1, 3, 'paint', white);
  dot(v, 0, 12, 2, 'paint', white);
  for (const x of [-2, -1, 1, 2]) dot(v, x, 19, 4, 'paint', white);
  // Pointed blue hat with a gold star at the tip.
  fill(v, -5, 5, 23, 24, 1, 3, 'paint', blueDark);
  fill(v, -4, 4, 25, 25, 1, 3, 'paint', blueDark);
  fill(v, -3, 3, 26, 26, 1, 3, 'paint', blueDark);
  fill(v, -2, 2, 27, 27, 1, 3, 'paint', blueDark);
  fill(v, -1, 1, 28, 28, 1, 3, 'paint', blueDark);
  dot(v, 0, 25, 3, 'paint', gold);
  // Tall wooden staff with a blue glass gem.
  for (let y = 2; y <= 25; y++) dot(v, 8, y, 3, 'wood', '#7a5533');
  dot(v, 8, 26, 3, 'glass', '#8fdcff');
  return tagged(
    finalize('merlin', 'Merlin', 'object', 'A wizard in a pointed blue hat and robe, with a long white beard and staff.', 0.42, v.cells()),
    'character',
  );
}

function superHero(): Blueprint {
  const v = new Vox();
  const blue = '#2456b0';
  const blueDark = '#1b438c';
  const red = '#c8322d';
  const yellow = '#f4c72e';
  const white = '#f2efe6';
  const hair = '#3a2a1e';
  // Red boots and blue legs.
  fill(v, -4, -1, 0, 2, 1, 4, 'rubber', red);
  fill(v, 1, 4, 0, 2, 1, 4, 'rubber', red);
  fill(v, -4, -1, 3, 6, 1, 3, 'paint', blue);
  fill(v, 1, 4, 3, 6, 1, 3, 'paint', blue);
  // Blue suit, yellow belt and a yellow shield emblem on the chest.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', blue);
  fill(v, -4, 4, 8, 8, 1, 3, 'paint', yellow);
  const emblem = ['.XXX.', 'XXXXX', '.XXX.', '..X..'];
  for (let r = 0; r < emblem.length; r++) {
    for (let c = 0; c < emblem[r].length; c++) {
      if (emblem[r][c] === 'X') dot(v, -2 + c, 13 - r, 3, 'paint', yellow);
    }
  }
  // Red cape over the shoulders and down the back.
  fill(v, -5, 5, 13, 14, 0, 3, 'paint', red);
  fill(v, -5, 5, 3, 12, 0, 0, 'paint', red);
  // Arms with red gloves.
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', blue);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', blue);
  fill(v, -6, -5, 7, 7, 1, 3, 'paint', red);
  fill(v, 5, 6, 7, 7, 1, 3, 'paint', red);
  // Head with hair, blue eye mask and a grin.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  fill(v, -4, 4, 23, 23, 1, 3, 'paint', hair);
  fill(v, -3, 3, 24, 24, 1, 3, 'paint', hair);
  fill(v, -4, 4, 19, 20, 3, 3, 'paint', blueDark);
  fill(v, -4, -4, 19, 20, 1, 2, 'paint', blueDark);
  fill(v, 4, 4, 19, 20, 1, 2, 'paint', blueDark);
  for (const x of [-2, 2]) fill(v, x, x, 19, 20, 3, 3, 'paint', white);
  dot(v, 0, 18, 4, 'paint', SKIN_DARK);
  dot(v, -1, 17, 3, 'paint', '#8a3a2a');
  dot(v, 0, 17, 3, 'paint', '#8a3a2a');
  dot(v, 1, 17, 3, 'paint', '#8a3a2a');
  return tagged(
    finalize('superhero', 'Super Hero', 'object', 'A hero in a blue suit with a red cape, yellow belt and blue eye mask.', 0.42, v.cells()),
    'character',
  );
}

function spaceRanger(): Blueprint {
  const v = new Vox();
  const white = '#f2f3f0';
  const shade = '#d9dde0';
  const green = '#3f9c6a';
  const greenDark = '#2f7a52';
  const visor = '#1d3b47';
  const panel = '#2b3036';
  const boot = '#8a939a';
  // Grey boots, white legs and green knee bands.
  fill(v, -4, -1, 0, 2, 1, 4, 'rubber', boot);
  fill(v, 1, 4, 0, 2, 1, 4, 'rubber', boot);
  fill(v, -4, -1, 3, 6, 1, 3, 'paint', white);
  fill(v, 1, 4, 3, 6, 1, 3, 'paint', white);
  fill(v, -4, -1, 5, 5, 1, 3, 'paint', green);
  fill(v, 1, 4, 5, 5, 1, 3, 'paint', green);
  // White suit, green belt and collar, dark chest panel with coloured buttons.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', white);
  fill(v, -4, 4, 8, 8, 1, 3, 'paint', green);
  fill(v, -2, 2, 10, 13, 3, 3, 'paint', panel);
  dot(v, -1, 12, 3, 'paint', '#d9433a');
  dot(v, 0, 12, 3, 'paint', '#f2a83a');
  dot(v, 1, 12, 3, 'paint', '#5fd0e0');
  dot(v, -1, 11, 3, 'paint', white);
  dot(v, 1, 11, 3, 'paint', green);
  fill(v, -5, 5, 13, 14, 1, 3, 'paint', green);
  // Backpack, arms with green bands and grey gloves.
  fill(v, -3, 3, 8, 13, 0, 0, 'paint', shade);
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', white);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', white);
  fill(v, -6, -5, 9, 9, 1, 3, 'paint', green);
  fill(v, 5, 6, 9, 9, 1, 3, 'paint', green);
  fill(v, -6, -5, 7, 7, 1, 3, 'paint', boot);
  fill(v, 5, 6, 7, 7, 1, 3, 'paint', boot);
  // Big white helmet with a green crown stripe and dark glass visor.
  fill(v, -5, 5, 16, 23, 1, 3, 'paint', white);
  fill(v, -4, 4, 24, 24, 1, 3, 'paint', white);
  fill(v, -1, 1, 24, 24, 1, 3, 'paint', green);
  fill(v, -2, 2, 15, 15, 1, 3, 'paint', greenDark);
  fill(v, -3, 3, 19, 22, 3, 3, 'glass', visor);
  dot(v, -2, 21, 3, 'glass', '#8fcbd3');
  dot(v, 2, 19, 3, 'glass', '#8fcbd3');
  return tagged(
    finalize('space-ranger', 'Space Ranger', 'object', 'A space ranger in a white suit and green trim, with a dark visor helmet.', 0.42, v.cells()),
    'character',
  );
}

function cowboy(): Blueprint {
  const v = new Vox();
  const hat = '#8a623e';
  const hatDark = '#6e4c2e';
  const tan = '#c49a6c';
  const white = '#f2ede2';
  const scarf = '#c8322d';
  const jeans = '#3f5f86';
  const boot = '#5a3a22';
  const belt = '#3a2a1e';
  // Brown boots and blue jeans.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', boot);
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', boot);
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', jeans);
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', jeans);
  // Tan jacket with shirt strip and a dark belt with gold buckle.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', tan);
  fill(v, 0, 0, 10, 14, 3, 3, 'paint', white);
  fill(v, -4, 4, 8, 8, 1, 3, 'paint', belt);
  dot(v, 0, 8, 3, 'paint', C.gold);
  // Arms and hands.
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', tan);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', tan);
  dot(v, -6, 7, 2, 'paint', SKIN);
  dot(v, 6, 7, 2, 'paint', SKIN);
  // Red neckerchief around the neck and on the chest.
  fill(v, -2, 2, 14, 15, 1, 3, 'paint', scarf);
  for (const x of [-1, 0, 1]) dot(v, x, 13, 3, 'paint', scarf);
  // Head, eyes, moustache and nose.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  for (const x of [-1, 1]) dot(v, x, 18, 3, 'rubber', hatDark);
  dot(v, 0, 18, 3, 'paint', hatDark);
  dot(v, 0, 19, 4, 'paint', SKIN_DARK);
  dot(v, -1, 17, 3, 'paint', '#8a5a3a');
  dot(v, 0, 17, 3, 'paint', '#8a5a3a');
  dot(v, 1, 17, 3, 'paint', '#8a5a3a');
  // Wide-brim brown hat with a dark band.
  fill(v, -6, 6, 23, 23, 1, 4, 'paint', hat);
  fill(v, -3, 3, 24, 25, 1, 3, 'paint', hat);
  fill(v, -3, 3, 24, 24, 1, 3, 'paint', hatDark);
  return tagged(
    finalize('cowboy', 'Cowboy', 'object', 'A cowboy in a wide-brim brown hat, red neckerchief, tan jacket and boots.', 0.42, v.cells()),
    'character',
  );
}

function ninja(): Blueprint {
  const v = new Vox();
  const suit = '#24282e';
  const suitDark = '#1a1d22';
  const red = '#c8322d';
  const skin = '#e6b98f';
  const steel = '#c2c9cf';
  const wrap = '#7a2a26';
  // Dark boots and legs.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', suitDark);
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', suitDark);
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', suit);
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', suit);
  // Suit torso with a red sash, hanging tail and a diagonal strap.
  fill(v, -4, 4, 7, 14, 1, 3, 'paint', suit);
  fill(v, -4, 4, 9, 9, 1, 3, 'paint', red);
  fill(v, 3, 3, 6, 8, 3, 3, 'paint', red);
  dot(v, -2, 13, 3, 'paint', suitDark);
  dot(v, -1, 12, 3, 'paint', suitDark);
  dot(v, 0, 11, 3, 'paint', suitDark);
  dot(v, 1, 10, 3, 'paint', suitDark);
  // Arms and dark gloves.
  fill(v, -6, -5, 8, 13, 1, 3, 'paint', suit);
  fill(v, 5, 6, 8, 13, 1, 3, 'paint', suit);
  fill(v, -6, -5, 7, 7, 1, 3, 'paint', suitDark);
  fill(v, 5, 6, 7, 7, 1, 3, 'paint', suitDark);
  // Hooded head with an eye slit and a red headband with tails.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', suit);
  fill(v, -3, 3, 19, 20, 3, 3, 'paint', skin);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  fill(v, -4, 4, 21, 21, 1, 3, 'paint', red);
  fill(v, -6, -5, 18, 20, 0, 0, 'paint', red);
  // Sword on the back: steel blade, wrapped handle and pommel.
  for (let i = 0; i < 13; i++) {
    const y = 13 + i;
    const x = Math.round(-5 + i * 0.75);
    if (i < 9) dot(v, x, y, 0, 'steel', steel);
    else dot(v, x, y, 0, 'paint', wrap);
  }
  dot(v, 1, 22, 0, 'steel', '#f0c04a');
  dot(v, 3, 22, 0, 'steel', '#f0c04a');
  dot(v, 4, 26, 0, 'steel', steel);
  return tagged(
    finalize('ninja', 'Ninja', 'object', 'A ninja in a black hooded suit with a red sash and a sword on the back.', 0.42, v.cells()),
    'character',
  );
}

function pirate(): Blueprint {
  const v = new Vox();
  const bandana = '#c8322d';
  const navy = '#26354f';
  const white = '#f2ede2';
  const skin = '#d9a878';
  const beard = '#1b1d21';
  const brown = '#5a3a22';
  const belt = '#2e2018';
  const steel = '#c2c9cf';
  // Brown boots and dark trousers.
  fill(v, -4, -1, 0, 1, 1, 4, 'rubber', brown);
  fill(v, 1, 4, 0, 1, 1, 4, 'rubber', brown);
  fill(v, -4, -1, 2, 6, 1, 3, 'paint', '#3a3d44');
  fill(v, 1, 4, 2, 6, 1, 3, 'paint', '#3a3d44');
  // Striped shirt and belt with a gold buckle.
  for (let y = 7; y <= 14; y++) fill(v, -4, 4, y, y, 1, 3, 'paint', y % 2 === 0 ? navy : white);
  fill(v, -4, 4, 8, 8, 1, 3, 'paint', belt);
  dot(v, 0, 8, 3, 'paint', C.gold);
  // Striped arms and hands.
  for (let y = 8; y <= 13; y++) {
    const c = y % 2 === 0 ? navy : white;
    fill(v, -6, -5, y, y, 1, 3, 'paint', c);
    fill(v, 5, 6, y, y, 1, 3, 'paint', c);
  }
  dot(v, -6, 7, 2, 'paint', skin);
  dot(v, 6, 7, 2, 'paint', skin);
  // Cutlass with a gold guard in the right hand.
  for (let y = 8; y <= 17; y++) dot(v, 8, y, 3, 'steel', steel);
  dot(v, 7, 17, 3, 'steel', steel);
  dot(v, 7, 18, 3, 'steel', steel);
  for (const x of [7, 8, 9]) dot(v, x, 7, 3, 'paint', C.gold);
  dot(v, 8, 5, 3, 'paint', brown);
  dot(v, 8, 6, 3, 'paint', brown);
  // Head with eyepatch, strap and black beard.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', skin);
  fill(v, -3, 3, 16, 18, 3, 3, 'paint', beard);
  fill(v, -4, 4, 18, 18, 3, 3, 'paint', beard);
  dot(v, -3, 19, 3, 'rubber', INK);
  dot(v, -2, 19, 3, 'rubber', INK);
  dot(v, -3, 20, 3, 'rubber', INK);
  dot(v, -2, 20, 3, 'rubber', INK);
  for (const x of [-4, -3, 3, 4]) dot(v, x, 21, 3, 'rubber', INK);
  for (const y of [19, 20]) dot(v, 2, y, 3, 'rubber', INK);
  dot(v, 0, 19, 4, 'paint', '#b88a5a');
  dot(v, 0, 17, 3, 'paint', '#7b2a26');
  dot(v, -4, 17, 2, 'paint', C.gold);
  // Red bandana over the top of the head with knot tails.
  fill(v, -4, 4, 22, 24, 1, 3, 'paint', bandana);
  dot(v, -5, 22, 1, 'paint', bandana);
  dot(v, -6, 21, 1, 'paint', bandana);
  dot(v, -6, 20, 1, 'paint', bandana);
  return tagged(
    finalize('pirate', 'Pirate', 'object', 'A pirate with a red bandana, black beard, striped shirt and a cutlass.', 0.42, v.cells()),
    'character',
  );
}

function princess(): Blueprint {
  const v = new Vox();
  const pink = '#f28bb0';
  const pinkDark = '#d96a92';
  const pinkLight = '#f7b3ca';
  const gold = '#f4c72e';
  const blonde = '#f4cf4a';
  const white = '#f7f2e6';
  const gem = '#d9433a';
  // Long flared pink gown with a pale hem trim.
  fill(v, -6, 6, 1, 7, 1, 3, 'paint', pink);
  fill(v, -6, 6, 1, 1, 3, 3, 'paint', pinkLight);
  fill(v, -5, 5, 8, 8, 1, 3, 'paint', pinkDark);
  fill(v, -4, 4, 9, 14, 1, 3, 'paint', pink);
  dot(v, 0, 8, 3, 'paint', gold);
  dot(v, -3, 3, 3, 'paint', pinkLight);
  dot(v, 0, 5, 3, 'paint', pinkLight);
  dot(v, 3, 2, 3, 'paint', pinkLight);
  // Arms with puffed pale sleeves and white gloves.
  fill(v, -6, -5, 9, 12, 1, 3, 'paint', pink);
  fill(v, 5, 6, 9, 12, 1, 3, 'paint', pink);
  fill(v, -6, -5, 12, 13, 1, 3, 'paint', pinkLight);
  fill(v, 5, 6, 12, 13, 1, 3, 'paint', pinkLight);
  dot(v, -6, 8, 2, 'paint', white);
  dot(v, 6, 8, 2, 'paint', white);
  // Neck and necklace.
  fill(v, -1, 1, 15, 15, 1, 3, 'paint', SKIN);
  dot(v, -1, 15, 3, 'paint', gold);
  dot(v, 1, 15, 3, 'paint', gold);
  // Head with lashes and red lips.
  fill(v, -4, 4, 16, 22, 1, 3, 'paint', SKIN);
  for (const x of [-2, 2]) {
    for (const y of [19, 20]) dot(v, x, y, 3, 'rubber', INK);
  }
  dot(v, -3, 20, 3, 'rubber', INK);
  dot(v, 3, 20, 3, 'rubber', INK);
  dot(v, 0, 18, 4, 'paint', SKIN_DARK);
  for (const x of [-1, 0, 1]) dot(v, x, 17, 3, 'paint', gem);
  // Long blonde hair: fringe, top, side locks and a long back panel.
  fill(v, -4, 4, 23, 23, 1, 3, 'paint', blonde);
  fill(v, -3, 3, 24, 24, 1, 3, 'paint', blonde);
  fill(v, -4, 4, 22, 22, 3, 3, 'paint', blonde);
  fill(v, -5, -5, 14, 22, 1, 3, 'paint', blonde);
  fill(v, 5, 5, 14, 22, 1, 3, 'paint', blonde);
  fill(v, -4, 4, 12, 22, 0, 0, 'paint', blonde);
  // Gold crown with pointed tips and a red gem.
  fill(v, -3, 3, 25, 25, 1, 3, 'paint', gold);
  for (const x of [-3, -1, 1, 3]) dot(v, x, 26, 2, 'paint', gold);
  dot(v, 0, 25, 3, 'paint', gem);
  return tagged(
    finalize('princess', 'Princess', 'object', 'A princess with a gold crown, long blonde hair and a flowing pink gown.', 0.42, v.cells()),
    'character',
  );
}

export function charactersExtra(): Blueprint[] {
  return [
    sherlockHolmes(),
    dracula(),
    frankensteinMonster(),
    robinHood(),
    captainHook(),
    merlin(),
    superHero(),
    spaceRanger(),
    cowboy(),
    ninja(),
    pirate(),
    princess(),
  ];
}

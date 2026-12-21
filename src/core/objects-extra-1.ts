import { C, Vox, finalize, tone, type Blueprint } from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra street, site and workshop props                               */
/* ------------------------------------------------------------------ */

function bicycleRack(): Blueprint {
  const v = new Vox();
  const steel = '#5a646c';
  const steelLight = '#8b979f';
  // Two ground rails.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 0, z, 'steel', tone(steel, x, 0, z, 0.06));
  }
  // Three hoops for locking bikes.
  for (const x of [1, 3, 5]) {
    for (const z of [0, 1]) {
      v.set(x, 1, z, 'steel', tone(steelLight, x, 1, z, 0.06));
      v.set(x, 2, z, 'steel', tone(steelLight, x, 2, z, 0.06));
    }
  }
  return finalize('bicycle-rack', 'Bicycle Rack', 'object', 'A steel bike rack with two ground rails and three locking hoops.', 0.4, v.cells());
}

function parcelLocker(): Blueprint {
  const v = new Vox();
  const doors = ['#3f8f8a', '#d99a3b', '#b9573d', '#4c7ea6', '#c9b78f', '#6c7680'];
  const seam = C.charcoal;
  for (let x = 0; x <= 5; x++) {
    for (let y = 0; y <= 5; y++) {
      for (let z = 0; z <= 1; z++) {
        if (z === 0) {
          v.set(x, y, z, 'steel', tone('#6f7a82', x, y, z, 0.05));
          continue;
        }
        if (y === 5) {
          v.set(x, y, z, 'paint', tone('#25455c', x, y, z, 0.04));
          continue;
        }
        // Locker doors with dark seams between them.
        const seamRow = y === 2 || y === 4;
        const col = seamRow ? seam : doors[x % doors.length];
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.05));
      }
    }
  }
  // Header strip and parcel pickup panel.
  for (let x = 0; x <= 5; x++) v.set(x, 5, 1, 'paint', tone(x === 0 || x === 5 ? '#25455c' : C.creamLight, x, 5, 1, 0.04));
  v.set(2, 3, 1, 'steel', tone(C.steelDark, 2, 3, 1, 0.04));
  v.set(3, 3, 1, 'steel', tone(C.steelDark, 3, 3, 1, 0.04));
  return finalize('parcel-locker', 'Parcel Locker', 'object', 'A bank of painted parcel lockers with a dark header and pickup panel.', 0.42, v.cells());
}

function ticketMachine(): Blueprint {
  const v = new Vox();
  const body = '#2f6f7a';
  const bodyDark = '#25555d';
  for (let x = 0; x <= 2; x++) {
    for (let y = 0; y <= 6; y++) {
      for (let z = 0; z <= 2; z++) {
        let mat: 'steel' | 'paint' | 'glass' | 'dark' = 'paint';
        let col = tone(z === 2 ? body : bodyDark, x, y, z, 0.05);
        if (y === 0) col = tone(C.charcoal, x, y, z, 0.05);
        if (y === 6) col = tone('#d9a13a', x, y, z, 0.05);
        if (z === 2) {
          if (y === 5 && x === 1) {
            mat = 'glass';
            col = '#9fd8e6';
          } else if (y === 4 && x === 1) {
            mat = 'glass';
            col = '#7fb8c9';
          } else if (y === 3 && x === 1) {
            mat = 'dark';
            col = C.charcoal;
          } else if (y === 2 && x === 1) {
            mat = 'steel';
            col = tone(C.steelDark, x, y, z, 0.04);
          } else if (y === 3 && x === 0) {
            mat = 'steel';
            col = tone(C.steel, x, y, z, 0.04);
          }
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  return finalize('ticket-machine', 'Ticket Machine', 'object', 'A teal ticket machine with a bright screen, keypad and ticket slot.', 0.42, v.cells());
}

function streetSign(): Blueprint {
  const v = new Vox();
  const pole = '#7f8a92';
  // Base and pole.
  for (const z of [0, 1]) {
    for (let x = 1; x <= 3; x++) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
    for (let y = 1; y <= 5; y++) v.set(2, y, z, 'steel', tone(pole, 2, y, z, 0.05));
  }
  // Blue sign board with a white arrow pointing right.
  const blue = '#2d5f9a';
  const arrow = '#f1efe6';
  for (let x = 0; x <= 4; x++) {
    for (let y = 6; y <= 7; y++) {
      const isArrow = (y === 7 && x >= 1 && x <= 4) || (y === 6 && x >= 2 && x <= 3);
      v.set(x, y, 0, 'paint', tone('#8a949a', x, y, 0, 0.04));
      v.set(x, y, 1, 'paint', tone(isArrow ? arrow : blue, x, y, 1, 0.04));
    }
  }
  return finalize('street-sign', 'Street Sign', 'object', 'A tall steel pole with a blue street sign and a white arrow.', 0.42, v.cells());
}

function bollard(): Blueprint {
  const v = new Vox();
  for (let x = 0; x <= 1; x++) {
    for (let z = 0; z <= 1; z++) {
      for (let y = 0; y <= 4; y++) {
        const col = y <= 2 ? '#39434b' : y === 3 ? '#e0aa2e' : '#aab4bb';
        v.set(x, y, z, 'steel', tone(col, x, y, z, 0.05));
      }
    }
  }
  return finalize('bollard', 'Bollard', 'object', 'A stout steel bollard with a yellow warning band and light cap.', 0.42, v.cells());
}

function utilityBox(): Blueprint {
  const v = new Vox();
  const green = '#6d7d74';
  const greenDark = '#56655d';
  for (let x = 0; x <= 3; x++) {
    for (let y = 0; y <= 4; y++) {
      for (let z = 0; z <= 1; z++) {
        let col = tone(z === 1 ? green : greenDark, x, y, z, 0.05);
        if (y === 4) col = tone('#4a5850', x, y, z, 0.05);
        if (y === 0) col = tone(C.charcoal, x, y, z, 0.05);
        if (z === 1) {
          // Door panel with vents and a handle.
          if (x === 1 || x === 2) {
            col = tone(y % 2 === 0 && y < 3 ? '#3f4b45' : '#7c8d83', x, y, z, 0.04);
          }
          if (y === 2 && x === 3) col = tone(C.steel, x, y, z, 0.04);
        }
        v.set(x, y, z, 'paint', col);
      }
    }
  }
  return finalize('utility-box', 'Utility Box', 'object', 'A green roadside utility cabinet with vents and a small steel handle.', 0.42, v.cells());
}

function electricalCabinet(): Blueprint {
  const v = new Vox();
  const grey = '#8a949a';
  const greyDark = '#6b757c';
  for (let x = 0; x <= 3; x++) {
    for (let y = 0; y <= 5; y++) {
      for (let z = 0; z <= 2; z++) {
        let col = tone(z === 2 ? grey : greyDark, x, y, z, 0.05);
        if (y === 0) col = tone(C.charcoal, x, y, z, 0.05);
        if (y === 5) col = tone('#5c666d', x, y, z, 0.05);
        if (z === 2) {
          if (y === 4 && (x === 1 || x === 2)) col = tone('#e0aa2e', x, y, z, 0.04);
          if (y === 1 && (x === 1 || x === 2)) col = tone('#3f4b45', x, y, z, 0.04);
          if (y === 3 && x === 3) col = tone(C.steel, x, y, z, 0.04);
        }
        v.set(x, y, z, 'steel', col);
      }
    }
  }
  return finalize('electrical-cabinet', 'Electrical Cabinet', 'object', 'A tall grey electrical cabinet with a yellow warning label and vent slits.', 0.44, v.cells());
}

function trafficMirror(): Blueprint {
  const v = new Vox();
  const pole = '#7f8a92';
  // Base and pole.
  for (let x = 1; x <= 3; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
  }
  for (let y = 1; y <= 4; y++) {
    for (let z = 0; z <= 1; z++) v.set(2, y, z, 'steel', tone(pole, 2, y, z, 0.05));
  }
  // Round convex mirror with an orange rim.
  for (let y = 5; y <= 9; y++) {
    for (let x = 0; x <= 4; x++) {
      const dx = x - 2;
      const dy = y - 7;
      if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
      const rim = Math.abs(dx) === 2 || Math.abs(dy) === 2;
      const col = rim ? '#e07a2f' : (dx + dy) % 2 === 0 ? '#bfe3ea' : '#9ccbd6';
      v.set(x, y, 0, 'paint', tone(col, x, y, 0, 0.04));
      v.set(x, y, 1, 'steel', tone(C.steelDark, x, y, 1, 0.04));
    }
  }
  return finalize('traffic-mirror', 'Traffic Mirror', 'object', 'A round convex traffic mirror with an orange rim on a steel pole.', 0.4, v.cells());
}

function parkingMeter(): Blueprint {
  const v = new Vox();
  const grey = '#7f8a92';
  // Base and pole.
  for (let x = 0; x <= 2; x++) v.set(x, 0, 0, 'steel', tone(C.steelDark, x, 0, 0, 0.05));
  for (let y = 1; y <= 4; y++) v.set(1, y, 0, 'steel', tone(grey, 1, y, 0, 0.05));
  // Meter head.
  for (let x = 0; x <= 2; x++) {
    for (let y = 5; y <= 8; y++) {
      for (let z = 0; z <= 1; z++) {
        let mat: 'steel' | 'glass' | 'dark' = 'steel';
        let col = tone(y === 8 ? '#4a545b' : grey, x, y, z, 0.05);
        if (z === 1 && x === 1 && (y === 6 || y === 7)) {
          mat = 'glass';
          col = '#9fe0c0';
        }
        if (z === 1 && x === 0 && y === 5) {
          mat = 'dark';
          col = C.charcoal;
        }
        v.set(x, y, z, mat, col);
      }
    }
  }
  return finalize('parking-meter', 'Parking Meter', 'object', 'A single grey parking meter with a green display and dark coin slot.', 0.42, v.cells());
}

function bicycle(): Blueprint {
  const v = new Vox();
  const red = '#c23b30';
  const dark = '#23282c';
  // Two ring wheels.
  for (const cx of [1, 5]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx === 0 && dy === 0) continue;
        v.set(cx + dx, 2 + dy, 0, 'rubber', tone(dark, cx + dx, 2 + dy, 0, 0.05));
      }
    }
  }
  // Frame, crank, seat and handlebar.
  v.set(2, 3, 0, 'paint', tone(red, 2, 3, 0, 0.05));
  v.set(3, 3, 0, 'paint', tone(red, 3, 3, 0, 0.05));
  v.set(4, 3, 0, 'paint', tone(red, 4, 3, 0, 0.05));
  v.set(3, 2, 0, 'steel', tone(C.steelDark, 3, 2, 0, 0.05));
  v.set(3, 4, 0, 'steel', tone(C.steel, 3, 4, 0, 0.05));
  v.set(2, 5, 0, 'dark', tone(dark, 2, 5, 0, 0.05));
  v.set(3, 5, 0, 'dark', tone(dark, 3, 5, 0, 0.05));
  v.set(5, 4, 0, 'steel', tone(C.steel, 5, 4, 0, 0.05));
  v.set(4, 5, 0, 'steel', tone(C.steel, 4, 5, 0, 0.05));
  v.set(5, 5, 0, 'steel', tone(C.steel, 5, 5, 0, 0.05));
  return finalize('bicycle', 'Bicycle', 'object', 'A slim red bicycle with two dark ring wheels, a saddle and handlebars.', 0.34, v.cells());
}

function scooter(): Blueprint {
  const v = new Vox();
  const teal = '#2e7d8a';
  const steel = '#9aa4ab';
  // Deck.
  for (let x = 1; x <= 4; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 1, z, 'paint', tone(teal, x, 1, z, 0.05));
  }
  // Wheels.
  for (const x of [0, 5]) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) v.set(x, y, z, 'rubber', tone('#23282c', x, y, z, 0.05));
    }
  }
  // Stem and handlebar.
  for (let y = 2; y <= 4; y++) {
    for (let z = 0; z <= 1; z++) v.set(5, y, z, 'steel', tone(steel, 5, y, z, 0.05));
  }
  for (let x = 4; x <= 5; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 5, z, 'steel', tone(C.steelDark, x, 5, z, 0.05));
  }
  return finalize('scooter', 'Kick Scooter', 'object', 'A teal kick scooter with a low deck, two dark wheels and a tall handlebar.', 0.36, v.cells());
}

function wheelbarrow(): Blueprint {
  const v = new Vox();
  const tray = '#3f7c9e';
  const trayDark = '#2f617d';
  // Tray basin.
  for (let x = 2; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'paint', tone(trayDark, x, 2, z, 0.05));
  }
  for (let x = 2; x <= 5; x++) {
    for (const z of [0, 2]) v.set(x, 3, z, 'paint', tone(tray, x, 3, z, 0.05));
  }
  // Front wheel and fork.
  v.set(6, 0, 1, 'rubber', '#23282c');
  v.set(6, 1, 1, 'rubber', '#2c3237');
  v.set(5, 1, 1, 'steel', tone(C.steelDark, 5, 1, 1, 0.05));
  // Legs.
  for (const z of [0, 2]) {
    v.set(2, 0, z, 'steel', tone(C.steelDark, 2, 0, z, 0.05));
    v.set(2, 1, z, 'steel', tone(C.steelDark, 2, 1, z, 0.05));
  }
  // Wooden handles.
  v.set(0, 3, 1, 'wood', tone(C.woodDark, 0, 3, 1, 0.05));
  v.set(1, 3, 1, 'wood', tone(C.wood, 1, 3, 1, 0.05));
  return finalize('wheelbarrow', 'Wheelbarrow', 'object', 'A blue steel wheelbarrow with a single front wheel, legs and wooden handles.', 0.4, v.cells());
}

function ladder(): Blueprint {
  const v = new Vox();
  const rail = '#d78a2f';
  const rung = '#aab4bb';
  // Front rails.
  for (const x of [0, 4]) {
    for (let y = 0; y <= 8; y++) v.set(x, y, 2, 'paint', tone(rail, x, y, 2, 0.05));
  }
  // Back legs.
  for (const x of [0, 4]) {
    for (let y = 0; y <= 7; y++) v.set(x, y, 0, 'paint', tone('#b97424', x, y, 0, 0.05));
  }
  // Steps.
  for (const y of [1, 3, 5, 7]) {
    for (let x = 0; x <= 4; x++) v.set(x, y, 2, 'steel', tone(rung, x, y, 2, 0.05));
  }
  // Top cap and back brace.
  for (let x = 0; x <= 4; x++) {
    v.set(x, 8, 1, 'paint', tone(rail, x, 8, 1, 0.05));
    v.set(x, 7, 0, 'steel', tone(rung, x, 7, 0, 0.05));
  }
  return finalize('ladder', 'Step Ladder', 'object', 'An orange A-frame step ladder with steel rungs and a top cap.', 0.4, v.cells());
}

function toolbox(): Blueprint {
  const v = new Vox();
  const red = '#c0392b';
  const dark = '#7c231b';
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
      v.set(x, 1, z, 'paint', tone(red, x, 1, z, 0.05));
      v.set(x, 2, z, 'paint', tone(dark, x, 2, z, 0.05));
    }
  }
  // Top handle.
  for (let x = 1; x <= 3; x++) v.set(x, 3, 1, 'steel', tone(C.steel, x, 3, 1, 0.05));
  // Latches.
  v.set(1, 2, 2, 'steel', tone('#d9d2c0', 1, 2, 2, 0.04));
  v.set(3, 2, 2, 'steel', tone('#d9d2c0', 3, 2, 2, 0.04));
  return finalize('toolbox', 'Toolbox', 'object', 'A red metal toolbox with a dark lid, two latches and a steel carry handle.', 0.36, v.cells());
}

function cementBags(): Blueprint {
  const v = new Vox();
  const bag = '#c2a676';
  const bagDark = '#a98c5d';
  const layers: Array<[number, number, number]> = [
    [0, 0, 4],
    [1, 0, 3],
    [2, 1, 3],
  ];
  for (const [y, x0, x1] of layers) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) {
        const seam = x === 2 || z === 1;
        v.set(x, y, z, 'paint', tone(seam ? bagDark : bag, x, y, z, 0.05));
      }
    }
  }
  return finalize('cement-bags', 'Cement Bags', 'object', 'A neat stack of paper cement bags in three stepped layers.', 0.4, v.cells());
}

function sandPile(): Blueprint {
  const v = new Vox();
  const sand = '#d9c08a';
  const sandDark = '#c4a970';
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'paint', tone(sandDark, x, 0, z, 0.06));
  }
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'paint', tone(sand, x, 1, z, 0.06));
  }
  for (let x = 2; x <= 4; x++) v.set(x, 2, 1, 'paint', tone('#e7d09c', x, 2, 1, 0.05));
  return finalize('sand-pile', 'Sand Pile', 'object', 'A soft mound of pale building sand stacked in three tiers.', 0.4, v.cells());
}

function gravelPile(): Blueprint {
  const v = new Vox();
  const light = '#9da09c';
  const dark = '#7d817d';
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'concrete', tone(dark, x, 0, z, 0.08));
  }
  for (let x = 1; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 1, z, 'concrete', tone((x + z) % 2 === 0 ? light : dark, x, 1, z, 0.08));
  }
  for (let x = 2; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 2, z, 'concrete', tone(light, x, 2, z, 0.08));
  }
  v.set(3, 3, 1, 'concrete', tone(light, 3, 3, 1, 0.08));
  return finalize('gravel-pile', 'Gravel Pile', 'object', 'A speckled grey gravel mound with a steep crest.', 0.38, v.cells());
}

function pipeStack(): Blueprint {
  const v = new Vox();
  const pipe = '#b7b3a8';
  const pipeDark = '#8c8980';
  const pipes: Array<[number, number, number, number]> = [
    [0, 0, 0, 1],
    [2, 0, 2, 3],
    [1, 2, 1, 2],
  ];
  for (const [z0, y0, z1, y1] of pipes) {
    for (let x = 0; x <= 4; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          const end = x === 0 || x === 4;
          v.set(x, y, z, 'concrete', tone(end ? pipeDark : pipe, x, y, z, 0.06));
        }
      }
    }
  }
  return finalize('pipe-stack', 'Pipe Stack', 'object', 'A pyramid stack of three chunky concrete pipes with dark open ends.', 0.4, v.cells());
}

function steelBeams(): Blueprint {
  const v = new Vox();
  const blue = '#5d7786';
  const dark = '#4a5660';
  const rust = '#8a5a3a';
  // Bottom layer: three beams.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'steel', tone(z === 1 ? blue : dark, x, 0, z, 0.06));
  }
  // Middle layer: two beams.
  for (let x = 0; x <= 6; x++) {
    for (const z of [0, 2]) v.set(x, 1, z, 'steel', tone(x % 3 === 0 ? rust : blue, x, 1, z, 0.06));
  }
  // Top beam.
  for (let x = 0; x <= 6; x++) v.set(x, 2, 1, 'steel', tone(dark, x, 2, 1, 0.06));
  return finalize('steel-beams', 'Steel Beams', 'object', 'A stacked bundle of blue-grey steel I-beams with a few rust patches.', 0.4, v.cells());
}

function rebarBundle(): Blueprint {
  const v = new Vox();
  const rust = '#9a5a3a';
  const rustLight = '#b06c46';
  // Timber bearers.
  for (const x of [1, 5]) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'wood', tone(C.woodDark, x, 0, z, 0.05));
  }
  // Bundled rods.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 2; z++) {
      const strap = x === 2 || x === 4;
      const col = strap ? C.charcoal : (x + z) % 2 === 0 ? rust : rustLight;
      v.set(x, 1, z, 'steel', tone(col, x, 1, z, 0.06));
      v.set(x, 2, z, 'steel', tone(col, x, 2, z, 0.06));
    }
  }
  return finalize('rebar-bundle', 'Rebar Bundle', 'object', 'A strapped bundle of rusty reinforcing rods resting on two timber bearers.', 0.38, v.cells());
}

function palletStack(): Blueprint {
  const v = new Vox();
  const wood = '#b58a55';
  const woodDark = '#8a6338';
  for (let k = 0; k < 2; k++) {
    const base = k * 2;
    // Runners.
    for (const x of [0, 3, 6]) {
      for (let z = 0; z <= 3; z++) v.set(x, base, z, 'wood', tone(woodDark, x, base, z, 0.06));
    }
    // Deck slats.
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 3; z++) v.set(x, base + 1, z, 'wood', tone((x + z) % 2 === 0 ? wood : woodDark, x, base + 1, z, 0.06));
    }
  }
  return finalize('pallet-stack', 'Pallet Stack', 'object', 'Two timber pallets stacked flat, with slatted decks and dark runners.', 0.4, v.cells());
}

function gasCylinders(): Blueprint {
  const v = new Vox();
  const colors = ['#b83c2f', '#d8a42f', '#3f7f5f'];
  for (let i = 0; i < 3; i++) {
    const x0 = i * 2;
    const col = colors[i];
    for (let x = x0; x <= x0 + 1; x++) {
      for (let z = 0; z <= 1; z++) {
        for (let y = 0; y <= 4; y++) {
          const band = y === 2 || y === 3;
          v.set(x, y, z, 'paint', tone(band ? '#efe9dc' : col, x, y, z, 0.05));
        }
      }
    }
    // Brass valve on top.
    v.set(x0, 5, 0, 'steel', tone(C.gold, x0, 5, 0, 0.05));
  }
  return finalize('gas-cylinders', 'Gas Cylinders', 'object', 'Three coloured gas cylinders with pale label bands and brass valves.', 0.4, v.cells());
}

function airCompressor(): Blueprint {
  const v = new Vox();
  const yellow = '#e0a52f';
  const dark = '#3a4248';
  // Tank.
  for (let x = 0; x <= 5; x++) {
    for (let y = 1; y <= 2; y++) {
      for (let z = 0; z <= 2; z++) {
        const end = x === 0 || x === 5;
        v.set(x, y, z, 'paint', tone(end ? '#b9821f' : yellow, x, y, z, 0.05));
      }
    }
  }
  // Wheels.
  for (const x of [1, 4]) {
    v.set(x, 0, 0, 'rubber', tone(dark, x, 0, 0, 0.05));
    v.set(x, 0, 2, 'rubber', tone(dark, x, 0, 2, 0.05));
  }
  // Motor box, gauge and handle.
  for (let x = 3; x <= 5; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 3, z, 'steel', tone(dark, x, 3, z, 0.05));
  }
  v.set(2, 3, 1, 'steel', tone(C.steel, 2, 3, 1, 0.05));
  v.set(0, 3, 1, 'steel', tone(C.steel, 0, 3, 1, 0.05));
  v.set(1, 3, 1, 'steel', tone(C.steel, 1, 3, 1, 0.05));
  return finalize('air-compressor', 'Air Compressor', 'object', 'A yellow wheeled air compressor with a dark motor box, gauge and handle.', 0.42, v.cells());
}

function portableLightTower(): Blueprint {
  const v = new Vox();
  const dark = '#3a4248';
  const steel = '#8b979f';
  // Trailer base.
  for (let x = 0; x <= 4; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 2; z++) {
        const edge = y === 1 && (x === 0 || x === 4);
        v.set(x, y, z, 'steel', tone(edge ? '#d9a13a' : dark, x, y, z, 0.05));
      }
    }
  }
  // Mast.
  for (let y = 2; y <= 7; y++) v.set(5, y, 1, 'steel', tone(steel, 5, y, 1, 0.05));
  // Light bar: dark housing at the back, warm lamps at the front.
  for (let x = 2; x <= 5; x++) {
    for (let y = 8; y <= 9; y++) {
      v.set(x, y, 0, 'steel', tone(dark, x, y, 0, 0.05));
      const lamp = (x + y) % 2 === 0;
      v.set(x, y, 1, 'paint', tone(lamp ? '#ffe09a' : '#f0b23a', x, y, 1, 0.04));
    }
  }
  return finalize('portable-light-tower', 'Portable Light Tower', 'object', 'A wheeled light tower with a tall mast and a bank of warm flood lamps.', 0.42, v.cells());
}

function coolerBox(): Blueprint {
  const v = new Vox();
  const blue = '#2f6f8a';
  const white = '#e8eef0';
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      v.set(x, 0, z, 'paint', tone('#255a70', x, 0, z, 0.05));
      v.set(x, 1, z, 'paint', tone(z === 2 && x === 2 ? '#c0392b' : white, x, 1, z, 0.04));
      v.set(x, 2, z, 'paint', tone(blue, x, 2, z, 0.05));
    }
  }
  // Carry handle.
  for (let x = 1; x <= 3; x++) v.set(x, 3, 1, 'steel', tone(C.steel, x, 3, 1, 0.05));
  return finalize('cooler-box', 'Cooler Box', 'object', 'A blue-and-white cooler box with a red latch and a steel carry handle.', 0.36, v.cells());
}

export function objectsExtra1(): Blueprint[] {
  return [
    bicycleRack(),
    parcelLocker(),
    ticketMachine(),
    streetSign(),
    bollard(),
    utilityBox(),
    electricalCabinet(),
    trafficMirror(),
    parkingMeter(),
    bicycle(),
    scooter(),
    wheelbarrow(),
    ladder(),
    toolbox(),
    cementBags(),
    sandPile(),
    gravelPile(),
    pipeStack(),
    steelBeams(),
    rebarBundle(),
    palletStack(),
    gasCylinders(),
    airCompressor(),
    portableLightTower(),
    coolerBox(),
  ];
}

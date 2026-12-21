import { C, Vox, finalize, tone, type Blueprint } from './blueprints';

/* ------------------------------------------------------------------ */
/* Extra site, home and furniture props                                */
/* ------------------------------------------------------------------ */

function waterFilledBarrier(): Blueprint {
  const v = new Vox();
  const orange = '#e2642f';
  const white = '#eee8dc';
  // Wide base with two feet.
  for (let x = 0; x <= 7; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 0, z, 'paint', tone('#c9531f', x, 0, z, 0.05));
  }
  // Tapered body with reflective bands.
  for (let y = 1; y <= 2; y++) {
    const inset = y === 2 ? 1 : 0;
    for (let x = inset; x <= 7 - inset; x++) {
      for (let z = 0; z <= 1; z++) {
        const band = y === 2 && (x === 1 || x === 2 || x === 5 || x === 6);
        const col = band ? white : y === 2 ? orange : '#ef7b3f';
        v.set(x, y, z, 'paint', tone(col, x, y, z, 0.05));
      }
    }
  }
  // Fill cap on top.
  v.set(3, 3, 0, 'paint', C.charcoal);
  v.set(4, 3, 0, 'paint', C.charcoal);
  return finalize('water-filled-barrier', 'Water-Filled Barrier', 'object', 'A long plastic road barrier in orange with white reflective bands and a fill cap.', 0.34, v.cells());
}

function chainFencePanel(): Blueprint {
  const v = new Vox();
  const frame = '#6a747c';
  const wire = '#9aa4ab';
  // Posts and feet.
  for (const x of [0, 5]) {
    for (let y = 0; y <= 6; y++) v.set(x, y, 0, 'steel', tone(frame, x, y, 0, 0.06));
    for (let z = 0; z <= 1; z++) v.set(x, 0, z, 'steel', tone(C.steelDark, x, 0, z, 0.05));
  }
  // Top and bottom rails.
  for (let x = 1; x <= 4; x++) {
    v.set(x, 6, 0, 'steel', tone(frame, x, 6, 0, 0.05));
    v.set(x, 1, 0, 'steel', tone(frame, x, 1, 0, 0.05));
  }
  // Wire mesh with diagonal links.
  for (let y = 2; y <= 5; y++) {
    for (let x = 1; x <= 4; x++) {
      if ((x + y) % 2 === 0) v.set(x, y, 0, 'steel', tone(wire, x, y, 0, 0.07));
    }
  }
  return finalize('chain-fence-panel', 'Chain Fence Panel', 'object', 'A short chain-link fence panel with steel posts, feet and a wire mesh infill.', 0.42, v.cells());
}

function stepLadder(): Blueprint {
  const v = new Vox();
  const metal = '#b8bfc5';
  const step = '#3f484f';
  // Two side frames that narrow toward the top.
  for (const x of [0, 4]) {
    for (let y = 0; y <= 8; y++) {
      const z = y < 4 ? 1 : 1;
      v.set(x, y, z, 'steel', tone(metal, x, y, z, 0.05));
      v.set(x, y, 3 - z, 'steel', tone(metal, x, y, 3 - z, 0.05));
    }
  }
  // Rungs and treads.
  for (const y of [2, 4, 6]) {
    for (let x = 1; x <= 3; x++) v.set(x, y, 1, 'steel', tone(step, x, y, 1, 0.05));
    for (let x = 1; x <= 3; x++) v.set(x, y, 2, 'steel', tone(step, x, y, 2, 0.05));
  }
  // Top platform and hand rail.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 3; z++) v.set(x, 8, z, 'steel', tone(step, x, 8, z, 0.05));
  }
  for (let x = 0; x <= 1; x++) v.set(x, 9, 1, 'steel', tone(metal, x, 9, 1, 0.05));
  return finalize('step-ladder', 'Step Ladder', 'object', 'A folding steel step ladder with dark treads and a wide top platform.', 0.38, v.cells());
}

function paintCans(): Blueprint {
  const v = new Vox();
  const colors = ['#c9473b', '#3b7ea6', '#e0b23e', '#4d8f62'];
  // Four cans on a timber tray.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 3; z++) {
      if (x === 5 && z >= 1) continue;
      if (x === 0 || z === 0 || z === 3) v.set(x, 0, z, 'wood', tone(C.wood, x, 0, z, 0.06));
    }
  }
  const spots: Array<[number, number]> = [
    [0, 0],
    [2, 0],
    [0, 2],
    [2, 2],
  ];
  spots.forEach(([cx, cz], i) => {
    for (let x = cx; x <= cx + 1; x++) {
      for (let z = cz; z <= cz + 1; z++) {
        v.set(x, 1, z, 'steel', tone('#c8ccce', x, 1, z, 0.05));
        v.set(x, 2, z, 'paint', tone(colors[i], x, 2, z, 0.06));
      }
    }
    v.set(cx, 3, cz, 'steel', tone('#9aa2a7', cx, 3, cz, 0.05));
  });
  // A spare open can and brush at the empty corner.
  v.set(4, 1, 1, 'steel', tone('#c8ccce', 4, 1, 1, 0.05));
  v.set(4, 2, 1, 'paint', tone('#e0b23e', 4, 2, 1, 0.05));
  v.set(5, 1, 2, 'wood', tone(C.woodDark, 5, 1, 2, 0.05));
  return finalize('paint-cans', 'Paint Cans', 'object', 'Four colorful paint cans on a timber tray with a spare can and brush.', 0.36, v.cells());
}

function tarpPile(): Blueprint {
  const v = new Vox();
  const tarp = '#3e7f9c';
  const tarpLight = '#5b9bb6';
  const tarpDark = '#2d637b';
  // Ground sheet edges.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 4; z++) {
      if (x === 0 || x === 6 || z === 0 || z === 4) v.set(x, 0, z, 'paint', tone(tarpDark, x, 0, z, 0.06));
    }
  }
  // Lumpy covered mound.
  for (let x = 1; x <= 5; x++) {
    for (let z = 1; z <= 3; z++) v.set(x, 0, z, 'paint', tone(tarp, x, 0, z, 0.05));
  }
  for (let x = 1; x <= 5; x++) {
    for (let z = 1; z <= 3; z++) {
      const fold = (x + z) % 3 === 0;
      v.set(x, 1, z, 'paint', tone(fold ? tarpLight : tarp, x, 1, z, 0.06));
    }
  }
  for (let x = 2; x <= 4; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 2, z, 'paint', tone(tarpLight, x, 2, z, 0.06));
  }
  return finalize('tarp-pile', 'Tarp Pile', 'object', 'A lumpy pile of materials hidden under a blue tarpaulin.', 0.36, v.cells());
}

function roofTilePallet(): Blueprint {
  const v = new Vox();
  const tile = C.terracotta;
  const tileAlt = '#cf7550';
  // Pallet base.
  for (let x = 0; x <= 6; x++) {
    for (let z = 0; z <= 3; z++) {
      if (z === 1) continue;
      v.set(x, 0, z, 'wood', tone(C.woodDark, x, 0, z, 0.06));
    }
  }
  for (const z of [0, 2, 3]) v.set(0, 1, z, 'wood', tone(C.wood, 0, 1, z, 0.05));
  // Stacked rows of curved roof tiles.
  for (let layer = 0; layer < 4; layer++) {
    const y = layer + 1;
    const x0 = layer % 2 === 0 ? 0 : 1;
    const x1 = layer % 2 === 0 ? 5 : 6;
    for (let x = x0; x <= x1; x++) {
      for (let z = 0; z <= 2; z++) {
        const ridge = (z + layer) % 2 === 0;
        v.set(x, y, z, 'roof', tone(ridge ? tile : tileAlt, x, y, z, 0.07));
      }
    }
  }
  return finalize('roof-tile-pallet', 'Roof Tile Pallet', 'object', 'A timber pallet stacked with rows of curved terracotta roof tiles.', 0.38, v.cells());
}

function plywoodSheets(): Blueprint {
  const v = new Vox();
  const face = '#d8b47a';
  const edge = '#b38c57';
  const stamp = '#8f6c42';
  // Flat stack of sheets on bearers.
  for (let y = 0; y <= 2; y++) {
    for (let x = 0; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        const border = x === 0 || x === 6 || z === 0 || z === 2;
        v.set(x, y, z, 'wood', tone(border ? edge : face, x, y, z, 0.06));
      }
    }
  }
  // Stamped marks on the top sheet.
  for (const x of [2, 4]) v.set(x, 2, 1, 'paint', tone(stamp, x, 2, 1, 0.05));
  // Two sheets leaning upright against the stack.
  for (const [z, x0] of [[3, 0], [3, 2]] as Array<[number, number]>) {
    for (let x = x0; x <= x0 + 3; x++) {
      for (let y = 0; y <= 4; y++) {
        if (x === x0 + 3 && y > 2) continue;
        v.set(x, y, z, 'wood', tone(x === x0 || y === 0 ? edge : face, x, y, z, 0.06));
      }
    }
  }
  return finalize('plywood-sheets', 'Plywood Sheets', 'object', 'A flat stack of plywood sheets with two more leaning upright behind it.', 0.36, v.cells());
}

function insulationBales(): Blueprint {
  const v = new Vox();
  const pink = '#e7a3ad';
  const pinkDark = '#c97f8c';
  const yellow = '#e7c65c';
  // Two bottom bales wrapped in pink insulation.
  for (const x0 of [0, 3]) {
    for (let x = x0; x <= x0 + 2; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          const strap = x === x0 + 1;
          v.set(x, y, z, 'paint', tone(strap ? pinkDark : pink, x, y, z, 0.06));
        }
      }
    }
  }
  // A yellow fiberglass bale on the right, and two pink ones stacked above.
  for (let x = 1; x <= 4; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 2; z <= 3; z++) {
        const stripe = (x + z) % 2 === 0;
        v.set(x, y, z, 'paint', tone(stripe ? yellow : '#d6b34a', x, y, z, 0.05));
      }
    }
  }
  for (let x = 1; x <= 4; x++) {
    for (let y = 2; y <= 3; y++) {
      for (let z = 0; z <= 1; z++) {
        const strap = x === 2 || x === 3;
        v.set(x, y, z, 'paint', tone(strap ? pinkDark : pink, x, y, z, 0.06));
      }
    }
  }
  return finalize('insulation-bales', 'Insulation Bales', 'object', 'Wrapped bales of pink and yellow building insulation stacked in a small pile.', 0.38, v.cells());
}

function windowFrames(): Blueprint {
  const v = new Vox();
  const frame = C.creamLight;
  const frameDim = C.cream;
  // Two upright window frames with cross mullions and a spacer at the back.
  for (const z of [0, 2]) {
    for (let x = 0; x <= 5; x++) {
      for (let y = 0; y <= 5; y++) {
        const border = x === 0 || x === 5 || y === 0 || y === 5;
        const mullion = (x === 2 || x === 3) && (y === 1 || y === 2 || y === 3 || y === 4) && x === 2;
        if (border || mullion) {
          v.set(x, y, z, 'paint', tone(border ? frame : frameDim, x, y, z, 0.05));
        }
      }
    }
  }
  // Center spacer and bottom skids.
  for (let x = 0; x <= 5; x++) {
    v.set(x, 1, 1, 'wood', tone(C.woodDark, x, 1, 1, 0.05));
    v.set(x, 0, 1, 'wood', tone(C.wood, x, 0, 1, 0.05));
    v.set(x, 5, 1, 'paint', tone(frameDim, x, 5, 1, 0.05));
    v.set(x, 0, 0, 'wood', tone(C.woodDark, x, 0, 0, 0.05));
    v.set(x, 0, 2, 'wood', tone(C.woodDark, x, 0, 2, 0.05));
  }
  return finalize('window-frames', 'Window Frames', 'object', 'Two white window frames with cross mullions stacked in a timber rack.', 0.38, v.cells());
}

function doorStack(): Blueprint {
  const v = new Vox();
  const door = '#b57a45';
  const doorLight = '#cf9863';
  const rail = '#5a636a';
  // Steel rack posts and top bar.
  for (const x of [0, 3]) {
    for (let z = 0; z <= 1; z++) {
      for (let y = 0; y <= 5; y++) {
        if (z === 1 && y < 5) continue;
        v.set(x, y, z, 'steel', tone(rail, x, y, z, 0.05));
      }
    }
  }
  for (let x = 0; x <= 3; x++) v.set(x, 5, 0, 'steel', tone(rail, x, 5, 0, 0.05));
  // Two upright doors with inset panels.
  for (const z of [0, 1]) {
    for (let x = 1; x <= 2; x++) {
      for (let y = 1; y <= 4; y++) {
        const panel = x === 1 && (y === 2 || y === 3);
        v.set(x, y, z, 'wood', tone(panel ? doorLight : door, x, y, z, 0.06));
      }
    }
  }
  // Flat door lying on the rack base.
  for (let z = 2; z <= 4; z++) {
    for (let x = 0; x <= 3; x++) {
      const border = x === 0 || x === 3 || z === 2 || z === 4;
      v.set(x, 0, z, 'wood', tone(border ? door : doorLight, x, 0, z, 0.06));
    }
  }
  v.set(1, 0, 3, 'steel', tone(C.steel, 1, 0, 3, 0.04));
  return finalize('door-stack', 'Door Stack', 'object', 'Wooden doors stored upright in a steel rack with one lying flat on the base.', 0.38, v.cells());
}

function sinkVanity(): Blueprint {
  const v = new Vox();
  const cabinet = '#e9e2d4';
  const cabinetShade = '#d4cbb9';
  const top = C.concreteLight;
  // Vanity cabinet with two doors and steel handles.
  for (let x = 0; x <= 4; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) {
        if (z === 1 && (x === 1 || x === 3) && y === 1) {
          v.set(x, y, z, 'steel', tone(C.steel, x, y, z, 0.04));
          continue;
        }
        const door = z === 1 && (x === 0 || x === 1 || x === 3 || x === 4);
        v.set(x, y, z, 'paint', tone(door ? cabinet : cabinetShade, x, y, z, 0.05));
      }
    }
  }
  // Counter top and inset basin.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 2; z++) {
      const basin = x >= 1 && x <= 3 && z === 1;
      v.set(x, 2, z, 'concrete', tone(basin ? '#ffffff' : top, x, 2, z, 0.04));
    }
  }
  // Tap and handles.
  v.set(2, 3, 0, 'steel', tone(C.steel, 2, 3, 0, 0.05));
  v.set(2, 4, 0, 'steel', tone(C.steel, 2, 4, 0, 0.05));
  v.set(1, 3, 0, 'steel', tone(C.steelDark, 1, 3, 0, 0.05));
  v.set(3, 3, 0, 'steel', tone(C.steelDark, 3, 3, 0, 0.05));
  return finalize('sink-vanity', 'Sink Vanity', 'object', 'A cream bathroom vanity with two doors, a stone counter, white basin and steel tap.', 0.38, v.cells());
}

function bathtub(): Blueprint {
  const v = new Vox();
  const porcelain = '#f3f1eb';
  const porcelainDim = '#dedad0';
  // Four dark feet.
  for (const x of [0, 5]) {
    for (const z of [0, 2]) v.set(x, 0, z, 'dark', tone(C.charcoal, x, 0, z, 0.05));
  }
  // Tub body.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const side = x === 0 || x === 5 || z === 0 || z === 2;
      v.set(x, 1, z, 'paint', tone(side ? porcelain : porcelainDim, x, 1, z, 0.04));
    }
  }
  // Rim and water inside.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      const rim = x === 0 || x === 5 || z === 0 || z === 2;
      if (rim) v.set(x, 2, z, 'paint', tone(porcelain, x, 2, z, 0.04));
      else v.set(x, 2, z, 'glass', tone(C.glassLight, x, 2, z, 0.05));
    }
  }
  // Tap and plug chain at the head end.
  v.set(0, 3, 1, 'steel', tone(C.steel, 0, 3, 1, 0.05));
  v.set(1, 3, 1, 'steel', tone(C.steel, 1, 3, 1, 0.05));
  v.set(1, 3, 0, 'steel', tone(C.steelDark, 1, 3, 0, 0.05));
  return finalize('bathtub', 'Bathtub', 'object', 'A white freestanding bathtub on dark feet, filled with pale blue water.', 0.42, v.cells());
}

function showerStall(): Blueprint {
  const v = new Vox();
  const tray = C.concreteLight;
  const glass = C.glassBlue;
  const glassLight = C.glassLight;
  const trim = '#3b444c';
  // Shower tray with a dark drain.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      const drain = x === 1 || x === 2 ? z === 1 : false;
      v.set(x, 0, z, 'concrete', tone(drain ? trim : tray, x, 0, z, 0.05));
    }
  }
  // Back and side glass panels in a dark frame.
  for (let y = 1; y <= 7; y++) {
    for (let z = 0; z <= 2; z++) {
      const corner = z === 0 || z === 2;
      v.set(0, y, z, 'glass', tone(corner ? glass : glassLight, 0, y, z, 0.06));
      v.set(3, y, z, 'glass', tone(corner ? glass : glassLight, 3, y, z, 0.06));
    }
    for (let x = 1; x <= 2; x++) {
      v.set(x, y, 0, 'glass', tone(glass, x, y, 0, 0.06));
    }
  }
  // Front sliding glass door with a steel handle and top rail.
  for (let y = 1; y <= 6; y++) {
    for (let x = 1; x <= 2; x++) {
      const handle = y >= 2 && y <= 4 && x === 1;
      v.set(x, y, 2, handle ? 'steel' : 'glass', tone(handle ? C.steel : glassLight, x, y, 2, 0.05));
    }
  }
  // Top frame and corner posts.
  for (const x of [0, 3]) {
    for (let y = 1; y <= 7; y++) {
      for (const z of [0, 2]) {
        if (x === 0 || x === 3) v.set(x, y, z, 'steel', tone(trim, x, y, z, 0.04));
      }
    }
  }
  for (let x = 1; x <= 2; x++) {
    v.set(x, 7, 0, 'steel', tone(trim, x, 7, 0, 0.04));
    v.set(x, 7, 2, 'steel', tone(trim, x, 7, 2, 0.04));
  }
  // Shower head and riser on the back wall.
  v.set(1, 6, 1, 'steel', tone(C.steel, 1, 6, 1, 0.05));
  v.set(2, 6, 1, 'steel', tone(C.steel, 2, 6, 1, 0.05));
  v.set(2, 5, 1, 'steel', tone(C.steelDark, 2, 5, 1, 0.05));
  return finalize('shower-stall', 'Shower Stall', 'object', 'A glass shower enclosure with a stone tray, sliding door and chrome shower head.', 0.42, v.cells());
}

function washingMachine(): Blueprint {
  const v = new Vox();
  const white = '#eef0f1';
  const whiteDim = '#d6dadd';
  const steel = C.steel;
  // White cabinet body.
  for (let y = 0; y <= 4; y++) {
    for (let x = 0; x <= 3; x++) {
      for (const z of [0, 1]) v.set(x, y, z, 'paint', tone(whiteDim, x, y, z, 0.04));
    }
  }
  // Front face: kick plate, round porthole door, controls and drawer.
  for (let x = 0; x <= 3; x++) {
    v.set(x, 0, 2, 'steel', tone(C.steelDark, x, 0, 2, 0.05));
    v.set(x, 4, 2, 'paint', tone(white, x, 4, 2, 0.04));
  }
  for (let x = 0; x <= 3; x++) {
    for (let y = 1; y <= 2; y++) {
      const porthole = (x === 1 || x === 2) && y <= 2;
      v.set(x, y, 2, porthole ? 'glass' : 'paint', tone(porthole ? C.glassBlue : white, x, y, 2, 0.05));
    }
  }
  v.set(1, 1, 2, 'glass', tone(C.glassLight, 1, 1, 2, 0.05));
  for (let x = 0; x <= 3; x++) v.set(x, 3, 2, 'steel', tone(steel, x, 3, 2, 0.05));
  v.set(2, 3, 2, 'dark', tone(C.charcoal, 2, 3, 2, 0.05));
  v.set(0, 3, 2, 'dark', tone(C.charcoal, 0, 3, 2, 0.05));
  v.set(1, 3, 2, 'paint', tone(C.glassTeal, 1, 3, 2, 0.05));
  return finalize('washing-machine', 'Washing Machine', 'object', 'A white front-loading washing machine with a round blue glass door and dial.', 0.4, v.cells());
}

function fridge(): Blueprint {
  const v = new Vox();
  const white = '#edf0f2';
  const whiteDim = '#d8dde0';
  // Tall cabinet body and door faces.
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 2; x++) {
      v.set(x, y, 0, 'paint', tone(whiteDim, x, y, 0, 0.04));
      const freezer = y >= 5;
      v.set(x, y, 1, 'paint', tone(freezer ? '#dfe7e8' : white, x, y, 1, 0.04));
    }
  }
  // Split between fridge and freezer, with steel handles.
  for (let x = 0; x <= 2; x++) v.set(x, 5, 1, 'steel', tone(C.steel, x, 5, 1, 0.04));
  v.set(0, 3, 1, 'steel', tone(C.steelDark, 0, 3, 1, 0.05));
  v.set(0, 4, 1, 'steel', tone(C.steelDark, 0, 4, 1, 0.05));
  v.set(0, 6, 1, 'steel', tone(C.steelDark, 0, 6, 1, 0.05));
  v.set(0, 7, 1, 'steel', tone(C.steelDark, 0, 7, 1, 0.05));
  // Magnets and a shopping note on the fridge door.
  v.set(2, 2, 1, 'paint', tone(C.accent, 2, 2, 1, 0.04));
  v.set(1, 3, 1, 'paint', tone(C.coral, 1, 3, 1, 0.04));
  v.set(2, 4, 1, 'paint', tone(C.cream, 2, 4, 1, 0.04));
  // Vent grille at the base.
  for (let x = 0; x <= 2; x++) v.set(x, 0, 1, 'dark', tone(C.charcoal, x, 0, 1, 0.05));
  return finalize('fridge', 'Fridge', 'object', 'A tall white fridge with a separate freezer door, steel handles and a few magnets.', 0.42, v.cells());
}

function ovenStove(): Blueprint {
  const v = new Vox();
  const steel = C.steel;
  const dark = C.charcoal;
  // Oven cabinet.
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x <= 3; x++) {
      for (const z of [0, 1]) v.set(x, y, z, 'steel', tone(C.steelBlue, x, y, z, 0.05));
    }
  }
  // Front: oven window, handle and control knobs.
  for (let x = 0; x <= 3; x++) {
    v.set(x, 3, 2, 'steel', tone(steel, x, 3, 2, 0.04));
    v.set(x, 0, 2, 'dark', tone(dark, x, 0, 2, 0.05));
  }
  for (let x = 1; x <= 2; x++) {
    for (let y = 1; y <= 2; y++) v.set(x, y, 2, 'glass', tone(C.glassDark, x, y, 2, 0.05));
  }
  v.set(0, 2, 2, 'dark', tone(dark, 0, 2, 2, 0.05));
  v.set(3, 2, 2, 'dark', tone(dark, 3, 2, 2, 0.05));
  v.set(1, 3, 2, 'dark', tone(C.steelDark, 1, 3, 2, 0.05));
  for (let x = 0; x <= 3; x++) v.set(x, 2, 2, x === 1 || x === 2 ? 'steel' : 'dark', tone(x === 1 || x === 2 ? steel : C.steelDark, x, 2, 2, 0.05));
  // Cooktop with two glowing burner rings.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) {
      const burner = (x === 1 || x === 2) && (z === 1 || z === 2);
      v.set(x, 4, z, 'dark', tone(burner ? '#3a4046' : dark, x, 4, z, 0.05));
    }
  }
  for (let x = 1; x <= 2; x++) {
    v.set(x, 4, 1, 'paint', tone(C.orange, x, 4, 1, 0.05));
  }
  // Back splash guard.
  for (let x = 0; x <= 3; x++) v.set(x, 5, 0, 'steel', tone(steel, x, 5, 0, 0.04));
  return finalize('oven-stove', 'Oven Stove', 'object', 'A steel kitchen range with a glass oven door, control knobs and two glowing burners.', 0.4, v.cells());
}

function sofa(): Blueprint {
  const v = new Vox();
  const fabric = '#3f7f8f';
  const fabricLight = '#5fa1b0';
  const fabricDark = '#2f6270';
  const wood = C.woodDark;
  // Base and low feet.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'wood', tone(x === 0 || x === 5 ? wood : fabricDark, x, 0, z, 0.06));
  }
  // Backrest.
  for (let x = 0; x <= 5; x++) {
    for (let y = 1; y <= 2; y++) {
      const seam = x === 2 || x === 3;
      v.set(x, y, 0, 'paint', tone(seam ? fabricDark : fabric, x, y, 0, 0.05));
    }
  }
  // Arms.
  for (const x of [0, 5]) {
    for (let y = 1; y <= 2; y++) {
      for (let z = 1; z <= 2; z++) v.set(x, y, z, 'paint', tone(fabricDark, x, y, z, 0.05));
    }
  }
  // Seat cushions.
  for (let x = 1; x <= 4; x++) {
    for (let z = 1; z <= 2; z++) {
      const cushion = x <= 2 ? fabricLight : '#4f95a5';
      v.set(x, 1, z, 'paint', tone(cushion, x, 1, z, 0.06));
    }
  }
  // Two scatter cushions.
  v.set(1, 2, 1, 'paint', tone(C.gold, 1, 2, 1, 0.05));
  v.set(4, 2, 1, 'paint', tone(C.terracotta, 4, 2, 1, 0.05));
  return finalize('sofa', 'Sofa', 'object', 'A three-seat teal sofa with soft cushions, dark arms and two scatter pillows.', 0.44, v.cells());
}

function armchair(): Blueprint {
  const v = new Vox();
  const fabric = '#b9553f';
  const fabricLight = '#d4765d';
  const fabricDark = '#8f3f2f';
  // Base.
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 2; z++) v.set(x, 0, z, 'wood', tone(x === 0 || x === 3 ? C.woodDark : fabricDark, x, 0, z, 0.06));
  }
  // Backrest.
  for (let x = 0; x <= 3; x++) {
    for (let y = 1; y <= 2; y++) v.set(x, y, 0, 'paint', tone(fabric, x, y, 0, 0.05));
  }
  // Arms.
  for (const x of [0, 3]) {
    for (let y = 1; y <= 2; y++) {
      for (let z = 1; z <= 2; z++) v.set(x, y, z, 'paint', tone(fabricDark, x, y, z, 0.05));
    }
  }
  // Seat cushion and a small pillow.
  for (let x = 1; x <= 2; x++) {
    for (let z = 1; z <= 2; z++) v.set(x, 1, z, 'paint', tone(fabricLight, x, 1, z, 0.05));
  }
  v.set(1, 2, 1, 'paint', tone(C.creamLight, 1, 2, 1, 0.05));
  return finalize('armchair', 'Armchair', 'object', 'A single rust-red armchair with padded arms and a cream cushion.', 0.44, v.cells());
}

function diningTable(): Blueprint {
  const v = new Vox();
  const wood = '#9b6b3e';
  const woodLight = '#b7834f';
  // Table top with a pale runner.
  for (let x = 0; x <= 5; x++) {
    for (let z = 1; z <= 2; z++) {
      const runner = x >= 1 && x <= 4 && z === 1;
      v.set(x, 2, z, 'wood', tone(runner ? C.cream : (x + z) % 2 === 0 ? woodLight : wood, x, 2, z, 0.06));
    }
  }
  // Four legs.
  for (const x of [0, 5]) {
    for (const z of [1, 2]) {
      v.set(x, 0, z, 'wood', tone(C.woodDark, x, 0, z, 0.05));
      v.set(x, 1, z, 'wood', tone(C.woodDark, x, 1, z, 0.05));
    }
  }
  // Plates, bowl and a candle on top.
  v.set(1, 3, 1, 'paint', tone(C.creamLight, 1, 3, 1, 0.03));
  v.set(4, 3, 2, 'paint', tone(C.creamLight, 4, 3, 2, 0.03));
  v.set(2, 3, 2, 'paint', tone(C.terracotta, 2, 3, 2, 0.05));
  v.set(3, 3, 1, 'paint', tone(C.gold, 3, 3, 1, 0.05));
  v.set(3, 4, 1, 'paint', tone(C.creamLight, 3, 4, 1, 0.04));
  return finalize('dining-table', 'Dining Table', 'object', 'A timber dining table with a pale runner, plates, a bowl and a candle.', 0.42, v.cells());
}

function bookshelf(): Blueprint {
  const v = new Vox();
  const frame = C.woodDark;
  const back = '#5d3f27';
  const bookCols = ['#b8543f', '#3d7f95', '#d9a441', '#4f8060', '#7a5aa0', '#d4c3a1'];
  // Back panel.
  for (let y = 0; y <= 7; y++) {
    for (let x = 0; x <= 5; x++) v.set(x, y, 0, 'wood', tone(back, x, y, 0, 0.05));
  }
  // Side posts, shelves and top cap.
  for (const x of [0, 5]) {
    for (let y = 0; y <= 7; y++) v.set(x, y, 1, 'wood', tone(frame, x, y, 1, 0.05));
  }
  for (const y of [0, 2, 4, 6, 7]) {
    for (let x = 1; x <= 4; x++) v.set(x, y, 1, 'wood', tone(frame, x, y, 1, 0.05));
  }
  // Rows of colored books.
  for (const y of [1, 3, 5]) {
    for (let x = 1; x <= 4; x++) {
      const col = bookCols[(x + y * 2) % bookCols.length];
      v.set(x, y, 1, 'paint', tone(col, x, y, 1, 0.06));
    }
  }
  // A trailing bookend and a small vase on top.
  v.set(1, 5, 1, 'steel', tone(C.steel, 1, 5, 1, 0.05));
  v.set(2, 7, 1, 'paint', tone(C.glassTeal, 2, 7, 1, 0.05));
  v.set(3, 7, 1, 'paint', tone(C.glassLight, 3, 7, 1, 0.05));
  return finalize('bookshelf', 'Bookshelf', 'object', 'A tall dark-wood bookcase packed with colorful books and a small vase on top.', 0.42, v.cells());
}

function wardrobe(): Blueprint {
  const v = new Vox();
  const wood = '#8a5a35';
  const woodLight = '#a97445';
  const woodDark = '#5f3e24';
  // Cabinet carcass.
  for (let x = 0; x <= 3; x++) {
    for (let y = 0; y <= 6; y++) v.set(x, y, 0, 'wood', tone(woodDark, x, y, 0, 0.05));
  }
  for (const y of [0, 6]) {
    for (let x = 0; x <= 3; x++) {
      for (let z = 1; z <= 1; z++) v.set(x, y, z, 'wood', tone(wood, x, y, z, 0.05));
    }
  }
  // Two tall doors with inset panels and steel handles.
  for (let y = 1; y <= 5; y++) {
    for (const x of [1, 2]) {
      const panel = y === 2 || y === 4;
      v.set(x, y, 1, 'wood', tone(panel ? woodLight : wood, x, y, 1, 0.05));
    }
  }
  v.set(1, 3, 1, 'steel', tone(C.steel, 1, 3, 1, 0.04));
  v.set(2, 3, 1, 'steel', tone(C.steel, 2, 3, 1, 0.04));
  // Sides and molded top.
  for (const x of [0, 3]) {
    for (let y = 0; y <= 6; y++) v.set(x, y, 1, 'wood', tone(wood, x, y, 1, 0.05));
  }
  for (let x = 0; x <= 3; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 7, z, 'wood', tone(woodDark, x, 7, z, 0.05));
  }
  return finalize('wardrobe', 'Wardrobe', 'object', 'A tall wooden wardrobe with two paneled doors, steel handles and a molded top.', 0.44, v.cells());
}

function mattress(): Blueprint {
  const v = new Vox();
  const quilt = '#f1ede3';
  const quiltDim = '#ddd6c6';
  const stripe = '#5c8fa8';
  // Lower mattress with a blue edge stripe.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 2; z++) {
      for (let y = 0; y <= 1; y++) {
        const edge = x === 0 || x === 5 || z === 0 || z === 2;
        const band = y === 1 && edge;
        v.set(x, y, z, 'paint', tone(band ? stripe : edge ? quiltDim : quilt, x, y, z, 0.05));
      }
    }
  }
  // Second mattress set back on top.
  for (let x = 0; x <= 4; x++) {
    for (let z = 0; z <= 1; z++) {
      for (let y = 2; y <= 3; y++) {
        const tuft = (x + z + y) % 3 === 0;
        v.set(x, y, z, 'paint', tone(tuft ? quiltDim : quilt, x, y, z, 0.05));
      }
    }
  }
  // Two pillows.
  for (const x of [0, 1]) {
    for (let z = 0; z <= 1; z++) v.set(x, 4, z, 'paint', tone('#ffffff', x, 4, z, 0.04));
  }
  for (const x of [3, 4]) {
    for (let z = 0; z <= 1; z++) v.set(x, 4, z, 'paint', tone(stripe, x, 4, z, 0.05));
  }
  return finalize('mattress', 'Mattress', 'object', 'Two stacked quilted mattresses with blue edge trim and two pillows.', 0.42, v.cells());
}

function tvStand(): Blueprint {
  const v = new Vox();
  const wood = C.woodDark;
  const woodLight = C.wood;
  const dark = C.charcoal;
  // Low media cabinet with doors and an open shelf.
  for (let x = 0; x <= 5; x++) {
    for (let y = 0; y <= 1; y++) {
      for (const z of [0, 1]) {
        const front = z === 1;
        const shelf = front && (x === 2 || x === 3);
        const door = front && (x === 0 || x === 1 || x === 4 || x === 5);
        v.set(x, y, z, 'wood', tone(shelf ? dark : door ? wood : woodLight, x, y, z, 0.05));
      }
    }
  }
  // Top slab.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 2, z, 'wood', tone(wood, x, 2, z, 0.05));
  }
  // TV stand, frame and blue screen.
  for (let x = 2; x <= 3; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 3, z, 'steel', tone(C.steelDark, x, 3, z, 0.05));
  }
  for (let x = 1; x <= 4; x++) {
    for (let y = 3; y <= 5; y++) {
      const screen = (x === 2 || x === 3) && y === 4;
      if (x >= 1 && x <= 4) v.set(x, y, 0, 'paint', tone(screen ? C.glassBlue : dark, x, y, 0, 0.05));
    }
  }
  v.set(2, 5, 0, 'paint', tone(C.glassLight, 2, 5, 0, 0.04));
  // Soundbar in front of the TV.
  v.set(2, 3, 1, 'dark', tone(dark, 2, 3, 1, 0.05));
  v.set(3, 3, 1, 'dark', tone(dark, 3, 3, 1, 0.05));
  return finalize('tv-stand', 'TV Stand', 'object', 'A low timber TV cabinet with a flat screen, soundbar and open media shelf.', 0.42, v.cells());
}

function piano(): Blueprint {
  const v = new Vox();
  const ebony = '#262a2e';
  const ebonyLight = '#3a4046';
  const ivory = '#f2eedf';
  // Upright cabinet body.
  for (let x = 0; x <= 5; x++) {
    for (let y = 0; y <= 4; y++) {
      for (const z of [0, 1]) v.set(x, y, z, 'paint', tone(ebony, x, y, z, 0.05));
    }
  }
  // Keyboard ledge with white and black keys.
  for (let x = 0; x <= 5; x++) {
    const black = x === 1 || x === 3;
    v.set(x, 3, 2, 'paint', tone(black ? C.charcoal : ivory, x, 3, 2, 0.04));
    if (black) v.set(x, 4, 2, 'paint', tone(C.charcoal, x, 4, 2, 0.04));
  }
  // Fallboard above the keys and two gold pedals.
  for (let x = 0; x <= 5; x++) v.set(x, 4, 2, 'paint', tone(ebonyLight, x, 4, 2, 0.05));
  v.set(2, 0, 2, 'paint', tone(C.gold, 2, 0, 2, 0.05));
  v.set(3, 0, 2, 'paint', tone(C.gold, 3, 0, 2, 0.05));
  // Top lid and raised music desk.
  for (let x = 0; x <= 5; x++) {
    for (let z = 0; z <= 1; z++) v.set(x, 5, z, 'paint', tone(ebonyLight, x, 5, z, 0.05));
  }
  for (let x = 1; x <= 4; x++) v.set(x, 6, 0, 'paint', tone(ebony, x, 6, 0, 0.05));
  // Two sheet music pages on the desk.
  v.set(2, 7, 0, 'paint', tone(C.creamLight, 2, 7, 0, 0.03));
  v.set(3, 7, 0, 'paint', tone(C.cream, 3, 7, 0, 0.03));
  return finalize('piano', 'Piano', 'object', 'A glossy black upright piano with ivory keys, a raised music desk and gold pedals.', 0.42, v.cells());
}

export function objectsExtra3(): Blueprint[] {
  return [
    waterFilledBarrier(),
    chainFencePanel(),
    stepLadder(),
    paintCans(),
    tarpPile(),
    roofTilePallet(),
    plywoodSheets(),
    insulationBales(),
    windowFrames(),
    doorStack(),
    sinkVanity(),
    bathtub(),
    showerStall(),
    washingMachine(),
    fridge(),
    ovenStove(),
    sofa(),
    armchair(),
    diningTable(),
    bookshelf(),
    wardrobe(),
    mattress(),
    tvStand(),
    piano(),
  ];
}

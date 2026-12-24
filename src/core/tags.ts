import type { Blueprint, Category } from './blueprints';

/* ------------------------------------------------------------------ */
/* Catalogue tags                                                      */
/* ------------------------------------------------------------------ */

export const TAG_LABELS: Record<string, string> = {
  landmark: 'Landmarks',
  home: 'Homes',
  shop: 'Shops & food',
  civic: 'Civic',
  work: 'Works & jobs',
  sport: 'Sport',
  fun: 'Leisure & fun',
  animal: 'Animals',
  person: 'Famous people',
  character: 'Movie characters',
  toy: 'Toys',
  random: 'Random',
  street: 'Street',
  garden: 'Garden',
};

/** Tag chips shown in each tab, in display order. Tags not listed here follow. */
export const CATEGORY_TAGS: Record<Category, string[]> = {
  building: ['landmark', 'civic', 'fun', 'shop', 'home', 'sport', 'work'],
  object: ['animal', 'person', 'character', 'toy', 'random', 'street', 'garden', 'work'],
  vehicle: [],
};

export function tagLabel(tag: string): string {
  return TAG_LABELS[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1);
}

/** Adds tags to a blueprint without dropping tags it already has. */
export function tagged(bp: Blueprint, ...tags: string[]): Blueprint {
  const next = Array.from(new Set([...(bp.tags ?? []), ...tags]));
  return { ...bp, tags: next };
}

/** Search text for one blueprint: name, description, id and tags. */
export function tagHaystack(bp: Blueprint): string {
  const tags = bp.tags ?? [];
  return `${bp.name} ${bp.description} ${bp.id} ${tags.join(' ')} ${tags.map(tagLabel).join(' ')}`.toLowerCase();
}

/* Keyword rules give the existing library useful tags without touching every model. */

const BUILDING_RULES: Array<[RegExp, string]> = [
  [
    /^(eiffel-tower|great-pyramid|roman-colosseum|leaning-tower-of-pisa|taj-mahal|big-ben|empire-state|burj-khalifa|sydney-opera-house|parthenon|statue-of-liberty|christ-the-redeemer|machu-picchu|stonehenge|neuschwanstein-castle|tower-bridge|sagrada-familia|washington-monument|lincoln-memorial|arc-de-triomphe|brandenburg-gate|notre-dame|white-house|buckingham-palace|tokyo-tower|cn-tower|space-needle|golden-gate-bridge|great-sphinx|petra-treasury|angkor-wat|forbidden-city|great-wall-tower|blue-mosque|cologne-cathedral|us-capitol|osaka-castle|mont-saint-michel|hallgrimskirkja|burj-al-arab|taipei-101|chrysler-building|flatiron-building|the-shard|marina-bay-sands|helios-tower|meridian-spire|clock-tower|grand-cathedral|pagoda|saint-basils-cathedral)$/,
    'landmark',
  ],
  [
    /^(mercer-loft|aster-hotel|resort-hotel|boathouse|family-house|apartment-block|townhouse-row|cottage|bungalow|villa|farmhouse|motel|helios-house)$/,
    'home',
  ],
  [
    /^(bakery|butcher-shop|bookshop|flower-shop|barber-shop|pharmacy|supermarket|pizzeria|diner|corner-shop|corner-cafe|petrol-station|laundromat)$/,
    'shop',
  ],
  [
    /^(juniper-library|police-station|fire-station|bank|post-office|train-station|bus-garage|museum|art-gallery|community-hall|courthouse|medical-centre|high-school|embassy|primary-school|small-hospital|chapel|parish-church|civic-car-park|parking-garage|toll-booth)$/,
    'civic',
  ],
  [
    /^(beacon-offices|office-campus|water-tower|grain-silo|factory|sawmill|power-station|warehouse|hangar|car-wash|airport-control-tower|stable|greenhouse|red-barn|windmill|lighthouse)$/,
    'work',
  ],
  [/^(colossus-arena|gym|skating-rink)$/, 'sport'],
  [
    /^(aquarium|planetarium|observatory|arcade|bowling-alley|casino|cinema|theatre|zoo-pavilion|conservatory|toy-shop|sweet-shop|play-castle|treehouse|space-centre|lido|football-stadium)$/,
    'fun',
  ],
];

const OBJECT_RULES: Array<[RegExp, string]> = [
  [
    /^(timber-crates|dumpster|concrete-barrier|steel-drums|shipping-container|scaffold-tower|water-tank|brick-pallet|site-generator|steel-barricades|site-toilet|bollard|utility-box|electrical-cabinet|traffic-mirror|parking-meter|wheelbarrow|ladder|toolbox|cement-bags|sand-pile|gravel-pile|pipe-stack|steel-beams|rebar-bundle|pallet-stack|gas-cylinders|air-compressor|portable-light-tower|cooler-box|water-filled-barrier|chain-fence-panel|step-ladder|paint-cans|tarp-pile|roof-tile-pallet|plywood-sheets|insulation-bales|window-frames|door-stack|pallet-jack|concrete-pipe-section|cable-reel|steel-coil|excavator-bucket|site-office-cabin|recycle-bins|workbench|milk-churns|anvil|wood-pile|hay-bales)$/,
    'work',
  ],
  [
    /^(park-bench|traffic-cones|street-lamp|market-stall|cafe-set|vending-machine|cash-machine|phone-box|post-box|newspaper-stand|shopping-cart|trash-bags|road-barrier|traffic-light|road-sign|fire-hydrant|bus-shelter|bicycle-rack|parcel-locker|ticket-machine|street-sign|bicycle|scooter|ice-cream-cart|coffee-cart|hot-dog-stand|fruit-stand|book-stall|chalkboard-sign|mailbox-stand|street-clock|flagpole|photo-booth|ticket-booth|cardboard-boxes|wooden-fence|stone-fountain|flower-stand)$/,
    'street',
  ],
  [
    /^(planter-box|swing-set|slide|seesaw|sandbox|bird-bath|flower-pot|hedge|shrub|umbrella-table|deck-chair|kayak|row-boat|dinghy|beach-umbrella|lifeguard-chair|campfire|tent|camping-chair|birdhouse|dog-house|chicken-coop|beehive|gazebo|surfboard-rack|bbq-grill|picnic-table)$/,
    'garden',
  ],
  [
    /^(sofa|armchair|dining-table|bookshelf|wardrobe|mattress|tv-stand|piano|sink-vanity|bathtub|shower-stall|washing-machine|fridge|oven-stove|speaker-stack)$/,
    'street',
  ],
  [/^(garden-statue|scarecrow|jukebox|punching-bag|arcade-cabinet|pool-table|skate-ramp|balloon-stand|popcorn-cart)$/, 'random'],
];

/** Tags for built-in items that have no tags yet. */
export function inferTags(bp: Blueprint): string[] {
  if (bp.category === 'vehicle') return [];
  const rules = bp.category === 'building' ? BUILDING_RULES : OBJECT_RULES;
  const key = bp.id;
  const out: string[] = [];
  for (const [re, tag] of rules) if (re.test(key)) out.push(tag);
  return out;
}

export function autoTag(bp: Blueprint): Blueprint {
  if (bp.tags?.length) return bp;
  const tags = inferTags(bp);
  return tags.length ? { ...bp, tags } : bp;
}

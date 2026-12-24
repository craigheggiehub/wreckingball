import '@fontsource-variable/space-grotesk';
import '@fontsource/bebas-neue';
import './styles.css';
import RAPIER from '@dimforge/rapier3d-compat';
import {
  BUILTIN_BUILDINGS,
  BUILTIN_LIBRARY,
  TEXT_MAX_CHARS,
  TEXT_PALETTES,
  blueprintFromJSON,
  blueprintTemplate,
  buildTextBlueprint,
  cleanText,
  defaultTargetFor,
  layoutText,
  textUnitFor,
  MAT_LABELS,
  type Blueprint,
  type Category,
  type MatKey,
} from './core/blueprints';
import { CATEGORY_TAGS, tagHaystack, tagLabel } from './core/tags';
import { SoundFX } from './core/audio';
import { BUILD_MODES, getBuildMode, type BuildMode, type ModeId } from './core/modes';
import {
  Game,
  WEAPON_MAX,
  isWeaponTool,
  type CabLook,
  type GameStats,
  type HudInsets,
  type Tool,
  type ViewPreset,
  type WeaponAmmo,
  type WeaponId,
} from './game/Game';
import { drawBlueprintThumb, drawTextPreview } from './ui/thumb';

const STORAGE_KEY = 'helios-blocks.blueprints.v1';
const SOUND_KEY = 'helios-blocks.sound.v1';
const REPLAY_KEY = 'helios-blocks.replay.v1';
const COMPANY_KEY = 'helios-blocks.company.v1';
const CONTRACT_KEY = 'helios-blocks.contract.v1';
const COMPANY_START_FUNDS = 18000;
const VIEW_CYCLE: ViewPreset[] = ['hero', 'close', 'side', 'high'];
// Frozen mode pool: daily challenges must not change when new block modes are added.
const DAILY_MODE_POOL: ModeId[] = ['realistic', 'cartoon', 'lego', 'paper', 'concrete', 'rubber', 'space', 'ice', 'foam'];

type RegionId = 'county' | 'uk' | 'europe' | 'world';
type TravelMode = 'road' | 'rail' | 'boat' | 'air';
type JobPhase = 'travel' | 'setup' | 'demolish' | 'teardown';
/** Client offer quality. Gold = good terms, fair = standard terms, risky = big pay but harsh penalties. */
type OfferTone = 'gold' | 'fair' | 'risky';

interface ContractDef {
  id: string;
  client: string;
  buildingId: string;
  siteName: string;
  brief: string;
  region: RegionId;
  location: string;
  travelMode: TravelMode;
  travelMiles: number;
  /** Travel cost paid on booking. */
  travelCost: number;
  /** Full payout for 100% destruction. */
  payout: number;
  /** Site setup cost paid on booking. */
  setupCost: number;
  /** Equipment teardown and pack-up cost paid on settlement. */
  teardownCost: number;
  deadlineSec: number;
  targetPct: number;
  crewRate: number;
  lateFee: number;
  debrisFine: number;
  completionBonus: number;
  /** Profession level needed to bid for this job. */
  profession: number;
  /** Company funds needed to bid for this bigger job. */
  minFunds: number;
  /** Job complexity stars, 1 to 4. */
  complexity: number;
  /** 'building' single site or 'street' multi-building clearance. */
  kind?: 'building' | 'street';
  /** Street contracts: every building in the job (buildingId is the first). */
  buildingIds?: string[];
  /** Objects placed on site as part of the job (street contracts). */
  propIds?: string[];
  /** Client offer quality: gold (good terms), fair, or risky (bad terms). */
  offer?: OfferTone;
  /** Paid with the settlement when the job is done. */
  signingBonus?: number;
  /** Penalty charged if the target is not reached. */
  breachPenalty?: number;
  /** Extra fixed cost on the settlement from the client contract clause. */
  overhead?: number;
}

interface RegionDef {
  id: RegionId;
  name: string;
  blurb: string;
  /** Profession level needed to unlock this region. */
  unlock: number;
}

const REGIONS: RegionDef[] = [
  { id: 'county', name: 'County', blurb: 'Local sites around the yard. Short road trips.', unlock: 1 },
  { id: 'uk', name: 'United Kingdom', blurb: 'Landmark jobs across the UK by road and rail.', unlock: 2 },
  { id: 'europe', name: 'Europe', blurb: 'Historic sites across the Channel by road and boat.', unlock: 3 },
  { id: 'world', name: 'World', blurb: 'Famous sites worldwide by sea freight and air.', unlock: 4 },
];

const REGION_MAP: Record<RegionId, RegionDef> = {
  county: REGIONS[0],
  uk: REGIONS[1],
  europe: REGIONS[2],
  world: REGIONS[3],
};

interface ProfessionDef {
  level: number;
  title: string;
  unlock: string;
  /** Jobs needed to reach this level (or the net target below, where set). */
  jobs?: number;
  net?: number;
}

const PROFESSION_LEVELS: ProfessionDef[] = [
  { level: 1, title: 'New Start-up', unlock: 'County jobs · road travel' },
  { level: 2, title: 'Licensed Crew', jobs: 1, unlock: 'UK jobs · road and rail travel' },
  { level: 3, title: 'Site Master', jobs: 4, net: 60000, unlock: 'Europe jobs · boat and road travel' },
  { level: 4, title: 'City Legend', jobs: 8, net: 160000, unlock: 'World jobs · sea and air freight' },
];

const TRAVEL_MODES: Record<TravelMode, { label: string; title: string; note: string }> = {
  road: { label: 'Road', title: 'On the road.', note: 'The crew and rig roll out on company lorries.' },
  rail: { label: 'Rail', title: 'Rolling by rail.', note: 'The rig rides the freight line to the city yard.' },
  boat: { label: 'Boat', title: 'Across the water.', note: 'Cranes and lorries cross by ferry and freight ship.' },
  air: { label: 'Air', title: 'Wheels up.', note: 'Heavy lift aircraft carry the kit to the far site.' },
};

interface ContractQuote {
  gross: number;
  bonus: number;
  travel: number;
  setup: number;
  teardown: number;
  crew: number;
  fines: number;
  lateFee: number;
  /** Fixed overheads charged on this settlement (base + client clause + asset upkeep). */
  overhead: number;
  /** Good-client signing bonus, paid only when the target is reached. */
  signingBonus: number;
  /** Bad-client breach penalty, charged only when the target is missed. */
  breachPenalty: number;
  net: number;
  lateSec: number;
  reached: boolean;
}

interface ActiveContract {
  def: ContractDef;
  /** Set when demolition starts; 0 while the crew travels or sets up. */
  startMs: number;
  bpName: string;
  phase: JobPhase;
  /** Company cash before the booking fee (travel + setup) was taken. */
  fundsBefore: number;
}

interface ContractSettlement {
  def: ContractDef;
  bpName: string;
  elapsed: number;
  pct: number;
  escaped: number;
  /** Sum of the farthest metres each escaped block has been outside the containment area. */
  escapeDistance: number;
  quote: ContractQuote;
  flag: 'complete' | 'early' | 'late';
  /** Company cash before the booking fee was taken; fundsBefore + quote.net = fundsAfter. */
  fundsBefore: number;
  fundsAfter: number;
}

interface LastJobSummary {
  siteName: string;
  pct: number;
  net: number;
  /** Currency code of the job country, so the last-job line can show local money too. */
  currency?: string;
}

interface CompanyState {
  funds: number;
  jobsDone: number;
  totalNet: number;
  bestNet: number;
  upgrades: string[];
  /** Jobs settled below the target, which charged a breach penalty. */
  breaches?: number;
  lastJob?: LastJobSummary;
}

type UpgradeId = 'crew' | 'netting' | 'foreman' | 'cleanup' | 'flatbed' | 'skip-lorry' | 'mobile-crane';
type UpgradeGroup = 'crew' | 'kit' | 'vehicle';

interface CompanyUpgrade {
  id: UpgradeId;
  name: string;
  role: string;
  cost: number;
  blurb: string;
  effect: string;
  group: UpgradeGroup;
  /** Running cost added to every settlement's overheads while owned. */
  upkeep: number;
}

/** Fixed company overheads charged on every settlement before asset upkeep. */
const OVERHEAD_BASE = 300;

const UPGRADES: CompanyUpgrade[] = [
  {
    id: 'crew',
    name: 'Second Crew',
    role: 'Two extra labourers',
    cost: 3500,
    blurb: 'A bigger crew clears rubble faster and keeps the site moving.',
    effect: 'Crew wages −30%',
    group: 'crew',
    upkeep: 120,
  },
  {
    id: 'cleanup',
    name: 'Second Clean-up Shift',
    role: 'Extra sweepers and skip',
    cost: 2800,
    blurb: 'A second clean-up shift chases stray blocks off the street and loads the skips faster.',
    effect: 'Debris fines −40%',
    group: 'crew',
    upkeep: 140,
  },
  {
    id: 'foreman',
    name: 'Site Foreman',
    role: 'Senior supervisor',
    cost: 4500,
    blurb: 'A steady foreman keeps the client calm when the clock runs over.',
    effect: 'Late fee −50%',
    group: 'crew',
    upkeep: 90,
  },
  {
    id: 'netting',
    name: 'Safety Netting',
    role: 'Containment kit',
    cost: 3000,
    blurb: 'Catch netting around the boundary stops stray blocks from costing full price.',
    effect: 'Debris fines −50%',
    group: 'kit',
    upkeep: 40,
  },
  {
    id: 'flatbed',
    name: 'Flatbed Lorry',
    role: 'Rig transporter',
    cost: 5200,
    blurb: 'A company flatbed hauls the crane and ball on every job and cuts travel bills.',
    effect: 'Travel cost −25%',
    group: 'vehicle',
    upkeep: 170,
  },
  {
    id: 'skip-lorry',
    name: 'Skip Lorry',
    role: 'Skip swap truck',
    cost: 3800,
    blurb: 'The skip lorry swaps full skips on site and speeds up the pack-up at the end.',
    effect: 'Teardown cost −40%',
    group: 'vehicle',
    upkeep: 130,
  },
  {
    id: 'mobile-crane',
    name: 'Mobile Crane',
    role: 'Second crane',
    cost: 6500,
    blurb: 'A mobile crane helps raise the rig on every site and cuts setup time and cost.',
    effect: 'Setup cost −30%',
    group: 'vehicle',
    upkeep: 190,
  },
];

const UPGRADE_GROUPS: Array<{ id: UpgradeGroup; label: string; note: string }> = [
  { id: 'crew', label: 'HIRE CREW', note: 'Staff on the payroll. Each hire adds upkeep on every job.' },
  { id: 'vehicle', label: 'PURCHASE VEHICLES', note: 'Plant for the yard. Vehicles cut job costs and add upkeep.' },
  { id: 'kit', label: 'KIT', note: 'Site safety equipment.' },
];

const SEED_CONTRACTS: ContractDef[] = [
  // County: local starter jobs, open from profession level 1.
  {
    id: 'toll-booth',
    client: 'Metro Toll Authority',
    buildingId: 'toll-booth',
    siteName: 'Toll Booth',
    brief: 'A tiny toll booth a short road trip from the yard. No travel, setup or teardown fees. A quick job when the company needs cash.',
    region: 'county',
    location: 'Riverside County',
    travelMode: 'road',
    travelMiles: 8,
    travelCost: 0,
    payout: 7000,
    setupCost: 0,
    teardownCost: 0,
    deadlineSec: 45,
    targetPct: 85,
    crewRate: 8,
    lateFee: 35,
    debrisFine: 10,
    completionBonus: 0.1,
    profession: 1,
    minFunds: 0,
    complexity: 1,
  },
  {
    id: 'corner-cafe',
    client: 'Riverside Bites Ltd',
    buildingId: 'corner-cafe',
    siteName: 'Corner Cafe',
    brief: 'Small two-storey cafe. A good first paid job for a new crane crew.',
    region: 'county',
    location: 'Riverside County',
    travelMode: 'road',
    travelMiles: 18,
    travelCost: 200,
    payout: 22000,
    setupCost: 2500,
    teardownCost: 600,
    deadlineSec: 70,
    targetPct: 85,
    crewRate: 22,
    lateFee: 120,
    debrisFine: 30,
    completionBonus: 0.12,
    profession: 1,
    minFunds: 1500,
    complexity: 1,
  },
  {
    id: 'car-wash',
    client: 'Sparkle Auto Wash',
    buildingId: 'car-wash',
    siteName: 'Car Wash',
    brief: 'A low drive-through wash with glass bays and a small office. A steady second job for a new crew.',
    region: 'county',
    location: 'Millbrook County',
    travelMode: 'road',
    travelMiles: 24,
    travelCost: 320,
    payout: 26000,
    setupCost: 3200,
    teardownCost: 700,
    deadlineSec: 75,
    targetPct: 85,
    crewRate: 24,
    lateFee: 130,
    debrisFine: 30,
    completionBonus: 0.12,
    profession: 1,
    minFunds: 4000,
    complexity: 1,
  },
  {
    id: 'conservatory',
    client: 'Botanic Society',
    buildingId: 'conservatory',
    siteName: 'Conservatory',
    brief: 'A glasshouse of steel, glass and brick. Turn on X-ray to find the frame before you swing.',
    region: 'county',
    location: 'Botanic County',
    travelMode: 'road',
    travelMiles: 32,
    travelCost: 420,
    payout: 30000,
    setupCost: 4500,
    teardownCost: 900,
    deadlineSec: 85,
    targetPct: 85,
    crewRate: 28,
    lateFee: 160,
    debrisFine: 35,
    completionBonus: 0.12,
    profession: 1,
    minFunds: 8000,
    complexity: 2,
  },
  // United Kingdom: bigger city landmarks, open from profession level 2.
  {
    id: 'helios-tower',
    client: 'Helios Holdings',
    buildingId: 'helios-tower',
    siteName: 'Helios Tower',
    brief: 'The London landmark. Steel frame, glass and heavy floors. More debris, more pay.',
    region: 'uk',
    location: 'London, UK',
    travelMode: 'road',
    travelMiles: 210,
    travelCost: 1800,
    payout: 48000,
    setupCost: 6000,
    teardownCost: 1500,
    deadlineSec: 100,
    targetPct: 85,
    crewRate: 38,
    lateFee: 240,
    debrisFine: 45,
    completionBonus: 0.15,
    profession: 2,
    minFunds: 12000,
    complexity: 2,
  },
  {
    id: 'big-ben',
    client: 'Parliament Estates',
    buildingId: 'big-ben',
    siteName: 'Big Ben',
    brief: 'The clock tower on the Thames. A tall stone shaft with a steel frame inside. Hit the base and let the bells fall.',
    region: 'uk',
    location: 'London, UK',
    travelMode: 'rail',
    travelMiles: 220,
    travelCost: 2400,
    payout: 64000,
    setupCost: 7200,
    teardownCost: 1800,
    deadlineSec: 115,
    targetPct: 85,
    crewRate: 46,
    lateFee: 300,
    debrisFine: 52,
    completionBonus: 0.16,
    profession: 2,
    minFunds: 18000,
    complexity: 3,
  },
  {
    id: 'tower-bridge',
    client: 'Port of London Authority',
    buildingId: 'tower-bridge',
    siteName: 'Tower Bridge',
    brief: 'Two stone towers and steel spans over the river. Bring the bridge down and keep every span inside the fence.',
    region: 'uk',
    location: 'London, UK',
    travelMode: 'rail',
    travelMiles: 220,
    travelCost: 2600,
    payout: 72000,
    setupCost: 7800,
    teardownCost: 1900,
    deadlineSec: 120,
    targetPct: 85,
    crewRate: 50,
    lateFee: 320,
    debrisFine: 55,
    completionBonus: 0.16,
    profession: 2,
    minFunds: 24000,
    complexity: 3,
  },
  {
    id: 'helios-house-hq',
    client: 'Helios Destruction Company plc',
    buildingId: 'helios-house',
    siteName: 'Helios House HQ',
    brief: 'Our own head office: four open floors, the staff car park and the lorry fleet. Bring Helios House down and keep the yard clear before the deadline.',
    region: 'uk',
    location: 'Riverside Yard, UK',
    travelMode: 'road',
    travelMiles: 5,
    travelCost: 300,
    payout: 92000,
    setupCost: 14000,
    teardownCost: 3200,
    deadlineSec: 140,
    targetPct: 85,
    crewRate: 62,
    lateFee: 430,
    debrisFine: 65,
    completionBonus: 0.2,
    profession: 2,
    minFunds: 26000,
    complexity: 4,
  },
  // Europe: cross-Channel landmarks, open from profession level 3.
  {
    id: 'eiffel-tower',
    client: 'Ville de Paris',
    buildingId: 'eiffel-tower',
    siteName: 'Eiffel Tower',
    brief: 'The iron lady of Paris. A tall steel lattice tower: scan the frame with X-ray, then break the legs.',
    region: 'europe',
    location: 'Paris, France',
    travelMode: 'boat',
    travelMiles: 280,
    travelCost: 4200,
    payout: 112000,
    setupCost: 9500,
    teardownCost: 2200,
    deadlineSec: 135,
    targetPct: 85,
    crewRate: 66,
    lateFee: 460,
    debrisFine: 70,
    completionBonus: 0.2,
    profession: 3,
    minFunds: 40000,
    complexity: 4,
  },
  {
    id: 'leaning-tower-of-pisa',
    client: 'Pisa Heritage Board',
    buildingId: 'leaning-tower-of-pisa',
    siteName: 'Leaning Tower of Pisa',
    brief: 'A marble tower that already leans. Cut the low side and let gravity finish the job.',
    region: 'europe',
    location: 'Pisa, Italy',
    travelMode: 'boat',
    travelMiles: 780,
    travelCost: 6800,
    payout: 128000,
    setupCost: 11500,
    teardownCost: 2600,
    deadlineSec: 140,
    targetPct: 85,
    crewRate: 72,
    lateFee: 500,
    debrisFine: 75,
    completionBonus: 0.2,
    profession: 3,
    minFunds: 55000,
    complexity: 4,
  },
  {
    id: 'sagrada-familia',
    client: 'Barcelona Works Trust',
    buildingId: 'sagrada-familia',
    siteName: 'Sagrada Familia',
    brief: 'A forest of stone spires and open arches. Take the spine out and the spires come down.',
    region: 'europe',
    location: 'Barcelona, Spain',
    travelMode: 'boat',
    travelMiles: 920,
    travelCost: 7600,
    payout: 148000,
    setupCost: 12500,
    teardownCost: 2800,
    deadlineSec: 145,
    targetPct: 85,
    crewRate: 80,
    lateFee: 540,
    debrisFine: 80,
    completionBonus: 0.2,
    profession: 3,
    minFunds: 70000,
    complexity: 4,
  },
  // World: famous far sites, open from profession level 4.
  {
    id: 'tokyo-tower',
    client: 'Tokyo Landmark Trust',
    buildingId: 'tokyo-tower',
    siteName: 'Tokyo Tower',
    brief: 'A tall steel lattice tower. Turn on X-ray to find the frame, then hit it hard.',
    region: 'world',
    location: 'Tokyo, Japan',
    travelMode: 'boat',
    travelMiles: 5900,
    travelCost: 12500,
    payout: 236000,
    setupCost: 16000,
    teardownCost: 3800,
    deadlineSec: 150,
    targetPct: 85,
    crewRate: 95,
    lateFee: 680,
    debrisFine: 90,
    completionBonus: 0.2,
    profession: 4,
    minFunds: 90000,
    complexity: 4,
  },
  {
    id: 'great-pyramid',
    client: 'Giza Antiquities Office',
    buildingId: 'great-pyramid',
    siteName: 'Great Pyramid',
    brief: 'Millions of stone blocks stacked in one mass. Missiles and charges open the face; the rest follows.',
    region: 'world',
    location: 'Giza, Egypt',
    travelMode: 'boat',
    travelMiles: 2400,
    travelCost: 15500,
    payout: 268000,
    setupCost: 18500,
    teardownCost: 4400,
    deadlineSec: 155,
    targetPct: 85,
    crewRate: 105,
    lateFee: 740,
    debrisFine: 95,
    completionBonus: 0.22,
    profession: 4,
    minFunds: 120000,
    complexity: 4,
  },
  {
    id: 'statue-of-liberty',
    client: 'New York Harbour Trust',
    buildingId: 'statue-of-liberty',
    siteName: 'Statue of Liberty',
    brief: 'Copper skin over a steel skeleton on an island in the harbour. Bring the torch and crown down cleanly.',
    region: 'world',
    location: 'New York, USA',
    travelMode: 'boat',
    travelMiles: 3300,
    travelCost: 17500,
    payout: 310000,
    setupCost: 21000,
    teardownCost: 5000,
    deadlineSec: 160,
    targetPct: 85,
    crewRate: 115,
    lateFee: 800,
    debrisFine: 100,
    completionBonus: 0.22,
    profession: 4,
    minFunds: 150000,
    complexity: 4,
  },
  {
    id: 'sydney-opera-house',
    client: 'Sydney Harbour Authority',
    buildingId: 'sydney-opera-house',
    siteName: 'Sydney Opera House',
    brief: 'Sail-shaped shells on the harbour. A long haul by air freight, and the biggest payout on the board.',
    region: 'world',
    location: 'Sydney, Australia',
    travelMode: 'air',
    travelMiles: 10500,
    travelCost: 26000,
    payout: 380000,
    setupCost: 25000,
    teardownCost: 6200,
    deadlineSec: 170,
    targetPct: 85,
    crewRate: 130,
    lateFee: 900,
    debrisFine: 110,
    completionBonus: 0.25,
    profession: 4,
    minFunds: 200000,
    complexity: 4,
  },
];

/* ------------------------------------------------------------------ */
/* Contract sites generated from the building library                  */
/* ------------------------------------------------------------------ */

interface JobZone {
  region: RegionId;
  place: string;
  client: string;
  mode: TravelMode;
  /** Miles from Helios House HQ to this place. */
  miles: number;
  ids: string[];
}

/** Every building in the library is a contract site. Each zone adds place, client and travel mode. */
const JOB_ZONES: JobZone[] = [
  // County: local sites, all by road.
  { region: 'county', place: 'Riverside County', client: 'Riverside County Works', mode: 'road', miles: 14, ids: ['corner-shop', 'bakery', 'butcher-shop', 'bookshop', 'flower-shop', 'barber-shop', 'laundromat', 'pharmacy', 'pizzeria', 'diner', 'post-office', 'community-hall'] },
  { region: 'county', place: 'Millbrook County', client: 'Millbrook Estates', mode: 'road', miles: 28, ids: ['bungalow', 'cottage', 'family-house', 'townhouse-row', 'primary-school', 'gym', 'motel', 'petrol-station', 'supermarket', 'skating-rink', 'bowling-alley', 'cinema', 'arcade'] },
  { region: 'county', place: 'Botanic County', client: 'Botanic County Trust', mode: 'road', miles: 36, ids: ['greenhouse', 'red-barn', 'farmhouse', 'stable', 'windmill', 'water-tower', 'grain-silo', 'sawmill', 'boathouse', 'lighthouse'] },
  { region: 'county', place: 'Old Town County', client: 'Old Town Development', mode: 'road', miles: 46, ids: ['warehouse', 'factory', 'power-station', 'hangar', 'civic-car-park', 'parking-garage', 'zoo-pavilion', 'observatory'] },
  // United Kingdom: city and landmark sites by road and rail.
  { region: 'uk', place: 'London, UK', client: 'London Heritage Board', mode: 'rail', miles: 210, ids: ['buckingham-palace', 'the-shard', 'courthouse', 'embassy', 'office-campus', 'beacon-offices', 'juniper-library', 'train-station', 'bank'] },
  { region: 'uk', place: 'Manchester, UK', client: 'Manchester Works', mode: 'road', miles: 185, ids: ['mercer-loft', 'meridian-spire', 'aster-hotel', 'colossus-arena', 'apartment-block', 'bus-garage', 'fire-station', 'police-station', 'medical-centre', 'small-hospital', 'high-school'] },
  { region: 'uk', place: 'Blackpool, UK', client: 'Blackpool Leisure', mode: 'road', miles: 230, ids: ['casino'] },
  { region: 'uk', place: 'Edinburgh, UK', client: 'Edinburgh Estates', mode: 'rail', miles: 340, ids: ['clock-tower', 'parish-church'] },
  { region: 'uk', place: 'Heathrow, UK', client: 'Heathrow Airports', mode: 'rail', miles: 215, ids: ['airport-control-tower'] },
  { region: 'uk', place: 'Salisbury, UK', client: 'Salisbury Heritage', mode: 'road', miles: 290, ids: ['stonehenge'] },
  // Europe: historic sites across the Channel by boat and road.
  { region: 'europe', place: 'Paris, France', client: 'Ville de Paris', mode: 'boat', miles: 280, ids: ['arc-de-triomphe', 'notre-dame', 'art-gallery', 'theatre'] },
  { region: 'europe', place: 'Rome, Italy', client: 'Roma Patrimonio', mode: 'boat', miles: 820, ids: ['roman-colosseum', 'chapel', 'villa'] },
  { region: 'europe', place: 'Milan, Italy', client: 'Milano Duomo Works', mode: 'boat', miles: 760, ids: ['grand-cathedral'] },
  { region: 'europe', place: 'Cologne, Germany', client: 'Cologne Cathedral Works', mode: 'boat', miles: 480, ids: ['cologne-cathedral'] },
  { region: 'europe', place: 'Berlin, Germany', client: 'Berlin Denkmal', mode: 'boat', miles: 610, ids: ['brandenburg-gate', 'museum'] },
  { region: 'europe', place: 'Bavaria, Germany', client: 'Bavaria Castles', mode: 'boat', miles: 540, ids: ['neuschwanstein-castle'] },
  { region: 'europe', place: 'Mont Saint-Michel, France', client: 'Mont-Saint-Michel Abbey', mode: 'boat', miles: 330, ids: ['mont-saint-michel'] },
  { region: 'europe', place: 'Reykjavik, Iceland', client: 'Reykjavik Works', mode: 'boat', miles: 1100, ids: ['hallgrimskirkja'] },
  { region: 'europe', place: 'Athens, Greece', client: 'Athens Heritage', mode: 'boat', miles: 1500, ids: ['parthenon'] },
  { region: 'europe', place: 'Istanbul, Turkey', client: 'Istanbul Vakif', mode: 'boat', miles: 1600, ids: ['blue-mosque'] },
  { region: 'europe', place: 'Barcelona, Spain', client: 'Barcelona Works Trust', mode: 'boat', miles: 920, ids: ['aquarium', 'planetarium', 'resort-hotel'] },
  // World: famous sites far from the yard by sea freight and air.
  { region: 'world', place: 'Kyoto, Japan', client: 'Kyoto Heritage', mode: 'boat', miles: 5920, ids: ['pagoda'] },
  { region: 'world', place: 'Osaka, Japan', client: 'Osaka Estates', mode: 'boat', miles: 5950, ids: ['osaka-castle'] },
  { region: 'world', place: 'Giza, Egypt', client: 'Giza Antiquities Office', mode: 'boat', miles: 2400, ids: ['great-sphinx'] },
  { region: 'world', place: 'Petra, Jordan', client: 'Petra Authority', mode: 'boat', miles: 2700, ids: ['petra-treasury'] },
  { region: 'world', place: 'Dubai, UAE', client: 'Dubai Holdings', mode: 'air', miles: 3400, ids: ['burj-khalifa', 'burj-al-arab'] },
  { region: 'world', place: 'New York, USA', client: 'New York Harbour Trust', mode: 'boat', miles: 3300, ids: ['empire-state', 'chrysler-building', 'flatiron-building'] },
  { region: 'world', place: 'Washington, USA', client: 'Washington Parks', mode: 'boat', miles: 3500, ids: ['washington-monument', 'white-house', 'us-capitol', 'lincoln-memorial'] },
  { region: 'world', place: 'Seattle, USA', client: 'Seattle Works', mode: 'air', miles: 5300, ids: ['space-needle'] },
  { region: 'world', place: 'San Francisco, USA', client: 'San Francisco Bridge Co.', mode: 'air', miles: 5200, ids: ['golden-gate-bridge'] },
  { region: 'world', place: 'Toronto, Canada', client: 'Toronto Landmarks', mode: 'air', miles: 3500, ids: ['cn-tower'] },
  { region: 'world', place: 'Rio de Janeiro, Brazil', client: 'Rio Tourism Board', mode: 'boat', miles: 5600, ids: ['christ-the-redeemer'] },
  { region: 'world', place: 'Machu Picchu, Peru', client: 'Machu Picchu Trust', mode: 'boat', miles: 5900, ids: ['machu-picchu'] },
  { region: 'world', place: 'Agra, India', client: 'Agra Monuments', mode: 'air', miles: 6800, ids: ['taj-mahal'] },
  { region: 'world', place: 'Beijing, China', client: 'Beijing Heritage', mode: 'air', miles: 8100, ids: ['forbidden-city', 'great-wall-tower'] },
  { region: 'world', place: 'Angkor, Cambodia', client: 'Angkor Authority', mode: 'air', miles: 8200, ids: ['angkor-wat'] },
  { region: 'world', place: 'Taipei, Taiwan', client: 'Taipei Works', mode: 'air', miles: 7800, ids: ['taipei-101'] },
  { region: 'world', place: 'Singapore', client: 'Singapore Sands', mode: 'air', miles: 7500, ids: ['marina-bay-sands'] },
];

const REGION_INDEX: Record<RegionId, number> = { county: 0, uk: 1, europe: 2, world: 3 };

/** Hand-written starter jobs plus one generated job for every other building in the library. */
let CONTRACTS: ContractDef[] = [...SEED_CONTRACTS];

function roundTo(value: number, step: number): number {
  return Math.max(step, Math.round(value / step) * step);
}

const OFFER_LABELS: Record<OfferTone, string> = { gold: 'Gold client', fair: 'Fair terms', risky: 'Risky client' };
const STREET_NAMES = ['High Street', 'Market Street', 'Station Road', 'Church Street', 'Mill Lane', 'Harbour Road', 'Park Avenue', 'Bridge Street', 'Victoria Road', 'Kings Road'];
const STREET_PROP_IDS = ['park-bench', 'traffic-cones', 'street-lamp', 'market-stall', 'shopping-cart', 'trash-bags', 'cardboard-boxes', 'wooden-fence', 'stone-fountain', 'bollard', 'cafe-set', 'newspaper-stand'];

/** Adds the offer terms: good clients pay a signing bonus, bad clients charge a heavy breach penalty. */
function withOffer(def: ContractDef, forced?: OfferTone): ContractDef {
  const next: ContractDef = { ...def, targetPct: 85 };
  if (next.id === 'toll-booth') {
    // The free starter job always stays safe so a company down to £0 can recover.
    next.offer = 'fair';
    next.signingBonus = 0;
    next.breachPenalty = 0;
    next.overhead = 0;
    return next;
  }
  const roll = hashString(next.id) % 10;
  const offer: OfferTone = forced ?? (roll < 3 ? 'gold' : roll < 7 ? 'fair' : 'risky');
  next.offer = offer;
  if (offer === 'gold') {
    next.signingBonus = Math.max(500, roundTo(next.payout * 0.07, 100));
    next.completionBonus = Math.min(0.35, next.completionBonus + 0.05);
    next.breachPenalty = 0;
    next.overhead = 0;
    next.deadlineSec = Math.round(next.deadlineSec * 1.15);
  } else if (offer === 'risky') {
    next.payout = roundTo(next.payout * 1.2, 500);
    next.completionBonus = Math.max(0.06, next.completionBonus - 0.06);
    next.signingBonus = 0;
    next.breachPenalty = roundTo(next.payout * 0.25, 500);
    next.overhead = roundTo(next.payout * 0.05, 100);
    next.deadlineSec = Math.max(35, Math.round(next.deadlineSec * 0.85));
  } else {
    next.signingBonus = 0;
    next.breachPenalty = roundTo(next.payout * 0.06, 100);
    next.overhead = 0;
  }
  return next;
}

/** Objects along the pavement for a street clearance job. */
function pickStreetProps(seed: string): string[] {
  const pool = STREET_PROP_IDS.filter((id) => BUILTIN_LIBRARY.some((b) => b.id === id && b.category !== 'building'));
  if (!pool.length) return [];
  const h = Math.abs(hashString(seed));
  const count = Math.min(pool.length, 2 + (h % 2));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const id = pool[(h + i * 5 + i * i) % pool.length];
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** Builds a street clearance contract from a group of nearby buildings. */
function makeStreetContract(zone: JobZone, ri: number, bps: Blueprint[], defs: ContractDef[], k: number): ContractDef {
  const ids = bps.map((b) => b.id);
  const names = bps.map((b) => b.name);
  const basePayout = defs.reduce((s, d) => s + d.payout, 0);
  const payout = roundTo(basePayout * 1.12, 500);
  const setupCost = roundTo(defs.reduce((s, d) => s + d.setupCost, 0) * 0.9, 100);
  const teardownCost = roundTo(defs.reduce((s, d) => s + d.teardownCost, 0) * 0.8, 50);
  const deadlineSec = Math.min(260, Math.round(defs.reduce((s, d) => s + d.deadlineSec, 0) * 0.85 + 25));
  const crewRate = Math.max(8, Math.round(defs.reduce((s, d) => s + d.crewRate, 0) / defs.length));
  const places = zone.place.split(',');
  const placeName = places[0].trim();
  const streetName = STREET_NAMES[(k + Math.round(zone.miles)) % STREET_NAMES.length];
  const propIds = pickStreetProps(`${zone.place}-${k}`);
  const travel = TRAVEL_MODES[zone.mode];
  return {
    id: `street-${zone.region}-${zone.miles}-${k}`,
    client: zone.client,
    buildingId: ids[0],
    buildingIds: ids,
    propIds,
    kind: 'street',
    siteName: `${streetName}, ${placeName}`,
    brief: `A full street clearance at ${streetName}: ${names.join(', ')} and ${propIds.length} object${propIds.length === 1 ? '' : 's'} along the pavement. Clear the whole street.`,
    region: zone.region,
    location: zone.place,
    travelMode: zone.mode,
    travelMiles: zone.miles,
    travelCost: defs[0].travelCost,
    payout,
    setupCost,
    teardownCost,
    deadlineSec,
    targetPct: 85,
    crewRate,
    lateFee: Math.round(crewRate * 6.5),
    debrisFine: Math.max(10, Math.round(crewRate * 1.3)),
    completionBonus: [0.12, 0.15, 0.2, 0.22][ri] ?? 0.12,
    profession: REGION_MAP[zone.region].unlock,
    minFunds: roundTo(payout * ([0.2, 0.28, 0.32, 0.36][ri] ?? 0.2), 500),
    complexity: Math.min(4, Math.max(...defs.map((d) => d.complexity))),
  };
}

function buildContracts(): void {
  if (CONTRACTS.length > SEED_CONTRACTS.length) return;
  const seen = new Set(SEED_CONTRACTS.map((c) => c.buildingId));
  const next: ContractDef[] = SEED_CONTRACTS.map((c) => withOffer(c));
  for (const zone of JOB_ZONES) {
    const ri = REGION_INDEX[zone.region];
    const zoneSites: Array<{ bp: Blueprint; def: ContractDef }> = [];
    zone.ids.forEach((buildingId, i) => {
      if (seen.has(buildingId)) return;
      const bp = BUILTIN_BUILDINGS.find((b) => b.id === buildingId);
      if (!bp || bp.category !== 'building') return;
      seen.add(buildingId);
      const cells = bp.cells.length;
      const height = bp.size[1];
      const bulk = cells + height * 45;
      const bulkComplexity = bulk < 650 ? 1 : bulk < 1400 ? 2 : bulk < 2600 ? 3 : 4;
      const complexity = Math.max(REGION_MAP[zone.region].unlock, Math.min(4, bulkComplexity));
      const payout = Math.min(480000, roundTo((6500 + cells * 9 + height * ([420, 720, 1100, 1650][ri] ?? 420)) * ([0.7, 1, 1.45, 2.3][ri] ?? 1), 500));
      const miles = zone.miles + ((i * 7) % 19);
      const mileRate = zone.mode === 'air' ? 2.5 : zone.mode === 'rail' ? 10.5 : zone.mode === 'boat' ? (zone.region === 'world' ? 6 : 9) : 9;
      const travelCost = roundTo(miles * mileRate, 50);
      const setup = roundTo(payout * ([0.11, 0.13, 0.085, 0.068][ri] ?? 0.11), 100);
      const teardown = roundTo(setup * 0.24, 50);
      const minFunds = roundTo(payout * ([0.12, 0.3, 0.36, 0.4][ri] ?? 0.12), 500);
      const deadlineSec = Math.min(185, 55 + complexity * 18 + ri * 8 + Math.min(14, Math.round(height / 3)));
      const crewRate = Math.max(8, Math.round(payout * ([0.00095, 0.0008, 0.0006, 0.00042][ri] ?? 0.0008)));
      const travel = TRAVEL_MODES[zone.mode];
      const raw: ContractDef = {
        id: `site-${buildingId}`,
        client: zone.client,
        buildingId,
        siteName: bp.name,
        brief: `${bp.description} Booked as a ${travel.label.toLowerCase()} job from Helios House HQ.`,
        region: zone.region,
        location: zone.place,
        travelMode: zone.mode,
        travelMiles: miles,
        travelCost,
        payout,
        setupCost: setup,
        teardownCost: teardown,
        deadlineSec,
        targetPct: 85,
        crewRate,
        lateFee: Math.round(crewRate * 6.5),
        debrisFine: Math.max(10, Math.round(crewRate * 1.3)),
        completionBonus: [0.12, 0.15, 0.2, 0.22][ri] ?? 0.12,
        profession: REGION_MAP[zone.region].unlock,
        minFunds,
        complexity,
      };
      // Three offers per site: the standard job, a rushed risky job and a premium gold job.
      next.push(withOffer(raw));
      next.push(
        withOffer(
          {
            ...raw,
            id: `rush-${raw.id}`,
            siteName: `${raw.siteName} (Rush)`,
            payout: roundTo(raw.payout * 1.25, 500),
            deadlineSec: Math.max(35, Math.round(raw.deadlineSec * 0.72)),
            brief: `${raw.brief} Rush job: a tight deadline and a big payout.`,
          },
          'risky',
        ),
      );
      next.push(
        withOffer(
          {
            ...raw,
            id: `premium-${raw.id}`,
            siteName: `${raw.siteName} (Premium)`,
            payout: roundTo(raw.payout * 1.08, 500),
            brief: `${raw.brief} Premium client: a signing bonus and a longer deadline.`,
          },
          'gold',
        ),
      );
      zoneSites.push({ bp, def: raw });
    });
    // Street clearances: pair up smaller buildings in the zone (groups of 2 or 3).
    let k = 0;
    let i = 0;
    const streetPool = zoneSites.filter((s) => s.bp.size[0] * s.bp.unit <= 12.5 && s.bp.size[2] * s.bp.unit <= 10.8);
    while (i < streetPool.length) {
      const group = [streetPool[i++]];
      while (i < streetPool.length && group.length < 3) {
        const nextSite = streetPool[i];
        const gapW = 2 * group[0].bp.unit;
        const widthNow = group.reduce((s, g) => s + g.bp.size[0] * g.bp.unit, 0) + gapW * (group.length - 1);
        const wantMore = group.length < 2 || (group.length === 2 && streetPool.length - i === 1);
        if (!wantMore || widthNow + gapW + nextSite.bp.size[0] * nextSite.bp.unit > 27) break;
        group.push(streetPool[i++]);
      }
      if (group.length < 2) continue;
      next.push(withOffer(makeStreetContract(zone, ri, group.map((g) => g.bp), group.map((g) => g.def), k)));
      k++;
    }
  }
  CONTRACTS = next;
}

/* Destruction Company HQ: the yard grows with the profession level. */
interface HqLevelDef {
  level: number;
  depot: string;
  /** What this level adds to the yard. */
  growth: string;
  lorries: number;
  crew: number;
  cranes: number;
}

const HQ_LEVELS: HqLevelDef[] = [
  { level: 1, depot: 'Lock-up shed', growth: 'Lock-up shed, 1 lorry and 2 crew', lorries: 1, crew: 2, cranes: 0 },
  { level: 2, depot: 'Two-bay depot', growth: 'second depot bay, +1 lorry and +3 crew', lorries: 2, crew: 5, cranes: 0 },
  { level: 3, depot: 'Depot & workshop', growth: 'workshop bay, tower crane, +1 lorry and +4 crew', lorries: 3, crew: 9, cranes: 1 },
  { level: 4, depot: 'Full HQ yard', growth: 'air-freight pad, second crane, +1 lorry and +5 crew', lorries: 4, crew: 14, cranes: 2 },
];

let company: CompanyState = { funds: COMPANY_START_FUNDS, jobsDone: 0, totalNet: 0, bestNet: 0, upgrades: [] };
let activeContract: ActiveContract | null = null;
let startingContract = false;
let contractFrozenSec: number | null = null;
let contractClockOffset = 0;
let lastSettlement: ContractSettlement | null = null;
let pendingSettlement: ContractSettlement | null = null;
let settlementOpen = false;
let settlementOpener: HTMLElement | null = null;
let orphanRefund = 0;
let lastDebrisBucket = 0;
let contractPausedAt: number | null = null;
/* Travel, setup and teardown cards shown before and after demolition. */
let phaseOpen = false;
let phaseKind: JobPhase | null = null;
let phaseOpener: HTMLElement | null = null;
/* Site setup: the crane build panel shown until the crew has fitted every part. */
let craneBuildOpen = false;
/* HQ jobs map: selected region and number of jobs shown for that region. */
const HUB_PAGE = 8;
let hubRegion: RegionId = 'county';
let hubLimit = HUB_PAGE;
let hubQuery = '';
/** True when the job list covers all four regions (region filter set to All regions or a search is active). */
let hubAllRegions = false;
let hubStatusFilter: 'all' | 'open' | 'locked' = 'all';
let hubOfferFilter: 'all' | OfferTone = 'all';

type HomeCat = 'building' | 'object' | 'vehicle' | 'modes' | 'contracts';
const HOME_PAGE = 12;
const HOME_CATS: { id: HomeCat; label: string; placeholder: string }[] = [
  { id: 'building', label: 'Buildings', placeholder: 'Search buildings by name, tag or feature…' },
  { id: 'object', label: 'Objects', placeholder: 'Search animals, toys, people and props…' },
  { id: 'vehicle', label: 'Vehicles', placeholder: 'Search vehicles…' },
  { id: 'modes', label: 'Block modes', placeholder: 'Search modes and themes…' },
  { id: 'contracts', label: 'Contracts', placeholder: 'Search contracts and clients…' },
];
let homeOpen = true;
let homeCat: HomeCat = 'building';
let homeQuery = '';
let homeTag = '';
let homeLimit = HOME_PAGE;

/* Helios House HQ: floor plan, workers, car park and lorries. */
type HqTone = 'amber' | 'teal' | 'cream' | 'green' | 'dark';
interface HqPlanRoom {
  name: string;
  cols: number;
  rows: number;
  tone: HqTone;
  people: number;
}
interface HqStageRoom {
  name: string;
  tone: HqTone;
  desks: number;
  crew: number;
}
interface HqFloorDef {
  id: string;
  code: string;
  short: string;
  meta: string;
  name: string;
  desc: string;
  facts: string[];
  roster: string[];
  stageRooms: HqStageRoom[];
  plan: HqPlanRoom[];
}
const HQ_FLOORS: HqFloorDef[] = [
  {
    id: 'ground',
    code: '01',
    short: 'Reception',
    meta: 'FLOOR 01 · RECEPTION, CREW DESK & LOBBY',
    name: 'Reception & crew desk',
    desc: 'The front door opens into reception and the crew desk. Visitors check in, drivers collect job sheets and the waiting bench faces the car park and lorry bays.',
    facts: ['Reception + crew desk', 'Waiting lounge', 'Lobby print room'],
    roster: ['Mara — Reception', 'Dev — Crew desk', 'Lina — Driver'],
    stageRooms: [
      { name: 'Reception', tone: 'amber', desks: 2, crew: 1 },
      { name: 'Crew desk', tone: 'teal', desks: 2, crew: 1 },
      { name: 'Waiting', tone: 'cream', desks: 1, crew: 1 },
    ],
    plan: [
      { name: 'Reception', cols: 2, rows: 2, tone: 'amber', people: 2 },
      { name: 'Crew desk', cols: 2, rows: 1, tone: 'teal', people: 1 },
      { name: 'Waiting lounge', cols: 1, rows: 1, tone: 'cream', people: 1 },
      { name: 'Print room', cols: 1, rows: 1, tone: 'dark', people: 0 },
    ],
  },
  {
    id: 'operations',
    code: '02',
    short: 'Operations',
    meta: 'FLOOR 02 · DISPATCH & OPEN-PLAN OFFICE',
    name: 'Operations bullpen',
    desc: 'Dispatchers watch the live site feed, track lorries and answer contract calls. Three desks face the open-plan floor so the whole shift sees the same board.',
    facts: ['3 dispatch screens', '3 hot desks', 'Open-plan floor'],
    roster: ['Ivy — Dispatch', 'Noah — Dispatch', 'Theo — Accounts'],
    stageRooms: [
      { name: 'Dispatch', tone: 'amber', desks: 3, crew: 2 },
      { name: 'Open plan', tone: 'cream', desks: 3, crew: 2 },
      { name: 'Break', tone: 'green', desks: 1, crew: 1 },
    ],
    plan: [
      { name: 'Dispatch', cols: 2, rows: 1, tone: 'amber', people: 3 },
      { name: 'Accounts', cols: 1, rows: 1, tone: 'teal', people: 1 },
      { name: 'Server room', cols: 1, rows: 1, tone: 'dark', people: 0 },
      { name: 'Open-plan desks', cols: 3, rows: 1, tone: 'cream', people: 2 },
      { name: 'Break corner', cols: 1, rows: 1, tone: 'green', people: 1 },
    ],
  },
  {
    id: 'planning',
    code: '03',
    short: 'Planning',
    meta: 'FLOOR 03 · PLANNING STUDIO & MODEL ROOM',
    name: 'Planning studio',
    desc: 'Planners spread blueprints across the big table and test tower models before a job goes live. Plan racks and a model studio line the back wall.',
    facts: ['Blueprint table', 'Model studio', 'Plan racks'],
    roster: ['Ada — Planning', 'Finn — Models', 'Rae — Plans'],
    stageRooms: [
      { name: 'Plan table', tone: 'cream', desks: 1, crew: 1 },
      { name: 'Model studio', tone: 'amber', desks: 2, crew: 2 },
      { name: 'Plan racks', tone: 'teal', desks: 2, crew: 1 },
    ],
    plan: [
      { name: 'Model studio', cols: 2, rows: 2, tone: 'amber', people: 2 },
      { name: 'Plan racks', cols: 1, rows: 1, tone: 'teal', people: 1 },
      { name: 'Blueprint table', cols: 1, rows: 1, tone: 'cream', people: 2 },
      { name: 'Storage', cols: 1, rows: 1, tone: 'dark', people: 0 },
      { name: 'Site models', cols: 1, rows: 1, tone: 'green', people: 1 },
    ],
  },
  {
    id: 'boardroom',
    code: '04',
    short: 'Boardroom',
    meta: 'FLOOR 04 · BOARDROOM & DIRECTORS’ OFFICE',
    name: 'Boardroom & directors’ office',
    desc: 'The directors sign contracts at the long table, watch site replays on the screen wall and meet clients in the lounge. Roof access leads out to the HDC sign.',
    facts: ['2 directors', 'Client lounge', 'Roof access'],
    roster: ['Sofia — Director', 'Marcus — Director', 'Eli — Client host'],
    stageRooms: [
      { name: 'Board table', tone: 'amber', desks: 1, crew: 2 },
      { name: 'Client lounge', tone: 'green', desks: 1, crew: 1 },
      { name: 'Directors', tone: 'teal', desks: 2, crew: 1 },
    ],
    plan: [
      { name: 'Board table', cols: 2, rows: 2, tone: 'amber', people: 2 },
      { name: 'Screen wall', cols: 1, rows: 1, tone: 'dark', people: 0 },
      { name: 'Coffee bar', cols: 1, rows: 1, tone: 'green', people: 1 },
      { name: 'Roof access', cols: 1, rows: 1, tone: 'cream', people: 1 },
      { name: 'Client lounge', cols: 1, rows: 1, tone: 'teal', people: 1 },
    ],
  },
];
let hqFloor = 'ground';

const icon = (paths: string): string =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  text: icon('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'),
  building: icon('<path d="M4 21V8l7-4v17M11 9l9 4v8M3 21h18M7 11h.01M7 14h.01M7 17h.01M15 14h2M15 17h2"/>'),
  object: icon('<path d="M21 8 12 3 3 8v8l9 5 9-5ZM3 8l9 5 9-5M12 13v8"/>'),
  vehicle: icon('<path d="M3 16V10h11l3 4h4v3M3 16h2M9 16h6M17 16h3"/><circle cx="7" cy="17" r="2"/><circle cx="15" cy="17" r="2"/>'),
  upload: icon('<path d="M12 16V4m0 0L7 9m5-5 5 5M4 20h16"/>'),
  download: icon('<path d="M12 4v12m0 0 5-5m-5 5-5-5M4 20h16"/>'),
  soundOn: icon('<path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'),
  soundOff: icon('<path d="M11 5 6 9H3v6h3l5 4V5ZM17 9l5 6m0-6-5 6"/>'),
  reset: icon('<path d="M3 12a9 9 0 1 0 2.6-6.3L3 8m0-5v5h5"/>'),
  help: icon('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.9 2c-.9.6-1.5 1.1-1.5 2.1M12 17h.01"/>'),
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  home: icon('<path d="M3 11.5 12 3l9 8.5"/><path d="M5.5 10v10h13V10M9.5 20v-6h5v6"/>'),
  play: icon('<path d="M7 4.5v15l12-7.5Z"/>'),
  cube: icon('<path d="M21 8 12 3 3 8v8l9 5 9-5ZM3 8l9 5 9-5M12 13v8"/>'),
  ball: icon('<path d="M12 2v5"/><circle cx="12" cy="14" r="6"/><path d="M6 14h12"/>'),
  bomb: icon('<circle cx="10.5" cy="14.5" r="6"/><path d="M15 10l2.2-2.2M17.2 7.8c1.3-1 2.9-.5 3.6.8M17.2 7.8c-.2 1.5.5 2.7 1.8 3.3M17.5 4V2M21 7.5h2M20.5 4.5l1.5-1.5"/>'),
  orbit: icon('<path d="M4 12a8 8 0 0 1 13.7-5.6M20 3v5h-5M20 12a8 8 0 0 1-13.7 5.6M4 21v-5h5"/>'),
  swing: icon('<path d="M4 5c1 7 6.5 11.5 15 11M15 12l4 4-4 4"/>'),
  rig: icon('<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M8 14v6"/>'),
  cab: icon('<path d="M4 18V9l4-4h8l4 4v9M4 13h16M8 16h8M2 21h20"/>'),
  blast: icon('<path d="m12 2 2 6.2 5.8-2.4-3.6 5.4L21 16l-6.4-.6L12 22l-2.6-6.6L3 16l4.8-4.8-3.6-5.4L10 8.2Z"/>'),
  rocket: icon('<path d="M14 4c3 1.5 5 4.5 5.5 8.5L11 21 3 13l8.5-8.5C12.5 4.2 13.2 4 14 4Z"/><circle cx="14.5" cy="9.5" r="1.6"/><path d="M5 15l-2 5 5-2"/>'),
  grenade: icon('<circle cx="11.5" cy="14.5" r="5.5"/><path d="M11.5 9V6.5M9.5 5.5h4M14.5 10l2-2M17 11c1.5.2 2.8-.8 3-2.3M7 14h9M11.5 11v7"/>'),
  missile: icon('<path d="M4 20 9 15M10 14l-3-3 4-4 3 3-4 4ZM13 9l3-3c1.5-1.5 3.5-2 5-2 0 1.5-.5 3.5-2 5l-3 3M7 13l-2 2M11 17l-2 2"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  arrow: icon('<path d="M5 12h14m0 0-6-6m6 6-6 6"/>'),
  check: icon('<path d="m5 12 4.5 4.5L19 7"/>'),
  trash: icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  info: icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  modes: icon('<path d="M12 3 3 7.5 12 12l9-4.5Z"/><path d="m3 11.5 9 4.5 9-4.5M3 16 12 20.5 21 16"/>'),
  xray: icon('<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22"/>'),
  chevron: icon('<path d="m6 9 6 6 6-6"/>'),
  grip: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
};

/** Move grip and tuck toggle shown in each floating menu header. */
const hudCtl = (key: string, label: string, extraClass = ''): string =>
  `<span class="hud-ctl${extraClass ? ` ${extraClass}` : ''}"><button class="hud-btn hud-grip" type="button" data-hud-grip aria-label="Move ${label}. Drag, or use the arrow keys" title="Drag to move · double-click to reset">${ICONS.grip}</button><button class="hud-btn hud-tuck" type="button" data-hud-tuck aria-label="Tuck ${label}" aria-expanded="true" title="Tuck menu away">${ICONS.chevron}</button></span>`;

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('App root is missing.');

root.innerHTML = /* html */ `
  <aside class="studio" id="studio" aria-label="Blueprint studio">
    <header class="brand">
      <div class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <path d="M20 3.5 35.5 11.7 20 19.9 4.5 11.7Z" fill="#152029"/>
          <path d="M4.5 11.7 20 19.9v16.6L4.5 28.3Z" fill="#1f2b36"/>
          <path d="M35.5 11.7 20 19.9v16.6l15.5-8.2Z" fill="#0f171f"/>
          <path d="M20 8 29.7 13.1 20 18.2 10.3 13.1Z" fill="#fff4dd"/>
          <path d="M8.7 16.5 17.4 21.1v7L8.7 23.5Z" fill="#ffc45c"/>
          <path d="M31.3 16.5 22.6 21.1v7l8.7-4.6Z" fill="#f3972e"/>
        </svg>
      </div>
      <div class="brand-text">
        <div class="brand-name">HELIOS <span>BLOCKS</span></div>
        <div class="brand-sub">DEMOLITION LAB</div>
      </div>
      <button class="icon-btn" id="soundBtn" type="button" aria-label="Sound" aria-pressed="true" title="Sound on"></button>
    </header>

    <nav class="studio-tabs" role="tablist" aria-label="Blueprint studio tabs" aria-orientation="vertical">
      <button class="tab is-active" id="tab-text" type="button" role="tab" aria-selected="true" aria-controls="panel-text" tabindex="0" data-tab="text">${ICONS.text}<span>Type</span></button>
      <button class="tab" id="tab-building" type="button" role="tab" aria-selected="false" aria-controls="panel-building" tabindex="-1" data-tab="building">${ICONS.building}<span>Buildings</span></button>
      <button class="tab" id="tab-object" type="button" role="tab" aria-selected="false" aria-controls="panel-object" tabindex="-1" data-tab="object">${ICONS.object}<span>Objects</span></button>
      <button class="tab" id="tab-vehicle" type="button" role="tab" aria-selected="false" aria-controls="panel-vehicle" tabindex="-1" data-tab="vehicle">${ICONS.vehicle}<span>Vehicles</span></button>
      <button class="tab" id="tab-modes" type="button" role="tab" aria-selected="false" aria-controls="panel-modes" tabindex="-1" data-tab="modes">${ICONS.modes}<span>Modes</span></button>
    </nav>

    <div class="studio-body" id="studioBody">
      <section class="panel" id="panel-text" data-panel="text" role="tabpanel" aria-labelledby="tab-text">
        <div class="panel-head">
          <div class="eyebrow">TEXT TO STRUCTURE</div>
          <h2>Words become walls.</h2>
          <p class="lead">Every letter becomes real blocks. Stack the letters into a building, then knock it down.</p>
        </div>

        <label class="field-label" for="textInput">Your sentence</label>
        <div class="text-field">
          <textarea id="textInput" rows="2" maxlength="32" spellcheck="false" autocomplete="off" autocapitalize="characters" placeholder="TYPE SOMETHING">HELIOS</textarea>
          <span class="char-count" id="charCount">6 / 32</span>
        </div>

        <div class="preview-card">
          <div class="preview-top">
            <span class="mini-label">LIVE BLUEPRINT</span>
            <span class="mini-label dim" id="previewDims">28 × 6</span>
          </div>
          <canvas id="textPreview" height="188" role="img" aria-label="Live preview of the block letters"></canvas>
        </div>

        <div class="mini-stats">
          <div class="mini-stat"><span>Blocks</span><b id="statBlocks">0</b></div>
          <div class="mini-stat"><span>Floors</span><b id="statLines">0</b></div>
          <div class="mini-stat"><span>Height</span><b id="statHeight">0 m</b></div>
        </div>

        <div class="finish-row">
          <span class="field-label">Finish</span>
          <div class="swatches" id="swatches" role="radiogroup" aria-label="Block finish">
            ${TEXT_PALETTES.map(
              (p) =>
                `<button class="swatch" type="button" role="radio" aria-checked="false" data-palette="${p.id}" title="${p.name}" aria-label="${p.name} finish" style="--sw:${p.color}"><span></span></button>`,
            ).join('')}
          </div>
          <span class="finish-name" id="finishName">Ivory</span>
        </div>

        <button class="primary-btn" id="buildTextBtn" type="button">
          ${ICONS.cube}<span>Build in scene</span>${ICONS.arrow}
        </button>

      </section>

      <section class="panel is-hidden" id="panel-building" data-panel="building" role="tabpanel" aria-labelledby="tab-building">
        <div class="panel-head">
          <div class="eyebrow">SOURCE BLUEPRINTS</div>
          <h2>Pick a building.</h2>
          <p class="lead">Every block is a real physics body. Load a structure onto the lot and bring it down.</p>
        </div>
        <div class="library-search">
          <input type="search" id="search-building" data-search="building" placeholder="Search by name, tag or description" aria-label="Search buildings" autocomplete="off" spellcheck="false">
          <span class="library-count" id="count-building" role="status"></span>
        </div>
        <div class="tag-filters" id="tags-building" role="group" aria-label="Filter buildings by tag" hidden></div>
        <div class="cards" id="cards-building"></div>
      </section>

      <section class="panel is-hidden" id="panel-object" data-panel="object" role="tabpanel" aria-labelledby="tab-object">
        <div class="panel-head">
          <div class="eyebrow">SITE DRESSING</div>
          <h2>Scatter the props.</h2>
          <p class="lead">Place objects on the pad to smash, blast, or use as barricades. Drag any placed object to move it to a new spot. They are built from blocks too.</p>
        </div>
        <div class="library-search">
          <input type="search" id="search-object" data-search="object" placeholder="Search by name, tag or description" aria-label="Search objects" autocomplete="off" spellcheck="false">
          <span class="library-count" id="count-object" role="status"></span>
        </div>
        <div class="tag-filters" id="tags-object" role="group" aria-label="Filter objects by tag" hidden></div>
        <div class="cards" id="cards-object"></div>
      </section>

      <section class="panel is-hidden" id="panel-vehicle" data-panel="vehicle" role="tabpanel" aria-labelledby="tab-vehicle">
        <div class="panel-head">
          <div class="eyebrow">MOTOR POOL</div>
          <h2>Park a vehicle.</h2>
          <p class="lead">Vehicles park on the street as stacks of blocks. Drag a placed vehicle to move it. Nothing on this site is indestructible.</p>
        </div>
        <div class="library-search">
          <input type="search" id="search-vehicle" data-search="vehicle" placeholder="Search by name, tag or description" aria-label="Search vehicles" autocomplete="off" spellcheck="false">
          <span class="library-count" id="count-vehicle" role="status"></span>
        </div>
        <div class="tag-filters" id="tags-vehicle" role="group" aria-label="Filter vehicles by tag" hidden></div>
        <div class="cards" id="cards-vehicle"></div>
      </section>

      <section class="panel is-hidden" id="panel-modes" data-panel="modes" role="tabpanel" aria-labelledby="tab-modes">
        <div class="panel-head">
          <div class="eyebrow">GAME MODE</div>
          <h2>Run the destruction company.</h2>
          <p class="lead">Sign a paid contract, pay the setup cost, then clear the site before the deadline. Every block you topple earns money. Stray debris costs money.</p>
        </div>
        <div class="company-panel" id="companyPanel"></div>
        <div class="panel-head mode-head">
          <div class="eyebrow">BLOCK MODES</div>
          <h2>Change the material.</h2>
          <p class="lead">Each mode restyles every block and changes how it falls. Try <b>Real Materials</b> for steel frames, brickwork, timber, glass panes and their own physics, or pick Bricks, Cardboard or Glass.</p>
        </div>
        <div class="mode-grid" id="modesGrid"></div>
      </section>
    </div>

    <footer class="studio-foot">
      <input type="file" id="fileInput" accept="application/json,.json" hidden />
      <button class="ghost-btn" id="importBtn" type="button">${ICONS.upload}<span>Import blueprint</span></button>
      <button class="ghost-btn subtle" id="formatBtn" type="button">JSON format</button>
    </footer>
  </aside>

  <main class="viewport" id="viewport">
    <canvas id="scene" aria-label="3D demolition site"></canvas>
    <div class="vignette" aria-hidden="true"></div>

    <header class="topbar">
      <button class="icon-btn glass drawer-btn" id="studioToggle" type="button" aria-label="Open blueprint studio" aria-controls="studio" aria-expanded="false">${ICONS.menu}</button>
      <div class="mission-chip">
        <span class="live-dot" aria-hidden="true"></span>
        <span class="mission-label">LIVE SITE</span>
        <span class="mission-sep" aria-hidden="true"></span>
        <span class="mission-name" id="missionName">Helios Tower</span>
      </div>
      <button class="mode-chip glass" id="modeChip" type="button" title="Block mode: change how blocks look and fall" aria-label="Change block mode">
        <span class="mode-chip-dot" id="modeChipDot" aria-hidden="true"></span>
        <span class="mode-chip-label">MODE</span>
        <b id="modeChipName">Cubes</b>
        ${ICONS.chevron}
      </button>
      <div class="top-actions">
        <div class="view-switch glass" role="group" aria-label="Camera views">
          <button type="button" data-view="hero" class="is-active" aria-pressed="true">Hero</button>
          <button type="button" data-view="close" aria-pressed="false">Lot</button>
          <button type="button" data-view="side" aria-pressed="false">Crane</button>
          <button type="button" data-view="high" aria-pressed="false">Aerial</button>
          <button type="button" data-view="cab" aria-pressed="false" title="Cockpit views from inside the crane cab">Cockpit</button>
        </div>
        <button class="cab-switch glass" id="cabSwitchBtn" type="button" aria-pressed="false" title="Cockpit view: look out from the crane cab">${ICONS.cab}<span>Cockpit</span></button>
        <button class="icon-btn glass" id="homeBtn" type="button" title="Main page" aria-label="Open main page">${ICONS.home}</button>
        <button class="icon-btn glass" id="xrayBtn" type="button" title="X-ray view (X): highlight steel frame and structural materials" aria-label="Toggle X-ray view" aria-pressed="false">${ICONS.xray}</button>
        <button class="icon-btn glass" id="resetBtn" type="button" title="Reset options (R)" aria-label="Reset options">${ICONS.reset}</button>
        <button class="icon-btn glass" id="helpBtn" type="button" title="How to play" aria-label="How to play">${ICONS.help}</button>
      </div>
    </header>

    <aside class="objective hud-menu" id="objective" data-hud-menu="objective" aria-label="Demolition progress and goals">
      <div class="obj-head hud-head">
        <span class="eyebrow" id="objEyebrow">DEMOLITION PROGRESS</span>
        <span class="obj-target" id="objTarget">Target 85%</span>
        ${hudCtl('objective', 'Demolition Progress')}
      </div>
      <div class="obj-main">
        <div class="obj-ring" id="objRing">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle class="ring-track" cx="32" cy="32" r="26"></circle>
            <circle class="ring-fill" id="ringFill" cx="32" cy="32" r="26"></circle>
          </svg>
          <div class="obj-pct"><span id="objPct">0</span><i>%</i></div>
        </div>
        <div class="obj-copy">
          <div class="obj-title" id="objTitle">Helios Tower</div>
          <div class="obj-sub" id="objSub">0 of 0 blocks toppled</div>
        </div>
      </div>
      <div class="obj-bar">
        <span class="obj-bar-fill" id="objBarFill"></span>
        <i class="obj-bar-target" id="objBarTarget"></i>
      </div>
      <div class="obj-goals" id="objGoals" aria-label="Run goals"></div>
      <div class="obj-foot">
        <span id="objHint">Bring it down.</span>
        <span class="obj-time">${ICONS.clock}<span id="objTime">00:00</span></span>
      </div>
      <div class="obj-record">
        <span class="obj-score">SCORE <b id="objScore">0</b></span>
        <span class="obj-best" id="objBest">Best —</span>
        <button class="obj-daily" id="dailyBtn" type="button" title="Daily challenge" aria-label="Daily challenge">Daily</button>
      </div>
    </aside>

    <div class="hint-bar hud-menu" id="hintBar" data-hud-menu="hint">
      <span class="hint-pulse" aria-hidden="true"></span>
      <span id="hintText">Drag the wrecking ball back, then let go.</span>
      ${hudCtl('hint', 'Hint bar', 'hud-head')}
    </div>

    <div class="xray-legend hud-menu is-hidden" id="xrayLegend" data-hud-menu="xray" aria-hidden="true">
      <span class="xray-title hud-head">${ICONS.xray}<b>X-RAY</b><small>hit guide</small>${hudCtl('xray', 'X-ray legend')}</span>
      <span class="xray-key steel"><i></i>Steel frame<b id="xraySteelCount">–</b></span>
      <span class="xray-key wood"><i></i>Timber<b id="xrayWoodCount">–</b></span>
      <span class="xray-key brick"><i></i>Brick<b id="xrayBrickCount">–</b></span>
      <span class="xray-key glass"><i></i>Glass<b id="xrayGlassCount">–</b></span>
      <span class="xray-key ghost"><i></i>Other blocks</span>
    </div>

    <div class="contract-hud hud-menu is-hidden" id="contractHud" data-hud-menu="contract" aria-live="polite">
      <div class="contract-hud-head hud-head">
        <span>DESTRUCTION COMPANY</span>
        <b id="chudClock">01:10</b>
        ${hudCtl('contract', 'Contract progress')}
      </div>
      <div class="contract-hud-name" id="chudName">Contract site</div>
      <div class="contract-hud-row">
        <span>Topple <b id="chudTarget">0 / 85%</b></span>
        <span>Debris out <b id="chudDebris">0</b></span>
        <span>Cleared <b id="chudCleared">0</b></span>
      </div>
      <div class="contract-hud-bar"><span id="chudFill"></span><i id="chudMark"></i></div>
      <div class="contract-hud-foot">
        <span>Net now <b id="chudNet">£0</b></span>
        <button type="button" id="chudSettle">Finish</button>
      </div>
    </div>

    <div class="cab-hud" id="cabHud" aria-hidden="true">
      <div class="cab-glass" aria-hidden="true"></div>
      <div class="cab-menu hud-menu" id="cabMenu" data-hud-menu="cab">
      <div class="cab-bar hud-head">
        <span class="cab-tag">ENGINEER CAB</span>
        <span>View <b id="cabViewName">Front</b></span>
        <span>Slew <b id="cabSlew">0°</b></span>
        <span>Height <b id="cabHeight">16.0 m</b></span>
        <span>Reach <b id="cabReach">0.0 m</b></span>
        <span>Rope <b id="cabRope">10.0 m</b></span>
        <span>Angle <b id="cabAngle">36°</b></span>
        ${hudCtl('cab', 'Cockpit controls')}
      </div>
      <div class="cab-views" role="group" aria-label="Cockpit camera views">
        <span class="cab-views-tag">COCKPIT VIEW</span>
        <button type="button" data-cab-view="front" class="is-active" aria-pressed="true" title="Front window: look down the jib at the ball and building">Front</button>
        <button type="button" data-cab-view="hoist" aria-pressed="false" title="Hoist view: follow the ball down the rope">Hoist</button>
        <button type="button" data-cab-view="target" aria-pressed="false" title="Target view: look at the building you are demolishing">Target</button>
        <button type="button" data-cab-view="jib" aria-pressed="false" title="Jib view: look out along the lattice jib">Jib</button>
        <button type="button" data-cab-view="left" aria-pressed="false" title="Look left. Drag to look around.">Left</button>
        <button type="button" data-cab-view="right" aria-pressed="false" title="Look right. Drag to look around.">Right</button>
      </div>
      <div class="cab-tune" role="group" aria-label="Cockpit look and hoist controls">
        <span class="cab-tune-hint">Drag to look · Scroll or pinch to zoom</span>
        <div class="cab-tune-group">
          <button type="button" data-cab-action="rope-up" title="Press and hold to raise the ball">Rope −</button>
          <button type="button" data-cab-action="rope-down" title="Press and hold to lower the ball">Rope +</button>
          <button type="button" data-cab-action="reach-in" title="Press and hold: retracts the jib and moves the rope closer to the cab">Reach −</button>
          <button type="button" data-cab-action="reach-out" title="Press and hold: extends the jib and moves the rope further from the cab">Reach +</button>
        </div>
        <div class="cab-tune-group">
          <button type="button" data-cab-action="center" title="Reset look and zoom">Center</button>
          <button type="button" data-cab-action="fov-out" title="Zoom out" aria-label="Zoom out">Zoom −</button>
          <span class="cab-fov">FOV <b id="cabFovVal">62°</b></span>
          <button type="button" data-cab-action="fov-in" title="Zoom in" aria-label="Zoom in">Zoom +</button>
        </div>
      </div>
      </div>
    </div>

    <section class="rig-panel hud-menu" id="rigPanel" data-hud-menu="rig" aria-label="Crane rig controls">
      <div class="rig-head hud-head">
        <span class="eyebrow">CRANE RIG</span>
        <span class="rig-state" id="rigState">Swings left</span>
        ${hudCtl('rig', 'Crane Rig')}
      </div>
      <div class="rig-row">
        <span class="rig-label">Slew</span>
        <div class="rig-step">
          <button type="button" data-rig="slew-left" aria-label="Rotate crane left" title="Rotate crane left (from the cab)">↺</button>
          <b id="rigSlew">0°</b>
          <button type="button" data-rig="slew-right" aria-label="Rotate crane right" title="Rotate crane right (from the cab)">↻</button>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Height</span>
        <div class="rig-step">
          <button type="button" data-rig="height-" aria-label="Lower crane" title="Lower the jib and cab">−</button>
          <b id="rigHeight">16.0 m</b>
          <button type="button" data-rig="height+" aria-label="Raise crane" title="Raise the jib and cab">+</button>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Reach</span>
        <div class="rig-step">
          <button type="button" data-rig="reach-" aria-label="Press and hold to retract the jib" title="Press and hold: retracts the jib and moves the rope closer to the cab">−</button>
          <b id="rigReach">0.0 m</b>
          <button type="button" data-rig="reach+" aria-label="Press and hold to extend the jib" title="Press and hold: extends the jib and moves the rope further from the cab">+</button>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Rope</span>
        <div class="rig-step">
          <button type="button" data-rig="rope-" aria-label="Press and hold to raise the ball" title="Press and hold: shortens the rope and raises the ball">−</button>
          <b id="rigRope">10.0 m</b>
          <button type="button" data-rig="rope+" aria-label="Press and hold to lower the ball" title="Press and hold: lengthens the rope and lowers the ball">+</button>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Crane</span>
        <div class="rig-move">
          <button type="button" data-rig="crane-left" aria-label="Move crane left" title="Move crane left">◀</button>
          <button type="button" data-rig="crane-away" aria-label="Move crane back" title="Move crane back, away from the camera">▲</button>
          <button type="button" data-rig="crane-near" aria-label="Move crane forward" title="Move crane forward, toward the camera">▼</button>
          <button type="button" data-rig="crane-right" aria-label="Move crane right" title="Move crane right">▶</button>
          <b id="rigPos">+0.0 / +0.0 m</b>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Swing</span>
        <div class="rig-side" role="group" aria-label="Swing direction">
          <button type="button" data-rig="side-left" class="is-active" aria-pressed="true">◀ Left</button>
          <button type="button" data-rig="side-right" aria-pressed="false">Right ▶</button>
        </div>
      </div>
      <div class="rig-row">
        <span class="rig-label">Angle</span>
        <div class="rig-step">
          <button type="button" data-rig="angle-" aria-label="Smaller pull angle" title="Pull the ball back less">−</button>
          <b id="rigAngle">36°</b>
          <button type="button" data-rig="angle+" aria-label="Bigger pull angle" title="Pull the ball back more">+</button>
        </div>
      </div>
      <div class="rig-foot">
        <span id="rigFootNote">Glue holds each block until it is hit.</span>
        <button class="rig-reset" id="rigReset" type="button" title="Reset rope, jib reach, slew, height, crane position, swing direction and angle">Reset</button>
      </div>
    </section>

    <div class="tool-dock hud-menu" id="toolDock" data-hud-menu="dock" role="toolbar" aria-label="Demolition tools">
      <button class="tool is-active" type="button" data-tool="wreck" title="Wrecking ball (1)">
        <span class="tool-ico">${ICONS.ball}</span>
        <span class="tool-txt"><b>Wrecking Ball</b><small>Drag and release</small></span>
        <kbd>1</kbd>
      </button>
      <button class="tool" type="button" data-tool="blast" title="Explosives (2)">
        <span class="tool-ico">${ICONS.bomb}</span>
        <span class="tool-txt"><b>Explosives</b><small id="blastSub">16 charges ready</small></span>
        <span class="badge" id="bombBadge">0</span>
        <kbd>2</kbd>
      </button>
      <button class="tool weapon" type="button" data-tool="rocket" title="Rocket launcher (4): click to fire">
        <span class="tool-ico">${ICONS.rocket}</span>
        <span class="tool-txt"><b>Rockets</b><small id="rocketSub">4 ready</small></span>
        <kbd>4</kbd>
      </button>
      <button class="tool weapon" type="button" data-tool="grenade" title="Grenades (5): click to throw">
        <span class="tool-ico">${ICONS.grenade}</span>
        <span class="tool-txt"><b>Grenades</b><small id="grenadeSub">5 ready</small></span>
        <kbd>5</kbd>
      </button>
      <button class="tool weapon" type="button" data-tool="missile" title="Missiles (6): click to call a strike">
        <span class="tool-ico">${ICONS.missile}</span>
        <span class="tool-txt"><b>Missiles</b><small id="missileSub">2 ready</small></span>
        <kbd>6</kbd>
      </button>
      <button class="tool" type="button" data-tool="orbit" title="Orbit camera (3)">
        <span class="tool-ico">${ICONS.orbit}</span>
        <span class="tool-txt"><b>Orbit</b><small>Look around</small></span>
        <kbd>3</kbd>
      </button>
      <span class="dock-sep" aria-hidden="true"></span>
      <button class="dock-btn rig" id="rigBtn" type="button" title="Crane rig: slew, height, reach, rope, crane position, swing direction and pull angle" aria-expanded="true" aria-controls="rigPanel">
        ${ICONS.rig}<span>Rig</span>
      </button>
      <button class="dock-btn swing" id="swingBtn" type="button" title="Swing the wrecking ball">
        ${ICONS.swing}<span>Swing ball</span>
      </button>
      <button class="dock-btn detonate" id="detonateBtn" type="button" disabled title="Detonate planted charges">
        ${ICONS.blast}<span>Detonate</span><b id="detonateCount">0</b>
      </button>
      ${hudCtl('dock', 'Tool dock', 'hud-head')}
    </div>

    <div class="celebration is-hidden" id="celebration" role="status" aria-live="polite">
      <div class="celebrate-flag" id="celebrateFlag" data-medal="bronze">BRONZE MEDAL</div>
      <h2 id="celebrateTitle">Tower toppled.</h2>
      <p id="celebrateText"></p>
      <div class="celebrate-stats">
        <div><small>SCORE</small><b id="celebrateScore">0</b></div>
        <div><small id="celebrateBestLabel">BEST</small><b id="celebrateBest">0</b></div>
        <div><small>TIME</small><b id="celebrateTime">00:00</b></div>
      </div>
      <div class="celebrate-actions">
        <button class="primary-btn compact" id="celebrateReset" type="button">${ICONS.reset}<span>Rebuild scene</span></button>
        <button class="ghost-btn light" id="celebrateClose" type="button">Keep smashing</button>
      </div>
    </div>

    <button class="mission-pill is-hidden" id="missionPill" type="button" title="Open mission results">
      <span class="mission-pill-dot" aria-hidden="true"></span>
      <b id="missionPillLabel">MISSION COMPLETE</b>
      <span id="missionPillText">Keep swinging</span>
    </button>

    <div class="settlement is-hidden" id="settlement" role="dialog" aria-modal="true" aria-labelledby="settleTitle">
      <div class="settle-card">
        <div class="settle-flag" id="settleFlag" data-result="complete">CONTRACT SETTLED</div>
        <h2 id="settleTitle">Job complete.</h2>
        <p id="settleSub"></p>
        <div class="settle-lines" id="settleLines"></div>
        <div class="settle-net"><span>NET PROFIT ON THIS JOB</span><b id="settleNet">+£0</b></div>
        <div class="settle-balance"><span>Cash before you signed</span><b id="settleBefore">£0</b></div>
        <div class="settle-balance"><span>Company funds after this job</span><b id="settleBalance">£0</b></div>
        <div class="settle-actions">
          <button class="primary-btn compact" id="settleNew" type="button">Next contract</button>
          <button class="ghost-btn light" id="settleClose" type="button">Free play</button>
        </div>
      </div>
    </div>

    <div class="phase-overlay is-hidden" id="phaseOverlay" role="dialog" aria-modal="true" aria-labelledby="phaseTitle">
      <div class="phase-card" id="phaseCard" data-phase="travel" data-mode="road">
        <div class="phase-art" aria-hidden="true">
          <div class="phase-sky"></div>
          <div class="phase-ground"></div>
          <div class="phase-scene" id="phaseScene"></div>
        </div>
        <div class="phase-body">
          <span class="phase-tag" id="phaseTag">TRAVEL · ROAD</span>
          <h2 id="phaseTitle">On the road.</h2>
          <p id="phaseText"></p>
          <div class="phase-route" id="phaseRoute"></div>
          <div class="phase-checks" id="phaseChecks"></div>
          <div class="phase-costs" id="phaseCosts"></div>
          <button class="primary-btn compact phase-next" id="phaseNext" type="button">Arrive at site</button>
        </div>
      </div>
    </div>

    <section class="crane-build is-hidden" id="craneBuild" aria-labelledby="craneBuildTitle">
      <div class="crane-build-head">
        <span class="eyebrow">SITE SETUP · CRANE BUILD</span>
        <b id="craneBuildStepLabel">Step 1 of 5</b>
      </div>
      <h2 id="craneBuildTitle">Build the crane.</h2>
      <p id="craneBuildNote">Click each part in order to raise it.</p>
      <div class="crane-build-steps" id="craneBuildSteps" role="group" aria-label="Crane parts in build order"></div>
      <button class="primary-btn compact" id="craneStart" type="button" disabled>Start demolition</button>
    </section>

    <div class="confetti-host" id="confettiHost" aria-hidden="true"></div>
    <div class="toast-stack" id="toastStack" aria-live="polite"></div>
    <div class="drawer-scrim" id="drawerScrim"></div>

    <div class="modal is-hidden" id="modal" role="dialog" aria-modal="true" aria-label="Helios Blocks information">
      <div class="modal-card" id="modalCard"></div>
    </div>

    <div class="site-home" id="siteHome" aria-label="Helios Blocks home"></div>

    <div class="loading" id="loading">
      <div class="loader" aria-hidden="true">
        <span></span><span></span><span></span>
        <span></span><span></span><span></span>
        <span></span><span></span><span></span>
      </div>
      <div class="loading-title">BUILDING THE SITE</div>
      <div class="loading-sub" id="loadingSub">Stacking blocks and rigging the crane…</div>
    </div>
  </main>
`;

document.body.classList.add('is-home');

/* ------------------------------------------------------------------ */
/* DOM helpers                                                         */
/* ------------------------------------------------------------------ */

function el<T extends Element>(selector: string): T {
  const node = root!.querySelector(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node as unknown as T;
}

function els<T extends Element>(selector: string): T[] {
  return Array.from(root!.querySelectorAll(selector)) as unknown as T[];
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

type TabId = 'text' | 'modes' | Category;

let customBlueprints: Blueprint[] = [];
let library: Blueprint[] = [];
let libraryMap = new Map<string, Blueprint>();
let game: Game | null = null;
let audio: SoundFX | null = null;

let activeTab: TabId = 'text';
let selectedPalette = 'ivory';
let selectedMode: ModeId = 'cubes';
let currentBp: Blueprint | null = null;
let currentTool: Tool = 'wreck';
let soundOn = true;
let bombsPlanted = 0;
let maxBombs = 16;
let weaponAmmo: WeaponAmmo = { ...WEAPON_MAX };
let detonating = false;
let detonateTimer = 0;
let lastStats: GameStats | null = null;
let runStartUi = performance.now();
let runFrozenSec: number | null = null;
let modalMode: 'help' | 'format' | 'reset' | null = null;
let modalOpener: HTMLElement | null = null;
let rigOpen = false;
const libraryQuery: Record<Category, string> = { building: '', object: '', vehicle: '' };
const libraryTag: Record<Category, string> = { building: '', object: '', vehicle: '' };
let viewBeforeCab: ViewPreset = 'hero';
let started = false;

/* Replay goals, scores and daily challenge. */

type Medal = 'gold' | 'silver' | 'bronze';

interface RunRecord {
  score: number;
  timeSec: number;
  percent: number;
  medal: Medal;
}

interface DailyChallenge {
  date: string;
  bpId: string;
  mode: ModeId;
  target: number;
}

interface ReplayStore {
  bests: Record<string, RunRecord>;
  daily: Record<string, RunRecord>;
}

const replayStore: ReplayStore = { bests: {}, daily: {} };
let activeDaily: DailyChallenge | null = null;
let dailyCache: { date: string; challenge: DailyChallenge } | null = null;
let runSettled = false;
let settledScore: number | null = null;
let goalsSignature = '';
// Target hit: keep the large banner back for a couple more swings and a short settle window.
let celebratePending: { percent: number; timeSec: number; swingsLeft: number } | null = null;
let celebrateTimer = 0;
// Contract target hit: the same grace window holds back the teardown card.
interface ContractFinishPending {
  percent: number;
  elapsed: number;
  escaped: number;
  escapeDistance: number;
  swingsLeft: number;
}
let contractFinishPending: ContractFinishPending | null = null;
let contractFinishTimer = 0;
const CELEBRATE_GRACE_SWINGS = 2;
const CELEBRATE_IDLE_MS = 7000;
const CELEBRATE_LAST_SWING_MS = 5000;

const RING_CIRCUMFERENCE = 2 * Math.PI * 26;

/* ------------------------------------------------------------------ */
/* Library and storage                                                 */
/* ------------------------------------------------------------------ */

function rebuildLibrary(): void {
  library = [...BUILTIN_LIBRARY, ...customBlueprints];
  libraryMap = new Map(library.map((bp) => [bp.id, bp]));
  buildContracts();
}

function loadCustomBlueprints(): void {
  customBlueprints = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    parsed.forEach((item, i) => {
      try {
        customBlueprints.push(blueprintFromJSON(item, i));
      } catch (err) {
        console.warn('Skipped stored blueprint', i, err);
      }
    });
  } catch {
    customBlueprints = [];
  }
}

function saveCustomBlueprints(): void {
  try {
    const payload = customBlueprints.map((bp) => ({
      name: bp.name,
      category: bp.category,
      description: bp.description,
      unit: bp.unit,
      cells: bp.cells,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* Storage can be blocked in private windows; the session still works. */
  }
}

/* ------------------------------------------------------------------ */
/* Replay goals, scores and daily challenge                            */
/* ------------------------------------------------------------------ */

function formatScore(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Silver time goal, scaled by how many blocks the blueprint has. */
function parTimeFor(bp: Blueprint): number {
  return Math.round(Math.max(32, Math.min(150, 24 + Math.max(1, bp.cells.length) * 0.11)));
}

function goldTimeFor(par: number): number {
  return Math.max(15, Math.round(par * 0.62));
}

function liveScoreFor(percent: number): number {
  return Math.round(clamp01(percent) * 100) * 100;
}

function scoreFor(percent: number, timeSec: number, par: number): number {
  return liveScoreFor(percent) + Math.round(Math.max(0, par - timeSec) * 40);
}

function medalFor(timeSec: number, par: number): Medal {
  return timeSec <= goldTimeFor(par) ? 'gold' : timeSec <= par ? 'silver' : 'bronze';
}

function bestKey(bp: Blueprint, target: number): string {
  return `${bp.id}|${selectedMode}|${Math.round(clamp01(target) * 100)}`;
}

function dailyChallengeFor(dateKey: string): DailyChallenge {
  const seed = hashString(`helios-daily-${dateKey}`);
  const bp = BUILTIN_BUILDINGS[seed % BUILTIN_BUILDINGS.length];
  // Frozen pool keeps old daily scores matched to the same challenge.
  const modes = DAILY_MODE_POOL.map((id) => getBuildMode(id));
  const mode = modes[(seed >>> 7) % modes.length];
  const bumps = [0, 0.05, 0.1, 0.15];
  const target = Math.min(0.85, Math.round((defaultTargetFor(bp) + bumps[(seed >>> 15) % bumps.length]) * 100) / 100);
  return { date: dateKey, bpId: bp.id, mode: mode.id, target };
}

function todayChallenge(): DailyChallenge {
  const date = todayKey();
  if (!dailyCache || dailyCache.date !== date) dailyCache = { date, challenge: dailyChallengeFor(date) };
  return dailyCache.challenge;
}

function isRunRecord(value: unknown): value is RunRecord {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.score === 'number' &&
    typeof r.timeSec === 'number' &&
    typeof r.percent === 'number' &&
    (r.medal === 'gold' || r.medal === 'silver' || r.medal === 'bronze')
  );
}

function sanitizeRecords(value: unknown): Record<string, RunRecord> {
  const out: Record<string, RunRecord> = {};
  if (!value || typeof value !== 'object') return out;
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (isRunRecord(entry)) {
      out[key] = { score: entry.score, timeSec: entry.timeSec, percent: entry.percent, medal: entry.medal };
    }
  }
  return out;
}

function loadReplayStore(): void {
  try {
    const raw = localStorage.getItem(REPLAY_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<ReplayStore> | null;
    replayStore.bests = sanitizeRecords(parsed?.bests);
    replayStore.daily = sanitizeRecords(parsed?.daily);
  } catch {
    replayStore.bests = {};
    replayStore.daily = {};
  }
}

function saveReplayStore(): void {
  try {
    localStorage.setItem(REPLAY_KEY, JSON.stringify(replayStore));
  } catch {
    /* Storage can be blocked in private windows; the session still works. */
  }
}

/** Updates the goal chips, live score, best record and daily button. */
function refreshReplayUi(): void {
  if (!currentBp) return;
  const pct = clamp01(lastStats?.percent ?? 0);
  const target = clamp01(lastStats?.target ?? defaultTargetFor(currentBp));
  const targetPct = Math.round(target * 100);
  const par = parTimeFor(currentBp);
  const gold = goldTimeFor(par);
  const elapsed = runFrozenSec ?? (performance.now() - runStartUi) / 1000;

  el('#objEyebrow').textContent = activeContract ? 'CONTRACT DEMOLITION' : activeDaily ? 'DAILY CHALLENGE' : 'DEMOLITION PROGRESS';
  const dailyBtn = el<HTMLButtonElement>('#dailyBtn');
  const todayDaily = todayChallenge();
  const today = todayDaily.date;
  const todayResult = replayStore.daily[today];
  const todayBp = libraryMap.get(todayDaily.bpId) ?? BUILTIN_BUILDINGS[0];
  const todayMode = getBuildMode(todayDaily.mode);
  dailyBtn.classList.toggle('is-active', !!activeDaily);
  dailyBtn.classList.toggle('is-done', !!todayResult);
  const dailyTitle = todayResult
    ? `Today's daily complete: ${formatScore(todayResult.score)} points in ${formatTime(todayResult.timeSec)}. Click to replay.`
    : `Daily challenge: ${todayBp.name} in ${todayMode.name} mode. Topple ${Math.round(todayDaily.target * 100)}%.`;
  dailyBtn.title = dailyTitle;
  dailyBtn.setAttribute('aria-label', dailyTitle);

  const settledTime = runSettled && runFrozenSec !== null ? runFrozenSec : null;
  const g1 = pct >= target && pct > 0 ? 'is-done' : '';
  const g2 = settledTime !== null && settledTime <= par ? 'is-done' : elapsed > par ? 'is-missed' : '';
  const g3 = settledTime !== null && settledTime <= gold ? 'is-done' : elapsed > gold ? 'is-missed' : '';
  const signature = `${targetPct}|${par}|${gold}|${g1}|${g2}|${g3}`;
  if (signature !== goalsSignature) {
    goalsSignature = signature;
    el('#objGoals').innerHTML = `
      <span class="goal goal-bronze ${g1}" title="Bronze medal: topple at least ${targetPct}% of the blocks"><i></i><small>Topple</small><b>${targetPct}%</b></span>
      <span class="goal goal-silver ${g2}" title="Silver medal: finish under ${formatTime(par)}"><i></i><small>Silver</small><b>${formatTime(par)}</b></span>
      <span class="goal goal-gold ${g3}" title="Gold medal: finish under ${formatTime(gold)}"><i></i><small>Gold</small><b>${formatTime(gold)}</b></span>`;
  }

  const score = runSettled && settledScore !== null ? settledScore : liveScoreFor(pct);
  el('#objScore').textContent = formatScore(score);
  const record = activeDaily ? replayStore.daily[activeDaily.date] : replayStore.bests[bestKey(currentBp, target)];
  el('#objBest').textContent = record ? `Best ${formatScore(record.score)}` : 'Best —';
}

function startDaily(): void {
  if (!game) return;
  const daily = todayChallenge();
  const base = libraryMap.get(daily.bpId) ?? BUILTIN_BUILDINGS[0];
  activeDaily = daily;
  setMode(daily.mode, false);
  loadMain({ ...base, target: daily.target }, false, true);
  const mode = getBuildMode(daily.mode);
  showToast(`Daily challenge: ${base.name} · ${mode.name} · topple ${Math.round(daily.target * 100)}%.`, 'info');
  audio?.build();
}

function cardHtml(bp: Blueprint): string {
  const isBuilding = bp.category === 'building';
  const isCurrent = isBuilding && currentBp?.id === bp.id;
  const height = (bp.size[1] * bp.unit).toFixed(1);
  const big = asBigBuilding(bp);
  const bigTitle = big ? `Loads ${bp.name} as the main structure: ${Math.round(big.unit / bp.unit)}× bigger, ${Math.round(big.size[1] * big.unit)} m tall.` : '';
  const tag = isCurrent ? 'ON SITE' : bp.custom ? 'CUSTOM' : bp.tags?.length ? tagLabel(bp.tags[0]).toUpperCase() : 'SOURCE';
  const actionLabel = isBuilding
    ? isCurrent
      ? `${ICONS.check}<span>On site — reload</span>`
      : `${ICONS.arrow}<span>Load building</span>`
    : `${ICONS.plus}<span>Place on site</span>`;
  const actions = isBuilding
    ? `<button class="bp-action${isCurrent ? ' current' : ' primary'}" type="button" data-use="${escapeHtml(bp.id)}">${actionLabel}</button>`
    : `<div class="bp-actions">
        <button class="bp-action secondary" type="button" data-use="${escapeHtml(bp.id)}">${actionLabel}</button>
        ${big ? `<button class="bp-action primary" type="button" data-use-building="${escapeHtml(bp.id)}" title="${escapeHtml(bigTitle)}">${ICONS.arrow}<span>Load as building</span></button>` : ''}
      </div>`;
  return `
    <article class="bp-card${isCurrent ? ' is-current' : ''}" data-card="${escapeHtml(bp.id)}">
      <div class="bp-thumb">
        <canvas data-thumb="${escapeHtml(bp.id)}" aria-hidden="true"></canvas>
        <span class="bp-tag">${tag}</span>
        <span class="bp-tag right">${bp.cells.length} BLOCKS</span>
      </div>
      <div class="bp-info">
        <div class="bp-title-row">
          <h3>${escapeHtml(bp.name)}</h3>
          ${bp.custom ? `<button class="mini-icon" type="button" data-delete="${escapeHtml(bp.id)}" title="Remove custom blueprint" aria-label="Remove ${escapeHtml(bp.name)}">${ICONS.trash}</button>` : ''}
        </div>
        <div class="bp-meta"><span>${height} m tall</span><i></i><span>${bp.size[0]} × ${bp.size[2]} cells</span><i></i><span>${isBuilding ? 'Sectional' : 'Drag to move'}</span></div>
        ${bpTagsHtml(bp)}
        <p class="bp-desc">${escapeHtml(bp.description)}</p>
        ${actions}
      </div>
    </article>`;
}

function drawCategoryThumbs(category: string): void {
  const container = document.getElementById(`cards-${category}`);
  if (!container) return;
  container.querySelectorAll<HTMLCanvasElement>('canvas[data-thumb]').forEach((canvas) => {
    const bp = libraryMap.get(canvas.dataset.thumb ?? '');
    if (bp && canvas.clientWidth > 0) drawBlueprintThumb(canvas, bp);
  });
}

/* ------------------------------------------------------------------ */
/* Main page site layer                                                */
/* ------------------------------------------------------------------ */

function hqFloorStageHtml(f: HqFloorDef): string {
  const active = hqFloor === f.id;
  const idx = Math.max(0, Number(f.code) - 1);
  const vests = ['#f5b53f', '#ff8a4c', '#58c7af'];
  const rooms = f.stageRooms
    .map((r) => {
      const desks = Array.from({ length: r.desks }, () => '<i></i>').join('');
      const crew = Array.from({ length: r.crew }, (_, i) => `<i class="hq-crew" style="--vest:${vests[(i + r.desks) % 3]};--d:-${(i * 0.7 + r.desks * 0.35).toFixed(1)}s"></i>`).join('');
      return `<span class="hq-room tone-${r.tone}" style="flex:${r.desks + 1}"><span class="hq-room-name">${escapeHtml(r.name)}</span><span class="hq-room-desks">${desks}</span><span class="hq-room-people">${crew}</span></span>`;
    })
    .join('');
  return `
    <button class="hq-floor${active ? ' is-active' : ''}" type="button" data-hq-floor="${f.id}" aria-pressed="${active}" aria-label="Floor ${f.code}: ${escapeHtml(f.name)}">
      <span class="hq-floor-tab"><b>${f.code}</b><i>${escapeHtml(f.short)}</i></span>
      <span class="hq-floor-rooms">${rooms}</span>
      <span class="hq-floor-walk" aria-hidden="true">
        <span class="hq-worker" style="--vest:#f5b53f;--hat:#f7f1e3;--x0:7%;--x1:${58 + (idx % 2) * 10}%;--dur:${7 + idx}s;--delay:-${1.1 + idx * 0.8}s"></span>
        <span class="hq-worker" style="--vest:#ff8a4c;--hat:#f7f1e3;--x0:${70 - (idx % 2) * 7}%;--x1:22%;--dur:${9 + idx * 0.8}s;--delay:-${2.2 + idx * 0.6}s"></span>
        <span class="hq-worker" style="--vest:#58c7af;--hat:#f7f1e3;--x0:34%;--x1:86%;--dur:${8 + idx * 0.9}s;--delay:-${3.1 + idx * 0.5}s"></span>
      </span>
    </button>`;
}

function hqPlanRoomHtml(r: HqPlanRoom): string {
  const crew = r.people
    ? `<span class="hq-plan-crew">${Array.from({ length: r.people }, (_, i) => `<i style="--d:-${(i * 0.55).toFixed(2)}s"></i>`).join('')}</span>`
    : '';
  return `<div class="hq-plan-room tone-${r.tone}" style="grid-column:span ${r.cols};grid-row:span ${r.rows}"><b>${escapeHtml(r.name)}</b>${crew}</div>`;
}

function renderHqFloor(id: string): void {
  const floor = HQ_FLOORS.find((f) => f.id === id) ?? HQ_FLOORS[0];
  hqFloor = floor.id;
  document.querySelectorAll<HTMLElement>('#hqStage .hq-floor').forEach((btn) => {
    const on = btn.dataset.hqFloor === floor.id;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const tabs = document.getElementById('hqFloorTabs');
  if (tabs) {
    tabs.innerHTML = HQ_FLOORS.map((f) => `<button class="hq-tab${f.id === floor.id ? ' is-active' : ''}" type="button" role="tab" aria-selected="${f.id === floor.id}" data-hq-floor="${f.id}"><b>${f.code}</b><span>${escapeHtml(f.short)}</span></button>`).join('');
  }
  const meta = document.getElementById('hqFloorMeta');
  if (meta) meta.textContent = floor.meta;
  const title = document.getElementById('hqFloorTitle');
  if (title) title.textContent = floor.name;
  const desc = document.getElementById('hqFloorDesc');
  if (desc) desc.textContent = floor.desc;
  const plan = document.getElementById('hqPlan');
  if (plan) plan.innerHTML = floor.plan.map(hqPlanRoomHtml).join('');
  const facts = document.getElementById('hqFloorFacts');
  if (facts) facts.innerHTML = floor.facts.map((fact) => `<span>${escapeHtml(fact)}</span>`).join('');
  const roster = document.getElementById('hqFloorRoster');
  if (roster) {
    const vests = ['#f5b53f', '#ff8a4c', '#58c7af'];
    roster.innerHTML = `<span class="hq-roster-title">ON DUTY ON THIS FLOOR</span>${floor.roster
      .map((name, i) => `<span><i class="hq-avatar" style="--vest:${vests[i % 3]}"></i>${escapeHtml(name)}</span>`)
      .join('')}`;
  }
}

function renderHomeHq(): void {
  const stage = document.getElementById('hqStage');
  if (!stage) return;
  stage.innerHTML = HQ_FLOORS.slice().reverse().map(hqFloorStageHtml).join('');
  renderHqFloor(hqFloor);
}

function homeCounts(): { building: number; object: number; vehicle: number; modes: number; contracts: number } {
  const count = (cat: Category): number => library.filter((bp) => bp.category === cat).length;
  return {
    building: count('building'),
    object: count('object'),
    vehicle: count('vehicle'),
    modes: BUILD_MODES.length,
    contracts: CONTRACTS.length,
  };
}

function bpMaterialsLine(bp: Blueprint): string {
  const counts = new Map<string, number>();
  for (const c of bp.cells) counts.set(c.mat, (counts.get(c.mat) ?? 0) + 1);
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([m]) => MAT_LABELS[m as MatKey] ?? m)
    .join(' · ') || 'mixed blocks';
}

function bpTagsHtml(bp: Blueprint): string {
  const tags = bp.tags ?? [];
  if (!tags.length) return '';
  return `<div class="bp-tags">${tags.slice(0, 4).map((t) => `<span>${escapeHtml(tagLabel(t))}</span>`).join('')}</div>`;
}

function homeEmptyHtml(): string {
  return `<div class="home-empty"><b>No matches.</b><span>Try a different word or clear the search.</span></div>`;
}

function homeModeCardHtml(m: BuildMode): string {
  const active = selectedMode === m.id;
  return `
    <article class="home-mode-card${active ? ' is-current' : ''}" style="--mode-accent:${m.accent}">
      <div class="home-mode-art mode-preview" data-mode-preview="${m.id}">${ICONS.cube}</div>
      <div class="home-mode-body">
        <div class="home-mode-head"><h3>${escapeHtml(m.name)}</h3><span>${escapeHtml(m.kind)}</span></div>
        <p>${escapeHtml(m.description)}</p>
        <div class="home-mode-traits">
          <span>Weight <b>${escapeHtml(m.traits.weight)}</b></span>
          <span>Bounce <b>${escapeHtml(m.traits.bounce)}</b></span>
          <span>Grip <b>${escapeHtml(m.traits.grip)}</b></span>
        </div>
        <button class="home-mode-use${active ? ' is-current' : ''}" type="button" data-home-action="mode" data-mode="${m.id}">${active ? `${ICONS.check}<span>Active — enter site</span>` : `<span>Use this mode</span>${ICONS.arrow}`}</button>
      </div>
    </article>`;
}

function homeBpCardHtml(bp: Blueprint): string {
  const isBuilding = bp.category === 'building';
  const isCurrent = isBuilding && currentBp?.id === bp.id;
  const height = (bp.size[1] * bp.unit).toFixed(1);
  const big = asBigBuilding(bp);
  const bigTitle = big ? `Loads ${bp.name} as the main structure: ${Math.round(big.unit / bp.unit)}× bigger, ${Math.round(big.size[1] * big.unit)} m tall.` : '';
  const tag = isCurrent ? 'ON SITE' : bp.custom ? 'CUSTOM' : isBuilding ? 'BUILDING' : bp.category === 'vehicle' ? 'VEHICLE' : 'OBJECT';
  const mats = bpMaterialsLine(bp);
  return `
    <article class="home-bp-card${isCurrent ? ' is-current' : ''}">
      <div class="home-bp-thumb">
        <canvas data-home-thumb="${escapeHtml(bp.id)}" aria-hidden="true"></canvas>
        <span class="home-bp-tag">${tag}</span>
        <span class="home-bp-tag right">${bp.cells.length} BLOCKS</span>
      </div>
      <div class="home-bp-info">
        <div class="home-bp-title"><h3>${escapeHtml(bp.name)}</h3><span>${height} m</span></div>
        <p>${escapeHtml(bp.description)}</p>
        <div class="home-bp-meta"><span>${bp.size[0]} × ${bp.size[2]} footprint</span><span>${escapeHtml(mats)}</span></div>
        ${bpTagsHtml(bp)}
        ${big
          ? `<div class="home-bp-actions">
              <button class="home-bp-action alt" type="button" data-home-action="load" data-bp="${escapeHtml(bp.id)}"><span>Place on lot</span>${ICONS.arrow}</button>
              <button class="home-bp-action" type="button" data-home-action="load-big" data-bp="${escapeHtml(bp.id)}" title="${escapeHtml(bigTitle)}"><span>Load as building</span>${ICONS.arrow}</button>
            </div>`
          : `<button class="home-bp-action" type="button" data-home-action="load" data-bp="${escapeHtml(bp.id)}"><span>${isBuilding ? 'Load building' : 'Place on lot'}</span>${ICONS.arrow}</button>`}
      </div>
    </article>`;
}

function homeContractCardHtml(c: ContractDef): string {
  const site = c.kind === 'street' ? c.siteName : libraryMap.get(c.buildingId)?.name ?? c.siteName;
  const cur = currencyForLocation(c.location);
  const live = activeContract?.def.id === c.id;
  const busy = activeContract !== null || pendingSettlement !== null;
  const region = REGION_MAP[c.region];
  const travel = TRAVEL_MODES[c.travelMode].label;
  const costs = jobCosts(c);
  const lock = busy ? null : jobLockReason(c);
  const label = live ? 'Open live contract' : busy ? 'View live contract' : lock ? 'Locked' : 'Take this job';
  const bonus = Math.round(c.completionBonus * 100);
  return `
    <article class="home-contract-card${live ? ' is-current' : ''}${lock ? ' is-locked' : ''}">
      <div class="home-contract-top"><span>${escapeHtml(c.client)} · <em class="hub-offer-badge offer-${c.offer ?? 'fair'}">${escapeHtml(OFFER_LABELS[c.offer ?? 'fair'].toUpperCase())}</em></span><b>${moneyIn(c.payout, cur)}</b></div>
      <h3>${escapeHtml(site)}</h3>
      <div class="home-contract-place"><span>${escapeHtml(region.name)}</span><span>${escapeHtml(c.location)}</span><span>${escapeHtml(travel)} · ${c.travelMiles.toLocaleString('en-US')} mi</span></div>
      <p>${escapeHtml(c.brief)}</p>
      <div class="home-contract-facts">
        <span><i>TRAVEL</i>${costs.travel > 0 ? moneyIn(costs.travel, cur) : 'Free'}</span>
        <span><i>SETUP</i>${costs.setup > 0 ? moneyIn(costs.setup, cur) : 'Free'}</span>
        <span><i>TEARDOWN</i>${costs.teardown > 0 ? moneyIn(costs.teardown, cur) : 'Free'}</span>
        <span><i>DEADLINE</i>${c.deadlineSec}s</span>
        <span><i>TARGET</i>${c.targetPct}%</span>
        <span><i>ON-TIME BONUS</i>+${bonus}%</span>
        ${(c.signingBonus ?? 0) > 0 ? `<span><i>SIGNING BONUS</i>+${moneyIn(c.signingBonus ?? 0, cur)}</span>` : ''}
        ${(c.breachPenalty ?? 0) > 0 ? `<span><i>BREACH PENALTY</i>−${moneyIn(c.breachPenalty ?? 0, cur)}</span>` : ''}
        ${c.kind === 'street' ? `<span><i>STREET</i>${c.buildingIds?.length ?? 1} buildings</span>` : ''}
      </div>
      ${lock ? `<div class="home-contract-lock">${escapeHtml(lock)}</div>` : ''}
      <button class="home-bp-action" type="button" data-home-action="${busy ? 'company' : 'contract'}" data-contract-id="${c.id}"><span>${label}</span>${ICONS.arrow}</button>
    </article>`;
}

function renderHomeShell(): void {
  const host = document.getElementById('siteHome');
  if (!host) return;
  host.innerHTML = /* html */ `
    <header class="home-nav">
      <button class="home-brand" type="button" data-home-scroll="homeHero" aria-label="Helios Blocks home">
        <span class="home-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <path d="M20 3.5 35.5 11.7 20 19.9 4.5 11.7Z" fill="#152029"/>
            <path d="M4.5 11.7 20 19.9v16.6L4.5 28.3Z" fill="#1f2b36"/>
            <path d="M35.5 11.7 20 19.9v16.6l15.5-8.2Z" fill="#0f171f"/>
            <path d="M20 8 29.7 13.1 20 18.2 10.3 13.1Z" fill="#fff4dd"/>
            <path d="M8.7 16.5 17.4 21.1v7L8.7 23.5Z" fill="#ffc45c"/>
            <path d="M31.3 16.5 22.6 21.1v7l8.7-4.6Z" fill="#f3972e"/>
          </svg>
        </span>
        <span class="home-brand-text"><b>HELIOS <i>BLOCKS</i></b><small>DEMOLITION LAB</small></span>
      </button>
      <nav class="home-links" aria-label="Main page sections">
        <button type="button" data-home-scroll="homeModes">Game modes</button>
        <button type="button" data-home-scroll="homeHq">HQ</button>
        <button type="button" data-home-scroll="homeBlockModes">Themes</button>
        <button type="button" data-home-scroll="homeLore">Lore</button>
        <button type="button" data-home-scroll="homeCatalogue">Catalogues</button>
      </nav>
      <div class="home-nav-actions">
        <button class="home-link-btn" type="button" data-home-action="company">Company</button>
        <button class="primary-btn compact home-nav-play" type="button" data-home-action="enter">${ICONS.play}<span>Play now</span></button>
      </div>
    </header>

    <section class="home-hero" id="homeHero">
      <div class="home-hero-shade" aria-hidden="true"></div>
      <div class="home-hero-inner">
        <div class="home-hero-copy">
          <div class="home-kicker"><span class="live-dot" aria-hidden="true"></span> LIVE SITE · HELIOS WORKS YARD</div>
          <h1 id="homeTitle" tabindex="-1">OWN THE<br><em>WRECKING BALL.</em></h1>
          <p class="home-lede">A full-scale demolition sandbox built from steel, brick, glass and timber. Swing the ball, plant charges, fire the heavy tools and bring the skyline down — one real material at a time.</p>
          <div class="home-hero-actions">
            <button class="primary-btn home-cta" type="button" data-home-action="enter">${ICONS.ball}<span>Enter the demolition site</span></button>
            <button class="home-cta home-cta-ghost" type="button" data-home-scroll="homeCatalogue"><span>Browse the catalogues</span>${ICONS.arrow}</button>
          </div>
          <div class="home-stats" id="homeStats"></div>
        </div>
        <div class="home-hero-side">
          <div class="home-live-tag">
            <span class="live-dot" aria-hidden="true"></span>
            <div><b>LIVE 3D YARD</b><small>The real game engine runs behind this page</small></div>
          </div>
          <div class="home-hero-chips"><span>Wrecking ball</span><span>Explosives</span><span>Rockets</span><span>X-ray</span></div>
        </div>
      </div>
      <button class="home-scroll-cue" type="button" data-home-scroll="homeModes"><span>Scroll to explore</span><i aria-hidden="true"></i></button>
    </section>

    <section class="home-section" id="homeModes">
      <div class="home-wrap">
        <div class="home-section-head">
          <div><span class="home-eyebrow">GAME MODES</span><h2>Four ways to run the yard.</h2></div>
          <p>Play open sandbox, run a demolition company, chase the daily challenge or scan a building before the first swing.</p>
        </div>
        <div class="home-game-grid">
          <article class="home-game-card">
            <span class="home-game-watermark" aria-hidden="true">${ICONS.ball}</span>
            <div class="home-game-top"><span class="home-game-num">01</span><span class="home-game-tag">SANDBOX</span></div>
            <h3>Free Demolition</h3>
            <p>No clock and no fine print. Load any blueprint, pick any block mode and test the rig, the steel and the wrecking ball.</p>
            <ul class="home-game-list">
              <li>All heavy tools and explosives</li>
              <li>Every building, object and vehicle</li>
              <li>Replay goals and medals</li>
            </ul>
            <button class="home-card-btn" type="button" data-home-action="enter"><span>Enter free play</span>${ICONS.arrow}</button>
          </article>
          <article class="home-game-card is-featured">
            <span class="home-game-watermark" aria-hidden="true">${ICONS.clock}</span>
            <div class="home-game-top"><span class="home-game-num">02</span><span class="home-game-tag">CAREER</span></div>
            <h3>Destruction Company</h3>
            <p>Book jobs across the County, UK, Europe and the World. Travel, site setup and equipment teardown all come out of the payout. Grow from New Start-up to City Legend.</p>
            <ul class="home-game-list">
              <li>${CONTRACTS.length} jobs across County, UK, Europe &amp; the World</li>
              <li>Road, rail, boat and air travel · setup and teardown costs</li>
              <li>Pounds (£) with local currency for overseas jobs</li>
              <li>Career path from New Start-up to City Legend</li>
            </ul>
            <button class="home-card-btn is-primary" type="button" data-home-action="company"><span>Open company HQ</span>${ICONS.arrow}</button>
          </article>
          <article class="home-game-card">
            <span class="home-game-watermark" aria-hidden="true">${ICONS.clock}</span>
            <div class="home-game-top"><span class="home-game-num">03</span><span class="home-game-tag">DAILY</span></div>
            <h3>Daily Challenge</h3>
            <p>One building, one block theme and one target every day. The daily mode pool is frozen, so every score is fair.</p>
            <div class="home-daily-line" id="homeDailyLine"></div>
            <button class="home-card-btn" type="button" data-home-action="daily"><span>Play today's challenge</span>${ICONS.arrow}</button>
          </article>
          <article class="home-game-card">
            <span class="home-game-watermark" aria-hidden="true">${ICONS.xray}</span>
            <div class="home-game-top"><span class="home-game-num">04</span><span class="home-game-tag">RECON</span></div>
            <h3>X-ray Recon</h3>
            <p>Switch on the hit guide to see the steel frame glow through the skin. Timber, brick and glass counts show you where to hit first.</p>
            <ul class="home-game-list">
              <li>Steel is the strongest frame</li>
              <li>Glass breaks first</li>
              <li>Best paired with Real Materials</li>
            </ul>
            <button class="home-card-btn" type="button" data-home-action="xray"><span>Turn on X-ray recon</span>${ICONS.arrow}</button>
          </article>
        </div>
      </div>
    </section>

    <section class="home-section home-section-alt" id="homeBlockModes">
      <div class="home-wrap">
        <div class="home-section-head">
          <div><span class="home-eyebrow">MODES, THEMES &amp; MATERIALS</span><h2>Change the block. Change the physics.</h2></div>
          <p>Every block mode restyles the whole blueprint and changes how it falls. Pick a theme and drop straight into the live site.</p>
        </div>
        <div class="home-modes-grid" id="homeModesGrid"></div>
      </div>
    </section>

    <section class="home-section home-lore" id="homeLore">
      <div class="home-wrap home-lore-grid">
        <div class="home-lore-copy">
          <span class="home-eyebrow">THE HELIOS WORKS STORY</span>
          <h2>The sun never quite sets on the yard.</h2>
          <p>The old Helios ironworks closed its gates on a golden evening and never really went quiet. The city kept the lot, kept the crane and turned the riverside into a full-scale test yard. Every blueprint that reaches the yard is built at full size, block by block, ready for the next crew to take it apart.</p>
          <p>You are the new operator on the lever. The Mk-IV yard crane is rigged, the demolition tools are unlocked and the skyline is waiting. Some crews chase the cleanest collapse. Others chase the daily target. The best crews do both and get paid for it.</p>
          <blockquote>“If it stands, it is a blueprint. If it falls, it is a job.”</blockquote>
          <div class="home-lore-tags"><span>EST. 1968 · OLD HELIOS IRONWORKS</span><span>RIVERSIDE DEMOLITION YARD</span><span>OPEN ALL HOURS</span></div>
        </div>
        <div class="home-lore-cards">
          <article class="home-lore-card">
            <span class="home-lore-num">01</span>
            <h3>The Yard</h3>
            <p>A concrete lot between the river and the old dock road. Sunlight catches the dust all day, the backdrop skyline never moves and every block is real physics.</p>
          </article>
          <article class="home-lore-card">
            <span class="home-lore-num">02</span>
            <h3>The Crane</h3>
            <p>The yellow Mk-IV swings the ball, sets the height and rope length, and can be driven from the cab. The same rig lifts every contract from a toll booth to Tokyo Tower.</p>
          </article>
          <article class="home-lore-card">
            <span class="home-lore-num">03</span>
            <h3>The Company</h3>
            <p>From Helios House HQ, dispatch runs every contract. Start with a small float and one free job, hire a second crew and climb the ranks.</p>
            <div class="home-rank-ladder"><span>New Start-up</span><i>→</i><span>Licensed Crew</span><i>→</i><span>Site Master</span><i>→</i><span>City Legend</span></div>
          </article>
        </div>
      </div>
    </section>

    <section class="home-section home-hq" id="homeHq">
      <div class="home-wrap">
        <div class="home-section-head">
          <div><span class="home-eyebrow">HELIOS HOUSE · COMPANY HEADQUARTERS</span><h2>Where the company runs the yard.</h2></div>
          <p>The head office of Helios Destruction Company plc sits at the front of the yard. Click a floor to read its plan, watch the crews at work and see the company lorries roll through the car park.</p>
        </div>
        <div class="home-hq-grid">
          <div class="hq-stage" aria-label="Cutaway model of Helios House HQ">
            <div class="hq-stage-top"><span class="hq-live"><span class="live-dot" aria-hidden="true"></span> LIVE HQ FEED</span><span>HELIOS HOUSE · RIVERSIDE YARD</span></div>
            <div class="hq-building" id="hqStage"></div>
            <div class="hq-yard">
              <div class="hq-yard-head"><span><i class="hq-yard-dot" aria-hidden="true"></i> CAR PARK · 6 BAYS</span><span>2 COMPANY LORRIES</span></div>
              <div class="hq-yard-road" aria-hidden="true">
                <div class="hq-yard-bays"></div>
                <div class="hq-lorry hq-lorry--a"><span class="hq-lorry-bed"><i></i><i></i></span><span class="hq-lorry-cab"></span><span class="hq-wheel w1"></span><span class="hq-wheel w2"></span></div>
                <div class="hq-lorry hq-lorry--b"><span class="hq-lorry-bed"><i></i></span><span class="hq-lorry-cab"></span><span class="hq-wheel w1"></span><span class="hq-wheel w2"></span></div>
                <div class="hq-car hq-car--1"></div>
                <div class="hq-car hq-car--2"></div>
                <div class="hq-car hq-car--3"></div>
                <span class="hq-worker hq-yard-walker" style="--vest:#f5b53f;--hat:#f7f1e3;--x0:30%;--x1:58%;--dur:12s;--delay:-3s"></span>
              </div>
            </div>
            <div class="hq-stage-foot"><span>4 floors</span><span>9 staff on duty</span><span>Car park + lorry bays</span><span>Rooftop HDC sign</span></div>
          </div>
          <div class="hq-panel">
            <div class="hq-tabs" id="hqFloorTabs" role="tablist" aria-label="Helios House floors"></div>
            <div class="hq-detail">
              <span class="hq-detail-meta" id="hqFloorMeta"></span>
              <h3 id="hqFloorTitle"></h3>
              <p id="hqFloorDesc"></p>
              <div class="hq-plan-label"><span>TOP-DOWN FLOOR PLAN</span><b>Click a floor to switch</b></div>
              <div class="hq-plan" id="hqPlan" aria-label="Selected floor plan"></div>
              <div class="hq-plan-legend"><span><i class="tone-dot amber"></i>Team space</span><span><i class="tone-dot teal"></i>Operations</span><span><i class="tone-dot green"></i>Staff areas</span><span><i class="tone-dot dot-crew"></i>Staff on duty</span></div>
              <div class="hq-facts" id="hqFloorFacts"></div>
              <div class="hq-roster" id="hqFloorRoster"></div>
            </div>
            <div class="hq-load-row">
              <button class="home-bp-action" type="button" data-home-action="load" data-bp="helios-house"><span>Load Helios House in the game</span>${ICONS.arrow}</button>
              <button class="home-bp-action hq-contract-btn" type="button" data-home-action="contract" data-contract-id="helios-house-hq"><span>Take the HQ contract · ${money(CONTRACTS.find((c) => c.id === 'helios-house-hq')?.payout ?? 0)} payout</span>${ICONS.arrow}</button>
            </div>
          </div>
        </div>
        <div class="home-hub">
          <div class="home-section-head home-hub-head">
            <div><span class="home-eyebrow">DESTRUCTION COMPANY HQ · YOUR YARD &amp; JOBS MAP</span><h2>Your depot grows with every rank.</h2></div>
            <p>Start with a lock-up shed, one lorry and a two-person crew. Each profession level adds depot bays, lorries, crew and cranes to the yard. Pick a region on the jobs map to find work across the County, UK, Europe and the World.</p>
          </div>
          <div id="homeHub" data-hub-root></div>
        </div>
      </div>
    </section>

    <section class="home-section home-section-alt" id="homeCatalogue">
      <div class="home-wrap">
        <div class="home-section-head">
          <div><span class="home-eyebrow">CATALOGUES</span><h2>Every blueprint in the yard.</h2></div>
          <p>Browse buildings, objects, vehicles, block modes and contracts. Search, then load any item straight into the live site.</p>
        </div>
        <div class="home-cat-bar">
          <div class="home-cat-tabs" id="homeCatTabs" role="tablist" aria-label="Catalogue categories"></div>
          <div class="home-cat-tools">
            <input type="search" id="homeSearch" placeholder="Search buildings by name, tag or feature…" aria-label="Search catalogue" autocomplete="off" spellcheck="false" />
            <span id="homeCatCount"></span>
          </div>
        </div>
        <div class="tag-filters home-tag-filters" id="homeTagFilters" role="group" aria-label="Filter catalogue by tag" hidden></div>
        <div class="home-cat-grid" id="homeCatGrid"></div>
        <div class="home-cat-more-row"><button class="home-more-btn" id="homeMore" type="button" hidden>Show more</button></div>
      </div>
    </section>

    <section class="home-final">
      <div class="home-wrap home-final-inner">
        <div><span class="home-eyebrow">READY WHEN YOU ARE</span><h2>The crane is rigged.</h2><p>Enter the yard, sign a contract or test a new material theme. The site is live.</p></div>
        <div class="home-final-actions">
          <button class="primary-btn home-cta" type="button" data-home-action="enter">${ICONS.ball}<span>Enter the site</span></button>
          <button class="home-cta home-cta-ghost" type="button" data-home-action="company"><span>Destruction Company</span>${ICONS.arrow}</button>
        </div>
      </div>
    </section>

    <footer class="home-footer">
      <div class="home-wrap home-footer-inner">
        <span>HELIOS BLOCKS · DEMOLITION LAB</span>
        <div class="home-foot-links">
          <button type="button" data-home-scroll="homeModes">Game modes</button>
          <button type="button" data-home-scroll="homeHq">HQ</button>
          <button type="button" data-home-scroll="homeBlockModes">Themes</button>
          <button type="button" data-home-scroll="homeCatalogue">Catalogues</button>
          <button type="button" data-home-action="enter">Play</button>
        </div>
        <span class="home-foot-note">Built in the browser · Real-time rigid-body physics</span>
      </div>
    </footer>`;
}

function renderHomeTabs(): void {
  const host = document.getElementById('homeCatTabs');
  if (!host) return;
  const counts = homeCounts();
  host.innerHTML = HOME_CATS.map((c) => `
    <button class="home-cat-tab${homeCat === c.id ? ' is-active' : ''}" type="button" role="tab" aria-selected="${homeCat === c.id}" data-home-cat="${c.id}"><span>${c.label}</span><b>${counts[c.id]}</b></button>`).join('');
}

function drawHomeThumbs(): void {
  document.querySelectorAll<HTMLCanvasElement>('#siteHome canvas[data-home-thumb]').forEach((canvas) => {
    const bp = libraryMap.get(canvas.dataset.homeThumb ?? '');
    if (bp && canvas.clientWidth > 0) drawBlueprintThumb(canvas, bp);
  });
}

function renderHomeCatalogue(): void {
  const grid = document.getElementById('homeCatGrid');
  if (!grid) return;
  const more = document.getElementById('homeMore') as HTMLButtonElement | null;
  const countEl = document.getElementById('homeCatCount');
  const meta = HOME_CATS.find((c) => c.id === homeCat) ?? HOME_CATS[0];
  const search = document.getElementById('homeSearch') as HTMLInputElement | null;
  if (search && search.placeholder !== meta.placeholder) search.placeholder = meta.placeholder;
  const q = homeQuery.trim().toLowerCase();
  grid.className = `home-cat-grid is-${homeCat}`;
  const tagHost = document.getElementById('homeTagFilters');
  if (tagHost) tagHost.hidden = true;

  if (homeCat === 'modes') {
    const items = BUILD_MODES.filter((m) => !q || `${m.name} ${m.kind} ${m.description} ${m.traits.weight} ${m.traits.bounce} ${m.traits.grip}`.toLowerCase().includes(q));
    grid.innerHTML = items.length ? items.map(homeModeCardHtml).join('') : homeEmptyHtml();
    if (countEl) countEl.textContent = q ? `${items.length} of ${BUILD_MODES.length} modes` : `${BUILD_MODES.length} block modes`;
    if (more) more.hidden = true;
    return;
  }

  if (homeCat === 'contracts') {
    const items = CONTRACTS.filter((c) => !q || `${c.client} ${c.siteName} ${c.brief} ${c.id} ${c.location} ${REGION_MAP[c.region].name} ${TRAVEL_MODES[c.travelMode].label}`.toLowerCase().includes(q));
    grid.innerHTML = items.length ? items.map(homeContractCardHtml).join('') : homeEmptyHtml();
    if (countEl) countEl.textContent = q ? `${items.length} of ${CONTRACTS.length} contracts` : `${CONTRACTS.length} contracts`;
    if (more) more.hidden = true;
    return;
  }

  if (tagHost) renderChips(tagHost, homeCat, homeTag, 'data-home-tag', '', (next) => (homeTag = next));
  const all = library.filter((bp) => bp.category === homeCat);
  const byTag = homeTag ? all.filter((bp) => bp.tags?.includes(homeTag)) : all;
  const items = q
    ? byTag.filter((bp) => `${tagHaystack(bp)} ${bpMaterialsLine(bp)}`.toLowerCase().includes(q))
    : byTag;
  const shown = items.slice(0, homeLimit);
  const noun = homeCat === 'object' ? 'objects' : homeCat === 'vehicle' ? 'vehicles' : 'buildings';
  grid.innerHTML = shown.length ? shown.map(homeBpCardHtml).join('') : homeEmptyHtml();
  if (countEl) countEl.textContent = queryCountLabel(shown.length, items.length, all.length, noun, Boolean(q) || Boolean(homeTag));
  if (more) {
    const remaining = items.length - shown.length;
    more.hidden = remaining <= 0;
    more.textContent = remaining > 0 ? `Show more (${remaining} left)` : '';
  }
  requestAnimationFrame(drawHomeThumbs);
}

function queryCountLabel(shown: number, found: number, total: number, noun: string, searching: boolean): string {
  if (searching) return `${found} of ${total} ${noun}`;
  return found > shown ? `Showing ${shown} of ${found} ${noun}` : `${found} ${noun}`;
}

function updateHome(): void {
  const counts = homeCounts();
  const statsHost = document.getElementById('homeStats');
  if (statsHost) {
    const stats: [number, string][] = [
      [counts.building, 'Blueprints'],
      [counts.object, 'Objects & props'],
      [counts.vehicle, 'Vehicles'],
      [counts.modes, 'Modes & themes'],
      [counts.contracts, 'Contracts'],
    ];
    statsHost.innerHTML = stats.map(([value, label]) => `<div class="home-stat"><b>${value}</b><span>${label}</span></div>`).join('');
  }
  const dailyHost = document.getElementById('homeDailyLine');
  if (dailyHost) {
    const daily = todayChallenge();
    const base = libraryMap.get(daily.bpId) ?? BUILTIN_BUILDINGS[0];
    dailyHost.innerHTML = `<span>Today's site</span><b>${escapeHtml(base.name)}</b><i>${escapeHtml(getBuildMode(daily.mode).name)} mode</i><i>Topple ${Math.round(daily.target * 100)}%</i>`;
  }
  const modesHost = document.getElementById('homeModesGrid');
  if (modesHost) modesHost.innerHTML = BUILD_MODES.map(homeModeCardHtml).join('');
  renderHomeHq();
  renderHomeHub();
  renderHomeTabs();
  renderHomeCatalogue();
}

function syncHomeVisibility(): void {
  const home = document.getElementById('siteHome');
  document.body.classList.toggle('is-home', homeOpen);
  home?.classList.toggle('is-hidden', !homeOpen);
}

function pauseContractClock(): void {
  if (!activeContract || activeContract.phase !== 'demolish' || contractFrozenSec !== null || contractPausedAt !== null) return;
  contractPausedAt = performance.now();
  updateContractUi();
}

function resumeContractClock(): void {
  if (!activeContract || activeContract.phase !== 'demolish' || contractPausedAt === null) return;
  activeContract.startMs += performance.now() - contractPausedAt;
  contractPausedAt = null;
  updateContractUi();
}

/* ------------------------------------------------------------------ */
/* Floating HUD menus: drag to move, tuck away, reset                  */
/* ------------------------------------------------------------------ */

type HudMenuKey = 'objective' | 'rig' | 'contract' | 'xray' | 'cab' | 'dock' | 'hint';
interface HudMenuLayout {
  left?: number;
  top?: number;
  tucked?: boolean;
}
const HUD_LAYOUT_KEY = 'helios-blocks.hud-layout.v1';
const HUD_MENU_KEYS: HudMenuKey[] = ['objective', 'rig', 'contract', 'xray', 'cab', 'dock', 'hint'];
const HUD_MENU_LABELS: Record<HudMenuKey, string> = {
  objective: 'Demolition Progress',
  rig: 'Crane Rig',
  contract: 'Contract progress',
  xray: 'X-ray legend',
  cab: 'Cockpit controls',
  dock: 'Tool dock',
  hint: 'Hint bar',
};
let hudLayout: Partial<Record<HudMenuKey, HudMenuLayout>> = {};

function isHudMenuKey(value: string | undefined): value is HudMenuKey {
  return !!value && (HUD_MENU_KEYS as string[]).includes(value);
}

function loadHudLayout(): void {
  try {
    const raw = window.localStorage.getItem(HUD_LAYOUT_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    const next: Partial<Record<HudMenuKey, HudMenuLayout>> = {};
    for (const key of HUD_MENU_KEYS) {
      const item = (parsed as Record<string, unknown>)[key];
      if (!item || typeof item !== 'object') continue;
      const src = item as Record<string, unknown>;
      const entry: HudMenuLayout = {};
      if (typeof src.left === 'number' && Number.isFinite(src.left)) entry.left = src.left;
      if (typeof src.top === 'number' && Number.isFinite(src.top)) entry.top = src.top;
      if (typeof src.tucked === 'boolean') entry.tucked = src.tucked;
      if (Object.keys(entry).length > 0) next[key] = entry;
    }
    hudLayout = next;
  } catch {
    hudLayout = {};
  }
}

function saveHudLayout(): void {
  try {
    window.localStorage.setItem(HUD_LAYOUT_KEY, JSON.stringify(hudLayout));
  } catch {
    /* Storage can be blocked in private mode. Menus still move for this session. */
  }
}

function hudMenuEl(key: HudMenuKey): HTMLElement | null {
  return root!.querySelector<HTMLElement>(`[data-hud-menu="${key}"]`);
}

/** Clear space kept for the "Powered by Netlify" badge in the bottom-right corner. */
function hudSafeZone(): { x: number; y: number } {
  const style = getComputedStyle(document.documentElement);
  const x = parseFloat(style.getPropertyValue('--netlify-safe-x'));
  const y = parseFloat(style.getPropertyValue('--netlify-safe-y'));
  return { x: Number.isFinite(x) ? x : 200, y: Number.isFinite(y) ? y : 76 };
}

/**
 * CSS pixels the phone HUD covers at the top, bottom and left of the scene.
 * Landscape phones set the shared --scene-inset-* variables so the camera
 * frames the open area that the HUD leaves. Other layouts return zeros.
 */
function hudInsets(): HudInsets {
  const host = document.getElementById('viewport') ?? document.documentElement;
  const style = getComputedStyle(host);
  const read = (name: string): number => {
    const value = parseFloat(style.getPropertyValue(name));
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  return {
    top: read('--scene-inset-top'),
    bottom: read('--scene-inset-bottom'),
    left: read('--scene-inset-left'),
  };
}

/** Keeps a floating menu inside the viewport and clear of the bottom-right badge corner. */
function clampHudPosition(menu: HTMLElement, left: number, top: number): { left: number; top: number } {
  const viewport = document.getElementById('viewport');
  const host = viewport
    ? viewport.getBoundingClientRect()
    : { width: window.innerWidth, height: window.innerHeight };
  const w = menu.offsetWidth;
  const h = menu.offsetHeight;
  const pad = 8;
  let l = Math.min(Math.max(left, pad), Math.max(pad, host.width - w - pad));
  let t = Math.min(Math.max(top, pad), Math.max(pad, host.height - h - pad));
  const safe = hudSafeZone();
  const zoneLeft = host.width - safe.x - 4;
  const zoneTop = host.height - safe.y - 4;
  const overlapX = l + w - zoneLeft;
  const overlapY = t + h - zoneTop;
  if (overlapX > 0 && overlapY > 0) {
    // Move left or up, whichever needs the smaller shift.
    const leftBy = Math.max(pad, l - overlapX);
    const upBy = Math.max(pad, t - overlapY);
    const fitsLeft = leftBy + w <= zoneLeft + 0.5;
    const fitsUp = upBy + h <= zoneTop + 0.5;
    if (fitsLeft && (!fitsUp || overlapX <= overlapY)) l = leftBy;
    else if (fitsUp) t = upBy;
    else if (fitsLeft) l = leftBy;
    else t = Math.max(pad, zoneTop - h - 4);
  }
  return { left: l, top: t };
}

function setHudMenuPos(menu: HTMLElement, left: number, top: number): void {
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
  menu.style.right = 'auto';
  menu.style.bottom = 'auto';
  menu.style.transform = 'none';
  menu.classList.add('is-moved');
}

function clearHudMenuPos(menu: HTMLElement): void {
  menu.style.removeProperty('left');
  menu.style.removeProperty('top');
  menu.style.removeProperty('right');
  menu.style.removeProperty('bottom');
  menu.style.removeProperty('transform');
  menu.classList.remove('is-moved');
}

/** Applies the saved position and tucked state to one floating menu. */
function syncHudMenu(key: HudMenuKey): void {
  const menu = hudMenuEl(key);
  if (!menu) return;
  const state = hudLayout[key];
  const tucked = Boolean(state?.tucked);
  menu.classList.toggle('is-tucked', tucked);
  const tuck = menu.querySelector<HTMLButtonElement>('[data-hud-tuck]');
  if (tuck) {
    const label = HUD_MENU_LABELS[key];
    tuck.setAttribute('aria-expanded', String(!tucked));
    tuck.setAttribute('aria-label', `${tucked ? 'Extend' : 'Tuck'} ${label}`);
    tuck.title = tucked ? 'Extend menu' : 'Tuck menu away';
  }
  if (state && typeof state.left === 'number' && typeof state.top === 'number') {
    const visible = menu.offsetParent !== null;
    const pos = visible ? clampHudPosition(menu, state.left, state.top) : { left: state.left, top: state.top };
    setHudMenuPos(menu, pos.left, pos.top);
  } else {
    clearHudMenuPos(menu);
  }
}

function syncAllHudMenus(): void {
  HUD_MENU_KEYS.forEach(syncHudMenu);
}

function resetHudMenu(key: HudMenuKey): void {
  const state = hudLayout[key];
  if (!state) return;
  if (state.tucked) hudLayout[key] = { tucked: true };
  else delete hudLayout[key];
  syncHudMenu(key);
  saveHudLayout();
}

function resetAllHudMenus(): void {
  hudLayout = {};
  saveHudLayout();
  syncAllHudMenus();
}

function moveHudMenu(key: HudMenuKey, left: number, top: number): void {
  const menu = hudMenuEl(key);
  if (!menu) return;
  const pos = clampHudPosition(menu, left, top);
  hudLayout[key] = { ...(hudLayout[key] ?? {}), left: Math.round(pos.left), top: Math.round(pos.top) };
  syncHudMenu(key);
  saveHudLayout();
}

function tuckHudMenu(key: HudMenuKey, tucked?: boolean): void {
  const next = tucked ?? !hudLayout[key]?.tucked;
  hudLayout[key] = { ...(hudLayout[key] ?? {}), tucked: next };
  syncHudMenu(key);
  const menu = hudMenuEl(key);
  const state = hudLayout[key];
  if (menu && state && typeof state.left === 'number' && typeof state.top === 'number' && menu.offsetParent !== null) {
    // The menu just changed size. Keep it inside the viewport and clear of the badge corner.
    const pos = clampHudPosition(menu, state.left, state.top);
    if (Math.round(pos.left) !== state.left || Math.round(pos.top) !== state.top) {
      hudLayout[key] = { ...state, left: Math.round(pos.left), top: Math.round(pos.top) };
      syncHudMenu(key);
    }
  }
  saveHudLayout();
}

function bindHudMenus(): void {
  // Drag a menu by its grip handle.
  root!.addEventListener('pointerdown', (e) => {
    const grip = (e.target as Element | null)?.closest<HTMLElement>('[data-hud-grip]');
    if (!grip || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const menu = grip.closest<HTMLElement>('[data-hud-menu]');
    const key = menu?.dataset.hudMenu;
    if (!menu || !isHudMenuKey(key)) return;
    e.preventDefault();
    const viewport = document.getElementById('viewport');
    const host = (viewport ?? document.body).getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    const startLeft = rect.left - host.left;
    const startTop = rect.top - host.top;
    const startX = e.clientX;
    const startY = e.clientY;
    let lastLeft = startLeft;
    let lastTop = startTop;
    let moved = false;
    try {
      grip.setPointerCapture(e.pointerId);
    } catch {
      /* Ignore when the pointer is already gone. */
    }
    grip.focus({ preventScroll: true });
    menu.classList.add('is-dragging');
    document.body.classList.add('hud-dragging');
    const onMove = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      moved = true;
      const pos = clampHudPosition(menu, startLeft + dx, startTop + dy);
      lastLeft = pos.left;
      lastTop = pos.top;
      setHudMenuPos(menu, pos.left, pos.top);
    };
    const finish = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      grip.removeEventListener('pointermove', onMove);
      grip.removeEventListener('pointerup', finish);
      grip.removeEventListener('pointercancel', finish);
      menu.classList.remove('is-dragging');
      document.body.classList.remove('hud-dragging');
      if (moved) {
        hudLayout[key] = { ...(hudLayout[key] ?? {}), left: Math.round(lastLeft), top: Math.round(lastTop) };
        saveHudLayout();
        syncHudMenu(key);
      }
    };
    grip.addEventListener('pointermove', onMove);
    grip.addEventListener('pointerup', finish);
    grip.addEventListener('pointercancel', finish);
  });

  // Tuck or extend a menu from its header button.
  root!.addEventListener('click', (e) => {
    const tuck = (e.target as Element | null)?.closest<HTMLElement>('[data-hud-tuck]');
    if (!tuck) return;
    const key = tuck.closest<HTMLElement>('[data-hud-menu]')?.dataset.hudMenu;
    if (!isHudMenuKey(key)) return;
    audio?.click();
    tuckHudMenu(key);
  });

  // Double-click a grip to send that menu back to its default corner.
  root!.addEventListener('dblclick', (e) => {
    const grip = (e.target as Element | null)?.closest<HTMLElement>('[data-hud-grip]');
    if (!grip) return;
    const key = grip.closest<HTMLElement>('[data-hud-menu]')?.dataset.hudMenu;
    if (!isHudMenuKey(key)) return;
    resetHudMenu(key);
    showToast(`${HUD_MENU_LABELS[key]} moved back to its corner.`, 'info');
  });

  // Arrow keys nudge a focused grip so the menus also work from the keyboard.
  root!.addEventListener('keydown', (e) => {
    const grip = (e.target as Element | null)?.closest<HTMLElement>('[data-hud-grip]');
    if (!grip) return;
    const menu = grip.closest<HTMLElement>('[data-hud-menu]');
    const key = menu?.dataset.hudMenu;
    if (!menu || !isHudMenuKey(key)) return;
    const step = e.shiftKey ? 48 : 16;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;
    e.preventDefault();
    e.stopPropagation();
    const viewport = document.getElementById('viewport');
    const host = (viewport ?? document.body).getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    moveHudMenu(key, rect.left - host.left + dx, rect.top - host.top + dy);
  });

  // Keep moved menus inside the viewport and clear of the Netlify corner after a resize.
  window.addEventListener('resize', () => {
    HUD_MENU_KEYS.forEach((key) => {
      const menu = hudMenuEl(key);
      const state = hudLayout[key];
      if (!menu || !state || typeof state.left !== 'number' || typeof state.top !== 'number') return;
      if (menu.offsetParent === null) return;
      const pos = clampHudPosition(menu, state.left, state.top);
      if (Math.round(pos.left) !== state.left || Math.round(pos.top) !== state.top) {
        setHudMenuPos(menu, pos.left, pos.top);
      }
    });
  });
}

function openHome(): void {
  if (modalMode) closeModal();
  if (settlementOpen) closeSettlement();
  if (!el('#celebration').classList.contains('is-hidden') || celebratePending) hideCelebration();
  if (contractFinishPending) hideMissionPill();
  stopHold();
  closeDrawer();
  homeOpen = true;
  pauseContractClock();
  syncHomeVisibility();
  updateHome();
  const scroller = document.getElementById('siteHome');
  if (scroller) scroller.scrollTop = 0;
  requestAnimationFrame(() => document.getElementById('homeTitle')?.focus({ preventScroll: true }));
}

function enterGame(): void {
  if (!homeOpen) return;
  homeOpen = false;
  resumeContractClock();
  syncHomeVisibility();
  const scroller = document.getElementById('siteHome');
  if (scroller) scroller.scrollTop = 0;
  if (contractFinishPending) {
    if (contractFinishTimer) {
      document.getElementById('missionPill')?.classList.remove('is-hidden');
      updateMissionPill();
    } else {
      openPendingContractFinish();
    }
  }
  requestAnimationFrame(() => {
    window.dispatchEvent(new Event('resize'));
    syncAllHudMenus();
    if (lastStats) updateHud(lastStats);
    updateContractUi();
  });
}

function bindHomeUi(): void {
  document.getElementById('homeBtn')?.addEventListener('click', openHome);
  const host = document.getElementById('siteHome');
  if (!host) return;
  host.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;
    const scrollBtn = target.closest<HTMLElement>('[data-home-scroll]');
    if (scrollBtn) {
      document.getElementById(scrollBtn.dataset.homeScroll ?? '')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const hubRegionBtn = target.closest<HTMLElement>('[data-hub-region]');
    if (hubRegionBtn) {
      audio?.unlock();
      audio?.click();
      changeHubRegion(hubRegionBtn.dataset.hubRegion as RegionId);
      return;
    }
    if (target.closest('[data-hub-clear]')) {
      audio?.unlock();
      audio?.click();
      clearHubSearch(target.closest<HTMLElement>('[data-hub-root]'));
      return;
    }
    if (target.closest('[data-hub-reset]')) {
      audio?.unlock();
      audio?.click();
      resetHubFilters();
      return;
    }
    if (target.closest('[data-hub-more]')) {
      audio?.unlock();
      audio?.click();
      showMoreHubJobs();
      return;
    }
    const hubJobBtn = target.closest<HTMLButtonElement>('[data-hub-job]');
    if (hubJobBtn) {
      if (hubJobBtn.disabled) return;
      audio?.unlock();
      audio?.click();
      startHubJob(hubJobBtn.dataset.hubJob ?? '');
      return;
    }
    const tagBtn = target.closest<HTMLElement>('[data-home-tag]');
    if (tagBtn) {
      homeTag = tagBtn.dataset.homeTag ?? '';
      homeLimit = HOME_PAGE;
      renderHomeCatalogue();
      return;
    }
    const tabBtn = target.closest<HTMLElement>('[data-home-cat]');
    if (tabBtn) {
      homeCat = (tabBtn.dataset.homeCat as HomeCat) ?? 'building';
      homeQuery = '';
      homeTag = '';
      homeLimit = HOME_PAGE;
      const input = document.getElementById('homeSearch') as HTMLInputElement | null;
      if (input) input.value = '';
      renderHomeTabs();
      renderHomeCatalogue();
      return;
    }
    if (target.closest('#homeMore')) {
      homeLimit += HOME_PAGE;
      renderHomeCatalogue();
      return;
    }
    const hqBtn = target.closest<HTMLElement>('[data-hq-floor]');
    if (hqBtn) {
      renderHqFloor(hqBtn.dataset.hqFloor ?? 'ground');
      return;
    }
    const actionEl = target.closest<HTMLElement>('[data-home-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.homeAction;
    if (action === 'enter') {
      enterGame();
      return;
    }
    if (action === 'company') {
      enterGame();
      openCompanyBoard();
      return;
    }
    if (action === 'daily') {
      enterGame();
      startDaily();
      return;
    }
    if (action === 'xray') {
      enterGame();
      switchTab('modes');
      setMode('materials', false);
      setXray(true);
      closeDrawerOnMobile();
      return;
    }
    if (action === 'mode') {
      const id = actionEl.dataset.mode as ModeId | undefined;
      if (!id) return;
      enterGame();
      switchTab('modes');
      setMode(id, false);
      closeDrawerOnMobile();
      return;
    }
    if (action === 'load') {
      const bp = libraryMap.get(actionEl.dataset.bp ?? '');
      if (!bp) return;
      enterGame();
      if (bp.category === 'building') {
        switchTab('building');
        loadMain(bp);
      } else {
        switchTab(bp.category);
        const placed = game?.placeExtra(bp);
        if (placed) {
          finishPlacingExtra();
          renderCategory(bp.category);
        }
        closeDrawerOnMobile();
      }
      return;
    }
    if (action === 'load-big') {
      const bp = libraryMap.get(actionEl.dataset.bp ?? '');
      if (!bp) return;
      enterGame();
      if (loadObjectAsBuilding(bp)) switchTab('building');
      return;
    }
    if (action === 'contract') {
      const id = actionEl.dataset.contractId ?? '';
      const def = CONTRACTS.find((c) => c.id === id);
      if (!def) return;
      enterGame();
      if (activeContract || pendingSettlement) {
        if (pendingSettlement) showPhaseOverlay('teardown', pendingSettlement);
        showToast('A contract is already live. Finish or settle it before you sign another.', 'info');
        openCompanyBoard();
        return;
      }
      const lock = jobLockReason(def);
      if (lock) {
        showToast(`${def.siteName}: ${lock}. Open the contract board to see what is needed.`, 'warn');
        openCompanyBoard();
        return;
      }
      switchTab('modes');
      startContract(id);
      closeDrawerOnMobile();
    }
  });
  host.addEventListener('input', (e) => {
    if (onHubToolInput(e.target)) return;
    const target = e.target;
    if (target instanceof HTMLInputElement && target.id === 'homeSearch') {
      homeQuery = target.value;
      homeLimit = HOME_PAGE;
      renderHomeCatalogue();
    }
  });
  host.addEventListener('change', (e) => {
    onHubToolChange(e.target);
  });
  host.addEventListener('keydown', (e) => {
    onHubToolKey(e);
  });
}

function categoryTagList(category: Category): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>();
  for (const bp of library) {
    if (bp.category !== category) continue;
    for (const tag of bp.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const order = CATEGORY_TAGS[category] ?? [];
  const rank = (id: string): number => {
    const i = order.indexOf(id);
    return i < 0 ? order.length : i;
  };
  return Array.from(counts, ([id, count]) => ({ id, count })).sort(
    (a, b) => rank(a.id) - rank(b.id) || b.count - a.count || a.id.localeCompare(b.id),
  );
}

function tagChipHtml(label: string, count: number | null, active: boolean, attrs: string): string {
  const num = count === null ? '' : ` <b>${count}</b>`;
  return `<button class="tag-chip${active ? ' is-active' : ''}" type="button" ${attrs} aria-pressed="${active}">${escapeHtml(label)}${num}</button>`;
}

/** Fills a chip row with All plus every tag in the category. Clears a stale filter. */
function renderChips(
  host: HTMLElement,
  category: Category,
  active: string,
  attr: 'data-tag' | 'data-home-tag',
  extraAttrs: string,
  clear: (next: string) => void,
): void {
  const tags = categoryTagList(category);
  if (active && !tags.some((t) => t.id === active)) {
    clear('');
    active = '';
  }
  if (!tags.length) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;
  host.innerHTML = [
    tagChipHtml('All', null, !active, `${attr}="" ${extraAttrs}`),
    ...tags.map((t) => tagChipHtml(tagLabel(t.id), t.count, active === t.id, `${attr}="${escapeHtml(t.id)}" ${extraAttrs}`)),
  ].join('');
}

function renderTagFilters(category: Category): void {
  const host = document.getElementById(`tags-${category}`);
  if (!host) return;
  renderChips(host, category, libraryTag[category], 'data-tag', `data-tag-cat="${category}"`, (next) => (libraryTag[category] = next));
}

function renderCategory(category: Category): void {
  const container = document.getElementById(`cards-${category}`);
  if (!container) return;
  renderTagFilters(category);
  const all = library.filter((bp) => bp.category === category);
  const tag = libraryTag[category];
  const byTag = tag ? all.filter((bp) => bp.tags?.includes(tag)) : all;
  const query = libraryQuery[category].trim().toLowerCase();
  const items = query ? byTag.filter((bp) => tagHaystack(bp).includes(query)) : byTag;
  const count = document.getElementById(`count-${category}`);
  if (count) count.textContent = query || tag ? `${items.length} of ${all.length}` : `${all.length} items`;
  container.innerHTML = items.length
    ? items.map(cardHtml).join('')
    : `<div class="cards-empty"><b>No matches.</b><span>Try a different word or clear the search.</span></div>`;
  if (activeTab === category) requestAnimationFrame(() => drawCategoryThumbs(category));
}

function renderAllCategories(): void {
  renderCategory('building');
  renderCategory('object');
  renderCategory('vehicle');
}

/* ------------------------------------------------------------------ */
/* Block modes                                                         */

function modeCardHtml(mode: BuildMode): string {
  const current = selectedMode === mode.id;
  return `
    <article class="mode-card${current ? ' is-current' : ''}" data-mode-card="${mode.id}" style="--mode-accent:${mode.accent}">
      <div class="mode-preview" data-mode-preview="${mode.id}" aria-hidden="true">
        ${ICONS.cube}
        ${current ? '<span class="mode-badge">ACTIVE</span>' : ''}
      </div>
      <div class="mode-body">
        <div class="mode-name-row"><h3>${escapeHtml(mode.name)}</h3><span class="mode-kind">${escapeHtml(mode.kind)}</span></div>
        <p class="mode-desc">${escapeHtml(mode.description)}</p>
        <div class="mode-traits">
          <span class="trait"><i>Weight</i><b>${escapeHtml(mode.traits.weight)}</b></span>
          <span class="trait"><i>Bounce</i><b>${escapeHtml(mode.traits.bounce)}</b></span>
          <span class="trait"><i>Grip</i><b>${escapeHtml(mode.traits.grip)}</b></span>
        </div>
        <button class="mode-use" type="button" data-mode="${mode.id}" ${current ? 'disabled' : ''}>${current ? 'In use' : 'Use mode'}</button>
      </div>
    </article>`;
}

function renderModes(): void {
  const grid = document.getElementById('modesGrid');
  if (grid) grid.innerHTML = BUILD_MODES.map(modeCardHtml).join('');
}

function syncModeUi(): void {
  const mode = getBuildMode(selectedMode);
  el('#modeChipName').textContent = mode.name;
  el<HTMLElement>('#modeChipDot').style.background = mode.accent;
  el('#rigFootNote').textContent = mode.glueNote;
  renderModes();
}

function setMode(id: ModeId, announce = true): void {
  const mode = getBuildMode(id);
  if (selectedMode === mode.id && game?.getMode() === mode.id) {
    syncModeUi();
    return;
  }
  if (activeDaily && id !== activeDaily.mode) {
    activeDaily = null;
    runSettled = false;
    settledScore = null;
    if (currentBp) updateMissionHeader(currentBp);
  }
  selectedMode = mode.id;
  game?.setMode(mode.id);
  syncModeUi();
  refreshReplayUi();
  if (announce) {
    updateHint();
    showToast(`${mode.name} mode: ${mode.toast}`, 'info');
    audio?.click();
  }
}

function openModesPanel(): void {
  switchTab('modes');
  if (window.innerWidth < 1080) openDrawer();
  requestAnimationFrame(() => {
    document.querySelector('.mode-card.is-current')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

function openCompanyBoard(): void {
  switchTab('modes');
  if (window.innerWidth < 1080) openDrawer();
  requestAnimationFrame(() => {
    document.getElementById('companyPanel')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
}

/* ------------------------------------------------------------------ */
/* X-ray viewer                                                        */
/* ------------------------------------------------------------------ */

function refreshXrayCounts(): void {
  const counts = game?.getMaterialCounts() ?? {};
  const rows = [
    ['xraySteelCount', 'steel'],
    ['xrayWoodCount', 'wood'],
    ['xrayBrickCount', 'brick'],
    ['xrayGlassCount', 'glass'],
  ] as const;
  for (const [id, key] of rows) {
    const node = document.getElementById(id);
    if (!node) continue;
    const n = counts[key] ?? 0;
    node.textContent = n > 0 ? String(n) : '–';
  }
}

function syncXrayUi(on: boolean): void {
  const btn = document.getElementById('xrayBtn');
  if (btn) {
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'X-ray view on (X): steel frame highlighted' : 'X-ray view (X): highlight steel frame and structural materials';
  }
  document.getElementById('xrayLegend')?.classList.toggle('is-hidden', !on);
  if (on) syncHudMenu('xray');
  refreshXrayCounts();
}

function setXray(on: boolean, announce = true): boolean {
  const next = game ? game.setXray(on) : !!on;
  syncXrayUi(next);
  if (announce) {
    showToast(next ? 'X-ray on: cyan marks the steel frame. Orange is timber, red is brick.' : 'X-ray off.', 'info');
    audio?.click();
  }
  return next;
}

function toggleXray(): boolean {
  return setXray(!(game?.getXray() ?? false));
}

/* ------------------------------------------------------------------ */
/* Destruction Company contracts                                       */
/* ------------------------------------------------------------------ */

function isUpgradeId(value: unknown): value is UpgradeId {
  return UPGRADES.some((u) => u.id === value);
}

function loadCompanyState(): void {
  try {
    const raw = window.localStorage.getItem(COMPANY_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<CompanyState>;
    // Funds can be negative: a bad settlement leaves the company in debt until it earns its way back.
    if (typeof parsed.funds === 'number' && Number.isFinite(parsed.funds)) company.funds = Math.round(parsed.funds);
    if (typeof parsed.jobsDone === 'number' && Number.isFinite(parsed.jobsDone)) company.jobsDone = Math.max(0, Math.floor(parsed.jobsDone));
    if (typeof parsed.totalNet === 'number' && Number.isFinite(parsed.totalNet)) company.totalNet = Math.round(parsed.totalNet);
    if (typeof parsed.bestNet === 'number' && Number.isFinite(parsed.bestNet)) company.bestNet = Math.max(0, Math.round(parsed.bestNet));
    if (typeof parsed.breaches === 'number' && Number.isFinite(parsed.breaches)) company.breaches = Math.max(0, Math.floor(parsed.breaches));
    if (Array.isArray(parsed.upgrades)) {
      const owned = parsed.upgrades.filter(isUpgradeId);
      company.upgrades = UPGRADES.map((u) => u.id).filter((id) => owned.includes(id));
    }
    const last = parsed.lastJob;
    if (last && typeof last.siteName === 'string' && typeof last.pct === 'number' && typeof last.net === 'number') {
      company.lastJob = {
        siteName: last.siteName,
        pct: clamp01(last.pct),
        net: Math.round(last.net),
        ...(typeof last.currency === 'string' && CURRENCIES[last.currency] ? { currency: last.currency } : {}),
      };
    }
  } catch {
    /* Storage can be blocked in private windows; use the default company. */
  }
}

function saveCompanyState(): void {
  try {
    window.localStorage.setItem(COMPANY_KEY, JSON.stringify(company));
  } catch {
    /* The session still works without saved company funds. */
  }
}

function saveActiveContractMarker(def: ContractDef): void {
  try {
    // Store the full booking cost (travel + setup) so a reload can refund it.
    window.localStorage.setItem(CONTRACT_KEY, JSON.stringify({ defId: def.id, setupCost: jobBookingCost(def) }));
  } catch {
    /* Reload recovery is unavailable if storage is blocked. */
  }
}

function clearActiveContractMarker(): void {
  try {
    window.localStorage.removeItem(CONTRACT_KEY);
  } catch {
    /* Ignore blocked storage. */
  }
}

/** A reload ends the active contract. Refund the travel and setup fees so the player does not lose money. */
function recoverOrphanedContract(): void {
  try {
    const raw = window.localStorage.getItem(CONTRACT_KEY);
    if (!raw) return;
    window.localStorage.removeItem(CONTRACT_KEY);
    const parsed = JSON.parse(raw) as { setupCost?: unknown };
    const refund = typeof parsed.setupCost === 'number' && Number.isFinite(parsed.setupCost) ? Math.max(0, Math.round(parsed.setupCost)) : 0;
    if (refund > 0) {
      company.funds += refund;
      orphanRefund = refund;
      saveCompanyState();
    }
  } catch {
    try {
      window.localStorage.removeItem(CONTRACT_KEY);
    } catch {
      /* Ignore blocked storage. */
    }
  }
}

function professionLevel(): number {
  if (company.jobsDone >= 8 || company.totalNet >= 160000) return 4;
  if (company.jobsDone >= 4 || company.totalNet >= 60000) return 3;
  if (company.jobsDone >= 1) return 2;
  return 1;
}

function companyRank(): string {
  return PROFESSION_LEVELS[professionLevel() - 1].title;
}

interface CareerStatus {
  level: number;
  title: string;
  next: ProfessionDef | null;
  pct: number;
  progressText: string;
  nextText: string;
}

/** Current profession level and the progress toward the next one. */
function careerStatus(): CareerStatus {
  const level = professionLevel();
  const current = PROFESSION_LEVELS[level - 1];
  const next = PROFESSION_LEVELS[level] ?? null;
  if (!next) {
    return {
      level,
      title: current.title,
      next,
      pct: 100,
      progressText: 'Top rank reached',
      nextText: 'Every region and job on the board is open.',
    };
  }
  if (next.level === 2) {
    const done = Math.min(1, company.jobsDone);
    return {
      level,
      title: current.title,
      next,
      pct: done >= 1 ? 100 : 0,
      progressText: `${done} / 1 job done`,
      nextText: 'Complete 1 job to reach Licensed Crew and open UK jobs.',
    };
  }
  const jobsNeed = next.jobs ?? 1;
  const netNeed = next.net ?? 0;
  const jobRatio = Math.min(1, company.jobsDone / jobsNeed);
  const netRatio = netNeed > 0 ? Math.min(1, Math.max(0, company.totalNet) / netNeed) : 0;
  return {
    level,
    title: current.title,
    next,
    pct: Math.round(Math.max(jobRatio, netRatio) * 100),
    progressText: `${company.jobsDone} / ${jobsNeed} jobs · ${money(company.totalNet)} / ${money(netNeed)} lifetime net`,
    nextText: `Reach ${next.title}: complete ${jobsNeed} jobs or earn ${money(netNeed)} lifetime net.`,
  };
}

/** Job costs after owned vehicles and crew discounts. Paid costs are the discounted amounts. */
interface JobCosts {
  travel: number;
  setup: number;
  teardown: number;
  booking: number;
  /** Fixed overheads: office base + client clause + upkeep of every owned hire and vehicle. */
  overhead: number;
  /** Asset upkeep part of the overheads. */
  upkeep: number;
  signingBonus: number;
  breachPenalty: number;
}

function jobCosts(def: ContractDef): JobCosts {
  const owned = new Set(company.upgrades);
  const travel = Math.round(def.travelCost * (owned.has('flatbed') ? 0.75 : 1));
  const setup = Math.round(def.setupCost * (owned.has('mobile-crane') ? 0.7 : 1));
  const teardown = Math.round(def.teardownCost * (owned.has('skip-lorry') ? 0.6 : 1));
  const upkeep = UPGRADES.reduce((s, u) => s + (owned.has(u.id) ? u.upkeep : 0), 0);
  const overhead = OVERHEAD_BASE + (def.overhead ?? 0) + upkeep;
  return {
    travel,
    setup,
    teardown,
    booking: travel + setup,
    overhead,
    upkeep,
    signingBonus: def.signingBonus ?? 0,
    breachPenalty: def.breachPenalty ?? 0,
  };
}

/** Travel plus setup fee charged when a job is booked, after vehicle discounts. */
function jobBookingCost(def: ContractDef): number {
  return jobCosts(def).booking;
}

/** Why a job cannot be booked yet, or null when it is open. */
function jobLockReason(def: ContractDef): string | null {
  if (professionLevel() < def.profession) {
    return `Profession needed: ${PROFESSION_LEVELS[def.profession - 1].title}`;
  }
  // Funds can be negative. Only a job with no minimum and no booking fee (the free local starter job) stays open in debt.
  const funds = company.funds;
  if (def.minFunds > 0 && funds < def.minFunds) {
    return `Needs ${money(def.minFunds - funds)} more company funds`;
  }
  const booking = jobBookingCost(def);
  if (booking > 0 && funds < booking) {
    return `Need ${money(booking - funds)} more to book`;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Money: company funds are in pounds (£).                              */
/* Jobs in other countries also show the local currency in brackets.    */
/* ------------------------------------------------------------------ */

interface CurrencyDef {
  code: string;
  symbol: string;
  /** Local units for 1 British pound. */
  rate: number;
  /** Round local amounts to this step. */
  step?: number;
  /** Put a space between a letter symbol and the number, for example AED 100. */
  space?: boolean;
}

const HOME_CURRENCY: CurrencyDef = { code: 'GBP', symbol: '£', rate: 1 };

const CURRENCIES: Record<string, CurrencyDef> = {
  GBP: HOME_CURRENCY,
  USD: { code: 'USD', symbol: '$', rate: 1.27 },
  EUR: { code: 'EUR', symbol: '€', rate: 1.17 },
  CAD: { code: 'CAD', symbol: 'C$', rate: 1.73 },
  AUD: { code: 'AUD', symbol: 'A$', rate: 1.93 },
  JPY: { code: 'JPY', symbol: '¥', rate: 190, step: 100 },
  CNY: { code: 'CNY', symbol: 'CN¥', rate: 9.1 },
  INR: { code: 'INR', symbol: '₹', rate: 106, step: 10 },
  SGD: { code: 'SGD', symbol: 'S$', rate: 1.71 },
  TWD: { code: 'TWD', symbol: 'NT$', rate: 41 },
  KHR: { code: 'KHR', symbol: 'KHR', rate: 5200, step: 1000, space: true },
  AED: { code: 'AED', symbol: 'AED', rate: 4.66, space: true },
  // Symbols that look like another currency (E£, JD, kr, S/) use their ISO code instead so the money is clear.
  JOD: { code: 'JOD', symbol: 'JOD', rate: 0.9, space: true },
  EGP: { code: 'EGP', symbol: 'EGP', rate: 62, step: 10, space: true },
  TRY: { code: 'TRY', symbol: '₺', rate: 44 },
  ISK: { code: 'ISK', symbol: 'ISK', rate: 175, step: 100, space: true },
  BRL: { code: 'BRL', symbol: 'R$', rate: 6.4 },
  PEN: { code: 'PEN', symbol: 'PEN', rate: 4.8, space: true },
};

const CURRENCY_BY_COUNTRY: Record<string, string> = {
  UK: 'GBP',
  France: 'EUR',
  Italy: 'EUR',
  Germany: 'EUR',
  Greece: 'EUR',
  Spain: 'EUR',
  Iceland: 'ISK',
  Turkey: 'TRY',
  Japan: 'JPY',
  Egypt: 'EGP',
  Jordan: 'JOD',
  UAE: 'AED',
  USA: 'USD',
  Canada: 'CAD',
  Brazil: 'BRL',
  Peru: 'PEN',
  India: 'INR',
  China: 'CNY',
  Cambodia: 'KHR',
  Taiwan: 'TWD',
  Singapore: 'SGD',
  Australia: 'AUD',
};

const currencyCache = new Map<string, CurrencyDef>();

/** Local currency for a job place. UK jobs use pounds only. */
function currencyForLocation(location: string): CurrencyDef {
  const cached = currencyCache.get(location);
  if (cached) return cached;
  let cur = HOME_CURRENCY;
  if (!location.includes('County') && !location.includes('UK')) {
    const parts = location.split(',');
    const country = (parts.length > 1 ? parts[parts.length - 1] : location).trim();
    cur = CURRENCIES[CURRENCY_BY_COUNTRY[country] ?? 'GBP'] ?? HOME_CURRENCY;
  }
  currencyCache.set(location, cur);
  return cur;
}

/** Local amount in the job currency, rounded to a clean number. */
function localAmount(value: number, cur: CurrencyDef): string {
  const step = cur.step ?? 1;
  const amount = Math.max(step, Math.round((Math.abs(value) * cur.rate) / step) * step);
  return `${cur.symbol}${cur.space ? ' ' : ''}${amount.toLocaleString('en-US')}`;
}

function money(value: number): string {
  const v = Math.round(Math.abs(value));
  return `${value < 0 ? '−' : ''}£${v.toLocaleString('en-US')}`;
}

function signedMoney(value: number): string {
  const v = Math.round(Math.abs(value));
  return `${value >= 0 ? '+' : '−'}£${v.toLocaleString('en-US')}`;
}

/** Pound amount, plus the local currency in brackets for overseas jobs. */
function moneyIn(value: number, cur: CurrencyDef | null): string {
  const base = money(value);
  if (!cur || cur.code === 'GBP' || Math.round(Math.abs(value)) === 0) return base;
  return `${base} (${value < 0 ? '−' : ''}${localAmount(value, cur)})`;
}

function signedMoneyIn(value: number, cur: CurrencyDef | null): string {
  const base = signedMoney(value);
  if (!cur || cur.code === 'GBP' || Math.round(Math.abs(value)) === 0) return base;
  return `${base} (${value >= 0 ? '+' : '−'}${localAmount(value, cur)})`;
}

function jobMoney(def: ContractDef, value: number): string {
  return moneyIn(value, currencyForLocation(def.location));
}

function jobSignedMoney(def: ContractDef, value: number): string {
  return signedMoneyIn(value, currencyForLocation(def.location));
}

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function contractElapsedSec(): number {
  if (!activeContract || activeContract.phase !== 'demolish') return 0;
  if (contractFrozenSec !== null) return contractFrozenSec;
  if (contractPausedAt !== null) return Math.max(0, (contractPausedAt - activeContract.startMs) / 1000 + contractClockOffset);
  return Math.max(0, (performance.now() - activeContract.startMs) / 1000 + contractClockOffset);
}

/** Debris fines: each block outside the line costs double the base fine, plus the base fine for every metre past it. */
const DEBRIS_FINE_BLOCK_MULT = 2;
const DEBRIS_FINE_METRE_MULT = 1;

function contractQuote(def: ContractDef, pct: number, elapsed: number, escaped: number, escapeDistance = 0): ContractQuote {
  const m = Math.max(0, Math.min(1, pct));
  const owned = new Set(company.upgrades);
  const costs = jobCosts(def);
  const gross = Math.round(def.payout * m);
  const lateSec = Math.max(0, elapsed - def.deadlineSec);
  const reached = m * 100 + 1e-6 >= def.targetPct;
  const bonus = reached && lateSec <= 0 ? Math.round(def.payout * def.completionBonus) : 0;
  // Good-client signing bonus lands on completion. Missing the target costs the breach penalty.
  const signingBonus = reached ? costs.signingBonus : 0;
  const breachPenalty = reached ? 0 : costs.breachPenalty;
  const crew = Math.round(def.crewRate * elapsed * (owned.has('crew') ? 0.7 : 1));
  const fineUnits = escaped * DEBRIS_FINE_BLOCK_MULT + Math.max(0, escapeDistance) * DEBRIS_FINE_METRE_MULT;
  const fineDiscount = (owned.has('cleanup') ? 0.6 : 1) * (owned.has('netting') ? 0.5 : 1);
  const fines = Math.round(def.debrisFine * fineUnits * fineDiscount);
  const lateFee = Math.round(def.lateFee * lateSec * (owned.has('foreman') ? 0.5 : 1));
  const travel = costs.travel;
  const setup = costs.setup;
  const teardown = costs.teardown;
  const overhead = costs.overhead;
  const net = gross + bonus + signingBonus - travel - setup - teardown - crew - fines - lateFee - overhead - breachPenalty;
  return { gross, bonus, travel, setup, teardown, crew, fines, lateFee, overhead, signingBonus, breachPenalty, net, lateSec, reached };
}

function updateContractUi(): void {
  const hud = document.getElementById('contractHud');
  const viewport = document.getElementById('viewport');
  if (!activeContract || activeContract.phase !== 'demolish') {
    viewport?.classList.remove('has-contract');
    hud?.classList.add('is-hidden');
    return;
  }
  viewport?.classList.add('has-contract');
  const c = activeContract.def;
  const cur = currencyForLocation(c.location);
  const elapsed = contractElapsedSec();
  // Grace swings after the target hit do not change the locked settlement figures.
  const pct = clamp01(contractFinishPending ? contractFinishPending.percent : lastStats?.percent ?? 0);
  const containment = contractFinishPending
    ? { escaped: contractFinishPending.escaped, escapeDistance: contractFinishPending.escapeDistance }
    : game?.getContainmentState() ?? { escaped: 0, escapeDistance: 0 };
  const escaped = containment.escaped;
  const q = contractQuote(c, pct, elapsed, escaped, containment.escapeDistance);
  const timeLeft = c.deadlineSec - elapsed;
  const overdue = timeLeft < 0;
  const clockText = formatClock(Math.abs(timeLeft));

  const setText = (id: string, text: string): void => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };
  const setSigned = (id: string, value: number): void => {
    const node = document.getElementById(id);
    if (!node) return;
    node.textContent = signedMoneyIn(value, cur);
    node.classList.toggle('pos', value >= 0);
    node.classList.toggle('neg', value < 0);
  };

  setText('cClock', `${overdue ? 'OVERDUE ' : ''}${clockText}`);
  const cleared = game?.getContainmentState().cleared ?? 0;
  setText('cTarget', `${Math.round(pct * 100)} / ${c.targetPct}%`);
  setText('cDebris', String(escaped));
  setText('cCleared', String(cleared));
  setText('cSigning', q.signingBonus > 0 ? `+${moneyIn(q.signingBonus, cur)}` : '£0');
  setText('cBreach', q.breachPenalty > 0 ? signedMoneyIn(-q.breachPenalty, cur) : '£0');
  setText('cOverhead', signedMoneyIn(-q.overhead, cur));
  const fill = document.getElementById('cFill');
  if (fill) fill.style.width = `${pct * 100}%`;
  const mark = document.getElementById('cMark');
  if (mark) mark.style.left = `${c.targetPct}%`;
  setText('cGross', moneyIn(q.gross, cur));
  setText('cBonus', q.bonus > 0 ? `+${moneyIn(q.bonus, cur)}` : '£0');
  setText('cCrew', q.crew > 0 ? signedMoneyIn(-q.crew, cur) : '£0');
  setText('cFines', q.fines > 0 ? signedMoneyIn(-q.fines, cur) : '£0');
  setText('cLate', q.lateFee > 0 ? signedMoneyIn(-q.lateFee, cur) : '£0');
  setSigned('cNet', q.net);
  document.getElementById('cClock')?.classList.toggle('neg', overdue);

  if (hud) {
    const wasHidden = hud.classList.contains('is-hidden');
    hud.classList.remove('is-hidden');
    hud.classList.toggle('is-overdue', overdue);
    if (wasHidden) requestAnimationFrame(() => syncHudMenu('contract'));
  }
  setText('chudClock', clockText);
  setText('chudName', `${c.client} · ${activeContract.bpName}`);
  setText('chudTarget', `${Math.round(pct * 100)} / ${c.targetPct}%`);
  setText('chudDebris', String(escaped));
  setText('chudCleared', String(cleared));
  const hudFill = document.getElementById('chudFill');
  if (hudFill) hudFill.style.width = `${pct * 100}%`;
  const hudMark = document.getElementById('chudMark');
  if (hudMark) hudMark.style.left = `${c.targetPct}%`;
  setSigned('chudNet', q.net);
}

function starsHtml(count: number): string {
  const n = Math.max(0, Math.min(4, Math.round(count)));
  return `<span class="job-stars" aria-label="Complexity ${n} of 4"><b>${'★'.repeat(n)}</b>${'☆'.repeat(4 - n)}</span>`;
}

function careerPathHtml(): string {
  const career = careerStatus();
  const steps = PROFESSION_LEVELS.map((p) => {
    const done = career.level > p.level;
    const current = career.level === p.level;
    const req = p.level === 1
      ? 'Starting level'
      : p.level === 2
        ? 'Complete 1 job'
        : `${p.jobs} jobs or ${money(p.net ?? 0)} lifetime net`;
    return `
      <li class="career-step${current ? ' is-current' : done ? ' is-done' : ''}">
        <span class="career-step-num">${p.level}</span>
        <div><b>${escapeHtml(p.title)}</b><small>${escapeHtml(req)}</small><em>${escapeHtml(p.unlock)}</em></div>
      </li>`;
  }).join('');
  return `
    <section class="career-path" aria-label="Career path">
      <div class="career-head">
        <div>
          <span class="company-tag">CAREER PATH</span>
          <h4>Level ${career.level} · ${escapeHtml(career.title)}</h4>
        </div>
        <span class="career-pct">${career.pct}%</span>
      </div>
      <div class="career-progress"><span style="width:${career.pct}%"></span></div>
      <p class="career-next">${escapeHtml(career.nextText)}<small>${escapeHtml(career.progressText)}</small></p>
      <ol class="career-steps">${steps}</ol>
      ${careerTeamHtml()}
    </section>`;
}

/** Crew, clean-up shift and vehicles on the company books, shown in the Career Path. */
function careerTeamHtml(): string {
  const owned = new Set(company.upgrades);
  const row = (on: boolean, tone: string, name: string, note: string, effect: string): string =>
    `<li class="career-team-row${on ? ' is-owned' : ''}"><i class="career-team-dot ${tone}"></i><div><b>${escapeHtml(name)}</b><small>${escapeHtml(note)}</small></div><em>${escapeHtml(effect)}</em></li>`;
  const rows = [
    row(true, 'cleanup', 'Clean-up crew', owned.has('cleanup') ? 'Second shift hired · 3 sweepers, 2 skips on site' : '2 sweepers and a skip on every site', owned.has('cleanup') ? 'Debris fines −40%' : 'Sweeps stray debris'),
    row(owned.has('crew'), 'crew', 'Demolition crew', owned.has('crew') ? 'Second crew hired · extra labourers on the ball' : 'Core lifting crew on every job', owned.has('crew') ? 'Crew wages −30%' : 'Standard wages'),
    row(owned.has('foreman'), 'crew', 'Site foreman', owned.has('foreman') ? 'Senior supervisor on the books' : 'Hire in HQ to halve late fees', owned.has('foreman') ? 'Late fee −50%' : 'Not hired'),
    row(owned.has('flatbed'), 'vehicle', 'Flatbed lorry', owned.has('flatbed') ? 'Hauls the rig on every job' : 'Buy in HQ to cut travel bills', owned.has('flatbed') ? 'Travel −25%' : 'Not owned'),
    row(owned.has('skip-lorry'), 'vehicle', 'Skip lorry', owned.has('skip-lorry') ? 'Swaps skips on site and speeds pack-up' : 'Buy in HQ to cut teardown', owned.has('skip-lorry') ? 'Teardown −40%' : 'Not owned'),
    row(owned.has('mobile-crane'), 'vehicle', 'Mobile crane', owned.has('mobile-crane') ? 'Raises the rig on every site' : 'Buy in HQ to cut setup', owned.has('mobile-crane') ? 'Setup −30%' : 'Not owned'),
  ].join('');
  return `
      <div class="career-team">
        <span class="career-team-head">YOUR CREW &amp; VEHICLES</span>
        <ul>${rows}</ul>
      </div>`;
}

/* ------------------------------------------------------------------ */
/* Destruction Company HQ hub: yard, career path and jobs map          */
/* ------------------------------------------------------------------ */

const HUB_MAP_POS: Record<RegionId, string> = {
  county: 'left:17%;top:50%',
  uk: 'left:27%;top:8%',
  europe: 'left:51%;top:16%',
  world: 'left:79%;top:46%',
};

/** Yard scene at Helios House HQ. More bays, lorries, crew and cranes appear as the level grows. */
function hubYardHtml(level: number): string {
  const info = HQ_LEVELS[level - 1];
  const vests = ['#f5b53f', '#ff8a4c', '#58c7af'];
  const sheds = [
    level >= 1 ? '<div class="hub-shed shed-a"><span class="hub-roof"></span><span class="hub-door"></span><b>DEPOT</b></div>' : '',
    level >= 2 ? '<div class="hub-shed shed-b"><span class="hub-roof"></span><span class="hub-door"></span><b>BAY 2</b></div>' : '',
    level >= 3 ? '<div class="hub-shed shed-c"><span class="hub-roof"></span><span class="hub-door"></span><b>WORKSHOP</b></div>' : '',
    level >= 4 ? '<div class="hub-shed shed-pad"><span class="hub-roof"></span><span class="hub-door"></span><b>AIR PAD</b></div>' : '',
  ].join('');
  const craneHtml = '<div class="hub-crane"><span class="hub-crane-mast"></span><span class="hub-crane-jib"></span><span class="hub-crane-load"></span></div>';
  const cranes = level >= 3 ? `${craneHtml}${level >= 4 ? craneHtml.replace('hub-crane"', 'hub-crane two"') : ''}` : '';
  const lorries = Array.from({ length: info.lorries }, (_, i) =>
    `<div class="hub-lorry l${i + 1}"><span class="hub-lorry-bed"><b>HDC ${i + 1}</b></span><span class="hub-lorry-cab"><i></i></span><span class="hub-wheel w1"></span><span class="hub-wheel w2"></span></div>`,
  ).join('');
  const crew = Array.from({ length: info.crew }, (_, i) =>
    `<i class="hub-crew" style="--vest:${vests[i % 3]};--d:-${(i * 0.37).toFixed(2)}s"></i>`,
  ).join('');
  const owned = new Set(company.upgrades);
  // Clean-up crew and their skip are always on show in the yard; a second shift adds a third sweeper and skip.
  const sweepers = owned.has('cleanup') ? 3 : 2;
  const cleaners = Array.from({ length: sweepers }, (_, i) =>
    `<i class="hub-cleaner c${i + 1}" style="--d:-${(i * 0.45).toFixed(2)}s"></i>`,
  ).join('');
  const skips = `<div class="hub-skip s1"><b>SKIP</b></div>${owned.has('cleanup') ? '<div class="hub-skip s2"><b>SKIP</b></div>' : ''}`;
  const ownedLorries = [
    owned.has('flatbed') ? '<div class="hub-lorry owned flatbed l9"><span class="hub-lorry-bed"><b>FLATBED</b></span><span class="hub-lorry-cab"><i></i></span><span class="hub-wheel w1"></span><span class="hub-wheel w2"></span></div>' : '',
    owned.has('skip-lorry') ? '<div class="hub-lorry owned skip l10"><span class="hub-lorry-bed"><b>SKIP LORRY</b></span><span class="hub-lorry-cab"><i></i></span><span class="hub-wheel w1"></span><span class="hub-wheel w2"></span></div>' : '',
  ].join('');
  const mobileCrane = owned.has('mobile-crane')
    ? '<div class="hub-mcrane" aria-hidden="true"><span class="hub-mcrane-body"></span><span class="hub-mcrane-jib"></span><span class="hub-wheel w1"></span><span class="hub-wheel w2"></span></div>'
    : '';
  return `
    <div class="hub-yard" data-level="${level}" role="img" aria-label="Helios House HQ yard at level ${level}: ${escapeHtml(info.depot)}, ${info.lorries} lorries, ${info.crew} crew, ${info.cranes} cranes, ${sweepers} clean-up sweepers with skips">
      <div class="hub-yard-sign"><span><i class="hq-yard-dot" aria-hidden="true"></i> HELIOS HOUSE HQ · RIVERSIDE YARD</span><b>LEVEL ${level} · ${escapeHtml(info.depot.toUpperCase())}</b></div>
      <div class="hub-yard-lot" aria-hidden="true">
        <span class="hub-sun"></span>
        ${sheds}
        ${cranes}
        ${mobileCrane}
      </div>
      <div class="hub-yard-crew" aria-hidden="true">${crew}</div>
      <div class="hub-yard-cleanup" aria-hidden="true">${cleaners}${skips}</div>
      <div class="hub-yard-road" aria-hidden="true">${lorries}${ownedLorries}</div>
    </div>`;
}

function hubMapHtml(): string {
  const level = professionLevel();
  const pins = REGIONS.map((region) => {
    const jobs = CONTRACTS.filter((c) => c.region === region.id);
    const open = level >= region.unlock;
    const on = hubRegion === region.id;
    const sub = open ? `${jobs.length} job${jobs.length === 1 ? '' : 's'}` : `Lv ${region.unlock} · locked`;
    return `<button class="hub-pin${on ? ' is-active' : ''}${open ? '' : ' is-locked'}" type="button" data-hub-region="${region.id}" aria-pressed="${on}" style="${HUB_MAP_POS[region.id]}" title="${escapeHtml(region.name)} · ${escapeHtml(sub)}">
      <span class="hub-pin-dot"><i></i></span>
      <span class="hub-pin-label"><b>${escapeHtml(region.name)}</b><small>${sub}</small></span>
    </button>`;
  }).join('');
  return `
    <div class="hub-map" role="group" aria-label="Jobs map: County, United Kingdom, Europe and World">
      <div class="hub-map-terrain" aria-hidden="true"><span class="hub-land l1"></span><span class="hub-land l2"></span><span class="hub-land l3"></span><span class="hub-land l4"></span><span class="hub-route r1"></span><span class="hub-route r2"></span><span class="hub-route r3"></span></div>
      <div class="hub-map-hq" aria-hidden="true"><span class="hub-map-hq-dot"></span><b>Helios House HQ</b></div>
      ${pins}
      <span class="hub-map-compass" aria-hidden="true">N</span>
    </div>`;
}

/** Lock text for a job row, including a live contract in progress. */
function hubJobLock(c: ContractDef): string | null {
  return activeContract !== null || pendingSettlement !== null ? 'Finish the live contract first' : jobLockReason(c);
}

/** Search text for one job: name, client, place, region, travel mode and profession. */
function hubHaystack(c: ContractDef): string {
  const site = c.kind === 'street' ? c.siteName : libraryMap.get(c.buildingId)?.name ?? c.siteName;
  const offer = c.offer ?? 'fair';
  const kind = c.kind === 'street' ? 'street clearance multi building' : 'building';
  return `${site} ${c.siteName} ${c.client} ${c.location} ${REGION_MAP[c.region].name} ${TRAVEL_MODES[c.travelMode].label} ${PROFESSION_LEVELS[c.profession - 1].title} ${c.id} ${c.buildingId} ${kind} ${offer} ${OFFER_LABELS[offer]}`.toLowerCase();
}

/** Jobs that match the region filter, the status filter and every search word. */
function hubFilteredJobs(): ContractDef[] {
  const terms = hubQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return CONTRACTS.filter((c) => {
    if (!hubAllRegions && c.region !== hubRegion) return false;
    if (hubStatusFilter !== 'all') {
      const locked = hubJobLock(c) !== null;
      if (hubStatusFilter === 'open' ? locked : !locked) return false;
    }
    if (hubOfferFilter !== 'all' && (c.offer ?? 'fair') !== hubOfferFilter) return false;
    if (terms.length) {
      const hay = hubHaystack(c);
      if (!terms.every((term) => hay.includes(term))) return false;
    }
    return true;
  });
}

/** Search box and filters for the jobs map list. */
function hubToolsHtml(): string {
  const regionOptions = `<option value="all"${hubAllRegions ? ' selected' : ''}>All regions</option>${REGIONS.map((r) => `<option value="${r.id}"${!hubAllRegions && hubRegion === r.id ? ' selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}`;
  const statusOptions: Array<[string, string]> = [['all', 'All jobs'], ['open', 'Open now'], ['locked', 'Locked']];
  const offerOptions: Array<[string, string]> = [['all', 'All offers'], ['gold', 'Gold client'], ['fair', 'Fair terms'], ['risky', 'Risky client']];
  return `
    <div class="hub-tools" role="search" aria-label="Search and filter jobs">
      <div class="hub-search">
        <span class="hub-search-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></span>
        <input type="search" data-hub-search value="${escapeHtml(hubQuery)}" placeholder="Search all ${CONTRACTS.length} jobs, places or clients…" aria-label="Search jobs by name, place or client" autocomplete="off" spellcheck="false" />
        <button class="hub-search-clear" type="button" data-hub-clear aria-label="Clear job search" title="Clear search"${hubQuery ? '' : ' hidden'}>×</button>
      </div>
      <label class="hub-select"><span>REGION</span><select data-hub-filter="region" aria-label="Filter jobs by region">${regionOptions}</select></label>
      <label class="hub-select"><span>SHOW</span><select data-hub-filter="status" aria-label="Filter jobs by status">${statusOptions.map(([value, label]) => `<option value="${value}"${hubStatusFilter === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      <label class="hub-select"><span>OFFER</span><select data-hub-filter="offer" aria-label="Filter jobs by offer type">${offerOptions.map(([value, label]) => `<option value="${value}"${hubOfferFilter === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
    </div>`;
}

function hubJobRowHtml(c: ContractDef, showRegion = false): string {
  const site = c.kind === 'street' ? c.siteName : libraryMap.get(c.buildingId)?.name ?? c.siteName;
  const lock = hubJobLock(c);
  const cur = currencyForLocation(c.location);
  const travel = TRAVEL_MODES[c.travelMode].label;
  const free = (v: number): string => (v > 0 ? moneyIn(v, cur) : 'Free');
  const booking = jobBookingCost(c);
  const costs = jobCosts(c);
  const offer = c.offer ?? 'fair';
  const label = lock ? 'Locked' : booking > 0 ? `Book · ${money(booking)}` : 'Start · Free';
  const streetChip = c.kind === 'street'
    ? `<span class="job-chip street">Street · ${c.buildingIds?.length ?? 1} buildings${c.propIds?.length ? ` + ${c.propIds.length} objects` : ''}</span>`
    : '';
  const clauseChips = [
    costs.signingBonus > 0 ? `<span class="job-chip clause good">Signing +${moneyIn(costs.signingBonus, cur)}</span>` : '',
    costs.breachPenalty > 0 ? `<span class="job-chip clause bad">Breach −${moneyIn(costs.breachPenalty, cur)}</span>` : '',
    (c.overhead ?? 0) > 0 ? `<span class="job-chip clause bad">Clause overhead ${moneyIn(c.overhead ?? 0, cur)}</span>` : '',
  ].join('');
  return `
    <article class="hub-job offer-${offer}${lock ? ' is-locked' : ''}">
      <div class="hub-job-main">
        <span class="hub-job-place">${showRegion ? `${escapeHtml(REGION_MAP[c.region].name)} · ` : ''}${escapeHtml(c.location)}</span>
        <h6>${escapeHtml(site)} <span class="hub-offer-badge offer-${offer}">${escapeHtml(OFFER_LABELS[offer].toUpperCase())}</span></h6>
        <small>${escapeHtml(c.client)} · Complexity ${starsHtml(c.complexity)}</small>
        <div class="hub-job-chips">
          ${streetChip}
          <span class="job-chip travel">${escapeHtml(travel)} · ${c.travelMiles.toLocaleString('en-US')} mi</span>
          <span class="job-chip">Travel ${free(costs.travel)}</span>
          <span class="job-chip">Setup ${free(costs.setup)}</span>
          <span class="job-chip">Teardown ${free(costs.teardown)}</span>
          <span class="job-chip">Target ${c.targetPct}%</span>
          ${clauseChips}
        </div>
        ${lock ? `<p class="hub-job-lock">${escapeHtml(lock)}</p>` : ''}
      </div>
      <div class="hub-job-side">
        <small>FULL PAYOUT</small>
        <b>${moneyIn(c.payout, cur)}</b>
        <button class="primary-btn compact" type="button" data-hub-job="${c.id}" ${lock ? 'disabled' : ''}>${escapeHtml(label)}</button>
      </div>
    </article>`;
}

function hubRegionPanelHtml(): string {
  const region = REGION_MAP[hubRegion];
  const open = professionLevel() >= region.unlock;
  const unlockTitle = PROFESSION_LEVELS[region.unlock - 1].title;
  const q = hubQuery.trim();
  const narrowed = Boolean(q) || hubStatusFilter !== 'all' || hubOfferFilter !== 'all';
  const scopeTotal = hubAllRegions ? CONTRACTS.length : CONTRACTS.filter((c) => c.region === hubRegion).length;
  const jobs = hubFilteredJobs();
  const shown = jobs.slice(0, hubLimit);
  const remaining = jobs.length - shown.length;
  const countText = `${jobs.length}${narrowed ? ` of ${scopeTotal}` : ''} job${jobs.length === 1 && !narrowed ? '' : 's'}`;
  const title = hubAllRegions ? 'All regions' : region.name;
  const blurb = hubAllRegions ? 'Every job across County, UK, Europe and the World.' : region.blurb;
  const badge = hubAllRegions
    ? '<span class="job-region-status is-open">ALL REGIONS</span>'
    : `<span class="job-region-status${open ? ' is-open' : ''}">${open ? 'OPEN' : `LEVEL ${region.unlock} · ${escapeHtml(unlockTitle.toUpperCase())}`}</span>`;
  const lockNote = !hubAllRegions && !open ? `<p class="hub-region-lock">Reach <b>${escapeHtml(unlockTitle)}</b> to unlock this region. Complete more jobs or grow lifetime net profit.</p>` : '';
  const list = shown.length
    ? `<div class="hub-job-list">${shown.map((c) => hubJobRowHtml(c, hubAllRegions)).join('')}</div>`
    : `<div class="hub-empty"><b>${q ? `No jobs match “${escapeHtml(q)}”.` : 'No jobs match these filters.'}</b><span>${hubStatusFilter === 'open' ? 'Try “All jobs”, another region, or a different word.' : 'Try a building name, place, client or travel mode.'}</span>${narrowed || hubAllRegions ? '<button class="ghost-btn light hub-more" type="button" data-hub-reset>Clear search and filters</button>' : ''}</div>`;
  return `
    <div class="job-region-head">
      <div><h5>${escapeHtml(title)} <b>${countText}</b></h5><p>${escapeHtml(blurb)}</p></div>
      ${badge}
    </div>
    ${lockNote}
    ${list}
    ${remaining > 0 ? `<button class="ghost-btn light hub-more" type="button" data-hub-more>Show ${Math.min(HUB_PAGE, remaining)} more jobs (${remaining} left)</button>` : ''}`;
}

/** Business risk level shown on the finance board. */
function businessRisk(overheads: number): { label: string; tone: 'good' | 'watch' | 'bad'; note: string } {
  const breaches = company.breaches ?? 0;
  if (company.funds < 1000 || breaches >= 3 || (company.jobsDone > 0 && company.totalNet < 0)) {
    return { label: 'At risk', tone: 'bad', note: 'The bank cannot cover many jobs. Late fees, fines and breach penalties can push the company under.' };
  }
  if (breaches > 0 || company.funds < overheads * 3) {
    return { label: 'Watch', tone: 'watch', note: `Keep ${money(overheads)} back for overheads on every job. One missed target can cost the company a breach penalty.` };
  }
  return { label: 'Stable', tone: 'good', note: `Every job carries ${money(overheads)} of overheads and upkeep. Good-client bonuses build the cash buffer.` };
}

function companyHubHtml(): string {
  const level = professionLevel();
  const info = HQ_LEVELS[level - 1];
  const nextLevel = HQ_LEVELS[level] ?? null;
  const nextTitle = PROFESSION_LEVELS[level]?.title ?? '';
  const owned = new Set(company.upgrades);
  const upkeep = UPGRADES.reduce((s, u) => s + (owned.has(u.id) ? u.upkeep : 0), 0);
  const overheads = OVERHEAD_BASE + upkeep;
  const breaches = company.breaches ?? 0;
  const risk = businessRisk(overheads);
  const financeHtml = `
      <div class="hub-finance" aria-label="Company finances">
        <div class="hub-fin-head">
          <span class="company-tag">FINANCE</span>
          <span class="hub-risk tone-${risk.tone}">BUSINESS RISK · ${escapeHtml(risk.label.toUpperCase())}</span>
        </div>
        <div class="hub-fin-grid">
          <div><small>CASH IN BANK</small><b>${money(company.funds)}</b></div>
          <div><small>LIFETIME NET</small><b class="${company.totalNet >= 0 ? 'pos' : 'neg'}">${signedMoney(company.totalNet)}</b></div>
          <div><small>JOBS SETTLED</small><b>${company.jobsDone}</b></div>
          <div><small>BREACHES</small><b class="${breaches > 0 ? 'neg' : ''}">${breaches}</b></div>
          <div><small>OVERHEADS / JOB</small><b>${money(overheads)}</b></div>
          <div><small>ASSET UPKEEP / JOB</small><b>${money(upkeep)}</b></div>
        </div>
        <p class="hub-fin-note">${escapeHtml(risk.note)}</p>
      </div>`;
  return `
    <section class="company-hub" aria-label="Destruction Company HQ">
      <div class="hub-title">
        <div>
          <span class="company-tag">DESTRUCTION COMPANY HQ</span>
          <h4>Helios House yard · Level ${level} ${escapeHtml(info.depot.toLowerCase())}</h4>
        </div>
        <span class="hub-growth-tag">${nextLevel ? `NEXT · ${escapeHtml(nextTitle.toUpperCase())}` : 'TOP YARD'}</span>
      </div>
      <div class="hub-top">
        <div class="hub-yard-col">
          ${hubYardHtml(level)}
          <div class="hub-yard-stats">
            <span><small>DEPOT</small><b>${escapeHtml(info.depot)}</b></span>
            <span><small>CREW</small><b>${info.crew} on the books</b></span>
            <span><small>CLEAN-UP</small><b>${owned.has('cleanup') ? '2 shifts · 3 sweepers' : '1 shift · 2 sweepers'}</b></span>
            <span><small>LORRIES</small><b>${info.lorries + (owned.has('flatbed') ? 1 : 0) + (owned.has('skip-lorry') ? 1 : 0)} in the yard</b></span>
            <span><small>CRANES</small><b>${info.cranes > 0 ? `${info.cranes} yard crane${info.cranes === 1 ? '' : 's'}` : 'Hired per job'}</b></span>
          </div>
          <p class="hub-growth">${nextLevel ? `At <b>${escapeHtml(nextTitle)}</b> the yard grows: ${escapeHtml(nextLevel.growth)}.` : 'Top rank reached. Every bay, lorry and crane is in the yard.'}</p>
        </div>
        ${careerPathHtml()}
      </div>
      ${financeHtml}
      <div class="hub-map-block">
        <div class="hub-block-head">
          <span class="company-tag">JOBS MAP</span>
          <h4>County · United Kingdom · Europe · World</h4>
          <p>Pick a region on the map, or search and filter to find any job. Every job runs travel, site setup, demolition and equipment teardown.</p>
        </div>
        ${hubMapHtml()}
        ${hubToolsHtml()}
        <div class="hub-region" data-hub-panel>${hubRegionPanelHtml()}</div>
      </div>
    </section>`;
}

/** Redraws the selected region and its job list in every hub (company panel and home page). */
/** Redraws the selected region, job list, map pins and filter controls in every hub (company panel and home page). */
function syncHubRegion(scope: ParentNode = document, activeInput: HTMLInputElement | null = null): void {
  scope.querySelectorAll<HTMLElement>('[data-hub-root]').forEach((host) => {
    host.querySelectorAll<HTMLElement>('[data-hub-region]').forEach((btn) => {
      const on = !hubAllRegions && btn.dataset.hubRegion === hubRegion;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    const search = host.querySelector<HTMLInputElement>('[data-hub-search]');
    if (search && search !== activeInput && search.value !== hubQuery) search.value = hubQuery;
    const regionSelect = host.querySelector<HTMLSelectElement>('[data-hub-filter="region"]');
    if (regionSelect) regionSelect.value = hubAllRegions ? 'all' : hubRegion;
    const statusSelect = host.querySelector<HTMLSelectElement>('[data-hub-filter="status"]');
    if (statusSelect) statusSelect.value = hubStatusFilter;
    const offerSelect = host.querySelector<HTMLSelectElement>('[data-hub-filter="offer"]');
    if (offerSelect) offerSelect.value = hubOfferFilter;
    host.querySelectorAll<HTMLButtonElement>('[data-hub-clear]').forEach((btn) => {
      btn.hidden = hubQuery.length === 0;
    });
    host.querySelectorAll<HTMLElement>('[data-hub-panel]').forEach((panel) => {
      panel.innerHTML = hubRegionPanelHtml();
    });
  });
}

function changeHubRegion(id: RegionId): void {
  if (!REGION_MAP[id]) return;
  hubRegion = id;
  hubAllRegions = false;
  hubLimit = HUB_PAGE;
  syncHubRegion();
}

/** Typing in the search box searches all regions at once. */
function onHubToolInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLInputElement) || !target.matches('[data-hub-search]')) return false;
  hubQuery = target.value;
  if (hubQuery.trim()) hubAllRegions = true;
  hubLimit = HUB_PAGE;
  syncHubRegion(document, target);
  return true;
}

function onHubToolChange(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLSelectElement)) return false;
  const kind = target.dataset.hubFilter;
  if (kind === 'region') {
    const value = target.value;
    if (value === 'all') {
      hubAllRegions = true;
    } else if (REGION_MAP[value as RegionId]) {
      hubAllRegions = false;
      hubRegion = value as RegionId;
    }
    hubLimit = HUB_PAGE;
    syncHubRegion();
    return true;
  }
  if (kind === 'status') {
    hubStatusFilter = target.value === 'open' || target.value === 'locked' ? target.value : 'all';
    hubLimit = HUB_PAGE;
    syncHubRegion();
    return true;
  }
  if (kind === 'offer') {
    hubOfferFilter = target.value === 'gold' || target.value === 'fair' || target.value === 'risky' ? target.value : 'all';
    hubLimit = HUB_PAGE;
    syncHubRegion();
    return true;
  }
  return false;
}

function clearHubSearch(rootEl?: HTMLElement | null): void {
  hubQuery = '';
  hubLimit = HUB_PAGE;
  syncHubRegion();
  rootEl?.querySelector<HTMLInputElement>('[data-hub-search]')?.focus({ preventScroll: true });
}

/** Clears the search and filters and returns to the region selected on the map. */
function resetHubFilters(): void {
  hubQuery = '';
  hubStatusFilter = 'all';
  hubOfferFilter = 'all';
  hubAllRegions = false;
  hubLimit = HUB_PAGE;
  syncHubRegion();
}

function onHubToolKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape') return;
  const target = e.target;
  if (!(target instanceof HTMLInputElement) || !target.matches('[data-hub-search]')) return;
  if (!target.value && !hubQuery) return;
  e.preventDefault();
  e.stopPropagation();
  clearHubSearch(target.closest<HTMLElement>('[data-hub-root]'));
}

function showMoreHubJobs(): void {
  hubLimit += HUB_PAGE;
  syncHubRegion();
}

/** Books a job from the HQ jobs map. Enters the live site first when the home page is open. */
function startHubJob(id: string): void {
  const def = CONTRACTS.find((c) => c.id === id);
  if (!def) return;
  if (activeContract || pendingSettlement) {
    if (homeOpen) enterGame();
    showToast('A contract is already live. Finish or settle it before you sign another.', 'info');
    openCompanyBoard();
    return;
  }
  const lock = jobLockReason(def);
  if (lock) {
    if (homeOpen) enterGame();
    showToast(`${def.siteName}: ${lock}.`, 'warn');
    openCompanyBoard();
    return;
  }
  if (homeOpen) enterGame();
  switchTab('modes');
  startContract(id);
  closeDrawerOnMobile();
}

function renderHomeHub(): void {
  const host = document.getElementById('homeHub');
  if (!host) return;
  host.innerHTML = companyHubHtml();
}

function renderCompanyPanel(): void {
  const host = document.getElementById('companyPanel');
  if (!host) return;
  const funds = company.funds;
  const owned = new Set(company.upgrades);
  const career = careerStatus();
  let body = '';
  if (activeContract) {
    const c = activeContract.def;
    const region = REGION_MAP[c.region];
    const travel = TRAVEL_MODES[c.travelMode].label;
    const phase = activeContract.phase;
    const phaseTag = phase === 'travel' ? `TRAVELLING · ${travel.toUpperCase()}` : phase === 'setup' ? 'SITE SETUP' : 'LIVE CONTRACT · DEMOLITION';
    const cost = (v: number): string => (v > 0 ? jobSignedMoney(c, -v) : 'Free');
    const jc = jobCosts(c);
    const offer = c.offer ?? 'fair';
    body = `
      ${careerPathHtml()}
      <div class="contract-live">
        <div class="contract-job-row">
          <span class="contract-tag">${phaseTag}</span>
          <b>${escapeHtml(c.client)}</b>
          <small>${escapeHtml(activeContract.bpName)} · ${escapeHtml(region.name)} · ${escapeHtml(c.location)} · ${escapeHtml(travel)} ${c.travelMiles.toLocaleString('en-US')} mi · <span class="hub-offer-badge offer-${offer}">${escapeHtml(OFFER_LABELS[offer].toUpperCase())}</span></small>
        </div>
        <div class="contract-metrics four">
          <div><small>TIME LEFT</small><b id="cClock">--:--</b></div>
          <div><small>TARGET</small><b id="cTarget">0 / ${c.targetPct}%</b></div>
          <div><small>DEBRIS OUT</small><b id="cDebris">0</b></div>
          <div><small>CLEARED</small><b id="cCleared">0</b></div>
        </div>
        <div class="contract-meter"><span id="cFill"></span><i id="cMark" style="left:${c.targetPct}%"></i></div>
        <div class="contract-ledger">
          <span><i>Destruction pay</i><b id="cGross">£0</b></span>
          <span><i>Completion bonus (on time)</i><b id="cBonus">£0</b></span>
          ${jc.signingBonus > 0 ? `<span><i>Signing bonus (on completion)</i><b id="cSigning">£0</b></span>` : ''}
          <span><i>Travel · ${escapeHtml(travel)} ${c.travelMiles.toLocaleString('en-US')} mi (paid)</i><b>${cost(jc.travel)}</b></span>
          <span><i>Site setup (paid)</i><b>${cost(jc.setup)}</b></span>
          <span><i>Equipment teardown</i><b>${cost(jc.teardown)}</b></span>
          <span><i>Crew wages</i><b id="cCrew">£0</b></span>
          <span><i>Debris fines</i><b id="cFines">£0</b></span>
          <span><i>Late fee</i><b id="cLate">£0</b></span>
          <span><i>Overheads &amp; upkeep</i><b id="cOverhead">£0</b></span>
          ${jc.breachPenalty > 0 ? `<span><i>Breach penalty (if target missed)</i><b id="cBreach">£0</b></span>` : ''}
          <span class="net"><i>Net if settled now</i><b id="cNet">£0</b></span>
        </div>
        <p class="contract-note">${phase === 'demolish' ? 'Debris stays inside the amber boundary. The clean-up crew sweeps stray blocks into the skip. Late handover, missed target and stray blocks cut the payout.' : phase === 'travel' ? 'The crew is on the way. Travel and setup fees are already paid.' : 'Build the crane to start the demolition. The clock has not started yet.'}</p>
        <div class="contract-actions">
          <button class="primary-btn compact" type="button" data-contract="finish" ${phase !== 'demolish' ? 'disabled' : ''}>Finish &amp; settle</button>
          <button class="ghost-btn light" type="button" data-contract="cancel">Cancel job</button>
        </div>
      </div>`;
  } else {
    const lastInfo = lastSettlement
      ? { siteName: lastSettlement.def.siteName, pct: lastSettlement.pct, net: lastSettlement.quote.net, currency: currencyForLocation(lastSettlement.def.location).code }
      : company.lastJob;
    const lastCur = lastInfo?.currency && CURRENCIES[lastInfo.currency] ? CURRENCIES[lastInfo.currency] : null;
    const lastBar = lastInfo
      ? `<div class="contract-last"><span>Last job · ${escapeHtml(lastInfo.siteName)} · ${Math.round(lastInfo.pct * 100)}%</span><b class="${lastInfo.net >= 0 ? 'pos' : 'neg'}">${signedMoneyIn(lastInfo.net, lastCur)} net</b></div>`
      : '';
    const upgradeGroupsHtml = UPGRADE_GROUPS.map((grp) => {
      const rows = UPGRADES.filter((u) => u.group === grp.id).map((u) => {
        const has = owned.has(u.id);
        const can = funds >= u.cost;
        const isVehicle = u.group === 'vehicle';
        const verb = isVehicle ? 'Buy' : 'Hire';
        const done = isVehicle ? 'Owned' : 'Hired';
        return `
          <div class="upgrade-card${has ? ' is-owned' : ''}">
            <div class="upgrade-head"><b>${escapeHtml(u.name)}</b><span>${escapeHtml(u.effect)}</span></div>
            <p>${escapeHtml(u.role)} · ${escapeHtml(u.blurb)}</p>
            <small>${has ? `On the payroll · upkeep ${money(u.upkeep)}/job` : `One-time cost ${money(u.cost)} · upkeep ${money(u.upkeep)}/job`}</small>
            <button class="ghost-btn light upgrade-buy" type="button" data-contract="upgrade" data-upgrade-id="${u.id}" ${has || !can ? 'disabled' : ''}>${has ? done : can ? `${verb} · ${money(u.cost)}` : `Need ${money(u.cost - funds)} more`}</button>
          </div>`;
      }).join('');
      return `<div class="upgrade-group" data-upgrade-group="${grp.id}"><h6>${grp.label}</h6><p class="upgrade-group-note">${grp.note}</p><div class="upgrade-list">${rows}</div></div>`;
    }).join('');
    const upgradesHtml = `
      <details class="company-upgrades">
        <summary><span>CREW, KIT &amp; VEHICLES</span><b>${owned.size}/${UPGRADES.length} owned</b></summary>
        ${upgradeGroupsHtml}
      </details>`;
    body = `<div id="companyHub" data-hub-root>${companyHubHtml()}</div>${lastBar}${upgradesHtml}`;
  }
  host.innerHTML = `
    <div class="company-head">
      <div>
        <span class="company-tag">DESTRUCTION COMPANY</span>
        <h3>Take the job. Keep the profit.</h3>
      </div>
      <div class="company-funds">
        <small>COMPANY FUNDS</small>
        <b id="companyFunds">${money(funds)}</b>
        <span>Level ${career.level} · ${escapeHtml(career.title)} · ${company.jobsDone} job${company.jobsDone === 1 ? '' : 's'} · ${company.breaches ?? 0} breach${(company.breaches ?? 0) === 1 ? '' : 'es'}</span>
        <em class="${company.totalNet >= 0 ? 'pos' : 'neg'}">Lifetime ${signedMoney(company.totalNet)}</em>
      </div>
    </div>
    <div id="companyBody">${body}</div>`;
  updateContractUi();
}

function buyUpgrade(id: string): boolean {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || !isUpgradeId(id) || company.upgrades.includes(id)) return false;
  if (company.funds < up.cost) {
    showToast(`${up.name} needs ${money(up.cost - company.funds)} more.`, 'warn');
    return false;
  }
  company.funds -= up.cost;
  company.upgrades.push(id);
  saveCompanyState();
  renderCompanyPanel();
  showToast(`${up.name} ${up.group === 'vehicle' ? 'bought' : 'hired'}. Effect: ${up.effect}. Upkeep ${money(up.upkeep)} per job.`, 'success');
  audio?.build();
  return true;
}

/* ------------------------------------------------------------------ */
/* Job phases: travel, site setup, demolition and equipment teardown   */
/* ------------------------------------------------------------------ */

function phaseSceneHtml(kind: JobPhase, def: ContractDef): string {
  if (kind === 'travel') {
    if (def.travelMode === 'road') {
      return '<div class="scene-road"><span class="scene-sun"></span><span class="scene-hill h1"></span><span class="scene-hill h2"></span><span class="scene-vehicle lorry"><i class="cab"></i><i class="bed"></i><b></b><b></b></span><span class="scene-dash"></span></div>';
    }
    if (def.travelMode === 'rail') {
      return '<div class="scene-rail"><span class="scene-sun"></span><span class="scene-hill h1"></span><span class="scene-vehicle train"><i class="cab"></i><i></i><i></i><i></i><b></b><b></b><b></b></span><span class="scene-sleeper"></span></div>';
    }
    if (def.travelMode === 'boat') {
      return '<div class="scene-sea"><span class="scene-sun"></span><span class="scene-waves w1"></span><span class="scene-waves w2"></span><span class="scene-vehicle ship"><i class="stack s1"></i><i class="stack s2"></i><i class="stack s3"></i><i class="hull"></i><b class="funnel"></b></span></div>';
    }
    return '<div class="scene-air"><span class="scene-cloud c1"></span><span class="scene-cloud c2"></span><span class="scene-cloud c3"></span><span class="scene-vehicle plane"><i class="wing"></i><i class="tail"></i><b class="cargo"></b></span></div>';
  }
  if (kind === 'setup') {
    return '<div class="scene-setup"><span class="scene-fence f1"></span><span class="scene-fence f2"></span><span class="scene-fence f3"></span><span class="scene-crane"><i class="mast"></i><i class="jib"></i><i class="ball"></i></span><span class="scene-worker w1"></span><span class="scene-worker w2"></span><span class="scene-beacon"></span></div>';
  }
  if (kind === 'teardown') {
    return '<div class="scene-teardown"><span class="scene-fence f1"></span><span class="scene-fence f2"></span><span class="scene-crane fold"><i class="mast"></i><i class="jib"></i></span><span class="scene-vehicle lorry leaving"><i class="cab"></i><i class="bed"></i><b></b><b></b></span></div>';
  }
  return '';
}

/** Opens the travel, setup or teardown card and fills it with the job facts and costs. */
function showPhaseOverlay(kind: JobPhase, settlement?: ContractSettlement): void {
  const overlay = document.getElementById('phaseOverlay');
  const card = document.getElementById('phaseCard');
  const scene = document.getElementById('phaseScene');
  const tag = document.getElementById('phaseTag');
  const title = document.getElementById('phaseTitle');
  const text = document.getElementById('phaseText');
  const route = document.getElementById('phaseRoute');
  const checks = document.getElementById('phaseChecks');
  const costs = document.getElementById('phaseCosts');
  const next = document.getElementById('phaseNext') as HTMLButtonElement | null;
  if (!overlay || !card || !scene || !tag || !title || !text || !route || !checks || !costs || !next) return;
  const def = settlement?.def ?? activeContract?.def;
  if (!def) return;
  const region = REGION_MAP[def.region];
  const travel = TRAVEL_MODES[def.travelMode];
  const free = (v: number): string => (v > 0 ? jobSignedMoney(def, -v) : 'Free');
  const jc = jobCosts(def);
  const clauseLines = [
    jc.signingBonus > 0 ? `<span><i>Signing bonus (on completion)</i><b>${jobSignedMoney(def, jc.signingBonus)}</b></span>` : '',
    jc.breachPenalty > 0 ? `<span><i>Breach penalty (if target missed)</i><b>${jobSignedMoney(def, -jc.breachPenalty)}</b></span>` : '',
    (def.overhead ?? 0) > 0 ? `<span><i>Client clause overhead</i><b>${jobSignedMoney(def, -(def.overhead ?? 0))}</b></span>` : '',
  ].join('');
  card.dataset.phase = kind;
  card.dataset.mode = def.travelMode;
  scene.innerHTML = phaseSceneHtml(kind, def);
  route.innerHTML = '';
  checks.innerHTML = '';
  let nextLabel = 'Continue';
  if (kind === 'travel') {
    tag.textContent = `TRAVEL · ${travel.label.toUpperCase()}`;
    title.textContent = travel.title;
    text.textContent = `${def.siteName} is ${def.travelMiles.toLocaleString('en-US')} miles from Helios House HQ in ${def.location}. ${travel.note}`;
    route.innerHTML = `<span>Helios House HQ</span><i><b></b></i><span>${escapeHtml(def.location)}</span>`;
    checks.innerHTML = `<span class="phase-line"><i>Region</i><b>${escapeHtml(region.name)}</b></span><span class="phase-line"><i>Mode</i><b>${escapeHtml(travel.label)} · ${def.travelMiles.toLocaleString('en-US')} mi</b></span><span class="phase-line"><i>Offer</i><b>${escapeHtml(OFFER_LABELS[def.offer ?? 'fair'])}</b></span><span class="phase-line"><i>Paid on booking</i><b>Travel ${jobMoney(def, jc.travel)} + setup ${jobMoney(def, jc.setup)}</b></span>`;
    costs.innerHTML = `<span><i>Travel · ${escapeHtml(travel.label)}</i><b>${free(jc.travel)}</b></span><span><i>Site setup</i><b>${free(jc.setup)}</b></span><span><i>Equipment teardown (later)</i><b>${free(jc.teardown)}</b></span>${clauseLines}<span><i>Overheads &amp; upkeep (later)</i><b>${jobSignedMoney(def, -jc.overhead)}</b></span><span class="net"><i>Booking total</i><b>${jobSignedMoney(def, -jc.booking)}</b></span>`;
    nextLabel = 'Arrive at site';
  } else if (kind === 'setup') {
    tag.textContent = 'SITE SETUP';
    title.textContent = 'Setting up the site.';
    text.textContent = `Crews raise the crane, fence the containment zone and brief the team at ${def.siteName}.`;
    route.innerHTML = `<span>${escapeHtml(region.name)}</span><i><b></b></i><span>${escapeHtml(def.location)}</span>`;
    checks.innerHTML = '<ul class="phase-checks"><li style="--d:.1s">Crane rig raised and ball hung</li><li style="--d:.45s">Containment fence and debris netting set</li><li style="--d:.8s">Crew safety briefing complete</li></ul>';
    costs.innerHTML = `<span><i>Travel &amp; setup paid</i><b>${jobSignedMoney(def, -jc.booking)}</b></span><span><i>Deadline</i><b>${def.deadlineSec}s</b></span><span><i>Target</i><b>${def.targetPct}%</b></span>${clauseLines}<span><i>Overheads &amp; upkeep (later)</i><b>${jobSignedMoney(def, -jc.overhead)}</b></span><span class="net"><i>Full payout</i><b>${jobMoney(def, def.payout)}</b></span>`;
    nextLabel = 'Start demolition';
  } else if (kind === 'teardown' && settlement) {
    tag.textContent = 'SITE TEARDOWN';
    title.textContent = 'Packing up the kit.';
    text.textContent = `The crane folds, fencing comes down and the lorries load the equipment at ${def.siteName}.`;
    route.innerHTML = `<span>${escapeHtml(def.siteName)}</span><i><b></b></i><span>Helios House HQ</span>`;
    checks.innerHTML = '<ul class="phase-checks"><li style="--d:.1s">Crane and wrecking ball loaded</li><li style="--d:.45s">Fencing and netting removed</li><li style="--d:.8s">Site handed back to the client</li></ul>';
    const q = settlement.quote;
    costs.innerHTML = `<span><i>Travel &amp; setup (paid)</i><b>${jobSignedMoney(def, -(q.travel + q.setup))}</b></span><span><i>Equipment teardown</i><b>${free(q.teardown)}</b></span><span><i>Crew, fines, late fee &amp; overheads</i><b>${jobSignedMoney(def, -(q.crew + q.fines + q.lateFee + q.overhead))}</b></span>${q.signingBonus > 0 ? `<span><i>Signing bonus</i><b>${jobSignedMoney(def, q.signingBonus)}</b></span>` : ''}${q.breachPenalty > 0 ? `<span><i>Breach penalty</i><b>${jobSignedMoney(def, -q.breachPenalty)}</b></span>` : ''}<span class="net"><i>Net settlement</i><b class="${q.net >= 0 ? 'pos' : 'neg'}">${jobSignedMoney(def, q.net)}</b></span>`;
    nextLabel = 'View settlement';
  } else {
    return;
  }
  next.textContent = nextLabel;
  phaseKind = kind;
  const wasOpen = phaseOpen;
  phaseOpen = true;
  if (!wasOpen) phaseOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  overlay.classList.remove('is-hidden');
  // Restart the scene animations each time the card opens.
  scene.classList.remove('is-live');
  void scene.offsetWidth;
  scene.classList.add('is-live');
  setPhaseInert(true);
  next.focus({ preventScroll: true });
}

function setPhaseInert(inert: boolean): void {
  els<HTMLElement>('#studio, #viewport > *:not(#phaseOverlay):not(#siteHome)').forEach((node) => {
    if (inert) node.setAttribute('inert', '');
    else node.removeAttribute('inert');
  });
}

function hidePhaseOverlay(restoreFocus = true): void {
  const wasOpen = phaseOpen;
  const opener = phaseOpener;
  phaseOpen = false;
  phaseKind = null;
  document.getElementById('phaseOverlay')?.classList.add('is-hidden');
  if (wasOpen) {
    setPhaseInert(false);
    if (restoreFocus) {
      phaseOpener = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
  }
}

/* Crane build during site setup: each part must be fitted in order before demolition starts. */

const CRANE_BUILD_STEPS: Array<{ key: string; label: string; note: string }> = [
  { key: 'base', label: 'Base', note: 'Outriggers and slew ring' },
  { key: 'verticals', label: 'Verticals', note: 'Mast and A-frame' },
  { key: 'cockpit', label: 'Cockpit', note: 'Cab, glass and controls' },
  { key: 'horizontal', label: 'Horizontal', note: 'Jib, counter-jib and weights' },
  { key: 'ball', label: 'Wrecking ball & rope', note: 'Hang the ball from the sheave' },
];
const CRANE_BUILD_DONE = CRANE_BUILD_STEPS.length;

function renderCraneBuild(): void {
  const host = document.getElementById('craneBuildSteps');
  if (!host || !game) return;
  const stage = game.getCraneBuildStage();
  const done = stage >= CRANE_BUILD_DONE;
  host.innerHTML = CRANE_BUILD_STEPS.map((s, i) => {
    const state = stage > i ? 'done' : stage === i ? 'next' : 'locked';
    const mark = state === 'done' ? '✓' : String(i + 1);
    return `<button type="button" class="crane-step is-${state}" data-crane-part="${s.key}" ${state === 'next' ? '' : 'disabled'}>
        <span class="crane-step-no" aria-hidden="true">${mark}</span>
        <span class="crane-step-txt"><b>${escapeHtml(s.label)}</b><small>${escapeHtml(s.note)}</small></span>
      </button>`;
  }).join('');
  const label = document.getElementById('craneBuildStepLabel');
  if (label) label.textContent = done ? 'Crane ready' : `Step ${stage + 1} of ${CRANE_BUILD_DONE}`;
  const title = document.getElementById('craneBuildTitle');
  if (title) title.textContent = done ? 'Crane ready.' : 'Build the crane.';
  const note = document.getElementById('craneBuildNote');
  if (note) {
    note.textContent = done
      ? 'The crane is rigged and the ball is hung. Start the demolition when you are ready.'
      : `Click ${CRANE_BUILD_STEPS[stage].label} to fit it. Parts must go up in order.`;
  }
  const start = document.getElementById('craneStart') as HTMLButtonElement | null;
  if (start) {
    start.disabled = !done;
    start.textContent = done ? 'Start demolition' : `Next: ${CRANE_BUILD_STEPS[stage].label}`;
  }
}

function focusCraneBuildNext(): void {
  const next = root?.querySelector<HTMLButtonElement>('#craneBuildSteps .crane-step.is-next') ?? document.getElementById('craneStart');
  next?.focus({ preventScroll: true });
}

function showCraneBuild(): void {
  craneBuildOpen = true;
  setRigOpen(false, true);
  root?.classList.add('is-crane-build');
  document.getElementById('craneBuild')?.classList.remove('is-hidden');
  renderCraneBuild();
  focusCraneBuildNext();
}

function hideCraneBuild(): void {
  craneBuildOpen = false;
  stopHold();
  root?.classList.remove('is-crane-build');
  document.getElementById('craneBuild')?.classList.add('is-hidden');
}

function onCraneBuildClick(e: MouseEvent): void {
  if (!game || !craneBuildOpen || !activeContract || activeContract.phase !== 'setup') return;
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;
  const partBtn = target.closest<HTMLButtonElement>('#craneBuild [data-crane-part]');
  if (partBtn) {
    const index = CRANE_BUILD_STEPS.findIndex((s) => s.key === partBtn.dataset.cranePart);
    if (index < 0 || index !== game.getCraneBuildStage()) return;
    audio?.unlock();
    audio?.click();
    game.setCraneBuildStage(index + 1);
    renderCraneBuild();
    refreshRigUi();
    focusCraneBuildNext();
    if (index + 1 >= CRANE_BUILD_DONE) {
      audio?.build();
      showToast('Crane rigged and ball hung. Start the demolition when you are ready.', 'success');
    }
    return;
  }
  if (target.closest('#craneStart')) {
    if (game.getCraneBuildStage() < CRANE_BUILD_DONE) return;
    audio?.unlock();
    audio?.click();
    beginDemolition();
  }
}

/** Leaves site setup once the crane is complete and starts the contract clock. */
function beginDemolition(): boolean {
  const a = activeContract;
  if (!a || a.phase !== 'setup' || !game || game.getCraneBuildStage() < CRANE_BUILD_DONE) return false;
  a.phase = 'demolish';
  a.startMs = performance.now();
  contractFrozenSec = null;
  contractPausedAt = null;
  contractClockOffset = 0;
  game.setInputLocked(false);
  hideCraneBuild();
  hidePhaseOverlay(true);
  renderCompanyPanel();
  if (lastStats) updateHud(lastStats);
  updateContractUi();
  showToast(`Demolition started at ${a.def.siteName}. Topple ${a.def.targetPct}% before the clock runs out.`, 'success');
  audio?.build();
  return true;
}

/** Moves the job forward: arrive on site, start demolition, or finish teardown. */
function advancePhase(): boolean {
  if (pendingSettlement) return completeTeardown();
  if (!activeContract) return false;
  const a = activeContract;
  if (a.phase === 'travel') {
    // Arrive on site with an empty pad: the crew must build the crane before demolition starts.
    a.phase = 'setup';
    hidePhaseOverlay(false);
    game?.setInputLocked(true);
    game?.setCraneBuildStage(0);
    showCraneBuild();
    renderCompanyPanel();
    if (lastStats) updateHud(lastStats);
    audio?.build();
    showToast(`Crews on site at ${a.def.siteName}. Build the crane to start the demolition.`, 'info');
    return true;
  }
  if (a.phase === 'setup') return beginDemolition();
  return false;
}

function completeTeardown(): boolean {
  const settlement = pendingSettlement;
  if (!settlement) return false;
  pendingSettlement = null;
  hidePhaseOverlay(true);
  showSettlement(settlement);
  renderCompanyPanel();
  if (lastStats) updateHud(lastStats);
  if (settlement.quote.net >= 0) audio?.chime();
  else audio?.click();
  return true;
}

const contractBpCache = new Map<string, Blueprint>();

/** Blueprint for a contract: the single building, or a merged street of buildings placed side by side. */
function contractBlueprint(def: ContractDef): Blueprint | undefined {
  if (def.kind !== 'street' || !def.buildingIds?.length) return libraryMap.get(def.buildingId);
  const cached = contractBpCache.get(def.id);
  if (cached) return cached;
  const all = def.buildingIds
    .map((id) => libraryMap.get(id))
    .filter((b): b is Blueprint => Boolean(b && b.category === 'building'));
  if (!all.length) return undefined;
  const leadUnit = all[0].unit;
  // Keep the street on the pad: fit buildings side by side with a 2-cell pavement gap.
  const STREET_GAP = 2;
  const MAX_W = 27;
  const MAX_D = 10.8;
  const chosen: Blueprint[] = [all[0]];
  let width = all[0].size[0] * all[0].unit;
  for (const b of all.slice(1)) {
    const w = b.size[0] * b.unit;
    const d = b.size[2] * b.unit;
    if (d > MAX_D) continue;
    if (width + STREET_GAP * leadUnit + w > MAX_W) continue;
    chosen.push(b);
    width += STREET_GAP * leadUnit + w;
  }
  if (chosen.length === 1) return chosen[0];
  const cells: Blueprint['cells'] = [];
  let cursor = 0;
  let maxY = 0;
  let maxZ = 0;
  for (const b of chosen) {
    const k = Math.max(1, Math.round(b.unit / leadUnit));
    for (const c of b.cells) {
      const x = c.x * k + cursor;
      const y = c.y * k;
      const z = c.z * k;
      cells.push({ x, y, z, mat: c.mat, color: c.color });
      if (y + 1 > maxY) maxY = y + 1;
      if (z + 1 > maxZ) maxZ = z + 1;
    }
    cursor += b.size[0] * k + STREET_GAP;
  }
  const merged: Blueprint = {
    id: def.id,
    name: def.siteName,
    category: 'building',
    description: def.brief,
    unit: leadUnit,
    cells,
    size: [Math.max(1, cursor - STREET_GAP), Math.max(1, maxY), Math.max(1, maxZ)],
    target: 0.85,
    tags: ['street'],
  };
  contractBpCache.set(def.id, merged);
  return merged;
}

function startContract(id: string): boolean {
  const def = CONTRACTS.find((c) => c.id === id);
  if (!def || !game || activeContract || pendingSettlement) return false;
  const lock = jobLockReason(def);
  if (lock) {
    showToast(`${def.siteName}: ${lock}.`, 'warn');
    return false;
  }
  const booking = jobBookingCost(def);
  const bp = contractBlueprint(def);
  if (!bp || bp.category !== 'building') {
    showToast('That contract site is not in the library.', 'warn');
    return false;
  }
  startingContract = true;
  try {
    closeSettlement();
    hideCelebration();
    const fundsBefore = company.funds;
    company.funds -= booking;
    saveCompanyState();
    saveActiveContractMarker(def);
    setMode('materials', false);
    // A contract site starts with only its own buildings and objects.
    if (game.getExtraCount() > 0) game.clearExtras();
    loadMain(bp, true);
    activeContract = { def, startMs: 0, bpName: bp.name, phase: 'travel', fundsBefore };
    contractFrozenSec = null;
    contractPausedAt = null;
    contractClockOffset = 0;
    lastDebrisBucket = 0;
    game.setContractContainment(true);
    // Street contracts also put objects along the pavement.
    for (const propId of def.propIds ?? []) {
      const pbp = libraryMap.get(propId);
      if (pbp && pbp.category !== 'building') game.placeExtra(pbp);
    }
    // The pad starts empty: the crew builds the crane after the drive.
    game.setInputLocked(true);
    game.setCraneBuildStage(0);
    renderCompanyPanel();
    if (lastStats) updateHud(lastStats);
    updateContractUi();
    showPhaseOverlay('travel');
    const jc = jobCosts(def);
    const clauseNote = [
      (def.signingBonus ?? 0) > 0 ? `Signing bonus ${jobMoney(def, def.signingBonus ?? 0)} on completion.` : '',
      (def.breachPenalty ?? 0) > 0 ? `Breach penalty ${jobMoney(def, def.breachPenalty ?? 0)} if the target is missed.` : '',
    ].filter(Boolean).join(' ');
    const bookingNote = booking > 0 ? `Travel ${jobMoney(def, jc.travel)} and setup ${jobMoney(def, jc.setup)} paid.` : 'Free local starter job.';
    showToast(`Contract signed: ${def.siteName} (${OFFER_LABELS[def.offer ?? 'fair']}). ${bookingNote}${clauseNote ? ` ${clauseNote}` : ''}`, 'success');
  } catch {
    company.funds += booking;
    saveCompanyState();
    clearActiveContractMarker();
    activeContract = null;
    hidePhaseOverlay(false);
    showToast('Could not set up this site. Travel and setup fees returned.', 'warn');
    return false;
  } finally {
    startingContract = false;
  }
  audio?.build();
  return true;
}

function finishContract(reason: 'target' | 'manual'): ContractSettlement | null {
  if (!activeContract || activeContract.phase !== 'demolish') return null;
  const def = activeContract.def;
  const bpName = activeContract.bpName;
  // A pending target hit keeps the figures from the moment the target was reached.
  const grace = contractFinishPending;
  if (grace) clearPendingContractFinish();
  const elapsed = grace ? grace.elapsed : contractElapsedSec();
  const pct = clamp01(grace ? grace.percent : lastStats?.percent ?? 0);
  const containment = grace
    ? { escaped: grace.escaped, escapeDistance: grace.escapeDistance }
    : game?.getContainmentState() ?? { escaped: 0, escapeDistance: 0 };
  const escaped = containment.escaped;
  const escapeDistance = containment.escapeDistance;
  const quote = contractQuote(def, pct, elapsed, escaped, escapeDistance);
  const earlyByChoice = reason === 'manual' && !quote.reached;
  const flag: ContractSettlement['flag'] = quote.lateSec > 0 ? 'late' : earlyByChoice ? 'early' : 'complete';
  // Travel and setup were paid on booking. Set the bank to cash-before-booking + job net so the
  // change over the whole job always equals the net shown on the settlement card. Debt is allowed.
  const fundsBefore = activeContract.fundsBefore;
  company.funds = fundsBefore + quote.net;
  company.jobsDone += 1;
  if (quote.breachPenalty > 0) company.breaches = (company.breaches ?? 0) + 1;
  company.totalNet += quote.net;
  company.bestNet = Math.max(company.bestNet, quote.net);
  company.lastJob = { siteName: def.siteName, pct, net: quote.net, currency: currencyForLocation(def.location).code };
  saveCompanyState();
  clearActiveContractMarker();
  const settlement: ContractSettlement = { def, bpName, elapsed, pct, escaped, escapeDistance, quote, flag, fundsBefore, fundsAfter: company.funds };
  activeContract = null;
  contractFrozenSec = null;
  contractPausedAt = null;
  contractClockOffset = 0;
  game?.setContractContainment(false);
  if (def.propIds?.length && game?.getExtraCount()) game.clearExtras();
  document.getElementById('contractHud')?.classList.add('is-hidden');
  lastSettlement = settlement;
  pendingSettlement = settlement;
  // Show the equipment teardown before the settlement card.
  showPhaseOverlay('teardown', settlement);
  renderCompanyPanel();
  if (lastStats) updateHud(lastStats);
  audio?.click();
  return settlement;
}

function voidContract(message?: string): void {
  if (!activeContract) return;
  if (activeContract.def.propIds?.length && game?.getExtraCount()) game.clearExtras();
  activeContract = null;
  clearPendingContractFinish();
  contractFrozenSec = null;
  contractPausedAt = null;
  contractClockOffset = 0;
  clearActiveContractMarker();
  game?.setContractContainment(false);
  game?.setInputLocked(false);
  hideCraneBuild();
  game?.setCraneBuildStage(CRANE_BUILD_DONE);
  document.getElementById('contractHud')?.classList.add('is-hidden');
  hidePhaseOverlay(true);
  renderCompanyPanel();
  if (lastStats) updateHud(lastStats);
  if (message) showToast(message, 'warn');
}

function setSettlementInert(inert: boolean): void {
  els<HTMLElement>('#studio, #viewport > *:not(#settlement)').forEach((node) => {
    if (inert) node.setAttribute('inert', '');
    else node.removeAttribute('inert');
  });
}

function showSettlement(s: ContractSettlement): void {
  const owned = new Set(company.upgrades);
  const flag = el<HTMLElement>('#settleFlag');
  flag.dataset.result = s.flag;
  flag.textContent = s.flag === 'complete' ? 'CONTRACT COMPLETE' : s.flag === 'late' ? 'SETTLED LATE' : 'EARLY HANDOVER';
  el('#settleTitle').textContent = s.flag === 'complete' ? 'Job complete.' : s.flag === 'late' ? 'Late handover.' : 'Early handover.';
  const lateTxt = s.quote.lateSec > 0 ? ` Overdue by ${formatClock(s.quote.lateSec)}.` : '';
  const debrisTxt = s.escaped
    ? `${s.escaped} block${s.escaped === 1 ? '' : 's'} left the containment zone${s.escapeDistance >= 0.5 ? `, ${Math.round(s.escapeDistance)} m past the line in total` : ''}.`
    : 'All debris stayed inside the containment zone.';
  const region = REGION_MAP[s.def.region];
  const travelMode = TRAVEL_MODES[s.def.travelMode].label;
  const cur = currencyForLocation(s.def.location);
  el('#settleSub').textContent = `${s.def.client} · ${s.bpName} · ${region.name}, ${s.def.location}. ${Math.round(s.pct * 100)}% toppled in ${formatClock(s.elapsed)}.${lateTxt} ${debrisTxt}`;

  const lines: Array<[string, string, number]> = [
    ['Destruction pay', `${Math.round(s.pct * 100)}% of ${jobMoney(s.def, s.def.payout)}`, s.quote.gross],
  ];
  if (s.quote.bonus > 0) {
    lines.push(['On-time completion bonus', `${Math.round(s.def.completionBonus * 100)}% of full payout`, s.quote.bonus]);
  }
  if (s.quote.signingBonus > 0) {
    lines.push(['Signing bonus', `${OFFER_LABELS[s.def.offer ?? 'fair']} · paid on completion`, s.quote.signingBonus]);
  }
  if (s.def.travelCost > 0) {
    lines.push(['Travel', `${travelMode} · ${s.def.travelMiles.toLocaleString('en-US')} mi from Helios House HQ (charged once, on booking)`, -s.quote.travel]);
  }
  if (s.def.setupCost > 0) {
    lines.push(['Setup cost', 'Crane and site setup (charged once, on booking)', -s.quote.setup]);
  }
  if (s.def.teardownCost > 0) {
    lines.push(['Equipment teardown', 'Pack-up, crane fold and load-out', -s.quote.teardown]);
  }
  if (s.def.travelCost + s.def.setupCost + s.def.teardownCost === 0) {
    lines.push(['Travel, setup & teardown', 'Free local starter job', 0]);
  }
  lines.push(['Overheads & asset upkeep', `Office, client clause and payroll upkeep${owned.size ? ` · ${owned.size} hire${owned.size === 1 ? '' : 's'} and vehicle${owned.size === 1 ? '' : 's'}` : ''}`, -s.quote.overhead]);
  if (s.quote.breachPenalty > 0) {
    lines.push(['Breach penalty', `Target ${s.def.targetPct}% missed · ${OFFER_LABELS[s.def.offer ?? 'fair']}`, -s.quote.breachPenalty]);
  }
  lines.push(
    [
      'Crew wages',
      `${money(Math.round(s.def.crewRate * (owned.has('crew') ? 0.7 : 1)))}/s × ${formatClock(s.elapsed)}${owned.has('crew') ? ' · Second Crew' : ''}`,
      -s.quote.crew,
    ],
    [
      'Debris fines',
      `${s.escaped} block${s.escaped === 1 ? '' : 's'} × ${money(s.def.debrisFine * DEBRIS_FINE_BLOCK_MULT)} + ${money(s.def.debrisFine * DEBRIS_FINE_METRE_MULT)}/m past the line${owned.has('netting') ? ' · Safety Netting' : ''}${owned.has('cleanup') ? ' · Second Clean-up Shift' : ''}`,
      -s.quote.fines,
    ],
  );
  if (s.quote.lateFee > 0) {
    lines.push([
      'Late fee',
      `${money(Math.round(s.def.lateFee * (owned.has('foreman') ? 0.5 : 1)))}/s × ${formatClock(s.quote.lateSec)}${owned.has('foreman') ? ' · Site Foreman' : ''}`,
      -s.quote.lateFee,
    ]);
  }
  el('#settleLines').innerHTML = lines
    .map(([label, detail, value]) => `<div class="settle-line"><span>${escapeHtml(label)}<small>${escapeHtml(detail)}</small></span><b class="${value >= 0 ? 'pos' : 'neg'}">${signedMoneyIn(value, cur)}</b></div>`)
    .join('');
  const net = el('#settleNet');
  net.textContent = signedMoneyIn(s.quote.net, cur);
  net.className = s.quote.net >= 0 ? 'pos' : 'neg';
  el('#settleBefore').textContent = money(s.fundsBefore);
  const balance = el('#settleBalance');
  balance.textContent = money(s.fundsAfter);
  balance.classList.toggle('neg', s.fundsAfter < 0);
  settlementOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  settlementOpen = true;
  el('#settlement').classList.remove('is-hidden');
  setSettlementInert(true);
  el<HTMLButtonElement>('#settleNew').focus({ preventScroll: true });
}

function closeSettlement(): void {
  const wasOpen = settlementOpen;
  settlementOpen = false;
  document.getElementById('settlement')?.classList.add('is-hidden');
  if (wasOpen) {
    setSettlementInert(false);
    if (settlementOpener?.isConnected) settlementOpener.focus({ preventScroll: true });
  }
  settlementOpener = null;
}

/* ------------------------------------------------------------------ */
/* Text panel                                                          */
/* ------------------------------------------------------------------ */

function renderTextPreview(): void {
  const input = el<HTMLTextAreaElement>('#textInput');
  const clean = cleanText(input.value);
  const layout = layoutText(clean);
  const palette = TEXT_PALETTES.find((p) => p.id === selectedPalette) ?? TEXT_PALETTES[0];
  const unit = textUnitFor(layout);
  const blocks = layout.rawCells.length;
  const hasContent = blocks > 0;

  el('#charCount').textContent = `${clean.length} / ${TEXT_MAX_CHARS}`;
  el('#statBlocks').textContent = String(blocks);
  el('#statLines').textContent = String(layout.lines.length);
  el('#statHeight').textContent = hasContent ? `${(layout.rows * unit).toFixed(1)} m` : '0 m';
  el('#previewDims').textContent = hasContent ? `${layout.cols} × ${layout.rows} blocks` : 'Empty';
  el<HTMLButtonElement>('#buildTextBtn').disabled = !hasContent;

  const canvas = el<HTMLCanvasElement>('#textPreview');
  canvas.setAttribute(
    'aria-label',
    hasContent
      ? `Live preview of “${clean}”: ${layout.cols} by ${layout.rows} block area, ${blocks} blocks`
      : 'Live preview: no letters yet',
  );
  drawTextPreview(canvas, layout, palette);
}

function setPalette(id: string): void {
  const palette = TEXT_PALETTES.find((p) => p.id === id) ?? TEXT_PALETTES[0];
  selectedPalette = palette.id;
  els<HTMLButtonElement>('.swatch').forEach((btn) => {
    const on = btn.dataset.palette === palette.id;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-checked', String(on));
  });
  el('#finishName').textContent = palette.name;
  if (started) renderTextPreview();
}

function buildFromText(): void {
  const input = el<HTMLTextAreaElement>('#textInput');
  const bp = buildTextBlueprint(input.value, selectedPalette);
  if (!bp) {
    showToast('Type a word or sentence first.', 'info');
    input.focus();
    return;
  }
  loadMain(bp, false);
  switchTab('text');
  showToast(`Built “${bp.name.replace(/ \/ /g, ' ')}” from ${bp.cells.length} blocks.`, 'success');
  audio?.build();
}

/* ------------------------------------------------------------------ */
/* Main scene loading                                                  */
/* ------------------------------------------------------------------ */

function updateMissionHeader(bp: Blueprint): void {
  const daily = !!activeDaily && activeDaily.bpId === bp.id;
  const label = daily ? `Daily · ${bp.name}` : bp.name;
  el('#missionName').textContent = label;
  el('#objTitle').textContent = bp.name;
  document.title = `${label} — Helios Blocks`;
}

/** Building size for an object loaded as the main site: at least 10 m tall, up to 8× bigger, and still on the pad. */
const BIG_OBJECT_TARGET_H = 10;
const BIG_OBJECT_MIN_SCALE = 4;
const BIG_OBJECT_MAX_SCALE = 8;
const BIG_OBJECT_MAX_W = 22;
const BIG_OBJECT_MAX_D = 9.6;

/** Scaled building copy of an object blueprint, or null when the blueprint is not an object. */
function asBigBuilding(bp: Blueprint): Blueprint | null {
  if (bp.category !== 'object') return null;
  const w = bp.size[0] * bp.unit;
  const h = bp.size[1] * bp.unit;
  const d = bp.size[2] * bp.unit;
  if (!(w > 0 && h > 0 && d > 0)) return null;
  const scale = Math.min(
    Math.max(BIG_OBJECT_TARGET_H / h, BIG_OBJECT_MIN_SCALE),
    BIG_OBJECT_MAX_SCALE,
    BIG_OBJECT_MAX_W / w,
    BIG_OBJECT_MAX_D / d,
  );
  if (scale <= 1) return null;
  // Keep the original block masses so the wrecking ball breaks the big copy like a normal building.
  const densityScale = 1 / (scale * scale * scale);
  return { ...bp, id: `${bp.id}-building`, category: 'building', unit: bp.unit * scale, custom: false, densityScale };
}

/** Loads an object on the main site at building size instead of placing it as a small prop. */
function loadObjectAsBuilding(bp: Blueprint): boolean {
  const big = asBigBuilding(bp);
  if (!big) return false;
  loadMain(big);
  showToast(`${bp.name} loaded as a building: ${Math.round(big.unit / bp.unit)}× bigger, ${Math.round(big.size[1] * big.unit)} m tall.`, 'success');
  return true;
}

function loadMain(bp: Blueprint, silent = false, keepDaily = false): void {
  if (!game) return;
  if (!startingContract) {
    closeSettlement();
    if (activeContract) voidContract('Contract cancelled: the site changed. Setup fee is lost.');
  }
  if (!keepDaily) activeDaily = null;
  currentBp = bp;
  updateMissionHeader(bp);
  resetRunTimer();
  hideCelebration();
  game.loadBlueprint(bp);
  refreshXrayCounts();
  renderCategory(bp.category);
  refreshRigUi();
  refreshReplayUi();
  if (!silent) audio?.build();
  closeDrawerOnMobile();
}

type ResetOptions = {
  extras: boolean;
  home: boolean;
  library: boolean;
};

/** Quick rebuild from the celebration card: repairs the structure and keeps placed items. */
function rebuildCurrentScene(announce = true): void {
  if (!game) return;
  if (activeContract) voidContract('Contract cancelled: the site was reset. Setup fee is lost.');
  hideCelebration();
  resetRunTimer();
  game.resetScene();
  refreshRigUi();
  refreshReplayUi();
  if (announce) {
    showToast('Scene rebuilt. Fresh blocks, same target.', 'info');
    audio?.build();
  }
}

/** Applies the chosen reset options in one rebuild. */
function applyReset(options: ResetOptions): void {
  if (!game) return;
  if (activeContract) voidContract('Contract cancelled: the site was reset. Setup fee is lost.');
  closeSettlement();
  hideCelebration();
  const extrasBefore = game.getExtraCount();

  // Imported blueprints live in this browser, so only delete them when asked.
  const customBefore = customBlueprints.length;
  const deleteLibrary = options.library && customBefore > 0;
  if (deleteLibrary) {
    customBlueprints = [];
    rebuildLibrary();
    saveCustomBlueprints();
    renderAllCategories();
  }

  // Keep the current building unless "Switch to Helios Tower" is picked.
  // If the current building was imported and imports are deleted, fall back to the tower.
  const hero = libraryMap.get('helios-tower') ?? BUILTIN_BUILDINGS[0];
  const leaveRemovedCustom = deleteLibrary && !!currentBp?.custom;
  const goHome = (options.home || leaveRemovedCustom) && currentBp?.id !== hero.id;
  const target = goHome ? hero : currentBp;
  const switched = goHome && target !== currentBp;

  if (goHome) activeDaily = null;
  resetRunTimer();
  if (switched && target) {
    currentBp = target;
    updateMissionHeader(target);
    renderCategory(target.category);
  }
  game.resetSite({ clearExtras: options.extras, blueprint: target ?? undefined });
  refreshRigUi();
  refreshReplayUi();

  const parts: string[] = [switched && target ? `${target.name} loaded` : 'structure rebuilt'];
  if (options.extras && extrasBefore > 0) {
    parts.push(`${extrasBefore} placed item${extrasBefore === 1 ? '' : 's'} removed`);
  } else if (extrasBefore > 0) {
    parts.push(`${extrasBefore} placed item${extrasBefore === 1 ? '' : 's'} kept`);
  }
  if (deleteLibrary) {
    parts.push(`${customBefore} imported blueprint${customBefore === 1 ? '' : 's'} deleted`);
  }
  showToast(`Reset: ${parts.join(' · ')}.`, 'info');
  audio?.build();
}

/* ------------------------------------------------------------------ */
/* HUD                                                                 */
/* ------------------------------------------------------------------ */

function updateHud(stats: GameStats): void {
  lastStats = stats;
  const pct = clamp01(stats.percent);
  // Contract target hit: start the grace window before the teardown card opens.
  if (activeContract && activeContract.phase === 'demolish' && pct * 100 + 1e-6 >= activeContract.def.targetPct) queueContractFinish();
  // The contract target drives the ring, marker and hint, not the building default.
  const target = clamp01(activeContract ? activeContract.def.targetPct / 100 : stats.target);
  const pctRounded = Math.round(pct * 100);
  el('#objPct').textContent = String(pctRounded);
  el('#objEyebrow').textContent = activeContract ? 'CONTRACT DEMOLITION' : 'DEMOLITION PROGRESS';
  el('#objTarget').textContent = activeContract ? `Contract ${activeContract.def.targetPct}%` : `Target ${Math.round(target * 100)}%`;
  el('#objSub').textContent = `${stats.collapsed} of ${stats.total} blocks toppled`;
  const ring = el<SVGCircleElement>('#ringFill');
  ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - pct)}`;
  el<HTMLElement>('#objBarFill').style.width = `${pct * 100}%`;
  el<HTMLElement>('#objBarTarget').style.left = `${target * 100}%`;
  el('#objRing').classList.toggle('is-complete', pct >= target && pct > 0);
  el('#objHint').textContent = pct >= target
    ? activeContract
      ? contractFinishPending
        ? 'Target hit. Packing up soon.'
        : 'Target hit. Settling the contract.'
      : 'Target hit. Keep smashing.'
    : pct > 0.2
      ? activeContract
        ? 'Keep going. The clock is running.'
        : 'It is coming down. Keep going.'
      : activeContract
        ? 'Bring it down before the deadline.'
        : 'Bring it down.';
  refreshReplayUi();
  if (activeContract) updateContractUi();
}

function updateBombUi(count: number, max: number): void {
  bombsPlanted = count;
  maxBombs = max;
  el('#bombBadge').textContent = String(count);
  el('#bombBadge').classList.toggle('is-on', count > 0);
  el('#detonateCount').textContent = String(count);
  const det = el<HTMLButtonElement>('#detonateBtn');
  det.disabled = count === 0;
  el('#blastSub').textContent = count > 0 ? `${count} charge${count === 1 ? '' : 's'} planted` : `${max} charges ready`;
  updateHint();
}

const WEAPON_NAMES: Record<WeaponId, string> = { rocket: 'Rockets', grenade: 'Grenades', missile: 'Missiles' };

function updateWeaponUi(ammo: WeaponAmmo): void {
  weaponAmmo = ammo;
  (['rocket', 'grenade', 'missile'] as WeaponId[]).forEach((kind) => {
    const count = ammo[kind];
    const sub = document.getElementById(`${kind}Sub`);
    if (sub) sub.textContent = count > 0 ? `${count} left` : 'Empty';
    const btn = root!.querySelector<HTMLButtonElement>(`.tool[data-tool="${kind}"]`);
    if (btn) {
      btn.classList.toggle('is-empty', count <= 0);
      btn.title = `${WEAPON_NAMES[kind]} (${kind === 'rocket' ? 4 : kind === 'grenade' ? 5 : 6})${count > 0 ? '' : ': empty'}`;
    }
  });
  updateHint();
}

function fmtSigned(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded >= 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)}`;
}

const CAB_VIEW_LABELS: Record<CabLook, string> = {
  front: 'Front',
  hoist: 'Hoist',
  target: 'Target',
  jib: 'Jib',
  left: 'Left',
  right: 'Right',
};

function applyViewPreset(view: ViewPreset): void {
  if (view === 'cab' && craneBuildOpen) {
    showToast('Start the demolition, then use the cockpit.', 'info');
    return;
  }
  if (game) {
    const current = game.getRigState().view;
    if (current !== 'cab' && view === 'cab') viewBeforeCab = current;
  }
  game?.setView(view);
  // The cockpit has its engine controls close at hand: open the rig panel unless the screen is a short landscape phone.
  if (view === 'cab' && !rigOpen && (window.innerWidth >= 900 || window.innerHeight >= 560)) setRigOpen(true, true);
  refreshRigUi();
}

type RigState = ReturnType<Game['getRigState']>;
type CraneDir = { x: number; z: number };

/** Crane arrow-pad directions. In the cockpit the pad turns 270° so it follows the cab view. */
function craneMoveDirs(rig: RigState): Record<'left' | 'right' | 'away' | 'near', CraneDir> {
  if (rig.view === 'cab') {
    const fx = rig.side * Math.cos(rig.yaw);
    const fz = -rig.side * Math.sin(rig.yaw);
    const rx = -fz;
    const rz = fx;
    const step = rig.stepX;
    return {
      away: { x: fx * step, z: fz * step },
      near: { x: -fx * step, z: -fz * step },
      right: { x: rx * step, z: rz * step },
      left: { x: -rx * step, z: -rz * step },
    };
  }
  return {
    left: { x: -rig.stepX, z: 0 },
    right: { x: rig.stepX, z: 0 },
    away: { x: 0, z: -rig.stepZ },
    near: { x: 0, z: rig.stepZ },
  };
}

function refreshRigUi(): void {
  if (!game) return;
  const rig = game.getRigState();
  const craneDirs = craneMoveDirs(rig);
  const craneBlocked = (d: CraneDir): boolean => {
    const nx = Math.max(rig.craneMinX, Math.min(rig.craneMaxX, rig.craneX + d.x));
    const nz = Math.max(-rig.craneMaxZ, Math.min(rig.craneMaxZ, rig.craneZ + d.z));
    return Math.abs(nx - rig.craneX) < 1e-4 && Math.abs(nz - rig.craneZ) < 1e-4;
  };
  const yawLabel = `${rig.yawDeg > 0 ? 'L ' : rig.yawDeg < 0 ? 'R ' : ''}${Math.abs(rig.yawDeg)}°`;
  el('#rigRope').textContent = `${rig.rope.toFixed(1)} m`;
  el('#rigSlew').textContent = yawLabel;
  el('#rigHeight').textContent = `${rig.jibY.toFixed(1)} m`;
  el('#rigReach').textContent = `${rig.reach.toFixed(1)} m`;
  el('#rigPos').textContent = `${fmtSigned(rig.craneX)} / ${fmtSigned(rig.craneZ)} m`;
  el('#rigAngle').textContent = `${Math.round((rig.pullAngle * 180) / Math.PI)}°`;
  el('#rigState').textContent = rig.side === 1 ? 'Swings left' : 'Swings right';
  // Cab view HUD and view buttons follow the live camera preset.
  const inCab = rig.view === 'cab';
  const cabHud = el('#cabHud');
  cabHud.classList.toggle('is-on', inCab);
  if (!inCab && cabHud.contains(document.activeElement)) {
    (document.activeElement as HTMLElement | null)?.blur();
  }
  cabHud.setAttribute('aria-hidden', String(!inCab));
  el('#viewport').classList.toggle('cab-view', inCab);
  el('#cabSlew').textContent = yawLabel;
  el('#cabHeight').textContent = `${rig.jibY.toFixed(1)} m`;
  el('#cabReach').textContent = `${rig.reach.toFixed(1)} m`;
  el('#cabRope').textContent = `${rig.rope.toFixed(1)} m`;
  el('#cabAngle').textContent = `${Math.round((rig.pullAngle * 180) / Math.PI)}°`;
  el('#cabViewName').textContent = CAB_VIEW_LABELS[rig.cabView] ?? 'Front';
  els<HTMLButtonElement>('#cabHud [data-cab-view]').forEach((btn) => {
    const on = btn.dataset.cabView === rig.cabView;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  els<HTMLButtonElement>('.view-switch button').forEach((b) => {
    const on = b.dataset.view === rig.view;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  // Phone cockpit switch: enters the cockpit view and returns to the previous view.
  const cabSwitch = el<HTMLButtonElement>('#cabSwitchBtn');
  cabSwitch.classList.toggle('is-active', inCab);
  cabSwitch.setAttribute('aria-pressed', String(inCab));
  cabSwitch.title = inCab ? 'Back to the site camera' : 'Cockpit view: look out from the crane cab';
  els<HTMLButtonElement>('#rigPanel [data-rig^="side-"]').forEach((btn) => {
    const on = (btn.dataset.rig === 'side-left') === (rig.side === 1);
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const setDisabled = (key: string, off: boolean): void => {
    const btn = root!.querySelector<HTMLButtonElement>(`#rigPanel [data-rig="${key}"]`);
    if (btn) btn.disabled = off;
  };
  setDisabled('slew-left', rig.yaw >= rig.yawMax - 1e-3);
  setDisabled('slew-right', rig.yaw <= rig.yawMin + 1e-3);
  setDisabled('height-', rig.jibY <= rig.jibMin + 1e-3);
  setDisabled('height+', rig.jibY >= rig.jibMax - 1e-3);
  setDisabled('reach-', rig.reach <= rig.reachMin + 1e-3);
  setDisabled('reach+', rig.reach >= rig.reachMax - 1e-3);
  setDisabled('rope-', rig.rope <= rig.ropeMin + 1e-3);
  setDisabled('rope+', rig.rope >= rig.ropeMax - 1e-3);
  updateHint();
  setDisabled('angle-', rig.pullAngle <= rig.angleMin + 1e-3);
  setDisabled('angle+', rig.pullAngle >= rig.angleMax - 1e-3);
  setDisabled('crane-left', craneBlocked(craneDirs.left));
  setDisabled('crane-right', craneBlocked(craneDirs.right));
  setDisabled('crane-away', craneBlocked(craneDirs.away));
  setDisabled('crane-near', craneBlocked(craneDirs.near));
  const setCabDisabled = (action: string, off: boolean): void => {
    const btn = root!.querySelector<HTMLButtonElement>(`#cabHud [data-cab-action="${action}"]`);
    if (btn) btn.disabled = off;
  };
  setCabDisabled('rope-up', rig.rope <= rig.ropeMin + 1e-3);
  setCabDisabled('rope-down', rig.rope >= rig.ropeMax - 1e-3);
  setCabDisabled('reach-in', rig.reach <= rig.reachMin + 1e-3);
  setCabDisabled('reach-out', rig.reach >= rig.reachMax - 1e-3);
  refreshCabFov();
}

/** Updates the field-of-view readout and zoom buttons while looking around the cockpit. */
function refreshCabFov(): void {
  if (!game) return;
  const rig = game.getRigState();
  const fovEl = document.getElementById('cabFovVal');
  const label = `${Math.round(rig.cabFov)}°`;
  if (fovEl && fovEl.textContent !== label) fovEl.textContent = label;
  const zoomIn = root!.querySelector<HTMLButtonElement>('#cabHud [data-cab-action="fov-in"]');
  const zoomOut = root!.querySelector<HTMLButtonElement>('#cabHud [data-cab-action="fov-out"]');
  if (zoomIn) zoomIn.disabled = rig.cabFov <= rig.cabFovMin + 1e-3;
  if (zoomOut) zoomOut.disabled = rig.cabFov >= rig.cabFovMax - 1e-3;
}

function setRigOpen(open: boolean, silent = false): void {
  rigOpen = open;
  el('#rigPanel').classList.toggle('is-open', open);
  root!.classList.toggle('has-rig', open);
  const btn = el('#rigBtn');
  btn.classList.toggle('is-active', open);
  btn.setAttribute('aria-expanded', String(open));
  if (open) requestAnimationFrame(() => syncHudMenu('rig'));
  if (!silent) audio?.click();
}

function handleRigAction(action: string): void {
  if (!game) return;
  const rig = game.getRigState();
  const craneDirs = craneMoveDirs(rig);
  switch (action) {
    case 'slew-left':
      game.rotateCrane(1);
      break;
    case 'slew-right':
      game.rotateCrane(-1);
      break;
    case 'height-':
      game.adjustCraneHeight(-rig.heightStep);
      break;
    case 'height+':
      game.adjustCraneHeight(rig.heightStep);
      break;
    case 'reach-':
      game.adjustJibReach(-rig.reachStep);
      break;
    case 'reach+':
      game.adjustJibReach(rig.reachStep);
      break;
    case 'rope-':
      game.adjustRope(-rig.ropeStep);
      break;
    case 'rope+':
      game.adjustRope(rig.ropeStep);
      break;
    case 'crane-left':
      game.moveCraneBy(craneDirs.left.x, craneDirs.left.z);
      break;
    case 'crane-right':
      game.moveCraneBy(craneDirs.right.x, craneDirs.right.z);
      break;
    case 'crane-away':
      game.moveCraneBy(craneDirs.away.x, craneDirs.away.z);
      break;
    case 'crane-near':
      game.moveCraneBy(craneDirs.near.x, craneDirs.near.z);
      break;
    case 'side-left':
      game.setSwingSide(1);
      break;
    case 'side-right':
      game.setSwingSide(-1);
      break;
    case 'angle-':
      game.adjustSwingAngle(-rig.angleStep);
      break;
    case 'angle+':
      game.adjustSwingAngle(rig.angleStep);
      break;
    default:
      break;
  }
  refreshRigUi();
}

/* Press-and-hold rope and jib reach controls: hold to move the ball or the jib smoothly. */

type HoldKind = 'rope' | 'reach';
const HOLD_ACTIONS: Record<string, { dir: 1 | -1; kind: HoldKind }> = {
  'rope+': { dir: 1, kind: 'rope' },
  'rope-': { dir: -1, kind: 'rope' },
  'rope-down': { dir: 1, kind: 'rope' },
  'rope-up': { dir: -1, kind: 'rope' },
  'reach+': { dir: 1, kind: 'reach' },
  'reach-': { dir: -1, kind: 'reach' },
  'reach-out': { dir: 1, kind: 'reach' },
  'reach-in': { dir: -1, kind: 'reach' },
};
const HOLD_STEPS_PER_SEC = 4;
const HOLD_NUDGE = 0.08;

let holdKey = '';
let holdBtn: HTMLButtonElement | null = null;
let holdTimer = 0;
let holdLast = 0;

function stopHold(): void {
  if (holdTimer) window.clearInterval(holdTimer);
  holdTimer = 0;
  holdLast = 0;
  holdKey = '';
  if (holdBtn) {
    holdBtn.classList.remove('is-holding');
    holdBtn = null;
  }
}

/** Applies a rope or jib reach change in metres; positive lowers the ball or extends the jib. */
function applyHold(action: { dir: 1 | -1; kind: HoldKind }, metres: number): void {
  if (!game) return;
  if (action.kind === 'reach') game.adjustJibReach(action.dir * metres);
  else game.adjustRope(action.dir * metres);
}

function holdTick(): void {
  const action = HOLD_ACTIONS[holdKey];
  if (!action || !game) {
    stopHold();
    return;
  }
  const now = performance.now();
  const dt = holdLast ? Math.min(0.05, Math.max(0, (now - holdLast) / 1000)) : 0;
  holdLast = now;
  if (dt <= 0) return;
  const rig = game.getRigState();
  const before = action.kind === 'reach' ? rig.reach : rig.rope;
  const step = action.kind === 'reach' ? rig.reachStep : rig.ropeStep;
  applyHold(action, step * HOLD_STEPS_PER_SEC * dt);
  const next = game.getRigState();
  const after = action.kind === 'reach' ? next.reach : next.rope;
  refreshRigUi();
  // Reaching the limit ends the hold.
  if (Math.abs(after - before) < 1e-4) stopHold();
}

function startHold(btn: HTMLButtonElement, key: string): void {
  const action = HOLD_ACTIONS[key];
  if (!game || btn.disabled || !action || (holdKey === key && holdBtn === btn)) return;
  stopHold();
  audio?.unlock();
  holdKey = key;
  holdBtn = btn;
  btn.classList.add('is-holding');
  // A small first nudge so a quick tap still moves a little.
  applyHold(action, HOLD_NUDGE);
  refreshRigUi();
  holdLast = 0;
  holdTimer = window.setInterval(holdTick, 16);
}

function updateHint(): void {
  let text = '';
  if (detonating) {
    text = 'Charges are going off! Stand back.';
  } else if (currentTool === 'wreck' && game?.getRigState().view === 'cab') {
    text = 'You are in the cab. Slew, raise or lower, and adjust the rope from the Rig panel.';
  } else if (currentTool === 'wreck') {
    text = 'Drag the ball back, then let go. Drag placed objects to move them. Glue holds every block until an impact breaks it.';
  } else if (currentTool === 'blast') {
    text =
      bombsPlanted > 0
        ? 'Charges are planted. Click to add more, then press Detonate.'
        : 'Click any block to plant a charge. Plant several for a chain blast.';
  } else if (isWeaponTool(currentTool)) {
    if (weaponAmmo[currentTool] <= 0) {
      text = `${WEAPON_NAMES[currentTool]} empty. Rebuild the scene to reload.`;
    } else if (currentTool === 'rocket') {
      text = 'Click a block or the ground to fire a rocket. Medium blast, limited ammo.';
    } else if (currentTool === 'grenade') {
      text = 'Click to throw a grenade. It arcs through the air, then makes a small blast.';
    } else {
      text = 'Click to call in a missile strike. Heavy damage at the impact point, only two per run.';
    }
  } else {
    text = 'Drag to orbit the camera, or drag a placed object to move it. Scroll to zoom. Keys 1 to 6 switch tools.';
  }
  const hint = el('#hintText');
  hint.textContent = text;
  const hintBar = el<HTMLElement>('#hintBar');
  hintBar.classList.remove('swap');
  // Retrigger the little swap animation.
  void hintBar.offsetWidth;
  hintBar.classList.add('swap');
}

function selectTool(tool: Tool, silent = false): void {
  currentTool = tool;
  game?.setTool(tool);
  els<HTMLButtonElement>('.tool').forEach((btn) => {
    const on = btn.dataset.tool === tool;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  el('#swingBtn').classList.toggle('is-suggested', tool === 'wreck');
  el('#detonateBtn').classList.toggle('is-suggested', tool === 'blast' && bombsPlanted > 0);
  updateHint();
  if (!silent) audio?.click();
}

/** After placing an object or vehicle, switch to Wrecking ball so it can be dragged straight away. */
function finishPlacingExtra(): void {
  // Leave the cockpit first so the site view and the drag hint are shown.
  if (game?.getRigState().view === 'cab') applyViewPreset('hero');
  selectTool('wreck', true);
}

function triggerSwing(): void {
  if (!game) return;
  audio?.unlock();
  game.swingBall();
  if (currentTool !== 'wreck') selectTool('wreck', true);
  const swingBtn = el<HTMLElement>('#swingBtn');
  swingBtn.classList.remove('pulse');
  void swingBtn.offsetWidth;
  swingBtn.classList.add('pulse');
}

function resetDetonationState(): void {
  window.clearTimeout(detonateTimer);
  detonateTimer = 0;
  detonating = false;
}

function resetRunTimer(): void {
  clearPendingCelebration();
  resetDetonationState();
  runFrozenSec = null;
  runSettled = false;
  settledScore = null;
  lastStats = null;
  goalsSignature = '';
  runStartUi = performance.now();
  updateTimerUi();
}

function triggerDetonate(): void {
  if (!game) return;
  audio?.unlock();
  if (game.detonate()) {
    detonating = true;
    updateHint();
    window.clearTimeout(detonateTimer);
    detonateTimer = window.setTimeout(() => {
      detonating = false;
      updateHint();
    }, 1500);
  }
}

function triggerPrimary(): void {
  if (bombsPlanted > 0) triggerDetonate();
  else triggerSwing();
}

/* ------------------------------------------------------------------ */
/* Toast, modal, celebration                                           */
/* ------------------------------------------------------------------ */

function showToast(message: string, kind: 'info' | 'success' | 'warn' = 'info'): void {
  const stack = el('#toastStack');
  const toast = document.createElement('div');
  toast.className = `toast toast-${kind}`;
  toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(toast);
  while (stack.children.length > 3) stack.firstElementChild?.remove();
  window.setTimeout(() => {
    toast.classList.add('is-out');
    window.setTimeout(() => toast.remove(), 340);
  }, 3300);
}

function modalHelpHtml(): string {
  const modeNames = BUILD_MODES.map((m) => `<b>${escapeHtml(m.name)}</b>`);
  const modeList = modeNames.length > 1 ? `${modeNames.slice(0, -1).join(', ')} and ${modeNames[modeNames.length - 1]}` : (modeNames[0] ?? '');
  return `
    <button class="modal-close" type="button" data-close aria-label="Close">${ICONS.close}</button>
    <div class="eyebrow">FIELD MANUAL</div>
    <h2 class="modal-title">How to wreck the lot.</h2>
    <div class="help-grid">
      <div class="help-item">
        <span class="help-num">01</span>
        <div><h4>Wrecking ball</h4><p>Pick <b>Wrecking Ball</b>. Drag the ball back and let go, or press <b>Swing ball</b>. Press <kbd>1</kbd> to select the tool. Breakable adhesive holds every block in place; only what the ball, flying debris or a blast hits breaks free.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">02</span>
        <div><h4>Crane rig</h4><p>Open <b>Rig</b> to slew the crane <b>left</b> or <b>right</b>, <b>raise</b> or <b>lower</b> it, lengthen or shorten the rope, move the base, flip the swing between <b>Left</b> and <b>Right</b>, and change the pull angle. Pick <b>Cockpit</b> in the view buttons to sit in the engineer's seat. In the cockpit, drag to look around and scroll or pinch to zoom. Use <b>Rope −</b> and <b>Rope +</b> in the cockpit bar to raise or lower the ball. In the cockpit, the crane arrow pad follows the cab view, so up moves forward, down moves back, and left and right match the screen.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">03</span>
        <div><h4>Explosives and weapons</h4><p>Pick <b>Explosives</b> <kbd>2</kbd>, then click blocks to plant charges. Press <b>Detonate</b> or <kbd>Space</kbd> to set them off in a chain. For tall or sturdy buildings, switch to <b>Rockets</b> <kbd>4</kbd>, <b>Grenades</b> <kbd>5</kbd> or <b>Missiles</b> <kbd>6</kbd> and click a block or the ground to fire. Grenades make a small blast, rockets make a medium blast, and missiles hit hardest at the impact point. Each weapon has limited ammo. Tall buildings shrink the crane and city backdrop, so use bigger tools when the ball cannot reach.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">04</span>
        <div><h4>Camera</h4><p>Drag empty space to orbit. Right-drag always orbits. Scroll to zoom, or pinch with two fingers on a touch screen. Use the view buttons, or press <kbd>V</kbd>, to cycle camera views.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">05</span>
        <div><h4>Materials and X-ray</h4><p>Open <b>Modes</b> to switch every block between ${modeList}. <b>Real Materials</b> gives each blueprint material its own shape and physics: steel becomes an open frame, glass becomes a thin pane, timber becomes planks and brick becomes brickwork. <b>Bricks</b>, <b>Cardboard</b> and <b>Glass</b> make the whole building one material. Press <kbd>X</kbd> or the eye button to turn on <b>X-ray</b>: cyan shows the steel frame through walls, so you can pick your hit points.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">06</span>
        <div><h4>Build the target</h4><p>Use <b>Type</b> to turn a sentence into block letters. Use <b>Buildings</b>, <b>Objects</b> and <b>Vehicles</b> to load source blueprints or place them on site. <b>Reset</b> rebuilds the current structure and lets you choose what else to clear.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">07</span>
        <div><h4>Win the contract</h4><p>Topple enough blocks to reach the target. Beat the silver time for a silver medal, or the gold time for gold. Each percent toppled adds to your score, and finishing before the silver time adds a time bonus. Your best score is saved for each building and mode. Press <b>Daily</b> in the progress card for a new challenge each day. Open <b>Modes</b> to run a <b>Destruction Company</b>. The <b>Destruction Company HQ</b> hub shows your yard as it grows with each rank: depot bays, lorries, crew and cranes. The <b>Career Path</b> starts at New Start-up and grows to City Legend. Each profession level opens more complex jobs across the County, UK, Europe and the World. Use the <b>jobs map</b> to pick a region and see its jobs. Company funds are in pounds (£). Jobs in other countries also show the local currency in brackets, such as $ in the USA or ¥ in Japan. Every job has four phases: travel (road, rail, boat or air), site setup, demolition and equipment teardown. Travel and setup fees are paid on booking. Teardown, crew wages, debris fines and late fees come out at settlement. Stray debris or late handover cuts the profit. Hire crew and kit with company funds to cut wages, fines and late fees.</p></div>
      </div>
      <div class="help-item">
        <span class="help-num">08</span>
        <div><h4>Keys</h4><p><kbd>1</kbd> ball · <kbd>2</kbd> explosives · <kbd>3</kbd> orbit · <kbd>4</kbd> rockets · <kbd>5</kbd> grenades · <kbd>6</kbd> missiles · <kbd>V</kbd> camera view · <kbd>M</kbd> block mode · <kbd>X</kbd> X-ray · <kbd>Space</kbd> swing or detonate · <kbd>R</kbd> reset options · <kbd>Esc</kbd> close.</p></div>
      </div>
    </div>
    <div class="modal-actions"><button class="primary-btn compact" type="button" data-close>${ICONS.check}<span>Got it</span></button></div>`;
}

function modalFormatHtml(): string {
  const template = JSON.stringify(blueprintTemplate(), null, 2);
  return `
    <button class="modal-close" type="button" data-close aria-label="Close">${ICONS.close}</button>
    <div class="eyebrow">BLUEPRINT FORMAT</div>
    <h2 class="modal-title">Bring your own blocks.</h2>
    <p class="modal-lead">A blueprint is a JSON file with a name, a category and a list of blocks. Each block has a grid position, a material and a hex colour. Imported blueprints are saved in this browser.</p>
    <div class="format-points">
      <span><b>category</b> building · object · vehicle</span>
      <span><b>unit</b> block size in metres, 0.3 to 1.25</span>
      <span><b>mat</b> concrete · brick · glass · steel · wood · paint · roof · dark · rubber</span>
      <span><b>limit</b> 900 blocks, up to 64 cells on each axis</span>
    </div>
    <pre class="code-block" tabindex="0">${escapeHtml(template)}</pre>
    <div class="modal-actions">
      <button class="primary-btn compact" type="button" id="downloadTemplate">${ICONS.download}<span>Download starter .json</span></button>
      <button class="ghost-btn light" type="button" data-close>Close</button>
    </div>`;
}

function resetModalHtml(): string {
  const extras = game?.getExtraCount() ?? 0;
  const custom = customBlueprints.length;
  const hero = libraryMap.get('helios-tower') ?? BUILTIN_BUILDINGS[0];
  const onHero = currentBp?.id === hero.id;
  const curName = currentBp?.name ?? 'Current structure';
  return `
    <button class="modal-close" type="button" data-close aria-label="Close">${ICONS.close}</button>
    <div class="eyebrow">RESET OPTIONS</div>
    <h2 class="modal-title">Choose what to reset.</h2>
    <p class="modal-lead">The current structure is always rebuilt with every block back in place. Pick what else should be cleared.</p>
    <div class="reset-list">
      <div class="reset-row is-fixed">
        <span class="reset-check" aria-hidden="true">${ICONS.check}</span>
        <div><b>Rebuild “${escapeHtml(curName)}”</b><small>Repairs all damage and resets the crane rig.</small></div>
        <span class="reset-tag">Always</span>
      </div>
      <label class="reset-row${extras ? '' : ' is-disabled'}">
        <input type="checkbox" id="resetExtras" ${extras ? 'checked' : 'disabled'}>
        <div><b>Remove placed objects and vehicles</b><small>${extras ? `${extras} placed item${extras === 1 ? '' : 's'} on the site will be removed.` : 'No placed objects or vehicles on the site.'}</small></div>
        <span class="reset-count">${extras}</span>
      </label>
      <label class="reset-row${onHero ? ' is-disabled' : ''}">
        <input type="checkbox" id="resetHome" ${onHero ? 'disabled' : ''}>
        <div><b>Switch to ${escapeHtml(hero.name)}</b><small>${onHero ? 'This building is already on the site.' : 'Load the default tower instead of the current building.'}</small></div>
        <span class="reset-count">${onHero ? 'On site' : 'Optional'}</span>
      </label>
      <label class="reset-row${custom ? '' : ' is-disabled'}">
        <input type="checkbox" id="resetLibrary" ${custom ? '' : 'disabled'}>
        <div><b>Delete imported blueprints</b><small>${custom ? `${custom} imported blueprint${custom === 1 ? '' : 's'} will be removed from this browser. This cannot be undone.` : 'No imported blueprints are saved in this browser.'}</small></div>
        <span class="reset-count">${custom}</span>
      </label>
    </div>
    <div class="modal-actions">
      <button class="ghost-btn light" type="button" data-close>Cancel</button>
      <button class="primary-btn compact" type="button" id="resetApply">${ICONS.reset}<span>Reset selected</span></button>
    </div>`;
}

function setBackgroundInert(inert: boolean): void {
  els<HTMLElement>('#studio, #viewport > *:not(#modal)').forEach((node) => {
    if (inert) node.setAttribute('inert', '');
    else node.removeAttribute('inert');
  });
}

function openModal(mode: 'help' | 'format' | 'reset'): void {
  modalOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalMode = mode;
  const modal = el('#modal');
  el('#modalCard').innerHTML =
    mode === 'help' ? modalHelpHtml() : mode === 'format' ? modalFormatHtml() : resetModalHtml();
  modal.classList.remove('is-hidden');
  setBackgroundInert(true);
  const closeBtn = el<HTMLButtonElement>('#modalCard .modal-close');
  closeBtn.focus();
  if (mode === 'reset') audio?.click();
}

function closeModal(): void {
  const wasOpen = modalMode !== null;
  modalMode = null;
  el('#modal').classList.add('is-hidden');
  setBackgroundInert(false);
  if (wasOpen && modalOpener?.isConnected) modalOpener.focus({ preventScroll: true });
  modalOpener = null;
}

function downloadTemplate(): void {
  const blob = new Blob([JSON.stringify(blueprintTemplate(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'helios-blueprint-template.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  showToast('Starter blueprint downloaded. Edit it and import it back.', 'success');
  audio?.click();
}

function removeConfetti(): void {
  el('#confettiHost').innerHTML = '';
}

function spawnConfetti(): void {
  const host = el('#confettiHost');
  host.innerHTML = '';
  const colors = ['#ffb347', '#f3972e', '#58c7af', '#efe4cb', '#e66d82', '#5b9fe3', '#f4d06f'];
  const count = 90;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('i');
    const left = 4 + Math.random() * 92;
    const size = 6 + Math.random() * 6;
    piece.style.left = `${left}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = `${size}px`;
    piece.style.height = `${size * (0.5 + Math.random() * 1.3)}px`;
    piece.style.animationDelay = `${Math.random() * 0.65}s`;
    piece.style.animationDuration = `${2.3 + Math.random() * 1.9}s`;
    piece.style.setProperty('--spin', `${(Math.random() * 2 - 1) * 900}deg`);
    piece.style.setProperty('--drift', `${(Math.random() * 2 - 1) * 140}px`);
    if (Math.random() > 0.55) piece.style.borderRadius = '50%';
    host.appendChild(piece);
  }
  window.setTimeout(() => {
    if (host.childElementCount) host.innerHTML = '';
  }, 5200);
}

function hideCelebration(): void {
  el('#celebration').classList.add('is-hidden');
  removeConfetti();
  clearPendingCelebration();
}

function hideMissionPill(): void {
  document.getElementById('missionPill')?.classList.add('is-hidden');
  syncHudStack();
}

function clearPendingCelebration(): void {
  if (celebrateTimer) {
    window.clearTimeout(celebrateTimer);
    celebrateTimer = 0;
  }
  celebratePending = null;
  if (!contractFinishPending) hideMissionPill();
}

function clearPendingContractFinish(): void {
  if (contractFinishTimer) {
    window.clearTimeout(contractFinishTimer);
    contractFinishTimer = 0;
  }
  contractFinishPending = null;
  if (!celebratePending) hideMissionPill();
}

function updateMissionPill(): void {
  const pending = contractFinishPending ?? celebratePending;
  if (!pending) return;
  const n = pending.swingsLeft;
  const text = n > 0 ? `${n} more swing${n === 1 ? '' : 's'} · click for results` : 'Results in a moment · click to open';
  const node = document.getElementById('missionPillText');
  if (node) node.textContent = text;
  const label = document.getElementById('missionPillLabel');
  if (label) label.textContent = contractFinishPending ? 'TARGET HIT' : 'MISSION COMPLETE';
  syncHudStack();
}

function armContractFinishTimer(ms: number): void {
  if (contractFinishTimer) window.clearTimeout(contractFinishTimer);
  contractFinishTimer = window.setTimeout(() => {
    contractFinishTimer = 0;
    openPendingContractFinish();
  }, ms);
}

/** Contract target hit: hold the teardown card back so the collapse can finish and the player gets a couple more swings. */
function queueContractFinish(): void {
  if (!activeContract || activeContract.phase !== 'demolish' || contractFinishPending) return;
  const percent = clamp01(lastStats?.percent ?? 0);
  const elapsed = contractElapsedSec();
  const containment = game?.getContainmentState() ?? { escaped: 0, escapeDistance: 0 };
  contractFinishPending = { percent, elapsed, escaped: containment.escaped, escapeDistance: containment.escapeDistance, swingsLeft: CELEBRATE_GRACE_SWINGS };
  // Stop the job clock and lock the payout at the moment the target was hit.
  contractFrozenSec = elapsed;
  contractPausedAt = null;
  document.getElementById('missionPill')?.classList.remove('is-hidden');
  updateMissionPill();
  armContractFinishTimer(CELEBRATE_IDLE_MS);
  updateContractUi();
}

function openPendingContractFinish(): void {
  if (!contractFinishPending) return;
  // The home page pauses the yard; the teardown card waits until the player is back.
  if (homeOpen) return;
  finishContract('target');
}

/** True when the layout is a portrait phone. */
function isPortraitPhone(): boolean {
  return window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
}

/**
 * Keeps the portrait HUD stack in order: progress card, mission pill, rig panel, tool dock.
 * The card and pill can grow with longer or larger text, so JS writes their measured
 * positions into CSS variables that the portrait rules read.
 */
function syncHudStack(): void {
  const viewport = document.getElementById('viewport');
  if (!viewport) return;
  if (!isPortraitPhone()) {
    viewport.style.removeProperty('--hud-card-bottom');
    viewport.style.removeProperty('--hud-rig-top');
    document.getElementById('rigPanel')?.classList.remove('is-squeezed');
    return;
  }
  const objective = document.getElementById('objective');
  let cardBottom = 0;
  if (objective && objective.offsetParent !== null && objective.offsetHeight > 0) {
    // Use layout offsets so the entrance animation does not change the measured box.
    cardBottom = objective.offsetTop + objective.offsetHeight;
    viewport.style.setProperty('--hud-card-bottom', `${cardBottom}px`);
  } else {
    viewport.style.removeProperty('--hud-card-bottom');
  }
  let rigTop = cardBottom > 0 ? cardBottom + 8 : 0;
  const pill = document.getElementById('missionPill');
  if (pill && !pill.classList.contains('is-hidden') && pill.offsetHeight > 0) {
    rigTop = Math.max(rigTop, pill.offsetTop + pill.offsetHeight + 8);
  }
  if (rigTop > 0) viewport.style.setProperty('--hud-rig-top', `${rigTop}px`);
  else viewport.style.removeProperty('--hud-rig-top');
  // With very large text on a short screen the open rig panel has no room below the pill.
  const rig = document.getElementById('rigPanel');
  if (rig) {
    const bottom = parseFloat(getComputedStyle(rig).bottom) || 0;
    const room = rigTop > 0 ? viewport.clientHeight - bottom - rigTop : Number.POSITIVE_INFINITY;
    rig.classList.toggle('is-squeezed', rig.classList.contains('is-open') && room < 24);
  }
}

/** Re-measures the portrait HUD stack on resize, text-size changes and HUD updates. */
function bindHudStack(): void {
  window.addEventListener('resize', syncHudStack);
  if (typeof ResizeObserver === 'undefined') return;
  const observer = new ResizeObserver(() => syncHudStack());
  const objective = document.getElementById('objective');
  const pill = document.getElementById('missionPill');
  if (objective) observer.observe(objective);
  if (pill) observer.observe(pill);
  syncHudStack();
}

function armCelebrateTimer(ms: number): void {
  if (celebrateTimer) window.clearTimeout(celebrateTimer);
  celebrateTimer = window.setTimeout(() => {
    celebrateTimer = 0;
    openPendingCelebration();
  }, ms);
}

/** Target hit: hold the large banner back so the player can watch the collapse and take a couple more swings. */
function queueCelebration(result: { percent: number; timeSec: number }): void {
  if (!currentBp || homeOpen || activeContract || settlementOpen || pendingSettlement) return;
  clearPendingCelebration();
  celebratePending = { percent: result.percent, timeSec: result.timeSec, swingsLeft: CELEBRATE_GRACE_SWINGS };
  document.getElementById('missionPill')?.classList.remove('is-hidden');
  updateMissionPill();
  armCelebrateTimer(CELEBRATE_IDLE_MS);
}

/** Each new swing after the target hit counts down; the banner opens a few seconds after the last allowed swing. */
function noteCelebrationSwing(): void {
  if (contractFinishPending) {
    const contractPending = contractFinishPending;
    if (contractPending.swingsLeft <= 0) return;
    contractPending.swingsLeft -= 1;
    updateMissionPill();
    armContractFinishTimer(contractPending.swingsLeft > 0 ? CELEBRATE_IDLE_MS : CELEBRATE_LAST_SWING_MS);
    return;
  }
  const pending = celebratePending;
  if (!pending || pending.swingsLeft <= 0) return;
  pending.swingsLeft -= 1;
  updateMissionPill();
  armCelebrateTimer(pending.swingsLeft > 0 ? CELEBRATE_IDLE_MS : CELEBRATE_LAST_SWING_MS);
}

function openPendingCelebration(): void {
  const pending = celebratePending;
  if (!pending || !currentBp) {
    clearPendingCelebration();
    return;
  }
  if (homeOpen || activeContract || settlementOpen || pendingSettlement) {
    clearPendingCelebration();
    return;
  }
  const percent = clamp01(lastStats?.percent ?? pending.percent);
  const elapsed = Math.max(pending.timeSec, (performance.now() - runStartUi) / 1000);
  clearPendingCelebration();
  showCelebration({ percent, timeSec: elapsed });
}

function showCelebration(result: { percent: number; timeSec: number }): void {
  clearPendingCelebration();
  if (!currentBp) return;
  // Contracts show their own settlement card instead of the medal celebration.
  if (activeContract || settlementOpen) return;
  runFrozenSec = result.timeSec;
  runSettled = true;

  const par = parTimeFor(currentBp);
  const gold = goldTimeFor(par);
  const medal = medalFor(result.timeSec, par);
  const target = clamp01(lastStats?.target ?? defaultTargetFor(currentBp));
  const score = scoreFor(result.percent, result.timeSec, par);
  const key = bestKey(currentBp, target);
  const dailyDate = activeDaily && activeDaily.bpId === currentBp.id ? activeDaily.date : null;
  const store = dailyDate ? replayStore.daily : replayStore.bests;
  const storeKey = dailyDate ?? key;
  const prev = store[storeKey];
  const newBest = !prev || score > prev.score || (score === prev.score && result.timeSec < prev.timeSec);
  if (newBest) {
    store[storeKey] = { score, timeSec: result.timeSec, percent: result.percent, medal };
    saveReplayStore();
  }
  settledScore = score;

  const flag = el<HTMLElement>('#celebrateFlag');
  flag.textContent = dailyDate ? `${medal.toUpperCase()} MEDAL · DAILY` : `${medal.toUpperCase()} MEDAL`;
  flag.dataset.medal = medal;
  el('#celebrateTitle').textContent = `${currentBp.name} is down.`;
  el('#celebrateScore').textContent = formatScore(score);
  el('#celebrateBest').textContent = formatScore(store[storeKey]?.score ?? score);
  el('#celebrateTime').textContent = formatTime(result.timeSec);
  el('#celebrateBestLabel').textContent = newBest ? 'NEW BEST' : 'BEST';
  let line = `${Math.round(result.percent * 100)}% toppled in ${formatTime(result.timeSec)}. `;
  if (medal === 'gold') line += 'Gold medal time!';
  else if (medal === 'silver') line += `Silver medal. Beat ${formatTime(gold)} for gold.`;
  else line += `Bronze medal. Beat ${formatTime(par)} for silver.`;
  if (newBest) line += dailyDate ? ' New daily best.' : ' New best score.';
  el('#celebrateText').textContent = line;
  updateTimerUi();
  el('#celebration').classList.remove('is-hidden');
  spawnConfetti();
  audio?.chime();
}

/* ------------------------------------------------------------------ */
/* Tabs, drawers, sound                                                */
/* ------------------------------------------------------------------ */

function switchTab(tab: TabId): void {
  activeTab = tab;
  els<HTMLButtonElement>('.tab').forEach((btn) => {
    const on = btn.dataset.tab === tab;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
  });
  els<HTMLElement>('.panel').forEach((panel) => {
    panel.classList.toggle('is-hidden', panel.dataset.panel !== tab);
  });
  if (tab === 'text') {
    requestAnimationFrame(() => renderTextPreview());
  } else {
    const cat = tab;
    requestAnimationFrame(() => drawCategoryThumbs(cat));
  }
}

function openDrawer(): void {
  el('#studio').classList.add('is-open');
  el('#drawerScrim').classList.add('is-open');
  const toggle = el<HTMLButtonElement>('#studioToggle');
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Close blueprint studio');
  if (window.innerWidth < 1080) {
    requestAnimationFrame(() => root?.querySelector<HTMLButtonElement>('.tab.is-active')?.focus({ preventScroll: true }));
  }
}

function closeDrawer(): void {
  const studio = el('#studio');
  studio.classList.remove('is-open');
  el('#drawerScrim').classList.remove('is-open');
  const toggle = el<HTMLButtonElement>('#studioToggle');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open blueprint studio');
  if (window.innerWidth < 1080) {
    const active = document.activeElement;
    if (!active || active === document.body || studio.contains(active)) toggle.focus({ preventScroll: true });
  }
}

function closeDrawerOnMobile(): void {
  if (window.innerWidth < 1080) closeDrawer();
}

function loadSoundPref(): void {
  try {
    const saved = window.localStorage.getItem(SOUND_KEY);
    if (saved === '1' || saved === '0') soundOn = saved === '1';
  } catch {
    /* Storage can be blocked in private windows; use the default. */
  }
}

function saveSoundPref(): void {
  try {
    window.localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
  } catch {
    /* Storage can be blocked in private windows; the session still works. */
  }
}

function updateSoundUi(): void {
  const btn = el<HTMLButtonElement>('#soundBtn');
  btn.innerHTML = soundOn ? ICONS.soundOn : ICONS.soundOff;
  btn.classList.toggle('is-off', !soundOn);
  btn.title = soundOn ? 'Sound on' : 'Sound off';
  btn.setAttribute('aria-label', 'Sound');
  btn.setAttribute('aria-pressed', String(soundOn));
}

function updateTimerUi(): void {
  const elapsed = currentBp ? (runFrozenSec ?? (performance.now() - runStartUi) / 1000) : 0;
  el('#objTime').textContent = formatTime(elapsed);
  refreshReplayUi();
  updateContractUi();
}

/* ------------------------------------------------------------------ */
/* Event wiring                                                        */
/* ------------------------------------------------------------------ */

function bindStaticUi(): void {
  // Tabs.
  els<HTMLButtonElement>('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio?.unlock();
      audio?.click();
      switchTab((btn.dataset.tab ?? 'text') as TabId);
    });
  });
  el<HTMLElement>('.studio-tabs').addEventListener('keydown', (e) => {
    const current = (e.target as Element | null)?.closest<HTMLButtonElement>('.tab');
    if (!current) return;
    const tabs = els<HTMLButtonElement>('.tab');
    let index = tabs.indexOf(current);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') index = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') index = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') index = 0;
    else if (e.key === 'End') index = tabs.length - 1;
    else return;
    e.preventDefault();
    const next = tabs[index];
    switchTab((next.dataset.tab ?? 'text') as TabId);
    next.focus();
  });

  // Swatches.
  els<HTMLButtonElement>('.swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio?.unlock();
      audio?.click();
      setPalette(btn.dataset.palette ?? 'ivory');
    });
  });

  // Block modes.
  el('#modeChip').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    openModesPanel();
  });
  el('#modesGrid').addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-mode]');
    if (!btn || btn.disabled) return;
    audio?.unlock();
    setMode(btn.dataset.mode as ModeId);
    closeDrawerOnMobile();
  });

  // Destruction Company HQ and contracts.
  el('#companyPanel').addEventListener('click', (e) => {
    const clickTarget = e.target as Element;
    const regionBtn = clickTarget.closest<HTMLElement>('[data-hub-region]');
    if (regionBtn) {
      audio?.unlock();
      audio?.click();
      changeHubRegion(regionBtn.dataset.hubRegion as RegionId);
      return;
    }
    if (clickTarget.closest('[data-hub-clear]')) {
      audio?.unlock();
      audio?.click();
      clearHubSearch(clickTarget.closest<HTMLElement>('[data-hub-root]'));
      return;
    }
    if (clickTarget.closest('[data-hub-reset]')) {
      audio?.unlock();
      audio?.click();
      resetHubFilters();
      return;
    }
    if (clickTarget.closest('[data-hub-more]')) {
      audio?.unlock();
      audio?.click();
      showMoreHubJobs();
      return;
    }
    const hubJobBtn = clickTarget.closest<HTMLButtonElement>('[data-hub-job]');
    if (hubJobBtn) {
      if (hubJobBtn.disabled) return;
      audio?.unlock();
      audio?.click();
      startHubJob(hubJobBtn.dataset.hubJob ?? '');
      return;
    }
    const btn = clickTarget.closest<HTMLButtonElement>('[data-contract]');
    if (!btn || btn.disabled) return;
    audio?.unlock();
    const action = btn.dataset.contract;
    if (action === 'start') {
      audio?.click();
      startContract(btn.dataset.contractId ?? '');
    } else if (action === 'finish') {
      audio?.click();
      finishContract('manual');
    } else if (action === 'cancel') {
      audio?.click();
      voidContract('Contract cancelled. Travel and setup fees are lost.');
    } else if (action === 'upgrade') {
      audio?.click();
      buyUpgrade(btn.dataset.upgradeId ?? '');
    }
  });
  el('#companyPanel').addEventListener('input', (e) => {
    onHubToolInput(e.target);
  });
  el('#companyPanel').addEventListener('change', (e) => {
    onHubToolChange(e.target);
  });
  el('#companyPanel').addEventListener('keydown', (e) => {
    onHubToolKey(e as KeyboardEvent);
  });
  el('#chudSettle').addEventListener('click', () => {
    if (!activeContract || activeContract.phase !== 'demolish') return;
    audio?.unlock();
    audio?.click();
    finishContract('manual');
  });
  el('#phaseNext').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    advancePhase();
  });
  el('#settleNew').addEventListener('click', () => {
    audio?.click();
    closeSettlement();
    openCompanyBoard();
  });
  el('#settleClose').addEventListener('click', () => {
    audio?.click();
    closeSettlement();
  });
  el('#xrayBtn').addEventListener('click', () => {
    audio?.unlock();
    toggleXray();
  });

  // Text input.
  const input = el<HTMLTextAreaElement>('#textInput');
  input.addEventListener('input', () => {
    // Keep typed characters within the documented alphabet immediately.
    const cleaned = cleanText(input.value.replace(/\n/g, ' '));
    if (cleaned !== input.value.toUpperCase().replace(/\s+/g, ' ')) {
      input.value = cleaned;
    }
    renderTextPreview();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      buildFromText();
    }
  });
  el('#buildTextBtn').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    buildFromText();
  });

  // Blueprint search.
  el('#studioBody').addEventListener('input', (e) => {
    const input = (e.target as Element).closest<HTMLInputElement>('[data-search]');
    if (!input) return;
    const category = input.dataset.search as Category;
    if (!(category in libraryQuery)) return;
    libraryQuery[category] = input.value;
    renderCategory(category);
  });

  // Blueprint cards (event delegation).
  el('#studioBody').addEventListener('click', (e) => {
    const target = e.target as Element;
    const chip = target.closest<HTMLElement>('[data-tag-cat]');
    if (chip) {
      const category = chip.dataset.tagCat as Category;
      if (!(category in libraryTag)) return;
      libraryTag[category] = chip.dataset.tag ?? '';
      audio?.click();
      renderCategory(category);
      return;
    }
    const del = target.closest<HTMLElement>('[data-delete]');
    if (del) {
      e.stopPropagation();
      const bp = libraryMap.get(del.dataset.delete ?? '');
      if (!bp) return;
      customBlueprints = customBlueprints.filter((item) => item.id !== bp.id);
      rebuildLibrary();
      saveCustomBlueprints();
      renderCategory(bp.category);
      showToast(`Removed “${bp.name}” from your library.`, 'info');
      audio?.click();
      return;
    }
    const bigUse = target.closest<HTMLElement>('[data-use-building]');
    if (bigUse) {
      const bp = libraryMap.get(bigUse.dataset.useBuilding ?? '');
      if (!bp || !game) return;
      audio?.unlock();
      audio?.click();
      loadObjectAsBuilding(bp);
      return;
    }
    const use = target.closest<HTMLElement>('[data-use]');
    if (!use) return;
    const bp = libraryMap.get(use.dataset.use ?? '');
    if (!bp || !game) return;
    audio?.unlock();
    audio?.click();
    if (bp.category === 'building') {
      loadMain(bp);
    } else if (game.placeExtra(bp)) {
      finishPlacingExtra();
      renderCategory(bp.category);
      closeDrawerOnMobile();
    }
  });

  // Import / format / help.
  const fileInput = el<HTMLInputElement>('#fileInput');
  el('#importBtn').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    fileInput.click();
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > 2_500_000) {
      showToast('That file is too large. Blueprint files must be under 2.5 MB.', 'warn');
      return;
    }
    try {
      const text = await file.text();
      const raw: unknown = JSON.parse(text);
      const bp = blueprintFromJSON(raw, customBlueprints.length);
      customBlueprints.push(bp);
      rebuildLibrary();
      saveCustomBlueprints();
      renderCategory(bp.category);
      switchTab(bp.category);
      showToast(`Imported “${bp.name}” with ${bp.cells.length} blocks.`, 'success');
      audio?.build();
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'The file is not valid JSON.';
      showToast(`Import failed: ${reason}`, 'warn');
    }
  });
  el('#formatBtn').addEventListener('click', () => {
    audio?.click();
    openModal('format');
  });
  el('#helpBtn').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    openModal('help');
  });

  // Modal delegated clicks.
  const modal = el<HTMLElement>('#modal');
  modal.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (target === modal) {
      closeModal();
      return;
    }
    if (target.closest('[data-close]')) {
      closeModal();
      return;
    }
    if (target.closest('#downloadTemplate')) {
      downloadTemplate();
    }
    if (target.closest('#resetApply')) {
      const extrasEl = modal.querySelector<HTMLInputElement>('#resetExtras');
      const homeEl = modal.querySelector<HTMLInputElement>('#resetHome');
      const libraryEl = modal.querySelector<HTMLInputElement>('#resetLibrary');
      const options: ResetOptions = {
        extras: !!extrasEl && !extrasEl.disabled && extrasEl.checked,
        home: !!homeEl && !homeEl.disabled && homeEl.checked,
        library: !!libraryEl && !libraryEl.disabled && libraryEl.checked,
      };
      closeModal();
      applyReset(options);
    }
  });
  modal.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    // Deleting imports also removes an imported building from the site, so switch to the tower too.
    if (input.id === 'resetLibrary' && input.checked && currentBp?.custom) {
      const homeEl = modal.querySelector<HTMLInputElement>('#resetHome');
      if (homeEl && !homeEl.disabled) homeEl.checked = true;
    }
  });
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      modal.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter((node) => node.getClientRects().length > 0);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !modal.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !modal.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  // Settlement card keeps keyboard focus inside while it is open.
  const settlement = el<HTMLElement>('#settlement');
  settlement.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      settlement.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
    ).filter((node) => node.getClientRects().length > 0);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !settlement.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !settlement.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  // Drawer.
  el('#studioToggle').addEventListener('click', () => {
    audio?.unlock();
    if (el('#studio').classList.contains('is-open')) closeDrawer();
    else openDrawer();
  });
  el('#drawerScrim').addEventListener('click', () => closeDrawer());

  // Top actions.
  el('#dailyBtn').addEventListener('click', () => {
    audio?.unlock();
    audio?.click();
    startDaily();
  });
  el('#resetBtn').addEventListener('click', () => {
    audio?.unlock();
    openModal('reset');
  });
  els<HTMLButtonElement>('.view-switch button').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio?.unlock();
      audio?.click();
      applyViewPreset((btn.dataset.view ?? 'hero') as ViewPreset);
    });
  });
  el('#cabSwitchBtn').addEventListener('click', () => {
    if (!game) return;
    audio?.unlock();
    audio?.click();
    applyViewPreset(game.getRigState().view === 'cab' ? viewBeforeCab : 'cab');
  });

  // Tools and actions.
  els<HTMLButtonElement>('.tool').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio?.unlock();
      selectTool((btn.dataset.tool ?? 'wreck') as Tool);
    });
  });
  el('#swingBtn').addEventListener('click', () => triggerSwing());
  el('#detonateBtn').addEventListener('click', () => triggerDetonate());

  // Cockpit camera views, look and hoist controls.
  el('#cabHud').addEventListener('click', (e) => {
    if (!game) return;
    const target = e.target as Element;
    const viewBtn = target.closest<HTMLButtonElement>('[data-cab-view]');
    if (viewBtn) {
      audio?.unlock();
      audio?.click();
      game.setCabView((viewBtn.dataset.cabView ?? 'front') as CabLook);
      refreshRigUi();
      return;
    }
    const actBtn = target.closest<HTMLButtonElement>('[data-cab-action]');
    if (!actBtn) return;
    const action = actBtn.dataset.cabAction;
    // Rope and reach buttons are press-and-hold; a keyboard click moves one step.
    if (HOLD_ACTIONS[action ?? ''] && (e as MouseEvent).detail !== 0) return;
    audio?.unlock();
    audio?.click();
    const rig = game.getRigState();
    if (action === 'rope-up') game.adjustRope(-rig.ropeStep);
    else if (action === 'rope-down') game.adjustRope(rig.ropeStep);
    else if (action === 'reach-in') game.adjustJibReach(-rig.reachStep);
    else if (action === 'reach-out') game.adjustJibReach(rig.reachStep);
    else if (action === 'fov-in') game.adjustCabFov(-rig.cabFovStep);
    else if (action === 'fov-out') game.adjustCabFov(rig.cabFovStep);
    else if (action === 'center') game.resetCabLook();
    refreshRigUi();
  });

  // Crane rig panel.
  el('#rigBtn').addEventListener('click', () => {
    audio?.unlock();
    setRigOpen(!rigOpen);
  });
  el('#rigPanel').addEventListener('click', (e) => {
    const target = e.target as Element;
    const btn = target.closest<HTMLButtonElement>('[data-rig]');
    if (btn) {
      const action = btn.dataset.rig ?? '';
      // Rope and reach buttons are press-and-hold; a keyboard click moves one step.
      if (HOLD_ACTIONS[action] && (e as MouseEvent).detail !== 0) return;
      audio?.unlock();
      audio?.click();
      handleRigAction(action);
      return;
    }
    if (target.closest('#rigReset')) {
      stopHold();
      audio?.unlock();
      audio?.click();
      game?.resetRig();
      refreshRigUi();
    }
  });

  // Press-and-hold rope and jib reach controls in the rig panel and the cockpit.
  root!.addEventListener('pointerdown', (e) => {
    if (!game || e.button !== 0) return;
    const target = e.target instanceof Element ? e.target : null;
    const btn = target?.closest<HTMLButtonElement>('button[data-rig], button[data-cab-action]');
    if (!btn || btn.disabled) return;
    const key = btn.dataset.rig ?? btn.dataset.cabAction ?? '';
    if (!HOLD_ACTIONS[key]) return;
    e.preventDefault();
    startHold(btn, key);
  });
  window.addEventListener('pointerup', stopHold);
  window.addEventListener('pointercancel', stopHold);
  window.addEventListener('blur', stopHold);

  // Crane build panel shown during site setup.
  el('#craneBuild').addEventListener('click', (e) => onCraneBuildClick(e as MouseEvent));

  // Celebration.
  el('#missionPill').addEventListener('click', () => {
    audio?.click();
    if (contractFinishPending) {
      openPendingContractFinish();
      return;
    }
    openPendingCelebration();
  });
  el('#celebrateReset').addEventListener('click', () => {
    audio?.click();
    rebuildCurrentScene();
  });
  el('#celebrateClose').addEventListener('click', () => {
    audio?.click();
    hideCelebration();
  });

  // Sound.
  el('#soundBtn').addEventListener('click', () => {
    soundOn = !soundOn;
    audio?.setEnabled(soundOn);
    if (soundOn) {
      audio?.unlock();
      audio?.click();
    }
    saveSoundPref();
    updateSoundUi();
  });

  // Keyboard shortcuts.
  window.addEventListener('keydown', (e) => {
    if (homeOpen) return;
    if (phaseOpen || craneBuildOpen) return;
    if (e.key === 'Escape') {
      if (modalMode) {
        closeModal();
      } else if (settlementOpen) {
        closeSettlement();
      } else if (!el('#celebration').classList.contains('is-hidden')) {
        hideCelebration();
      } else if (rigOpen) {
        setRigOpen(false);
      } else {
        closeDrawer();
      }
      return;
    }
    if (modalMode) return;
    if (settlementOpen) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName ?? '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
    if (e.code === 'Space') {
      if (tag === 'BUTTON') return;
      e.preventDefault();
      triggerPrimary();
      return;
    }
    if (e.code === 'Digit1' || e.code === 'Numpad1') {
      selectTool('wreck');
    } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
      selectTool('blast');
    } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
      selectTool('orbit');
    } else if (e.code === 'Digit4' || e.code === 'Numpad4') {
      selectTool('rocket');
    } else if (e.code === 'Digit5' || e.code === 'Numpad5') {
      selectTool('grenade');
    } else if (e.code === 'Digit6' || e.code === 'Numpad6') {
      selectTool('missile');
    } else if (e.code === 'KeyR') {
      e.preventDefault();
      audio?.unlock();
      openModal('reset');
    } else if (e.code === 'KeyV') {
      const rig = game?.getRigState();
      if (!rig) return;
      audio?.unlock();
      audio?.click();
      if (rig.view === 'cab') {
        applyViewPreset(viewBeforeCab);
      } else {
        const index = VIEW_CYCLE.indexOf(rig.view);
        applyViewPreset(VIEW_CYCLE[(index + 1) % VIEW_CYCLE.length]);
      }
    } else if (e.code === 'KeyM') {
      const ids = BUILD_MODES.map((m) => m.id);
      const index = ids.indexOf(selectedMode);
      audio?.unlock();
      setMode(ids[(index + 1) % ids.length]);
    } else if (e.code === 'KeyX') {
      e.preventDefault();
      audio?.unlock();
      toggleXray();
    }
  });

  // Redraw canvases on resize.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (activeTab === 'text') renderTextPreview();
      else drawCategoryThumbs(activeTab);
      if (window.innerWidth >= 1080) closeDrawer();
    }, 120);
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

function showLoadError(err: unknown): void {
  const loading = document.getElementById('loading');
  const sub = document.getElementById('loadingSub');
  const title = loading?.querySelector('.loading-title');
  if (title) title.textContent = 'COULD NOT START THE SITE';
  if (sub) {
    sub.textContent = `This game needs WebGL and WebAssembly. ${err instanceof Error ? err.message : 'Reload the page or try another browser.'}`;
  }
  loading?.classList.add('is-error');
}

async function boot(): Promise<void> {
  loadCustomBlueprints();
  loadSoundPref();
  loadReplayStore();
  loadCompanyState();
  hubRegion = REGIONS[professionLevel() - 1].id;
  loadHudLayout();
  recoverOrphanedContract();
  rebuildLibrary();
  bindStaticUi();
  bindHomeUi();
  bindHudMenus();
  bindHudStack();
  renderHomeShell();
  updateHome();
  syncAllHudMenus();
  updateSoundUi();

  // Initial UI state before the 3D engine is ready.
  setPalette('ivory');
  syncModeUi();
  syncXrayUi(false);
  renderCompanyPanel();
  renderAllCategories();
  switchTab('text');
  updateBombUi(0, maxBombs);
  updateWeaponUi({ ...WEAPON_MAX });
  updateTimerUi();
  window.setInterval(updateTimerUi, 400);

  try {
    await RAPIER.init();
    audio = new SoundFX();
    audio.setEnabled(soundOn);
    document.addEventListener('pointerdown', () => audio?.unlock(), { passive: true });

    const canvas = el<HTMLCanvasElement>('#scene');
    game = new Game(canvas, audio, {
      hudInsets: () => hudInsets(),
      onStats: (stats) => updateHud(stats),
      onBombCount: (count, max) => updateBombUi(count, max),
      onToast: (message, kind) => showToast(message, kind),
      onCelebrate: (result) => queueCelebration(result),
      onBallSwing: () => noteCelebrationSwing(),
      onExtrasChanged: () => {
        // Keep card tags fresh; the panel is re-rendered by the caller.
      },
      onCabChange: () => refreshCabFov(),
      onWeaponsChanged: (ammo) => updateWeaponUi(ammo),
      onXrayChange: (on) => syncXrayUi(on),
      onDebrisEscaped: (count) => {
        if (!activeContract || contractFinishPending) return;
        const bucket = Math.floor(count / 5);
        if (bucket > lastDebrisBucket) {
          lastDebrisBucket = bucket;
          showToast(`Debris left the containment zone. ${count} block${count === 1 ? '' : 's'} outside.`, 'warn');
        }
        updateContractUi();
      },
    });

    await game.init();
    if (selectedMode !== 'cubes') game.setMode(selectedMode);
    started = true;

    // Start with the hero building in the lot and the text studio ready.
    const hero = libraryMap.get('helios-tower') ?? BUILTIN_BUILDINGS[0];
    loadMain(hero, true);
    if (orphanRefund > 0) {
      showToast(`Unfinished contract closed. Travel and setup fees refunded: ${money(orphanRefund)}.`, 'info');
      orphanRefund = 0;
    }
    renderAllCategories();
    updateSoundUi();
    setRigOpen(window.innerWidth >= 900, true);
    selectTool('wreck', true);
    refreshRigUi();
    renderTextPreview();

    // Debug / verification handle, used by automated checks in development.
    (window as unknown as { __helios?: unknown }).__helios = {
      game,
      loadBuilding: (id: string) => {
        const bp = libraryMap.get(id);
        if (bp && bp.category === 'building') loadMain(bp);
      },
      buildText: (text: string, palette = 'ivory') => {
        const bp = buildTextBlueprint(text, palette);
        if (bp) {
          loadMain(bp);
          switchTab('text');
        }
        return bp ? { name: bp.name, blocks: bp.cells.length, unit: bp.unit, size: bp.size } : null;
      },
      place: (id: string) => {
        const bp = libraryMap.get(id);
        const placed = bp && game ? game.placeExtra(bp) : false;
        if (placed) finishPlacingExtra();
        return placed;
      },
      state: () => game?.getDebugState(),
      rig: () => {
        refreshRigUi();
        return game?.getRigState();
      },
      crane: {
        rotate: (dir: 1 | -1) => {
          const value = game?.rotateCrane(dir);
          refreshRigUi();
          return value;
        },
        height: (delta: number) => {
          const value = game?.adjustCraneHeight(delta);
          refreshRigUi();
          return value;
        },
        setYaw: (yaw: number) => {
          const value = game?.setCraneYaw(yaw);
          refreshRigUi();
          return value;
        },
      },
      setView: (view: string) => applyViewPreset(view as ViewPreset),
      cabView: (view: string) => {
        const value = game?.setCabView(view as CabLook);
        refreshRigUi();
        return value;
      },
      advance: (seconds: number) => game?.debugAdvance(seconds),
      plantNearest: (x: number, y: number, z: number) => game?.debugPlantNearest(x, y, z),
      weapons: () => game?.getWeaponState(),
      fire: (kind: string, x: number, y: number, z: number) => game?.debugFire(kind as WeaponId, x, y, z),
      modes: () => BUILD_MODES.map((m) => m.id),
      setMode: (id: string) => {
        setMode(id as ModeId, false);
        return game?.getMode();
      },
      xray: (on?: boolean) => setXray(typeof on === 'boolean' ? on : !(game?.getXray() ?? false), false),
      home: {
        isOpen: () => homeOpen,
        show: () => openHome(),
        enter: () => enterGame(),
        category: (cat: string) => {
          homeCat = cat as HomeCat;
          homeQuery = '';
          homeTag = '';
          homeLimit = HOME_PAGE;
          renderHomeTabs();
          renderHomeCatalogue();
        },
        tag: (tag: string) => {
          homeTag = tag;
          homeLimit = HOME_PAGE;
          renderHomeCatalogue();
          return homeTag;
        },
        catalogue: () =>
          library
            .filter((bp) => !bp.custom)
            .map((bp) => ({ id: bp.id, name: bp.name, category: bp.category, tags: bp.tags ?? [], unit: bp.unit, cells: bp.cells.length, size: bp.size })),
        search: (query: string) => {
          homeQuery = query;
          homeLimit = HOME_PAGE;
          renderHomeCatalogue();
        },
        openCategory: () => homeCat,
      },
      company: {
        state: () => {
          const containment = game?.getContainmentState() ?? { escaped: 0, escapeDistance: 0, cleared: 0 };
          const escaped = containment.escaped;
          const elapsed = contractElapsedSec();
          return {
            funds: company.funds,
            jobsDone: company.jobsDone,
            totalNet: company.totalNet,
            bestNet: company.bestNet,
            upgrades: [...company.upgrades],
            breaches: company.breaches ?? 0,
            upgradeCatalog: UPGRADES.map((u) => ({ id: u.id, group: u.group, cost: u.cost, upkeep: u.upkeep })),
            lastJob: company.lastJob ?? null,
            rank: companyRank(),
            profession: professionLevel(),
            career: careerStatus(),
            phase: pendingSettlement ? 'teardown' : activeContract?.phase ?? null,
            finishing: contractFinishPending !== null,
            overlay: { open: phaseOpen, kind: phaseKind },
            craneBuild: { open: craneBuildOpen, stage: game?.getCraneBuildStage() ?? null },
            pendingSettlement: pendingSettlement ? { id: pendingSettlement.def.id, net: pendingSettlement.quote.net } : null,
            active: activeContract
              ? {
                  id: activeContract.def.id,
                  phase: activeContract.phase,
                  paused: contractPausedAt !== null,
                  elapsed,
                  escaped,
                  escapeDistance: containment.escapeDistance,
                  quote: contractQuote(activeContract.def, lastStats?.percent ?? 0, elapsed, escaped, containment.escapeDistance),
                  containment: game?.getContainmentState(),
                }
              : null,
            lastSettlement,
            settlementOpen,
            contracts: CONTRACTS.map((c) => ({
              id: c.id,
              region: c.region,
              location: c.location,
              currency: currencyForLocation(c.location).code,
              buildingId: c.buildingId,
              payout: c.payout,
              setupCost: c.setupCost,
              travelMode: c.travelMode,
              travelMiles: c.travelMiles,
              travelCost: c.travelCost,
              teardownCost: c.teardownCost,
              profession: c.profession,
              minFunds: c.minFunds,
              complexity: c.complexity,
              deadlineSec: c.deadlineSec,
              targetPct: c.targetPct,
              kind: c.kind ?? 'building',
              buildingIds: c.buildingIds ?? [c.buildingId],
              propIds: c.propIds ?? [],
              offer: c.offer ?? 'fair',
              signingBonus: c.signingBonus ?? 0,
              breachPenalty: c.breachPenalty ?? 0,
              overhead: c.overhead ?? 0,
            })),
          };
        },
        start: (id: string) => startContract(id),
        advance: () => advancePhase(),
        phase: () => (pendingSettlement ? 'teardown' : activeContract?.phase ?? null),
        career: () => careerStatus(),
        hub: () => {
          const level = professionLevel();
          const shown = hubFilteredJobs();
          return {
            region: hubRegion,
            allRegions: hubAllRegions,
            query: hubQuery,
            status: hubStatusFilter,
            offer: hubOfferFilter,
            limit: hubLimit,
            level,
            yard: HQ_LEVELS[level - 1],
            jobs: CONTRACTS.length,
            matched: shown.length,
            visible: Math.min(hubLimit, shown.length),
          };
        },
        setHubRegion: (id: string) => {
          if (!REGION_MAP[id as RegionId]) return null;
          changeHubRegion(id as RegionId);
          return hubRegion;
        },
        search: (query: string) => {
          hubQuery = query;
          if (query.trim()) hubAllRegions = true;
          hubLimit = HUB_PAGE;
          syncHubRegion();
          return hubFilteredJobs().length;
        },
        filterRegion: (id: string) => {
          if (id === 'all') {
            hubAllRegions = true;
          } else if (REGION_MAP[id as RegionId]) {
            hubAllRegions = false;
            hubRegion = id as RegionId;
          } else {
            return null;
          }
          hubLimit = HUB_PAGE;
          syncHubRegion();
          return hubFilteredJobs().length;
        },
        filterStatus: (status: string) => {
          hubStatusFilter = status === 'open' || status === 'locked' ? status : 'all';
          hubLimit = HUB_PAGE;
          syncHubRegion();
          return hubFilteredJobs().length;
        },
        filterOffer: (offer: string) => {
          hubOfferFilter = offer === 'gold' || offer === 'fair' || offer === 'risky' ? offer : 'all';
          hubLimit = HUB_PAGE;
          syncHubRegion();
          return hubFilteredJobs().length;
        },
        resetFilters: () => {
          resetHubFilters();
          return hubFilteredJobs().length;
        },
        showMore: () => {
          showMoreHubJobs();
          return hubLimit;
        },
        lock: (id: string) => {
          const def = CONTRACTS.find((c) => c.id === id);
          return def ? jobLockReason(def) : null;
        },
        upgrade: (id: string) => buyUpgrade(id),
        finish: (manual = false) => finishContract(manual ? 'manual' : 'target'),
        cancel: () => {
          voidContract('Contract cancelled. Travel and setup fees are lost.');
          return true;
        },
        shiftClock: (seconds: number) => {
          if (!activeContract) return 0;
          if (contractFrozenSec !== null) contractFrozenSec = Math.max(0, contractFrozenSec + seconds);
          else contractClockOffset += seconds;
          updateContractUi();
          return contractElapsedSec();
        },
        quote: (id: string, pct: number, elapsed: number, escaped: number, escapeDistance = 0) => {
          const def = CONTRACTS.find((c) => c.id === id);
          return def ? contractQuote(def, pct, elapsed, escaped, escapeDistance) : null;
        },
      },
      hud: {
        state: () => {
          const viewport = document.getElementById('viewport')?.getBoundingClientRect();
          return HUD_MENU_KEYS.map((key) => {
            const menu = hudMenuEl(key);
            const rect = menu?.getBoundingClientRect();
            return {
              key,
              left: hudLayout[key]?.left ?? null,
              top: hudLayout[key]?.top ?? null,
              tucked: Boolean(hudLayout[key]?.tucked),
              rect: rect && viewport
                ? { left: Math.round(rect.left - viewport.left), top: Math.round(rect.top - viewport.top), width: Math.round(rect.width), height: Math.round(rect.height) }
                : null,
            };
          });
        },
        move: (key: string, left: number, top: number) => {
          if (!isHudMenuKey(key)) return false;
          moveHudMenu(key, left, top);
          return true;
        },
        tuck: (key: string, tucked?: boolean) => {
          if (!isHudMenuKey(key)) return false;
          tuckHudMenu(key, tucked);
          return true;
        },
        reset: (key?: string) => {
          if (isHudMenuKey(key)) resetHudMenu(key);
          else resetAllHudMenus();
          return true;
        },
        safeZone: () => hudSafeZone(),
      },
      startDaily,
      celebrate: () => ({
        pending: celebratePending ? { percent: celebratePending.percent, timeSec: celebratePending.timeSec, swingsLeft: celebratePending.swingsLeft } : null,
        timerArmed: celebrateTimer !== 0,
        pillHidden: document.getElementById('missionPill')?.classList.contains('is-hidden') ?? null,
        pillText: document.getElementById('missionPillText')?.textContent ?? null,
        cardHidden: document.getElementById('celebration')?.classList.contains('is-hidden') ?? null,
        frozenSec: runFrozenSec,
        settled: runSettled,
      }),
      replay: () => ({
        today: todayKey(),
        challenge: dailyChallengeFor(todayKey()),
        activeDaily,
        runSettled,
        settledScore,
        bests: replayStore.bests,
        daily: replayStore.daily,
      }),
    };

    // Render the first frame immediately so the site is ready before the loading veil fades.
    game.debugAdvance(0.05);
    const veil = document.getElementById('loading');
    if (veil) {
      if (document.visibilityState === 'visible') {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            veil.classList.add('is-hidden');
            window.setTimeout(() => veil.remove(), 700);
          });
        });
      } else {
        // Animation frames do not run while the browser tab is hidden. Do not leave the veil stuck.
        veil.classList.add('is-hidden');
        veil.remove();
      }
    }
  } catch (err) {
    console.error(err);
    showLoadError(err);
  }
}

void boot();

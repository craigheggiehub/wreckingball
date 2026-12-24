import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  MAT_KEYS,
  defaultTargetFor,
  type Blueprint,
  type Cell,
  type MatKey,
} from '../core/blueprints';
import type { SoundFX } from '../core/audio';
import { getBuildMode, modeColor, type BuildMode, type ModeId, type ModePhysics } from '../core/modes';
import { FxSystem } from './fx';
import {
  PAD_TOP,
  PAD_HALF_W,
  PAD_HALF_D,
  TOWER_X,
  createBlockGeometry,
  createBlockMaterials,
  createCrane,
  createModeBlockGeometries,
  createModeBlockMaterials,
  createEnvironment,
  createLightingAndSky,
  disposeObject,
  makeBallTextures,
  makeBlockTextures,
  updateSky,
  type CraneBuild,
  type CranePartKey,
  type EnvironmentHandle,
} from './visuals';

export type WeaponId = 'rocket' | 'grenade' | 'missile';
export type Tool = 'wreck' | 'blast' | 'orbit' | WeaponId;
export interface WeaponAmmo {
  rocket: number;
  grenade: number;
  missile: number;
}
export const WEAPON_MAX: WeaponAmmo = { rocket: 4, grenade: 5, missile: 2 };
export function isWeaponTool(tool: Tool): tool is WeaponId {
  return tool === 'rocket' || tool === 'grenade' || tool === 'missile';
}
export type ViewPreset = 'hero' | 'close' | 'side' | 'high' | 'cab';
export type CabLook = 'front' | 'hoist' | 'target' | 'jib' | 'left' | 'right';
const CAB_LOOKS: CabLook[] = ['front', 'hoist', 'target', 'jib', 'left', 'right'];

export interface GameStats {
  collapsed: number;
  total: number;
  percent: number;
  target: number;
}

/** CSS pixels the phone HUD covers at the top, bottom and left edges of the viewport. */
export interface HudInsets {
  top: number;
  bottom: number;
  left: number;
}

export interface GameCallbacks {
  onStats: (stats: GameStats) => void;
  onBombCount: (count: number, max: number) => void;
  onToast: (message: string, kind?: 'info' | 'success' | 'warn') => void;
  onCelebrate: (result: { percent: number; timeSec: number }) => void;
  onBallSwing?: () => void;
  onExtrasChanged?: (count: number) => void;
  onCabChange?: () => void;
  onWeaponsChanged?: (ammo: WeaponAmmo) => void;
  onXrayChange?: (on: boolean) => void;
  onDebrisEscaped?: (count: number) => void;
  /** The site clean-up crew swept a stray block into the skip. */
  onCleanupCleared?: (cleared: number) => void;
  /** CSS pixels the phone HUD covers at each viewport edge; framed shots stay in the open part. */
  hudInsets?: () => HudInsets;
}

interface Block {
  id: number;
  body: RAPIER.RigidBody;
  mat: MatKey;
  /** Original blueprint colour, before the block mode regrades it. */
  color: string;
  u: number;
  batch: Batch;
  index: number;
  home: THREE.Vector3;
  role: 'structure' | 'extra';
  /** Placed-item id for extra blocks, 0 for structure blocks. */
  extraUid: number;
  bpId: string;
  gx: number;
  gy: number;
  gz: number;
  columnKey: string;
  /** False while the block is still a fixed, unhit part of the scene. */
  active: boolean;
  collapsed: boolean;
  /** True after the clean-up crew has swept this block away. */
  removed?: boolean;
  lastDust: number;
  bombCount: number;
}

interface Batch {
  key: MatKey;
  mesh: THREE.InstancedMesh;
  blocks: Block[];
}

interface Bomb {
  id: number;
  block: Block;
  local: THREE.Vector3;
  group: THREE.Group;
  spark: THREE.Mesh;
  halo: THREE.Sprite;
  seed: number;
}

interface ExtraItem {
  uid: number;
  bp: Blueprint;
  /** Starting spot on the pad; only used when the item is first placed. */
  slot: number;
  /** Current ground position. The player can drag the item to a new spot. */
  x: number;
  z: number;
}

interface CleanupWorker {
  group: THREE.Group;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  phase: number;
  state: 'idle' | 'to' | 'clear' | 'back';
  targetId: number;
  timer: number;
}

interface PendingBlast {
  pos: THREE.Vector3;
  delay: number;
  scale: number;
}

interface BlastPayload {
  radius: number;
  strength: number;
  lift: number;
  falloff: number;
}

interface Projectile {
  kind: WeaponId;
  group: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  target: THREE.Vector3;
  age: number;
  trailT: number;
  fuse: number;
}

interface AutoSwing {
  phase: 'pull' | 'hold';
  t: number;
  from: number;
  to: number;
  speed: number;
}

interface CamPose {
  theta: number;
  phi: number;
  radius: number;
  tx: number;
  ty: number;
  tz: number;
}

const FIXED_DT = 1 / 60;
const BLOCK_CAP = 8000;
// Debris past this rectangle counts as outside the contract containment area.
const CONTAINMENT = { minX: -16, maxX: 16, minZ: -9, maxZ: 13.5 };
type ModeStyle = { geos: Record<MatKey, THREE.BufferGeometry>; mats: Record<MatKey, THREE.Material> };

function createXrayMaterials(): Record<MatKey, THREE.Material> {
  const spec: Record<MatKey, { color: string; opacity: number }> = {
    steel: { color: '#5ff2ff', opacity: 0.96 },
    dark: { color: '#8fa7b8', opacity: 0.3 },
    wood: { color: '#ffad52', opacity: 0.44 },
    brick: { color: '#ff7858', opacity: 0.36 },
    rubber: { color: '#8fa4b2', opacity: 0.3 },
    roof: { color: '#9ab3c2', opacity: 0.2 },
    glass: { color: '#9adfff', opacity: 0.15 },
    concrete: { color: '#a7c7d8', opacity: 0.16 },
    paint: { color: '#b8d4e2', opacity: 0.13 },
  };
  const out = {} as Record<MatKey, THREE.Material>;
  for (const key of MAT_KEYS) {
    out[key] = new THREE.MeshBasicMaterial({
      color: spec[key].color,
      transparent: true,
      opacity: spec[key].opacity,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  }
  return out;
}
const BALL_RADIUS = 1.25;
const MAX_BOMBS = 16;
const FOV = 38;
// Crane rig limits.
const CRANE_DX_MIN = -0.4;
const CRANE_DX_MAX = 4.0;
const CRANE_DZ_MAX = 2.6;
const CRANE_STEP_X = 0.5;
const CRANE_STEP_Z = 0.5;
const RIG_MIRROR_SHIFT = 2.4;
const ROPE_STEP = 0.5;
const JIB_REACH_STEP = 0.5;
// Jib reach offset limits: retract stops before the hanging ball reaches the structure; extend stays in frame.
const JIB_REACH_MIN = -1.0;
const JIB_REACH_MAX = 5.0;
const SWING_ANGLE_MIN = (30 * Math.PI) / 180;
const SWING_ANGLE_MAX = (52 * Math.PI) / 180;
const SWING_ANGLE_DEFAULT = 0.62;
const SWING_ANGLE_STEP = (5 * Math.PI) / 180;
const SWING_BOOST = 1.04;
const SWING_SPEED_MIN = 3.2;
const SWING_SPEED_MAX = 14;
const DRAG_LIMIT = 0.94;
const SWING_REST_CLAMP = 0.1;
// Crane engineer controls.
const CRANE_YAW_MAX = (90 * Math.PI) / 180;
const CRANE_YAW_STEP = (15 * Math.PI) / 180;
const CRANE_HEIGHT_STEP = 1.0;
const CRANE_Y_MIN = 9.5;
const CRANE_Y_MAX = 42;
/** Clearance from the jib to the roof: the sheave and trolley hang 0.62 m below the jib. */
const CRANE_ROOF_CLEARANCE = 1.8;
/** Crane build stages: 0 none, 1 base, 2 verticals, 3 cockpit, 4 horizontal, 5 ball and rope. */
const CRANE_BUILD_STAGE_FULL = 5;
const CRANE_PART_ORDER: CranePartKey[] = ['base', 'verticals', 'cockpit', 'horizontal'];
const CAB_FOV = 62;
const CAB_FOV_MIN = 28;
const CAB_FOV_MAX = 95;
const CAB_FOV_STEP = 6;
// Orbit camera zoom limits, measured in multiples of the framed site radius.
// Zooming out further lets the whole site stay visible when HUD menus are open.
const ORBIT_ZOOM_IN_MIN = 0.46;
const ORBIT_ZOOM_OUT_MAX = 2.2;
const UP = new THREE.Vector3(0, 1, 0);
const FORWARD = new THREE.Vector3(0, 0, 1);
const WEAPON_LABEL: Record<WeaponId, string> = { rocket: 'Rockets', grenade: 'Grenades', missile: 'Missiles' };
// Payloads differ: grenade is small, rocket is medium, missile hits hardest at the impact point.
const WEAPON_BLAST: Record<WeaponId, BlastPayload> = {
  grenade: { radius: 2.6, strength: 10, lift: 0.28, falloff: 1.4 },
  rocket: { radius: 3.2, strength: 16, lift: 0.34, falloff: 1.4 },
  // Same reach as a rocket, but a much harder hit that fades fast away from the entry point.
  missile: { radius: 3.2, strength: 120, lift: 0.12, falloff: 3.2 },
};

const MAT_DENSITY: Record<MatKey, number> = {
  concrete: 2.3,
  brick: 2.0,
  glass: 1.25,
  steel: 3.1,
  wood: 0.85,
  paint: 0.95,
  roof: 1.6,
  dark: 2.3,
  rubber: 1.15,
};

const OBJECT_SLOTS = [
  // Front row of the pad, seven spots from far left to far right.
  { x: -10.9, z: 4.45 },
  { x: -7.7, z: 4.45 },
  { x: -4.0, z: 4.45 },
  { x: 0, z: 4.45 },
  { x: 4.0, z: 4.45 },
  { x: 7.7, z: 4.45 },
  { x: 10.9, z: 4.45 },
  // Back row behind the build line, six spots (the centre is left clear for the crate stacks).
  { x: -10.9, z: -4.45 },
  { x: -7.7, z: -4.45 },
  { x: -4.0, z: -4.45 },
  { x: 4.0, z: -4.45 },
  { x: 7.7, z: -4.45 },
  { x: 10.9, z: -4.45 },
];

const VEHICLE_SLOTS = [
  // Pad shoulders beside the crane base (one each side, outside the widest building footprint), kerbs along the road, and the far lane.
  { x: 9.8, z: 2.5 },
  { x: -9.8, z: 2.5 },
  { x: 12.9, z: 8.35 },
  { x: -12.9, z: 8.35 },
  { x: 19.5, z: 8.35 },
  { x: -19.5, z: 8.35 },
  { x: 26.1, z: 8.35 },
  { x: -26.1, z: 8.35 },
  { x: 23.2, z: 13.1 },
  { x: -23.2, z: 13.1 },
];

// Where a placed object or vehicle can be dragged: the pad, the street and the nearby ground.
const EXTRA_MIN_X = -27;
const EXTRA_MAX_X = 27;
const EXTRA_MIN_Z = -9;
const EXTRA_MAX_Z = 14.5;
// Finger-sized margins: a thumb is wider than a small prop or a wrecking ball on a phone screen.
const BALL_TOUCH_SLOP = 24;
const EXTRA_TOUCH_SLOP = 24;
// A tap on a touch screen wobbles a little, so a touch must move further before it counts as a drag.
const BLAST_DRAG_PX = 7;
const BLAST_DRAG_TOUCH_PX = 14;

/** Ground height under a point: the pad top on the pad, street level (0) everywhere else. */
function groundYAt(x: number, z: number): number {
  return Math.abs(x) <= PAD_HALF_W && Math.abs(z) <= PAD_HALF_D ? PAD_TOP : 0;
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

class BatchCollection {
  readonly all: Batch[] = [];
  readonly meshes: THREE.InstancedMesh[] = [];
}

export class Game {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 800);
  readonly renderer: THREE.WebGLRenderer;
  readonly fx: FxSystem;

  private world!: RAPIER.World;
  private blocks: Block[] = [];
  private batches = {} as Record<MatKey, Batch>;
  private batchList = new BatchCollection();
  private meshToBatch = new Map<string, Batch>();
  private blockGeo!: RoundedBoxGeometry;
  private blockMats!: Record<MatKey, THREE.Material>;
  private blockTextures!: Record<MatKey, THREE.CanvasTexture>;
  private mode: BuildMode = getBuildMode('cubes');
  private modeStyles = new Map<ModeId, ModeStyle>();
  private matPhysicsCache: Partial<Record<MatKey, ModePhysics>> = {};
  private xray = false;
  private xrayMats: Record<MatKey, THREE.Material> | null = null;
  /** escaped maps each block that left the containment area to the farthest metres it has been outside. */
  private containment = { active: false, escaped: new Map<number, number>(), count: 0 };
  private containmentRoot: THREE.Group | null = null;
  // Clean-up crew: hi-vis workers that sweep escaped debris off the street into a skip.
  private blockById = new Map<number, Block>();
  private cleanupRoot: THREE.Group | null = null;
  private cleanupWorkers: CleanupWorker[] = [];
  private cleanupCleared = 0;
  private cleanupSeenAt = new Map<number, number>();
  private dummy = new THREE.Object3D();
  private tmpColor = new THREE.Color();
  private tmpV = new THREE.Vector3();
  private tmpV2 = new THREE.Vector3();
  private tmpQ = new THREE.Quaternion();
  private tmpT = new THREE.Vector3();

  private currentBp: Blueprint | null = null;
  private structureDensityScale = 1;
  private extras: ExtraItem[] = [];
  private nextExtraUid = 1;
  private targetBlocks: Block[] = [];
  private columns = new Map<string, Block[]>();
  private inactive = new Set<Block>();
  private groupSeq = 0;
  private objective = { total: 0, collapsed: 0, target: 0.85 };
  private lastPercent = -1;
  private lastCheck = 0;
  private runStart = 0;
  private achieved = false;
  private structReady = false;
  private structInfo = { width: 4, height: 12, depth: 4, top: 12, anchorX: 5, jibY: 16 };
  private environment: EnvironmentHandle | null = null;
  /** Scale of the backdrop relative to the target: tall buildings shrink the city behind them. */
  private sizeScale = 1;

  // Weapons
  private weaponRoot = new THREE.Group();
  private projectiles: Projectile[] = [];
  private ammo: WeaponAmmo = { ...WEAPON_MAX };

  // Crane and wrecking ball
  private crane: CraneBuild | null = null;
  private craneGroup: THREE.Group | null = null;
  /** How many crane parts are raised: 0 to 5 (5 = complete with ball and rope). */
  private craneBuildStage = CRANE_BUILD_STAGE_FULL;
  /** While true, pointer input only orbits the camera: no ball drag, charges or weapons. */
  private inputLocked = false;
  private anchorPoint = new THREE.Vector3(5, 20, 0);
  private ballAnchorBaseX = 5;
  /** Player offset on the jib reach: negative pulls the trolley and rope closer to the mast and cab. */
  private jibReach = 0;
  private craneSide: 1 | -1 = 1;
  private craneOffset = { x: 0, z: 0 };
  private swingPullAngle = SWING_ANGLE_DEFAULT;
  /** Slewing angle in engineer coordinates: positive turns the cab left. */
  private craneYaw = 0;
  private craneBaseJibY = 16;
  private jibY = 16;
  private craneYMin = 10;
  private craneYMax = CRANE_Y_MAX;
  /** Horizontal unit vector along the swing plane, pointing from the mast toward the ball anchor. */
  private swingDir = new THREE.Vector3(1, 0, 0);
  private cabEye = new THREE.Vector3();
  private cabLook = new THREE.Vector3();
  private cabDir = new THREE.Vector3();
  private cabRight = new THREE.Vector3();
  private cabView: CabLook = 'front';
  private cabFov = CAB_FOV;
  private cabLookYaw = 0;
  private cabLookPitch = 0;
  private ballRopeBase = 10;
  private ropeMin = 3;
  private ropeMax = 20;
  private frameCenter = { x: 0, y: 6 };
  private ballBody: RAPIER.RigidBody | null = null;
  private ballMesh: THREE.Mesh | null = null;
  private ballGroup: THREE.Group | null = null;
  private ballHint: THREE.Mesh | null = null;
  private ballRopeLength = 10;
  private ballTextures!: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
  private cable!: THREE.Mesh;
  private autoSwing: AutoSwing | null = null;
  private dragHistory: Array<{ t: number; theta: number }> = [];
  private dragAngle = 0;
  private dragOffset = 0;
  private prevBallSpeed = 0;
  private lastBallImpact = 0;
  private lastBallReset = 0;
  // Blocks released by collapsing debris this frame; flushed into dust and rumble after the physics steps.
  private collapseFx: Array<{ x: number; y: number; z: number; u: number }> = [];
  private lastCollapseRumble = 0;

  // Bombs
  private bombs: Bomb[] = [];
  private pendingBlasts: PendingBlast[] = [];
  private bombRoot = new THREE.Group();
  private nextBombId = 1;
  private bombAssets: {
    red: THREE.MeshStandardMaterial;
    redDark: THREE.MeshStandardMaterial;
    band: THREE.MeshStandardMaterial;
    spark: THREE.MeshBasicMaterial;
    halo: THREE.SpriteMaterial;
    stickGeo: THREE.CylinderGeometry;
    bandGeo: THREE.CylinderGeometry;
    fuseGeo: THREE.CylinderGeometry;
    tipGeo: THREE.SphereGeometry;
  } | null = null;

  // Highlight for bomb placement
  private highlight!: THREE.LineSegments;
  private highlightMat!: THREE.LineBasicMaterial;
  private ghost!: THREE.Sprite;
  private hover: { block: Block; local: THREE.Vector3 } | null = null;
  private blastDown: { block: Block; point: THREE.Vector3; x: number; y: number } | null = null;

  // Camera
  private camCur: CamPose = { theta: 0.46, phi: 1.2, radius: 36, tx: 0, ty: 6, tz: 0 };
  private camDes: CamPose = { theta: 0.46, phi: 1.2, radius: 36, tx: 0, ty: 6, tz: 0 };
  private baseRadius = 36;
  private baseTarget = { x: 0, y: 6, z: 0 };
  /** CSS pixels of the viewport covered by HUD panels (zeros on other layouts). */
  private hudInset: HudInsets = { top: 0, bottom: 0, left: 0 };
  private currentView: ViewPreset = 'hero';
  private shake = 0;

  // Input
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private dragState: 'none' | 'orbit' | 'ball' | 'extra' | 'pending-blast' | 'pinch' = 'none';
  private extraDrag: { item: ExtraItem; grabX: number; grabZ: number; planeY: number } | null = null;
  private activePointer: number | null = null;
  private pinchPointer: number | null = null;
  private pinchX = 0;
  private pinchY = 0;
  private pinchDist = 0;
  private lastPX = 0;
  private lastPY = 0;
  private downPX = 0;
  private downPY = 0;
  private dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  // Loop
  private raf = 0;
  private lastT = 0;
  private acc = 0;
  private elapsed = 0;
  private lastFxTick = 0;
  private nextBlockId = 1;
  private tool: Tool = 'wreck';
  private resizeObs: ResizeObserver;
  private viewportW = 1;
  private viewportH = 1;
  private pixelRatio = 1;
  private ready = false;

  constructor(
    private canvas: HTMLCanvasElement,
    readonly audio: SoundFX,
    private callbacks: GameCallbacks,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.fx = new FxSystem(this.scene);
    this.fx.shakeCb = (amount) => this.addShake(amount);
    this.resizeObs = new ResizeObserver(() => this.handleResize());
  }

  async init(): Promise<void> {
    const r = this.renderer;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    r.setPixelRatio(this.pixelRatio);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.06;
    r.outputColorSpace = THREE.SRGBColorSpace;

    this.camera.fov = FOV;
    this.scene.add(this.camera);

    createLightingAndSky(this.scene, r);
    this.environment = createEnvironment(this.scene);

    this.blockTextures = makeBlockTextures();
    this.blockMats = createBlockMaterials(this.blockTextures);
    this.blockGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.045);
    const cubeGeos = {} as Record<MatKey, THREE.BufferGeometry>;
    for (const key of MAT_KEYS) cubeGeos[key] = this.blockGeo;
    this.modeStyles.set('cubes', { geos: cubeGeos, mats: this.blockMats });

    for (const key of MAT_KEYS) {
      const mesh = new THREE.InstancedMesh(this.blockGeo, this.blockMats[key], BLOCK_CAP);
      mesh.count = 0;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.name = `blocks-${key}`;
      const batch: Batch = { key, mesh, blocks: [] };
      this.batches[key] = batch;
      this.batchList.all.push(batch);
      this.batchList.meshes.push(mesh);
      this.meshToBatch.set(mesh.uuid, batch);
      this.scene.add(mesh);
    }

    // Physics world and static colliders.
    this.world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = FIXED_DT;
    this.world.numSolverIterations = 8;
    this.world.numInternalPgsIterations = 2;
    this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(320, 0.5, 320).setTranslation(0, -0.5, 0).setFriction(0.96).setRestitution(0.01),
    );
    this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(PAD_HALF_W, 0.12, PAD_HALF_D)
        .setTranslation(0, PAD_TOP - 0.12, 0)
        .setFriction(0.94)
        .setRestitution(0.01),
    );

    this.scene.add(this.bombRoot);
    this.weaponRoot.name = 'weapon-projectiles';
    this.scene.add(this.weaponRoot);

    // Reusable wrecking ball textures and cable.
    this.ballTextures = makeBallTextures();
    const cableGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 8);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.55, metalness: 0.6 });
    this.cable = new THREE.Mesh(cableGeo, cableMat);
    this.cable.frustumCulled = false;
    this.cable.visible = false;
    this.cable.name = 'crane-cable';
    this.scene.add(this.cable);

    this.initBombAssets();
    this.initHighlights();
    this.initContainmentMarker();
    this.initCleanupCrew();
    this.bindPointerEvents();
    this.handleResize();
    this.resizeObs.observe(this.canvas);

    this.ready = true;
    this.callbacks.onBombCount(0, MAX_BOMBS);
    this.lastT = performance.now();
    this.lastFxTick = this.lastT;
    this.raf = requestAnimationFrame(this.frame);
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  setTool(tool: Tool): void {
    if (this.tool === tool) return;
    if (this.dragState === 'ball') this.cancelBallDrag();
    else if (this.dragState === 'extra') this.endExtraDrag();
    this.tool = tool;
    this.hover = null;
    if (this.highlight) this.highlight.visible = false;
    if (this.ghost) this.ghost.visible = false;
    this.updateCursor();
  }

  getTool(): Tool {
    return this.tool;
  }

  getMode(): ModeId {
    return this.mode.id;
  }

  /** Selects which way the cockpit camera looks out of the crane cab. */
  setCabView(view: CabLook): CabLook {
    if (CAB_LOOKS.includes(view) && view !== this.cabView) {
      this.cabView = view;
      this.cabLookYaw = 0;
      this.cabLookPitch = 0;
      this.cabFov = CAB_FOV;
      this.callbacks.onCabChange?.();
    }
    return this.cabView;
  }

  getCabView(): CabLook {
    return this.cabView;
  }

  /** Free-look drag inside the cockpit. Positive dx looks right, positive dy looks down. */
  private lookCab(dx: number, dy: number): void {
    this.cabLookYaw = clamp(this.cabLookYaw - dx * 0.0034, -1.4, 1.4);
    this.cabLookPitch = clamp(this.cabLookPitch - dy * 0.0028, -1.05, 0.9);
    this.callbacks.onCabChange?.();
  }

  setCabFov(fov: number): number {
    const next = clamp(fov, CAB_FOV_MIN, CAB_FOV_MAX);
    if (Math.abs(next - this.cabFov) > 1e-3) {
      this.cabFov = next;
      this.callbacks.onCabChange?.();
    }
    return this.cabFov;
  }

  adjustCabFov(delta: number): number {
    return this.setCabFov(this.cabFov + delta);
  }

  /** Centres the cockpit view and restores the default field of view. */
  resetCabLook(): void {
    this.cabLookYaw = 0;
    this.cabLookPitch = 0;
    this.cabFov = CAB_FOV;
    this.callbacks.onCabChange?.();
  }

  /** Switches every block to a new material mode without rebuilding the scene. */
  setMode(id: ModeId): void {
    const next = getBuildMode(id);
    if (next.id === this.mode.id) return;
    this.mode = next;
    this.matPhysicsCache = {};
    const style = this.getModeStyle(next);
    for (const key of MAT_KEYS) {
      this.batches[key].mesh.geometry = style.geos[key];
    }
    for (const block of this.blocks) {
      const p = this.physicsFor(block.mat);
      const body = block.body;
      body.setLinearDamping(p.linearDamping);
      body.setAngularDamping(p.angularDamping);
      const count = body.numColliders();
      for (let i = 0; i < count; i++) {
        const col = body.collider(i);
        col.setDensity(this.densityFor(block.mat, p) * (block.role === 'structure' ? this.structureDensityScale : 1));
        col.setFriction(p.friction);
        col.setRestitution(p.restitution);
      }
      if (block.active) body.wakeUp();
    }
    this.applyViewMaterials();
  }

  /** Effective physics for one blueprint material: resolved once per mode, then reused on the hot path. */
  private physicsFor(mat: MatKey): ModePhysics {
    let p = this.matPhysicsCache[mat];
    if (!p) {
      const base = this.mode.physics;
      const override = this.mode.matPhysics?.[mat];
      p = override ? { ...base, ...override } : base;
      this.matPhysicsCache[mat] = p;
    }
    return p;
  }

  private densityFor(mat: MatKey, physics: ModePhysics): number {
    if (this.mode.densityOverride !== undefined) return this.mode.densityOverride;
    return MAT_DENSITY[mat] * physics.density;
  }

  private getModeStyle(mode: BuildMode): ModeStyle {
    let style = this.modeStyles.get(mode.id);
    if (!style) {
      style = {
        geos: createModeBlockGeometries(mode),
        mats: createModeBlockMaterials(this.blockTextures, mode.id),
      };
      this.modeStyles.set(mode.id, style);
    }
    return style;
  }

  /** Applies the active block materials and colours. X-ray overrides both with bright see-through materials. */
  private applyViewMaterials(): void {
    const style = this.getModeStyle(this.mode);
    if (this.xray && !this.xrayMats) this.xrayMats = createXrayMaterials();
    for (const key of MAT_KEYS) {
      const mesh = this.batches[key].mesh;
      mesh.material = this.xray && this.xrayMats ? this.xrayMats[key] : style.mats[key];
      mesh.castShadow = !this.xray;
      mesh.receiveShadow = !this.xray;
      mesh.renderOrder = this.xray ? (key === 'steel' ? 24 : 14) : 0;
    }
    for (const block of this.blocks) {
      const color = this.xray ? '#ffffff' : modeColor(block.color, this.mode, block.mat);
      block.batch.mesh.setColorAt(block.index, this.tmpColor.set(color));
    }
    for (const batch of this.batchList.all) {
      if (batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
    }
  }

  setXray(on: boolean): boolean {
    const next = !!on;
    if (this.xray !== next) {
      this.xray = next;
      this.applyViewMaterials();
      this.callbacks.onXrayChange?.(this.xray);
    }
    return this.xray;
  }

  toggleXray(): boolean {
    return this.setXray(!this.xray);
  }

  getXray(): boolean {
    return this.xray;
  }

  /** Switches contract containment tracking and its ground marker on or off. */
  setContractContainment(active: boolean): void {
    this.containment.active = active;
    this.containment.escaped.clear();
    this.containment.count = 0;
    this.cleanupCleared = 0;
    this.cleanupSeenAt.clear();
    this.resetCleanupWorkers();
    if (this.containmentRoot) this.containmentRoot.visible = active;
  }

  getContainmentState(): { active: boolean; escaped: number; escapeDistance: number; cleared: number } {
    let escapeDistance = 0;
    for (const metres of this.containment.escaped.values()) escapeDistance += metres;
    return { active: this.containment.active, escaped: this.containment.count, escapeDistance, cleared: this.cleanupCleared };
  }

  /** Count of structure blocks by blueprint material, used by the X-ray hit guide. */
  getMaterialCounts(): Partial<Record<MatKey, number>> {
    const out: Partial<Record<MatKey, number>> = {};
    for (const b of this.targetBlocks) out[b.mat] = (out[b.mat] ?? 0) + 1;
    return out;
  }

  private initContainmentMarker(): void {
    const group = new THREE.Group();
    group.name = 'containment-zone';
    group.visible = false;
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false });
    const width = CONTAINMENT.maxX - CONTAINMENT.minX;
    const depth = CONTAINMENT.maxZ - CONTAINMENT.minZ;
    const cx = (CONTAINMENT.minX + CONTAINMENT.maxX) / 2;
    const cz = (CONTAINMENT.minZ + CONTAINMENT.maxZ) / 2;
    const thickness = 0.2;
    const y = PAD_TOP + 0.05;
    const strips: Array<[number, number, number, number]> = [
      [width, thickness, cx, CONTAINMENT.minZ],
      [width, thickness, cx, CONTAINMENT.maxZ],
      [thickness, depth, CONTAINMENT.minX, cz],
      [thickness, depth, CONTAINMENT.maxX, cz],
    ];
    for (const [w, d, x, z] of strips) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), stripMat);
      strip.position.set(x, y, z);
      strip.renderOrder = 3;
      group.add(strip);
    }
    for (const [x, z] of [[CONTAINMENT.minX, CONTAINMENT.minZ], [CONTAINMENT.maxX, CONTAINMENT.minZ], [CONTAINMENT.minX, CONTAINMENT.maxZ], [CONTAINMENT.maxX, CONTAINMENT.maxZ]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), stripMat);
      post.position.set(x, 0.55, z);
      post.renderOrder = 3;
      group.add(post);
    }
    this.containmentRoot = group;
    this.scene.add(group);
  }

  loadBlueprint(bp: Blueprint): void {
    if (!this.ready) return;
    this.clearSceneContent();
    this.currentBp = bp;
    this.structureDensityScale = bp.densityScale ?? 1;

    const u = bp.unit;
    const W = bp.size[0] * u;
    const H = bp.size[1] * u;
    const D = bp.size[2] * u;
    const top = PAD_TOP + H;
    const anchorX = W / 2 + 2.75;
    // Scale sense: the crane stops growing with tall towers, and the backdrop shrinks behind them.
    const sizeNorm = clamp((H - 4) / 25, 0, 1);
    // Keep the whole jib above the roof on every job, so the crane never cuts through the building.
    const jibY = Math.max(10.6 + sizeNorm * 8.4, top + CRANE_ROOF_CLEARANCE);
    this.sizeScale = 1.35 + (0.5 - 1.35) * sizeNorm;
    this.environment?.setScale(this.sizeScale);
    this.structInfo = { width: W, height: H, depth: D, top, anchorX, jibY };
    // Fresh rig for every building: crane on the left, facing the site, default pull angle.
    this.craneBuildStage = CRANE_BUILD_STAGE_FULL;
    this.inputLocked = false;
    this.craneSide = 1;
    this.craneOffset = { x: 0, z: 0 };
    this.swingPullAngle = SWING_ANGLE_DEFAULT;
    this.craneYaw = 0;
    this.ballAnchorBaseX = anchorX;
    this.jibReach = 0;
    this.craneBaseJibY = jibY;
    this.jibY = jibY;
    // The jib can rise, but never lower below roof clearance.
    this.craneYMin = Math.max(CRANE_Y_MIN, top + CRANE_ROOF_CLEARANCE);
    this.craneYMax = Math.max(CRANE_Y_MAX, jibY);
    this.computeFraming();

    // Structure blocks. They stay fixed until the ball, a blast, or debris reaches them.
    const origin = { x: 0, y: PAD_TOP, z: 0 };
    const groupKey = `main-${++this.groupSeq}`;
    for (const cell of bp.cells) {
      this.createBlock(cell, bp.size, origin, u, 'structure', bp.id, groupKey, 0);
    }
    this.targetBlocks = this.blocks.slice();
    this.objective = { total: this.targetBlocks.length, collapsed: 0, target: defaultTargetFor(bp) };

    // Crane, rope and wrecking ball.
    this.rebuildCrane();
    const anchorY = this.anchorPoint.y;
    let restY = PAD_TOP + Math.max(1.9, Math.min(9.5, H * 0.52));
    restY = Math.min(restY, anchorY - 4.0);
    this.ballRopeBase = Math.max(2.5, anchorY - restY);
    this.ballRopeLength = this.ballRopeBase;
    this.ropeMin = Math.max(3.0, this.ballRopeBase * 0.4);
    this.updateRopeBounds();
    this.createBall(this.anchorPoint.x, anchorY, this.ballRopeLength);

    // Re-create any placed objects and vehicles.
    for (const extra of this.extras) this.spawnExtra(extra);

    // Run state.
    this.runStart = performance.now();
    this.achieved = false;
    this.lastPercent = -1;
    this.lastCheck = 0;
    this.structReady = true;
    this.lastBallImpact = 0;
    this.prevBallSpeed = 0;
    this.hover = null;
    if (this.highlight) this.highlight.visible = false;
    if (this.ghost) this.ghost.visible = false;
    this.applyView('hero', true);
    this.syncAllBlocks();
    this.updateBallVisuals();
    this.checkScoring(performance.now(), true);
  }

  resetScene(): void {
    if (!this.currentBp) return;
    this.loadBlueprint(this.currentBp);
  }

  /** One rebuild for the reset manager: repairs the structure and can remove placed items or switch building. */
  resetSite(options: { clearExtras?: boolean; blueprint?: Blueprint } = {}): void {
    if (options.clearExtras && this.extras.length) {
      this.extras = [];
      this.callbacks.onExtrasChanged?.(0);
    }
    const bp = options.blueprint ?? this.currentBp;
    if (bp) this.loadBlueprint(bp);
  }

  placeExtra(bp: Blueprint): boolean {
    if (bp.category === 'building') return false;
    const slots = bp.category === 'object' ? OBJECT_SLOTS : VEHICLE_SLOTS;
    const used = new Set(
      this.extras.filter((e) => e.bp.category === bp.category).map((e) => e.slot),
    );
    const free = slots.map((_, i) => i).filter((i) => !used.has(i));
    if (!free.length) {
      this.callbacks.onToast(
        `No free ${bp.category} spots. Clear placed items or reset the scene.`,
        'warn',
      );
      return false;
    }
    // Start in a free spot that does not overlap the building when one exists.
    const slot = free.find((i) => this.extraSlotClear(slots[i], bp)) ?? free[0];
    const s = slots[slot];
    const item: ExtraItem = { uid: this.nextExtraUid++, bp, slot, x: s.x, z: s.z };
    this.extras.push(item);
    if (this.currentBp) {
      // Only spawn immediately when the scene is already built.
      this.spawnExtra(item);
      this.callbacks.onToast(`${bp.name} placed on site. Drag it to move it.`, 'success');
      this.callbacks.onExtrasChanged?.(this.extras.length);
    }
    return true;
  }

  /** True when the item fits in the spot without touching the building footprint. */
  private extraSlotClear(pos: { x: number; z: number }, bp: Blueprint): boolean {
    const w = (bp.size[0] * bp.unit) / 2;
    const d = (bp.size[2] * bp.unit) / 2;
    // Allow the same small overhang past the pad edge that the start spots use.
    if (Math.abs(pos.x) > PAD_HALF_W + 0.4 - w || Math.abs(pos.z) > PAD_HALF_D + 0.4 - d) return false;
    if (!this.currentBp) return true;
    const halfW = (this.currentBp.size[0] * this.currentBp.unit) / 2;
    const halfD = (this.currentBp.size[2] * this.currentBp.unit) / 2;
    return Math.abs(pos.x) - w >= halfW + 0.15 || Math.abs(pos.z) - d >= halfD + 0.15;
  }

  /** Moves a placed item so its centre sits at (x, z). Used by dragging and by checks. */
  moveExtra(uid: number, x: number, z: number): boolean {
    const item = this.extras.find((e) => e.uid === uid);
    if (!item) return false;
    this.moveExtraTo(item, clamp(x, EXTRA_MIN_X, EXTRA_MAX_X), clamp(z, EXTRA_MIN_Z, EXTRA_MAX_Z));
    return true;
  }

  private moveExtraTo(item: ExtraItem, x: number, z: number): void {
    const dx = x - item.x;
    const dz = z - item.z;
    const dy = groundYAt(x, z) - groundYAt(item.x, item.z);
    if (dx === 0 && dy === 0 && dz === 0) return;
    item.x = x;
    item.z = z;
    const dirty = new Set<Batch>();
    for (const b of this.blocks) {
      if (b.extraUid !== item.uid) continue;
      const t = b.body.translation();
      const nx = t.x + dx;
      const ny = t.y + dy;
      const nz = t.z + dz;
      this.tmpV.set(nx, ny, nz);
      b.body.setTranslation(this.tmpV, true);
      if (b.active) {
        // Moving a damaged item: stop it sliding so it settles in the new spot.
        b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        b.body.wakeUp();
      }
      b.home.set(nx, ny, nz);
      this.syncBlockMatrix(b);
      dirty.add(b.batch);
    }
    for (const batch of dirty) batch.mesh.instanceMatrix.needsUpdate = true;
  }

  clearExtras(): void {
    if (!this.extras.length) return;
    this.extras = [];
    this.callbacks.onExtrasChanged?.(0);
    this.resetScene();
  }

  getExtraCount(): number {
    return this.extras.length;
  }

  swingBall(): void {
    if (!this.ballBody) return;
    if (this.dragState === 'ball') return;
    if (this.autoSwing) return;
    const b = this.ballBody;
    const v = b.linvel();
    const speed = Math.hypot(v.x, v.y, v.z);
    if (speed > 2.2) {
      const m = b.mass();
      b.wakeUp();
      b.applyImpulse({ x: -this.swingDir.x * m * 6.8, y: m * 1.0, z: -this.swingDir.z * m * 6.8 }, true);
      this.audio.whoosh();
      this.callbacks.onBallSwing?.();
      return;
    }
    const theta0 = this.currentBallTheta();
    b.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    // Release speed follows a real pendulum drop from the pull angle, with a small game boost.
    const L = this.ballRopeLength;
    const releaseSpeed = clamp(
      SWING_BOOST * Math.sqrt(2 * 9.81 * L * (1 - Math.cos(this.swingPullAngle))),
      SWING_SPEED_MIN,
      SWING_SPEED_MAX,
    );
    this.autoSwing = {
      phase: 'pull',
      t: 0,
      from: theta0,
      to: this.craneSide * this.swingPullAngle,
      speed: releaseSpeed,
    };
    this.audio.whoosh();
    this.callbacks.onBallSwing?.();
  }

  detonate(): boolean {
    if (this.pendingBlasts.length > 0) return false;
    if (!this.bombs.length) {
      this.callbacks.onToast('No charges planted. Use the Explosives tool and click a block.', 'info');
      return false;
    }
    const ordered = this.bombs.slice().sort((a, b) => a.id - b.id);
    const scheduled: Array<{ pos: THREE.Vector3; delay: number }> = [];
    ordered.forEach((bomb) => {
      const pos = new THREE.Vector3();
      this.bombWorldPos(bomb, pos);
      let delay = 0;
      if (scheduled.length) {
        // Charges near the previous one crack off in a fast chain; far ones roll across in a slower wave.
        let nearest = Infinity;
        for (const s of scheduled) nearest = Math.min(nearest, s.pos.distanceTo(pos));
        delay = scheduled[scheduled.length - 1].delay + (nearest <= 5.0 ? 0.055 : 0.26);
      }
      scheduled.push({ pos, delay });
      this.pendingBlasts.push({
        pos,
        delay,
        scale: 0.92 + ((bomb.seed * 37) % 1) * 0.18,
      });
      bomb.group.removeFromParent();
      bomb.block.bombCount = Math.max(0, bomb.block.bombCount - 1);
    });
    this.bombs = [];
    this.hover = null;
    if (this.highlight) this.highlight.visible = false;
    if (this.ghost) this.ghost.visible = false;
    this.callbacks.onBombCount(0, MAX_BOMBS);
    this.audio.plant();
    return true;
  }

  setView(view: ViewPreset): void {
    this.applyView(view, false);
  }

  addShake(amount: number): void {
    this.shake = Math.min(1.1, this.shake + amount);
  }

  /* ------------------------------------------------------------------ */
  /* Crane rig controls                                                  */
  /* ------------------------------------------------------------------ */

  getRigState(): {
    rope: number;
    ropeMin: number;
    ropeMax: number;
    ropeBase: number;
    ropeStep: number;
    craneX: number;
    craneZ: number;
    reach: number;
    reachMin: number;
    reachMax: number;
    reachStep: number;
    craneMinX: number;
    craneMaxX: number;
    craneMaxZ: number;
    stepX: number;
    stepZ: number;
    side: 1 | -1;
    pullAngle: number;
    angleMin: number;
    angleMax: number;
    angleStep: number;
    yaw: number;
    yawDeg: number;
    yawMin: number;
    yawMax: number;
    yawStep: number;
    jibY: number;
    jibMin: number;
    jibMax: number;
    heightStep: number;
    view: ViewPreset;
    cabView: CabLook;
    cabFov: number;
    cabFovMin: number;
    cabFovMax: number;
    cabFovStep: number;
  } {
    return {
      rope: this.ballRopeLength,
      ropeMin: this.ropeMin,
      ropeMax: this.ropeMax,
      ropeBase: this.ballRopeBase,
      ropeStep: ROPE_STEP,
      reach: this.jibAnchorX() - TOWER_X,
      reachMin: this.ballAnchorBaseX + JIB_REACH_MIN - TOWER_X,
      reachMax: this.ballAnchorBaseX + JIB_REACH_MAX - TOWER_X,
      reachStep: JIB_REACH_STEP,
      craneX: this.craneOffset.x,
      craneZ: this.craneOffset.z,
      craneMinX: this.craneMinX(),
      craneMaxX: this.craneMaxX(),
      craneMaxZ: CRANE_DZ_MAX,
      stepX: CRANE_STEP_X,
      stepZ: CRANE_STEP_Z,
      side: this.craneSide,
      pullAngle: this.swingPullAngle,
      angleMin: SWING_ANGLE_MIN,
      angleMax: SWING_ANGLE_MAX,
      angleStep: SWING_ANGLE_STEP,
      yaw: this.craneYaw,
      yawDeg: Math.round((this.craneYaw * 180) / Math.PI),
      yawMin: -CRANE_YAW_MAX,
      yawMax: CRANE_YAW_MAX,
      yawStep: CRANE_YAW_STEP,
      jibY: this.jibY,
      jibMin: this.craneYMin,
      jibMax: this.craneYMax,
      heightStep: CRANE_HEIGHT_STEP,
      view: this.currentView,
      cabView: this.cabView,
      cabFov: this.cabFov,
      cabFovMin: CAB_FOV_MIN,
      cabFovMax: CAB_FOV_MAX,
      cabFovStep: CAB_FOV_STEP,
    };
  }

  /** Longer rope drops the ball lower; shorter rope lifts it for higher hits. */
  setRopeLength(length: number): number {
    const L = clamp(length, this.ropeMin, this.ropeMax);
    if (Math.abs(L - this.ballRopeLength) < 1e-4) return this.ballRopeLength;
    this.ballRopeLength = L;
    const b = this.ballBody;
    if (!b || this.autoSwing) return this.ballRopeLength;
    if (this.dragState === 'ball') {
      this.ballPosFromAngle(this.dragAngle, this.tmpV);
      b.setNextKinematicTranslation(this.tmpV);
    } else {
      // A dynamic ball is pulled onto the new arc by constrainBallToRope; a shorter rope lifts it.
      b.wakeUp();
    }
    return this.ballRopeLength;
  }

  adjustRope(delta: number): number {
    return this.setRopeLength(this.ballRopeLength + delta);
  }

  /** Raises the crane one part at a time: 0 none, 1 base, 2 verticals, 3 cockpit, 4 horizontal, 5 ball and rope. */
  setCraneBuildStage(stage: number): number {
    const next = clamp(Math.round(stage), 0, CRANE_BUILD_STAGE_FULL);
    if (next === this.craneBuildStage) return next;
    this.craneBuildStage = next;
    this.applyCraneBuildStage();
    return next;
  }

  getCraneBuildStage(): number {
    return this.craneBuildStage;
  }

  /** While locked, pointer input only orbits the camera: no ball drag, charges or weapons. */
  setInputLocked(locked: boolean): void {
    if (this.inputLocked === locked) return;
    this.inputLocked = locked;
    if (locked) {
      this.cancelPointerInteraction();
      this.clearHover();
    }
    this.updateCursor();
  }

  private applyCraneBuildStage(): void {
    this.applyCranePartVisibility();
    // The ball and rope hang last: remove the ball until the crew fits it.
    if (this.craneBuildStage >= CRANE_BUILD_STAGE_FULL) {
      if (!this.ballBody && !this.ballGroup) {
        this.createBall(this.anchorPoint.x, this.anchorPoint.y, this.ballRopeLength);
        this.updateBallVisuals();
      }
    } else if (this.ballBody || this.ballGroup) {
      this.removeBall();
    }
  }

  private applyCranePartVisibility(): void {
    if (!this.crane) return;
    CRANE_PART_ORDER.forEach((key, index) => {
      const part = this.crane?.parts[key];
      if (part) part.visible = this.craneBuildStage >= index + 1;
    });
    this.setCabMeshesVisible(this.currentView !== 'cab');
  }

  /** Turns the upper crane around the mast. +1 turns left from the cab, -1 turns right. */
  rotateCrane(direction: 1 | -1): number {
    return this.setCraneYaw(this.craneYaw + direction * CRANE_YAW_STEP);
  }

  setCraneYaw(yaw: number): number {
    const next = clamp(yaw, -CRANE_YAW_MAX, CRANE_YAW_MAX);
    if (Math.abs(next - this.craneYaw) < 1e-5) return this.craneYaw;
    const theta = clamp(this.currentBallTheta(), -DRAG_LIMIT, DRAG_LIMIT);
    this.craneYaw = next;
    this.applyCraneTransform(0, 0, false);
    this.repositionBall(theta);
    this.updateBallVisuals();
    return this.craneYaw;
  }

  /** Raises or lowers the jib and cab. The rope length is kept when the pad clearance allows it. */
  adjustCraneHeight(delta: number): number {
    const next = clamp(this.jibY + delta, this.craneYMin, this.craneYMax);
    if (Math.abs(next - this.jibY) < 1e-4) return this.jibY;
    const theta = clamp(this.currentBallTheta(), -DRAG_LIMIT, DRAG_LIMIT);
    this.jibY = next;
    this.rebuildCrane();
    this.updateRopeBounds();
    this.repositionBall(theta);
    this.updateBallVisuals();
    return this.jibY;
  }

  /** Extends or retracts the jib so the trolley and rope sit further from or closer to the mast and cab. */
  adjustJibReach(delta: number): number {
    const next = clamp(this.jibReach + delta, JIB_REACH_MIN, JIB_REACH_MAX);
    if (Math.abs(next - this.jibReach) < 1e-4) return this.jibReach;
    const theta = clamp(this.currentBallTheta(), -DRAG_LIMIT, DRAG_LIMIT);
    this.jibReach = next;
    this.computeFraming();
    this.rebuildCrane();
    this.repositionBall(theta);
    // A centred lens and free look belong to the cockpit: leave the cab camera as it is.
    if (this.currentView !== 'cab') this.applyView(this.currentView, false);
    this.updateBallVisuals();
    return this.jibReach;
  }

  /** World x of the trolley and rope anchor for the current jib reach. */
  private jibAnchorX(): number {
    return this.ballAnchorBaseX + this.jibReach;
  }

  private rebuildCrane(): void {
    if (this.craneGroup) {
      disposeObject(this.craneGroup);
      this.craneGroup.removeFromParent();
      this.craneGroup = null;
      this.crane = null;
    }
    const crane = createCrane(this.jibY, this.jibAnchorX());
    this.crane = crane;
    this.craneGroup = crane.group;
    this.scene.add(crane.group);
    this.applyCraneTransform(0, 0, false);
    this.applyCranePartVisibility();
  }

  /** The outer cab shell would block the first-person camera, so hide it while in the cockpit. */
  private setCabMeshesVisible(visible: boolean): void {
    if (!this.craneGroup) return;
    this.craneGroup.traverse((obj) => {
      if (obj.name.startsWith('crane-cab')) obj.visible = visible && this.craneBuildStage >= 3;
    });
  }

  private updateRopeBounds(): void {
    this.ropeMax = Math.max(this.ropeMin + 0.2, this.anchorPoint.y - PAD_TOP - BALL_RADIUS - 0.18);
    this.ballRopeLength = clamp(this.ballRopeLength, this.ropeMin, this.ropeMax);
  }

  /** Places the ball at the given swing angle on the current swing plane, at rest. */
  private repositionBall(theta: number): void {
    this.autoSwing = null;
    if (this.dragState === 'ball') {
      this.dragState = 'none';
      this.dragHistory = [];
    }
    const b = this.ballBody;
    if (!b) return;
    this.ballPosFromAngle(theta, this.tmpV);
    b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    b.setTranslation(this.tmpV, true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    b.wakeUp();
    this.updateCursor();
  }

  /** Signed swing angle of the ball in the current swing plane. */
  private currentBallTheta(): number {
    const b = this.ballBody;
    if (!b) return 0;
    const p = b.translation();
    const rx = p.x - this.anchorPoint.x;
    const rz = p.z - this.anchorPoint.z;
    const radial = rx * this.swingDir.x + rz * this.swingDir.z;
    return Math.atan2(this.craneSide * radial, -(p.y - this.anchorPoint.y));
  }

  /** Horizontal travel: 4 m away from the structure and only 0.4 m toward it, so the hanging ball never touches it at rest. */
  private craneMinX(): number {
    return this.craneSide === 1 ? CRANE_DX_MIN : -CRANE_DX_MAX;
  }

  private craneMaxX(): number {
    return this.craneSide === 1 ? CRANE_DX_MAX : -CRANE_DX_MIN;
  }

  setCraneOffset(x: number, z: number): { x: number; z: number } {
    const nx = clamp(x, this.craneMinX(), this.craneMaxX());
    const nz = clamp(z, -CRANE_DZ_MAX, CRANE_DZ_MAX);
    const ox = nx - this.craneOffset.x;
    const oz = nz - this.craneOffset.z;
    if (Math.abs(ox) < 1e-5 && Math.abs(oz) < 1e-5) return { ...this.craneOffset };
    this.craneOffset = { x: nx, z: nz };
    this.applyCraneTransform(ox, oz);
    // Pan the camera with the crane so the site stays framed and the structure shifts relative to it.
    if (ox !== 0) {
      this.baseTarget.x += ox;
      this.camDes.tx += ox;
      this.camCur.tx += ox;
    }
    this.updateBallVisuals();
    return { ...this.craneOffset };
  }

  moveCraneBy(dx: number, dz: number): { x: number; z: number } {
    return this.setCraneOffset(this.craneOffset.x + dx, this.craneOffset.z + dz);
  }

  /** +1: crane on the left, ball swings left. -1: mirrored crane on the right, ball swings right. */
  setSwingSide(side: 1 | -1): void {
    const next: 1 | -1 = side < 0 ? -1 : 1;
    if (next === this.craneSide) return;
    this.craneSide = next;
    // Keep the crane within the new side's travel so the ball hangs clear of the structure.
    this.craneOffset.x = clamp(this.craneOffset.x, this.craneMinX(), this.craneMaxX());
    this.applyCraneTransform(0, 0, false);
    this.resetBallToRest();
    this.refreshBaseTarget();
    this.applyView(this.currentView, false);
    this.updateBallVisuals();
  }

  setSwingAngle(rad: number): number {
    this.swingPullAngle = clamp(rad, SWING_ANGLE_MIN, SWING_ANGLE_MAX);
    return this.swingPullAngle;
  }

  adjustSwingAngle(delta: number): number {
    return this.setSwingAngle(this.swingPullAngle + delta);
  }

  resetRig(): void {
    this.craneSide = 1;
    this.craneOffset = { x: 0, z: 0 };
    this.swingPullAngle = SWING_ANGLE_DEFAULT;
    this.craneYaw = 0;
    this.jibY = this.craneBaseJibY;
    this.jibReach = 0;
    this.computeFraming();
    this.rebuildCrane();
    this.updateRopeBounds();
    this.ballRopeLength = clamp(this.ballRopeBase, this.ropeMin, this.ropeMax);
    this.resetBallToRest();
    this.resetCabLook();
    this.applyView(this.currentView, false);
    this.updateBallVisuals();
  }

  /** Moves the crane group, sheave, anchor and swing plane for the current side, yaw and offset. */
  private applyCraneTransform(ox = 0, oz = 0, moveBall = true): void {
    const side = this.craneSide;
    const c = Math.cos(this.craneYaw);
    const s = Math.sin(this.craneYaw);
    this.swingDir.set(side * c, 0, -side * s);
    const mastX = side * TOWER_X + this.craneOffset.x;
    const mastZ = this.craneOffset.z;
    const reach = this.jibAnchorX() - TOWER_X;
    this.anchorPoint.set(
      mastX + this.swingDir.x * reach,
      this.jibY - 0.58,
      mastZ + this.swingDir.z * reach,
    );
    if (this.craneGroup) {
      this.craneGroup.scale.x = side;
      this.craneGroup.position.set(this.craneOffset.x, 0, this.craneOffset.z);
      if (this.crane) this.crane.slew.rotation.y = side * this.craneYaw;
    }
    if (!moveBall || !this.ballBody || this.autoSwing) return;
    if (this.dragState === 'ball') {
      this.ballPosFromAngle(this.dragAngle, this.tmpV);
      this.ballBody.setNextKinematicTranslation(this.tmpV);
      return;
    }
    if (ox !== 0 || oz !== 0) {
      const p = this.ballBody.translation();
      this.ballBody.setTranslation({ x: p.x + ox, y: p.y, z: p.z + oz }, true);
      this.ballBody.wakeUp();
    }
  }

  /** Stops any swing and hangs the ball straight under the sheave at the current rope length. */
  private resetBallToRest(): void {
    this.autoSwing = null;
    if (this.dragState === 'ball') {
      this.dragState = 'none';
      this.dragHistory = [];
    }
    const b = this.ballBody;
    if (!b) return;
    this.tmpV.set(this.anchorPoint.x, this.anchorPoint.y - this.ballRopeLength, this.anchorPoint.z);
    b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    b.setTranslation(this.tmpV, true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    b.wakeUp();
    this.updateCursor();
  }

  getDebugState(): Record<string, unknown> {
    const bp = this.ballBody ? this.ballBody.translation() : null;
    const bv = this.ballBody ? this.ballBody.linvel() : null;
    return {
      blocks: this.blocks.length,
      structureBlocks: this.targetBlocks.length,
      extras: this.extras.length,
      active: this.blocks.length - this.inactive.size,
      inactive: this.inactive.size,
      collapsed: this.objective.collapsed,
      percent: this.lastPercent,
      target: this.objective.target,
      bombs: this.bombs.length,
      pendingBlasts: this.pendingBlasts.length,
      achieved: this.achieved,
      tool: this.tool,
      blueprint: this.currentBp?.name ?? null,
      blueprintId: this.currentBp?.id ?? null,
      ball: bp ? { x: bp.x, y: bp.y, z: bp.z, vx: bv?.x ?? 0, vy: bv?.y ?? 0, vz: bv?.z ?? 0 } : null,
      anchor: { x: this.anchorPoint.x, y: this.anchorPoint.y, z: this.anchorPoint.z },
      rope: this.ballRopeLength,
      rig: {
        jibReach: this.jibReach,
        ropeMin: this.ropeMin,
        ropeMax: this.ropeMax,
        ropeBase: this.ballRopeBase,
        craneX: this.craneOffset.x,
        craneZ: this.craneOffset.z,
        side: this.craneSide,
        pullAngle: this.swingPullAngle,
        angleDeg: Math.round((this.swingPullAngle * 180) / Math.PI),
        yaw: this.craneYaw,
        yawDeg: Math.round((this.craneYaw * 180) / Math.PI),
        jibY: this.jibY,
        jibMin: this.craneYMin,
        jibMax: this.craneYMax,
        cabView: this.cabView,
        cabFov: this.cabFov,
        cabLookYaw: this.cabLookYaw,
        cabLookPitch: this.cabLookPitch,
      },
      view: this.currentView,
      cam: { ...this.camCur },
      extraItems: this.extras.map((e) => ({ id: e.bp.id, uid: e.uid, slot: e.slot, x: +e.x.toFixed(2), z: +e.z.toFixed(2) })),
      mode: this.mode.id,
      xray: this.xray,
      containment: this.getContainmentState(),
      cleanup: { cleared: this.cleanupCleared, workers: this.cleanupWorkers.map((w) => w.state) },
      scale: { surroundings: this.sizeScale, height: this.structInfo.height, width: this.structInfo.width, top: this.structInfo.top, anchorX: this.structInfo.anchorX, jibY: this.jibY },
      weapons: { ...this.ammo },
      projectiles: this.projectiles.length,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Blocks and physics                                                  */
  /* ------------------------------------------------------------------ */

  private createBlock(
    cell: Cell,
    size: [number, number, number],
    origin: { x: number; y: number; z: number },
    u: number,
    role: 'structure' | 'extra',
    bpId: string,
    groupKey: string,
    extraUid: number,
  ): Block | null {
    const batch = this.batches[cell.mat];
    if (!batch || batch.blocks.length >= BLOCK_CAP) return null;
    const wx = origin.x + (cell.x - (size[0] - 1) / 2) * u;
    const wy = origin.y + (cell.y + 0.5) * u;
    const wz = origin.z + (cell.z - (size[2] - 1) / 2) * u;

    // Every block begins as a fixed body. It turns dynamic on the first hit.
    // This holds overhangs (letter crossbars, cornices, balconies) together without glue.
    const physics = this.physicsFor(cell.mat);
    const bodyDesc = RAPIER.RigidBodyDesc.fixed()
      .setTranslation(wx, wy, wz)
      .setLinearDamping(physics.linearDamping)
      .setAngularDamping(physics.angularDamping);
    const body = this.world.createRigidBody(bodyDesc);
    const half = u * 0.5 - 0.0015;
    const colDesc = RAPIER.ColliderDesc.cuboid(half, half, half)
      .setDensity(this.densityFor(cell.mat, physics) * (role === 'structure' ? this.structureDensityScale : 1))
      .setFriction(physics.friction)
      .setRestitution(physics.restitution);
    this.world.createCollider(colDesc, body);

    const index = batch.blocks.length;
    const columnKey = `${groupKey}|${cell.x}|${cell.z}`;
    const block: Block = {
      id: this.nextBlockId++,
      body,
      mat: cell.mat,
      color: cell.color,
      u,
      batch,
      index,
      home: new THREE.Vector3(wx, wy, wz),
      role,
      extraUid,
      bpId,
      gx: cell.x,
      gy: cell.y,
      gz: cell.z,
      columnKey,
      active: false,
      collapsed: false,
      lastDust: -1e9,
      bombCount: 0,
    };
    this.inactive.add(block);
    let column = this.columns.get(columnKey);
    if (!column) {
      column = [];
      this.columns.set(columnKey, column);
    }
    column.push(block);
    batch.blocks.push(block);
    batch.mesh.count = batch.blocks.length;
    // Block picking uses the batch bounding sphere, so mark it for a fresh fit.
    batch.mesh.boundingSphere = null;
    batch.mesh.setColorAt(index, this.tmpColor.set(this.xray ? '#ffffff' : modeColor(cell.color, this.mode, cell.mat)));
    if (batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
    this.dummy.position.set(wx, wy, wz);
    this.dummy.quaternion.identity();
    this.dummy.scale.setScalar(u);
    this.dummy.updateMatrix();
    batch.mesh.setMatrixAt(index, this.dummy.matrix);
    batch.mesh.instanceMatrix.needsUpdate = true;
    this.blocks.push(block);
    this.blockById.set(block.id, block);
    return block;
  }

  private spawnExtra(item: ExtraItem): void {
    const bp = item.bp;
    const origin = { x: item.x, y: groundYAt(item.x, item.z), z: item.z };
    const groupKey = `extra-${item.uid}`;
    for (const cell of bp.cells) {
      this.createBlock(cell, bp.size, origin, bp.unit, 'extra', bp.id, groupKey, item.uid);
    }
  }

  private syncAllBlocks(): void {
    for (const block of this.blocks) this.syncBlockMatrix(block);
    for (const batch of this.batchList.all) {
      if (batch.blocks.length) batch.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private syncBlockMatrix(block: Block): void {
    const t = block.body.translation();
    const r = block.body.rotation();
    this.dummy.position.set(t.x, t.y, t.z);
    this.dummy.quaternion.set(r.x, r.y, r.z, r.w);
    this.dummy.scale.setScalar(block.u);
    this.dummy.updateMatrix();
    block.batch.mesh.setMatrixAt(block.index, this.dummy.matrix);
    // A moved block changes the batch bounds; picks refit them when needed.
    block.batch.mesh.boundingSphere = null;
  }

  private clearSceneContent(): void {
    for (const p of this.projectiles) {
      this.weaponRoot.remove(p.group);
      disposeObject(p.group);
    }
    this.projectiles = [];
    this.ammo = { ...WEAPON_MAX };
    this.callbacks.onWeaponsChanged?.({ ...this.ammo });
    this.autoSwing = null;
    this.dragState = 'none';
    this.extraDrag = null;
    this.blastDown = null;
    this.hover = null;
    this.pendingBlasts = [];
    this.collapseFx = [];
    const pointers = [this.activePointer, this.pinchPointer];
    this.activePointer = null;
    this.pinchPointer = null;
    this.pinchDist = 0;
    for (const id of pointers) {
      if (id === null) continue;
      try {
        this.canvas.releasePointerCapture(id);
      } catch {
        /* ignore */
      }
    }
    this.structReady = false;

    for (const bomb of this.bombs) {
      bomb.group.removeFromParent();
      bomb.block.bombCount = Math.max(0, bomb.block.bombCount - 1);
    }
    this.bombs = [];
    this.callbacks.onBombCount(0, MAX_BOMBS);

    for (const block of this.blocks) {
      this.world.removeRigidBody(block.body);
    }
    this.blocks = [];
    this.targetBlocks = [];
    this.columns.clear();
    this.inactive.clear();
    this.blockById.clear();
    this.containment.escaped.clear();
    this.containment.count = 0;
    this.cleanupCleared = 0;
    this.cleanupSeenAt.clear();
    this.resetCleanupWorkers();
    this.acc = 0;
    for (const key of MAT_KEYS) {
      const batch = this.batches[key];
      batch.blocks = [];
      batch.mesh.count = 0;
      batch.mesh.boundingSphere = null;
    }

    this.removeBall();
    if (this.craneGroup) {
      disposeObject(this.craneGroup);
      this.craneGroup.removeFromParent();
      this.craneGroup = null;
      this.crane = null;
    }
    this.fx.clear();
    this.shake = 0;
    this.objective = { total: 0, collapsed: 0, target: 0.85 };
  }

  private pickBlock(clientX: number, clientY: number): { block: Block; point: THREE.Vector3 } | null {
    this.setRay(clientX, clientY);
    const hits = this.raycaster.intersectObjects(this.batchList.meshes, false);
    for (const hit of hits) {
      if (hit.instanceId === undefined) continue;
      const batch = this.meshToBatch.get(hit.object.uuid);
      if (!batch) continue;
      const block = batch.blocks[hit.instanceId];
      if (block && !block.removed) return { block, point: hit.point.clone() };
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Crane, rope and ball                                                */
  /* ------------------------------------------------------------------ */

  private createBall(anchorX: number, anchorY: number, ropeLength: number): void {
    const ax = anchorX;
    const ay = anchorY;
    const az = this.anchorPoint.z;
    const startY = ay - ropeLength;
    this.ballBody = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(ax, startY, az)
        .setLinearDamping(0.012)
        .setAngularDamping(0.22)
        .setCcdEnabled(true)
        .setCanSleep(true),
    );
    this.world.createCollider(
      RAPIER.ColliderDesc.ball(BALL_RADIUS)
        .setDensity(18)
        .setFriction(0.55)
        .setRestitution(0.12),
      this.ballBody,
    );
    // The rope is enforced by a position/velocity projection after each physics step
    // (see constrainBallToRope). A native rope joint added energy under heavy impacts.

    const group = new THREE.Group();
    group.name = 'wrecking-ball';
    const sphereMat = new THREE.MeshStandardMaterial({
      map: this.ballTextures.map,
      bumpMap: this.ballTextures.bump,
      bumpScale: 0.04,
      metalness: 0.9,
      roughness: 0.24,
      envMapIntensity: 1.65,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 48, 36), sphereMat);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
    this.ballMesh = sphere;

    // Raised steel equator ring for a chunky, readable silhouette.
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf0ad36,
      roughness: 0.32,
      metalness: 0.6,
      envMapIntensity: 1.2,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(BALL_RADIUS * 0.985, 0.075, 12, 64), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);

    const lugMat = new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.42, metalness: 0.75 });
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 12), lugMat);
    lug.position.y = BALL_RADIUS + 0.04;
    lug.castShadow = true;
    group.add(lug);

    // Pulsing grab ring, shown in Wrecking Ball mode.
    const hintMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      toneMapped: false,
    });
    const hint = new THREE.Mesh(new THREE.TorusGeometry(BALL_RADIUS * 1.14, 0.022, 8, 64), hintMat);
    hint.rotation.x = Math.PI / 2;
    hint.visible = false;
    group.add(hint);
    this.ballHint = hint;

    group.position.set(ax, startY, az);
    this.scene.add(group);
    this.ballGroup = group;
    this.cable.visible = true;
  }

  private removeBall(): void {
    if (this.ballBody) {
      this.world.removeRigidBody(this.ballBody);
      this.ballBody = null;
    }
    if (this.ballGroup) {
      disposeObject(this.ballGroup);
      this.ballGroup.removeFromParent();
      this.ballGroup = null;
      this.ballMesh = null;
      this.ballHint = null;
    }
    this.cable.visible = false;
  }

  private ballPosFromAngle(theta: number, out: THREE.Vector3): THREE.Vector3 {
    const L = this.ballRopeLength;
    const q = this.craneSide * L * Math.sin(theta);
    return out.set(
      this.anchorPoint.x + this.swingDir.x * q,
      this.anchorPoint.y - L * Math.cos(theta),
      this.anchorPoint.z + this.swingDir.z * q,
    );
  }

  /** Keeps the dynamic ball on its pendulum arc without adding energy. */
  private constrainBallToRope(): void {
    const b = this.ballBody;
    if (!b || this.dragState === 'ball' || this.autoSwing) return;
    const p = b.translation();
    const a = this.anchorPoint;
    const L = this.ballRopeLength;
    const dx = p.x - a.x;
    const dy = p.y - a.y;
    const dz = p.z - a.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > L) {
      const nx = dx / dist;
      const ny = dy / dist;
      const nz = dz / dist;
      b.setTranslation({ x: a.x + nx * L, y: a.y + ny * L, z: a.z + nz * L }, true);
      const v = b.linvel();
      const vr = v.x * nx + v.y * ny + v.z * nz;
      let vx = v.x;
      let vy = v.y;
      let vz = v.z;
      if (vr > 0) {
        vx -= nx * vr;
        vy -= ny * vr;
        vz -= nz * vr;
      }
      // Hard speed cap keeps any solver spike from flinging the ball across the lot.
      const sp = Math.hypot(vx, vy, vz);
      const cap = 21;
      if (sp > cap) {
        const k = cap / sp;
        vx *= k;
        vy *= k;
        vz *= k;
      }
      b.setLinvel({ x: vx, y: vy, z: vz }, true);
    }
  }

  private releaseBallAtAngle(theta: number, omega: number): void {
    const b = this.ballBody;
    if (!b) return;
    const L = this.ballRopeLength;
    this.ballPosFromAngle(theta, this.tmpV);
    b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    b.setTranslation(this.tmpV, true);
    const qdot = this.craneSide * omega * L * Math.cos(theta);
    const vy = omega * L * Math.sin(theta);
    b.setLinvel({ x: this.swingDir.x * qdot, y: vy, z: this.swingDir.z * qdot }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    if (Math.abs(omega) * L > 0.6) this.audio.whoosh();
  }

  private updateAutoSwing(dt: number): void {
    const a = this.autoSwing;
    const b = this.ballBody;
    if (!a || !b) {
      this.autoSwing = null;
      return;
    }
    a.t += dt;
    if (a.phase === 'pull') {
      const k = Math.min(1, a.t / 0.85);
      const ang = a.from + (a.to - a.from) * smooth(k);
      this.ballPosFromAngle(ang, this.tmpV);
      b.setNextKinematicTranslation(this.tmpV);
      if (k >= 1) {
        a.phase = 'hold';
        a.t = 0;
      }
    } else {
      this.ballPosFromAngle(a.to, this.tmpV);
      b.setNextKinematicTranslation(this.tmpV);
      if (a.t >= 0.1) {
        this.releaseBallAtAngle(a.to, (-this.craneSide * a.speed) / this.ballRopeLength);
        this.autoSwing = null;
      }
    }
  }

  private cancelBallDrag(): void {
    if (this.dragState !== 'ball') return;
    this.dragState = 'none';
    this.dragHistory = [];
    const b = this.ballBody;
    if (!b) return;
    b.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.updateCursor();
  }

  private updateBallVisuals(): void {
    const b = this.ballBody;
    const group = this.ballGroup;
    if (!b || !group) return;
    const p = b.translation();
    const r = b.rotation();
    group.position.set(p.x, p.y, p.z);
    group.quaternion.set(r.x, r.y, r.z, r.w);

    // Cable from sheave to the top lug.
    const topX = p.x;
    const topY = p.y + BALL_RADIUS * 0.93;
    const topZ = p.z;
    const dx = topX - this.anchorPoint.x;
    const dy = topY - this.anchorPoint.y;
    const dz = topZ - this.anchorPoint.z;
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    this.cable.position.set(this.anchorPoint.x + dx * 0.5, this.anchorPoint.y + dy * 0.5, this.anchorPoint.z + dz * 0.5);
    this.tmpV.set(dx / len, dy / len, dz / len);
    this.cable.quaternion.setFromUnitVectors(UP, this.tmpV);
    this.cable.scale.set(1, len, 1);

    if (this.ballHint) {
      const hintMat = this.ballHint.material as THREE.MeshBasicMaterial;
      this.ballHint.visible = this.tool === 'wreck' && this.dragState !== 'ball';
      hintMat.opacity = 0.55 + 0.3 * Math.sin(this.elapsed * 4.5);
      this.ballHint.scale.setScalar(1 + 0.035 * Math.sin(this.elapsed * 4.5));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Bombs                                                               */
  /* ------------------------------------------------------------------ */

  private initBombAssets(): void {
    const glow = this.makeGlowTexture();
    this.bombAssets = {
      red: new THREE.MeshStandardMaterial({ color: 0xd13f2c, roughness: 0.48, metalness: 0.15, envMapIntensity: 0.7 }),
      redDark: new THREE.MeshStandardMaterial({ color: 0xa52f22, roughness: 0.52, metalness: 0.15 }),
      band: new THREE.MeshStandardMaterial({ color: 0x1d2227, roughness: 0.55, metalness: 0.5 }),
      spark: new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false }),
      halo: new THREE.SpriteMaterial({
        map: glow,
        color: 0xff9b3d,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      stickGeo: new THREE.CylinderGeometry(0.1, 0.1, 0.56, 14),
      bandGeo: new THREE.CylinderGeometry(0.108, 0.108, 0.085, 14),
      fuseGeo: new THREE.CylinderGeometry(0.018, 0.022, 0.26, 6),
      tipGeo: new THREE.SphereGeometry(0.055, 10, 8),
    };
  }

  private makeGlowTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,235,180,1)');
    g.addColorStop(0.28, 'rgba(255,160,70,0.65)');
    g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  private initHighlights(): void {
    this.highlight = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, depthTest: false, toneMapped: false }),
    );
    this.highlightMat = this.highlight.material as THREE.LineBasicMaterial;
    this.highlight.renderOrder = 30;
    this.highlight.visible = false;
    this.highlight.frustumCulled = false;
    this.scene.add(this.highlight);

    // Small crosshair sprite to show where the charge will stick.
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.strokeStyle = 'rgba(255,205,120,1)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(32, 32, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(32, 7);
    ctx.lineTo(32, 22);
    ctx.moveTo(32, 42);
    ctx.lineTo(32, 57);
    ctx.moveTo(7, 32);
    ctx.lineTo(22, 32);
    ctx.moveTo(42, 32);
    ctx.lineTo(57, 32);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.ghost = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        opacity: 0.95,
        toneMapped: false,
      }),
    );
    this.ghost.renderOrder = 31;
    this.ghost.visible = false;
    this.ghost.scale.setScalar(0.62);
    this.scene.add(this.ghost);
  }

  private bombScaleFor(u: number): number {
    return clamp(u / 0.72, 0.55, 1.0);
  }

  private createBombGroup(seed: number): { group: THREE.Group; spark: THREE.Mesh; halo: THREE.Sprite } {
    const a = this.bombAssets!;
    const group = new THREE.Group();
    const offsets: Array<[number, number, number, number]> = [
      [-0.13, 0.0, 0.02, 0.08],
      [0.01, -0.01, -0.1, -0.06],
      [0.14, 0.0, 0.06, 0.11],
    ];
    offsets.forEach(([x, y, z, tilt], i) => {
      const stick = new THREE.Mesh(a.stickGeo, i === 1 ? a.redDark : a.red);
      stick.position.set(x, y, z);
      stick.rotation.z = tilt;
      stick.rotation.x = tilt * 0.5;
      stick.castShadow = true;
      group.add(stick);
      const band = new THREE.Mesh(a.bandGeo, a.band);
      band.position.set(x - Math.sin(tilt) * 0.1, y - 0.09, z);
      band.rotation.z = tilt;
      group.add(band);
    });
    const fuse = new THREE.Mesh(a.fuseGeo, a.band);
    fuse.position.set(0.02, 0.37, -0.04);
    fuse.rotation.z = 0.42;
    group.add(fuse);
    const spark = new THREE.Mesh(a.tipGeo, a.spark);
    spark.position.set(0.075, 0.5, -0.04);
    group.add(spark);
    const halo = new THREE.Sprite(a.halo);
    halo.position.set(0.05, 0.42, -0.04);
    halo.scale.setScalar(1.0 + (seed % 0.3));
    group.add(halo);
    return { group, spark, halo };
  }

  private bombWorldPos(bomb: Bomb, out: THREE.Vector3): THREE.Vector3 {
    const t = bomb.block.body.translation();
    const r = bomb.block.body.rotation();
    this.tmpQ.set(r.x, r.y, r.z, r.w);
    out.copy(bomb.local).applyQuaternion(this.tmpQ);
    out.x += t.x;
    out.y += t.y;
    out.z += t.z;
    return out;
  }

  private plantBomb(block: Block, hitPoint: THREE.Vector3): void {
    if (this.pendingBlasts.length > 0) return;
    if (this.bombs.length >= MAX_BOMBS) {
      this.callbacks.onToast(`Bomb limit reached (${MAX_BOMBS}). Detonate or reset.`, 'warn');
      return;
    }
    if (this.bombs.some((b) => b.block === block)) {
      this.callbacks.onToast('That block already has a charge.', 'info');
      return;
    }
    const t = block.body.translation();
    const r = block.body.rotation();
    this.tmpQ.set(r.x, r.y, r.z, r.w).invert();
    const local = new THREE.Vector3(hitPoint.x - t.x, hitPoint.y - t.y, hitPoint.z - t.z).applyQuaternion(this.tmpQ);
    const cap = block.u * 0.62;
    local.x = clamp(local.x, -cap, cap);
    local.y = clamp(local.y, -cap, cap);
    local.z = clamp(local.z, -cap, cap);

    const seed = (this.nextBombId * 0.6180339887) % 1;
    const built = this.createBombGroup(seed);
    const scale = this.bombScaleFor(block.u);
    built.group.scale.setScalar(scale);
    built.group.quaternion.set(r.x, r.y, r.z, r.w);
    const bomb: Bomb = {
      id: this.nextBombId++,
      block,
      local,
      group: built.group,
      spark: built.spark,
      halo: built.halo,
      seed,
    };
    this.bombRoot.add(built.group);
    this.bombs.push(bomb);
    block.bombCount++;
    this.bombWorldPos(bomb, this.tmpV);
    built.group.position.copy(this.tmpV);
    this.callbacks.onBombCount(this.bombs.length, MAX_BOMBS);
    this.audio.plant();
  }

  private syncBombs(time: number): void {
    for (const bomb of this.bombs) {
      this.bombWorldPos(bomb, this.tmpV);
      bomb.group.position.copy(this.tmpV);
      const r = bomb.block.body.rotation();
      bomb.group.quaternion.set(r.x, r.y, r.z, r.w);
      const pulse = 0.5 + 0.5 * Math.sin(time * 7 + bomb.id * 1.7);
      bomb.halo.scale.setScalar((0.9 + pulse * 0.45) * (0.75 + bomb.seed * 0.3));
      (bomb.halo.material as THREE.SpriteMaterial).opacity = 0.55;
      bomb.spark.scale.setScalar(0.85 + pulse * 0.55);
    }
  }

  private explodeAt(pos: THREE.Vector3, scale: number, payload?: BlastPayload): void {
    this.fx.explosion(pos, scale);
    this.audio.explode(scale);
    this.addShake(0.5 * scale);

    const R = payload ? payload.radius : 6.0 * scale;
    const R2 = R * R;
    const strength = payload ? payload.strength : 19 * scale;
    const lift = payload ? payload.lift : 0.42;
    const falloffPower = payload ? payload.falloff : 1.15;

    const pushBody = (body: RAPIER.RigidBody, massMul = 1): void => {
      const t = body.translation();
      const dx = t.x - pos.x;
      const dy = t.y - pos.y;
      const dz = t.z - pos.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > R2) return;
      const d = Math.sqrt(d2) || 0.001;
      const falloff = Math.pow(1 - d / R, falloffPower);
      if (falloff <= 0) return;
      // Direction with an upward bias so the blast lifts floors and opens the structure.
      let nx = dx / d + (Math.random() - 0.5) * 0.22;
      let ny = dy / d + lift * falloff + 0.14;
      let nz = dz / d + (Math.random() - 0.5) * 0.22;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      const j = strength * falloff * body.mass() * massMul;
      body.wakeUp();
      body.applyImpulse({ x: nx * j, y: ny * j, z: nz * j }, true);
      body.applyTorqueImpulse(
        {
          x: (Math.random() - 0.5) * j * 0.16,
          y: (Math.random() - 0.5) * j * 0.16,
          z: (Math.random() - 0.5) * j * 0.16,
        },
        true,
      );
    };

    for (const block of this.blocks) {
      if (!block.active) {
        const h = block.home;
        const d2 = (h.x - pos.x) ** 2 + (h.y - pos.y) ** 2 + (h.z - pos.z) ** 2;
        if (d2 > R2) continue;
        this.activateBlock(block, true);
      }
      pushBody(block.body, 1);
    }
    if (this.ballBody && this.dragState !== 'ball' && !this.autoSwing) {
      pushBody(this.ballBody, 0.55);
    }

    // Extra dust at pad level for theatre.
    this.fx.dustPuff(new THREE.Vector3(pos.x, Math.max(PAD_TOP + 0.1, 0.4), pos.z), 8, 1.7, 1.15);
  }

  private processPendingBlasts(dt: number): void {
    if (!this.pendingBlasts.length) return;
    for (let i = this.pendingBlasts.length - 1; i >= 0; i--) {
      const blast = this.pendingBlasts[i];
      blast.delay -= dt;
      if (blast.delay <= 0) {
        this.pendingBlasts.splice(i, 1);
        this.explodeAt(blast.pos, blast.scale);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Weapons: rockets, grenades and missiles                             */
  /* ------------------------------------------------------------------ */

  getWeaponState(): WeaponAmmo {
    return { ...this.ammo };
  }

  /** Fires a rocket, throws a grenade, or calls a missile at a world point. */
  fireWeapon(kind: WeaponId, target: THREE.Vector3): boolean {
    if (!this.structReady) return false;
    if (this.ammo[kind] <= 0) {
      this.callbacks.onToast(`${WEAPON_LABEL[kind]} empty. Reset the scene to reload.`, 'info');
      return false;
    }
    const aim = target.clone();
    aim.y = Math.max(aim.y, PAD_TOP + 0.25);
    const cam = this.camera.position;
    const pos = new THREE.Vector3();
    const vel = new THREE.Vector3();
    if (kind === 'grenade') {
      const dx = cam.x - aim.x;
      const dz = cam.z - aim.z;
      const hd = Math.hypot(dx, dz) || 1;
      const full = Math.hypot(dx, cam.y - aim.y, dz);
      const back = clamp(full * 0.38, 4.5, 9);
      pos.set(aim.x + (dx / hd) * back, PAD_TOP + 1.35, aim.z + (dz / hd) * back);
      const dist = pos.distanceTo(aim);
      const T = clamp(dist / 10, 0.55, 1.15);
      vel.set((aim.x - pos.x) / T, (aim.y - pos.y + 0.5 * 9.81 * T * T) / T, (aim.z - pos.z) / T);
    } else if (kind === 'missile') {
      // Comes down from high above the site on the camera side.
      const dx = cam.x - aim.x;
      const dz = cam.z - aim.z;
      const hd = Math.hypot(dx, dz) || 1;
      const lean = clamp(hd * 0.35, 5, 14);
      pos.set(aim.x + (dx / hd) * lean, aim.y + 19, aim.z + (dz / hd) * lean);
      vel.copy(aim).sub(pos).normalize().multiplyScalar(30);
    } else {
      // Shoulder launch from the viewer's side of the site.
      const dir = aim.clone().sub(cam);
      const dist = dir.length();
      dir.normalize();
      pos.copy(cam).addScaledVector(dir, Math.min(2.6, Math.max(0.8, dist * 0.35)));
      pos.y -= 0.35;
      vel.copy(aim).sub(pos).normalize().multiplyScalar(42);
    }
    const group = this.buildProjectileMesh(kind);
    group.position.copy(pos);
    if (kind !== 'grenade') group.quaternion.setFromUnitVectors(FORWARD, vel.clone().normalize());
    this.weaponRoot.add(group);
    this.projectiles.push({
      kind,
      group,
      pos,
      vel,
      target: aim,
      age: 0,
      trailT: 0,
      fuse: kind === 'grenade' ? 2.6 : 6,
    });
    this.ammo[kind]--;
    this.callbacks.onWeaponsChanged?.({ ...this.ammo });
    this.audio.launch(kind);
    return true;
  }

  private fireWeaponAt(kind: WeaponId, clientX: number, clientY: number): boolean {
    const pick = this.pickBlock(clientX, clientY);
    let target: THREE.Vector3 | null = pick ? pick.point.clone() : null;
    if (!target) {
      this.setRay(clientX, clientY);
      const ground = new THREE.Plane(UP, -PAD_TOP);
      target = this.raycaster.ray.intersectPlane(ground, new THREE.Vector3());
    }
    if (!target) {
      this.callbacks.onToast('Aim at the building or the ground.', 'info');
      return false;
    }
    return this.fireWeapon(kind, target);
  }

  private buildProjectileMesh(kind: WeaponId): THREE.Group {
    const group = new THREE.Group();
    group.name = `projectile-${kind}`;
    if (kind === 'grenade') {
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4f5d3c, roughness: 0.55, metalness: 0.35, envMapIntensity: 0.8 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0x2c333a, roughness: 0.45, metalness: 0.6 });
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xf0a43a, roughness: 0.4, metalness: 0.4 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12), bodyMat);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.13, 8), capMat);
      cap.position.y = 0.25;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 8, 20), bandMat);
      band.rotation.x = Math.PI / 2;
      group.add(body, cap, band);
    } else {
      const big = kind === 'missile';
      const len = big ? 1.9 : 0.95;
      const r = big ? 0.16 : 0.085;
      const bodyMat = new THREE.MeshStandardMaterial({ color: big ? 0xdfe3e8 : 0x8b9299, roughness: 0.4, metalness: 0.55, envMapIntensity: 1 });
      const noseMat = new THREE.MeshStandardMaterial({ color: big ? 0xff6a3d : 0xf2a13a, roughness: 0.35, metalness: 0.35, envMapIntensity: 1 });
      const finMat = new THREE.MeshStandardMaterial({ color: 0x2c333a, roughness: 0.5, metalness: 0.5 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xffb347, toneMapped: false });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), bodyMat);
      body.rotation.x = Math.PI / 2;
      group.add(body);
      const noseLen = big ? 0.55 : 0.32;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(r * 1.02, noseLen, 12), noseMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.z = len / 2 + noseLen / 2;
      group.add(nose);
      for (let i = 0; i < 4; i++) {
        const holder = new THREE.Group();
        holder.rotation.z = (i * Math.PI) / 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.44 : 0.26, 0.035, len * 0.24), finMat);
        fin.position.set(r + (big ? 0.15 : 0.09), 0, -len / 2 + len * 0.1);
        holder.add(fin);
        group.add(holder);
      }
      const flame = new THREE.Mesh(new THREE.ConeGeometry(r * 0.7, big ? 0.8 : 0.5, 8), glowMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.z = -len / 2 - (big ? 0.4 : 0.25);
      group.add(flame);
    }
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).castShadow = true;
    });
    return group;
  }

  private updateProjectiles(dt: number): void {
    if (!this.projectiles.length) return;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      p.trailT -= dt;
      let boomPos: THREE.Vector3 | null = null;
      let boomScale = 1;
      if (p.kind === 'grenade') {
        p.vel.y -= 9.81 * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.group.rotation.x += dt * 6.5;
        p.group.rotation.z += dt * 3.5;
        if (p.trailT <= 0) {
          this.fx.dustPuff(p.pos, 1, 0.16, 0.5);
          p.trailT = 0.09;
        }
        const hitGround = p.pos.y <= PAD_TOP + 0.22;
        const hitTarget = p.age > 0.1 && p.pos.distanceTo(p.target) <= 0.95;
        if (hitGround || hitTarget || p.age >= p.fuse) {
          boomPos = p.pos.clone();
          if (hitGround) boomPos.y = PAD_TOP + 0.3;
          boomScale = 0.75;
        }
      } else {
        const stepLen = p.vel.length() * dt;
        p.pos.addScaledVector(p.vel, dt);
        this.tmpV.copy(p.vel).normalize();
        p.group.quaternion.setFromUnitVectors(FORWARD, this.tmpV);
        if (p.trailT <= 0) {
          const big = p.kind === 'missile';
          this.fx.dustPuff(p.pos, big ? 2 : 1, big ? 0.28 : 0.15, big ? 0.85 : 0.5);
          p.trailT = big ? 0.025 : 0.035;
        }
        const hitTarget = p.pos.distanceTo(p.target) <= stepLen + 0.45;
        const hitGround = p.pos.y <= PAD_TOP + 0.12;
        if (hitTarget || hitGround || p.age >= p.fuse) {
          boomPos = hitTarget ? p.target.clone() : p.pos.clone();
          boomPos.y = Math.max(PAD_TOP + 0.25, boomPos.y);
          boomScale = p.kind === 'missile' ? 1.6 : 1.15;
        }
      }
      if (boomPos) {
        this.explodeAt(boomPos, boomScale, WEAPON_BLAST[p.kind]);
        this.weaponRoot.remove(p.group);
        disposeObject(p.group);
        this.projectiles.splice(i, 1);
      } else {
        p.group.position.copy(p.pos);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Pointer input and camera                                            */
  /* ------------------------------------------------------------------ */

  private bindPointerEvents(): void {
    const c = this.canvas;
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    c.addEventListener('pointermove', (e) => this.onPointerMove(e));
    c.addEventListener('pointerup', (e) => this.onPointerUp(e));
    c.addEventListener('pointercancel', (e) => this.onPointerUp(e, true));
    c.addEventListener('pointerleave', () => {
      if (this.dragState === 'none') this.clearHover();
    });
    c.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === this.activePointer || e.pointerId === this.pinchPointer) {
        this.cancelPointerInteraction();
      }
    });
    window.addEventListener('blur', () => {
      if (this.activePointer !== null || this.pinchPointer !== null) this.cancelPointerInteraction();
    });
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        const factor = Math.exp(clamp(e.deltaY * unit, -180, 180) * 0.0012);
        if (this.currentView === 'cab') this.setCabFov(this.cabFov * factor);
        else this.camDes.radius = clamp(this.camDes.radius * factor, this.baseRadius * ORBIT_ZOOM_IN_MIN, this.baseRadius * ORBIT_ZOOM_OUT_MAX);
      },
      { passive: false },
    );
  }

  private setRay(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  private hitsBall(clientX: number, clientY: number, slopPx = 0): boolean {
    if (!this.ballMesh || !this.ballGroup) return false;
    this.ballGroup.updateMatrixWorld(true);
    this.setRay(clientX, clientY);
    if (this.raycaster.intersectObject(this.ballMesh, false).length > 0) return true;
    if (slopPx <= 0) return false;
    // A finger is wider than the small ball on a portrait screen, so allow a ring around it.
    this.camera.updateMatrixWorld();
    this.tmpV.copy(this.ballGroup.position).project(this.camera);
    const rect = this.canvas.getBoundingClientRect();
    const bx = rect.left + ((this.tmpV.x + 1) / 2) * rect.width;
    const by = rect.top + ((1 - (this.tmpV.y + 1) / 2)) * rect.height;
    return Math.hypot(clientX - bx, clientY - by) <= slopPx;
  }

  private updateCursor(): void {
    if (this.dragState === 'orbit' || this.dragState === 'ball' || this.dragState === 'extra') {
      this.canvas.style.cursor = 'grabbing';
      return;
    }
    if (isWeaponTool(this.tool)) {
      this.canvas.style.cursor = 'crosshair';
      return;
    }
    if (this.tool === 'blast') {
      this.canvas.style.cursor = this.hover ? 'crosshair' : 'grab';
      return;
    }
    if (this.tool === 'wreck' && this.ballGroup) {
      this.canvas.style.cursor = 'grab';
      return;
    }
    this.canvas.style.cursor = 'grab';
  }

  private clearHover(): void {
    this.hover = null;
    if (this.highlight) this.highlight.visible = false;
    if (this.ghost) this.ghost.visible = false;
    this.updateCursor();
  }

  private updateHoverFromEvent(e: PointerEvent): void {
    if (this.inputLocked) {
      this.clearHover();
      return;
    }
    if (this.tool !== 'blast' || this.pendingBlasts.length > 0) {
      this.clearHover();
      return;
    }
    const pick = this.pickBlock(e.clientX, e.clientY);
    if (!pick) {
      this.clearHover();
      return;
    }
    const block = pick.block;
    const t = block.body.translation();
    const r = block.body.rotation();
    this.tmpQ.set(r.x, r.y, r.z, r.w).invert();
    const local = new THREE.Vector3(pick.point.x - t.x, pick.point.y - t.y, pick.point.z - t.z).applyQuaternion(this.tmpQ);
    const cap = block.u * 0.62;
    local.set(clamp(local.x, -cap, cap), clamp(local.y, -cap, cap), clamp(local.z, -cap, cap));
    this.hover = { block, local };
    this.updateCursor();
  }

  private onPointerDown(e: PointerEvent): void {
    this.audio.unlock();
    if (this.activePointer !== null) {
      // A second finger always starts a pinch zoom. It cancels a ball drag or pending charge first.
      if (this.pinchPointer === null && e.pointerType === 'touch') {
        if (this.dragState === 'ball') this.cancelBallDrag();
        else if (this.dragState === 'extra') this.endExtraDrag();
        this.blastDown = null;
        this.pinchPointer = e.pointerId;
        this.pinchX = e.clientX;
        this.pinchY = e.clientY;
        this.pinchDist = Math.hypot(this.pinchX - this.lastPX, this.pinchY - this.lastPY);
        this.dragState = 'pinch';
        this.clearHover();
        this.updateCursor();
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
      return;
    }
    this.activePointer = e.pointerId;
    this.downPX = e.clientX;
    this.downPY = e.clientY;
    this.lastPX = e.clientX;
    this.lastPY = e.clientY;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    // Any non-left button always orbits or looks.
    if (e.button === 2 || e.button === 1) {
      this.dragState = 'orbit';
      this.updateCursor();
      return;
    }

    // Site setup: the crane is still being built, so a press only orbits the camera.
    if (this.inputLocked) {
      this.dragState = 'orbit';
      this.updateCursor();
      return;
    }

    if (isWeaponTool(this.tool)) {
      this.fireWeaponAt(this.tool, e.clientX, e.clientY);
      this.dragState = 'none';
      this.updateCursor();
      return;
    }

    if (this.currentView === 'cab') {
      if (this.tool === 'blast') {
        const pick = this.pickBlock(e.clientX, e.clientY);
        if (pick) {
          this.blastDown = { block: pick.block, point: pick.point, x: e.clientX, y: e.clientY };
          this.dragState = 'pending-blast';
        } else {
          this.dragState = 'orbit';
          this.updateCursor();
        }
      } else {
        // A drag looks around the cockpit; swing and hoist use the on-screen controls.
        this.dragState = 'orbit';
        this.updateCursor();
      }
      return;
    }

    if (this.tool === 'wreck') {
      const slop = e.pointerType === 'touch' ? BALL_TOUCH_SLOP : 0;
      if (this.hitsBall(e.clientX, e.clientY, slop) && this.ballBody && !this.autoSwing) {
        this.startBallDrag(e);
        return;
      }
      // Pressing on a placed object or vehicle picks it up instead of orbiting.
      const item = this.pickExtra(e.clientX, e.clientY, e.pointerType === 'touch' ? EXTRA_TOUCH_SLOP : 0);
      if (item) {
        this.startExtraDrag(item, e.clientX, e.clientY);
        return;
      }
      this.dragState = 'orbit';
      this.updateCursor();
      return;
    }

    if (this.tool === 'blast') {
      const pick = this.pickBlock(e.clientX, e.clientY);
      if (pick) {
        this.blastDown = { block: pick.block, point: pick.point, x: e.clientX, y: e.clientY };
        this.dragState = 'pending-blast';
      } else {
        // A finger that lands just beside a small prop grabs the prop instead of orbiting.
        const near = e.pointerType === 'touch' ? this.pickExtra(e.clientX, e.clientY, EXTRA_TOUCH_SLOP) : null;
        if (near) {
          this.startExtraDrag(near, e.clientX, e.clientY);
          return;
        }
        this.dragState = 'orbit';
        this.updateCursor();
      }
      return;
    }

    // Orbit tool: a press on a placed item moves it; anywhere else orbits the camera.
    if (this.tool === 'orbit') {
      const item = this.pickExtra(e.clientX, e.clientY, e.pointerType === 'touch' ? EXTRA_TOUCH_SLOP : 0);
      if (item) {
        this.startExtraDrag(item, e.clientX, e.clientY);
        return;
      }
    }

    this.dragState = 'orbit';
    this.updateCursor();
  }

  /** The placed item that owns a block, if the block belongs to one. */
  private extraForBlock(block: Block): ExtraItem | null {
    if (block.role !== 'extra') return null;
    return this.extras.find((e) => e.uid === block.extraUid) ?? null;
  }

  /**
   * Finds the placed object or vehicle under the pointer, if any.
   * When slopPx is set and the ray hits no block at all, the nearest placed
   * object whose blocks sit within that many screen pixels is used instead.
   * This lets a finger grab a small prop on a phone screen.
   */
  private pickExtra(clientX: number, clientY: number, slopPx = 0): ExtraItem | null {
    if (!this.extras.length) return null;
    const pick = this.pickBlock(clientX, clientY);
    if (pick) return this.extraForBlock(pick.block);
    if (slopPx <= 0) return null;
    const rect = this.canvas.getBoundingClientRect();
    this.camera.updateMatrixWorld();
    let best: ExtraItem | null = null;
    let bestDist = slopPx;
    for (const b of this.blocks) {
      if (b.role !== 'extra') continue;
      const t = b.body.translation();
      this.tmpV.set(t.x, t.y, t.z).project(this.camera);
      const sx = rect.left + ((this.tmpV.x + 1) / 2) * rect.width;
      const sy = rect.top + ((1 - (this.tmpV.y + 1) / 2)) * rect.height;
      const dist = Math.hypot(clientX - sx, clientY - sy);
      if (dist >= bestDist) continue;
      const item = this.extras.find((e) => e.uid === b.extraUid);
      if (item) {
        best = item;
        bestDist = dist;
      }
    }
    return best;
  }

  private startExtraDrag(item: ExtraItem, clientX: number, clientY: number): void {
    this.setRay(clientX, clientY);
    const planeY = groundYAt(item.x, item.z);
    this.dragPlane.set(UP, -planeY);
    const hit = this.raycaster.ray.intersectPlane(this.dragPlane, this.tmpV);
    // Keep the grabbed point under the pointer so the item does not jump.
    this.extraDrag = {
      item,
      grabX: hit ? item.x - hit.x : 0,
      grabZ: hit ? item.z - hit.z : 0,
      planeY,
    };
    this.dragState = 'extra';
    this.clearHover();
    this.updateCursor();
  }

  private updateExtraDrag(e: PointerEvent): void {
    const d = this.extraDrag;
    if (!d) return;
    this.setRay(e.clientX, e.clientY);
    this.dragPlane.set(UP, -d.planeY);
    const hit = this.raycaster.ray.intersectPlane(this.dragPlane, this.tmpV);
    if (!hit) return;
    const x = clamp(hit.x + d.grabX, EXTRA_MIN_X, EXTRA_MAX_X);
    const z = clamp(hit.z + d.grabZ, EXTRA_MIN_Z, EXTRA_MAX_Z);
    this.moveExtraTo(d.item, x, z);
  }

  private endExtraDrag(): void {
    this.extraDrag = null;
    this.dragState = 'none';
    this.updateCursor();
  }

  private startBallDrag(e: PointerEvent): void {
    const b = this.ballBody;
    if (!b) return;
    this.autoSwing = null;
    this.dragState = 'ball';
    b.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
    b.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.setAngvel({ x: 0, y: 0, z: 0 }, true);

    this.dragAngle = this.currentBallTheta();
    const pointerTheta = this.pointerTheta(e.clientX, e.clientY);
    this.dragOffset = this.dragAngle - pointerTheta;
    this.dragHistory = [{ t: performance.now(), theta: this.dragAngle }];
    this.ballPosFromAngle(this.dragAngle, this.tmpV);
    b.setNextKinematicTranslation(this.tmpV);
    this.hover = null;
    if (this.highlight) this.highlight.visible = false;
    if (this.ghost) this.ghost.visible = false;
    this.updateCursor();
  }

  /** Angle of the pointer around the crane anchor in the current swing plane. */
  private pointerTheta(clientX: number, clientY: number): number {
    this.setRay(clientX, clientY);
    const nx = -this.swingDir.z;
    const nz = this.swingDir.x;
    this.dragPlane.normal.set(nx, 0, nz);
    this.dragPlane.constant = -(nx * this.anchorPoint.x + nz * this.anchorPoint.z);
    const hit = this.raycaster.ray.intersectPlane(this.dragPlane, this.tmpV2);
    if (!hit) return this.dragAngle;
    const rx = hit.x - this.anchorPoint.x;
    const rz = hit.z - this.anchorPoint.z;
    const radial = rx * this.swingDir.x + rz * this.swingDir.z;
    return Math.atan2(this.craneSide * radial, -(hit.y - this.anchorPoint.y));
  }

  private updateBallDrag(e: PointerEvent): void {
    const b = this.ballBody;
    if (!b) return;
    const raw = this.pointerTheta(e.clientX, e.clientY) + this.dragOffset;
    const minA = this.craneSide === 1 ? -SWING_REST_CLAMP : -DRAG_LIMIT;
    const maxA = this.craneSide === 1 ? DRAG_LIMIT : SWING_REST_CLAMP;
    this.dragAngle = clamp(raw, minA, maxA);
    this.ballPosFromAngle(this.dragAngle, this.tmpV);
    b.setNextKinematicTranslation(this.tmpV);
    const now = performance.now();
    this.dragHistory.push({ t: now, theta: this.dragAngle });
    while (this.dragHistory.length > 2 && now - this.dragHistory[0].t > 130) this.dragHistory.shift();
  }

  private endBallDrag(cancelled: boolean): void {
    const b = this.ballBody;
    this.dragState = 'none';
    if (!b) return;
    let omega = 0;
    const now = performance.now();
    if (!cancelled && this.dragHistory.length >= 2) {
      const last = this.dragHistory[this.dragHistory.length - 1];
      const first = this.dragHistory[0];
      const dt = (last.t - first.t) / 1000;
      if (now - last.t < 95 && dt > 0.012) {
        // A flick adds a little push, capped so the ball cannot loop over the crane.
        const maxOmega = 15.5 / this.ballRopeLength;
        omega = clamp((last.theta - first.theta) / dt, -maxOmega, maxOmega);
      }
    }
    this.dragHistory = [];
    this.releaseBallAtAngle(this.dragAngle, omega);
    if (!cancelled) this.callbacks.onBallSwing?.();
    this.updateCursor();
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.dragState === 'pinch') {
      if (e.pointerId === this.activePointer) {
        this.lastPX = e.clientX;
        this.lastPY = e.clientY;
        this.pinchDist = Math.hypot(this.pinchX - this.lastPX, this.pinchY - this.lastPY);
      } else if (e.pointerId === this.pinchPointer) {
        this.pinchX = e.clientX;
        this.pinchY = e.clientY;
        const dist = Math.hypot(this.pinchX - this.lastPX, this.pinchY - this.lastPY);
        if (this.pinchDist > 1 && dist > 1) {
          const factor = this.pinchDist / dist;
          if (this.currentView === 'cab') this.setCabFov(this.cabFov * factor);
          else this.camDes.radius = clamp(this.camDes.radius * factor, this.baseRadius * ORBIT_ZOOM_IN_MIN, this.baseRadius * ORBIT_ZOOM_OUT_MAX);
        }
        this.pinchDist = dist;
      }
      return;
    }
    if (this.activePointer === e.pointerId) {
      if (this.dragState === 'orbit') {
        const dx = e.clientX - this.lastPX;
        const dy = e.clientY - this.lastPY;
        if (this.currentView === 'cab') this.lookCab(dx, dy);
        else this.orbitBy(dx, dy);
        this.lastPX = e.clientX;
        this.lastPY = e.clientY;
        return;
      }
      if (this.dragState === 'ball') {
        this.lastPX = e.clientX;
        this.lastPY = e.clientY;
        this.updateBallDrag(e);
        return;
      }
      if (this.dragState === 'extra') {
        this.lastPX = e.clientX;
        this.lastPY = e.clientY;
        this.updateExtraDrag(e);
        return;
      }
      if (this.dragState === 'pending-blast') {
        this.lastPX = e.clientX;
        this.lastPY = e.clientY;
        const moved = Math.hypot(e.clientX - this.downPX, e.clientY - this.downPY);
        const dragPx = e.pointerType === 'touch' ? BLAST_DRAG_TOUCH_PX : BLAST_DRAG_PX;
        if (moved > dragPx) {
          const blast = this.blastDown;
          const extra = blast ? this.extraForBlock(blast.block) : null;
          this.blastDown = null;
          if (blast && extra) {
            // A drag that starts on a placed item moves it; a plain click still plants a charge.
            this.startExtraDrag(extra, blast.x, blast.y);
            this.updateExtraDrag(e);
          } else {
            this.dragState = 'orbit';
            this.clearHover();
            this.updateCursor();
          }
        }
        return;
      }
    }
    this.updateHoverFromEvent(e);
  }

  private onPointerUp(e: PointerEvent, cancelled = false): void {
    if (e.pointerId === this.pinchPointer || (this.dragState === 'pinch' && e.pointerId === this.activePointer)) {
      this.cancelPointerInteraction();
      return;
    }
    if (this.activePointer !== e.pointerId) return;
    const state = this.dragState;
    const blast = this.blastDown;
    this.blastDown = null;
    this.dragState = 'none';
    this.activePointer = null;
    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    if (state === 'ball') {
      this.endBallDrag(cancelled);
    } else if (state === 'extra') {
      this.endExtraDrag();
    } else if (state === 'pending-blast' && !cancelled && blast) {
      this.plantBomb(blast.block, blast.point);
      this.updateHoverFromEvent(e);
    }
    this.updateCursor();
  }

  /** Cancels the active pointer gesture when capture or window focus is lost. */
  private cancelPointerInteraction(): void {
    const primary = this.activePointer;
    const pinch = this.pinchPointer;
    this.activePointer = null;
    this.pinchPointer = null;
    this.pinchDist = 0;
    this.blastDown = null;
    if (this.dragState === 'ball') this.cancelBallDrag();
    else if (this.dragState === 'extra') this.endExtraDrag();
    else this.dragState = 'none';
    for (const id of [primary, pinch]) {
      if (id === null) continue;
      try {
        this.canvas.releasePointerCapture(id);
      } catch {
        /* ignore */
      }
    }
    this.clearHover();
    this.updateCursor();
  }

  private orbitBy(dx: number, dy: number): void {
    this.camDes.theta = clamp(this.camDes.theta - dx * 0.0048, -0.86, 0.99);
    this.camDes.phi = clamp(this.camDes.phi - dy * 0.0038, 0.55, 1.45);
  }

  private applyView(view: ViewPreset, immediate: boolean): void {
    if (view === 'cab') {
      // The cockpit only exists once the cab is fitted.
      if (this.craneBuildStage < 3) return;
      // Cab view is driven by the crane pose every frame; keep the orbit values for leaving it.
      this.currentView = 'cab';
      this.cabLookYaw = 0;
      this.cabLookPitch = 0;
      this.cabFov = CAB_FOV;
      this.setCabMeshesVisible(false);
      this.applyViewOffset();
      this.callbacks.onCabChange?.();
      return;
    }
    this.currentView = view;
    this.setCabMeshesVisible(true);
    this.applyViewOffset();
    const b = this.baseTarget;
    const R = this.baseRadius;
    const side = this.craneSide;
    // Every view is mirrored when the crane sits on the right side of the site.
    let theta = 0.38 * side;
    let phi = 1.32;
    let radius = R;
    let tx = b.x;
    let ty = b.y;
    switch (view) {
      case 'close':
        theta = 0.26 * side;
        phi = 1.35;
        radius = Math.max(R * 0.68, 22);
        tx = b.x + side * 2.6;
        ty = b.y - Math.min(1.8, b.y * 0.2);
        break;
      case 'side':
        theta = -0.42 * side;
        phi = 1.32;
        radius = R * 0.94;
        tx = b.x - side * 3.1;
        ty = b.y + 0.7;
        break;
      case 'high':
        theta = 0.62 * side;
        phi = 0.92;
        radius = R * 1.04;
        tx = b.x + side * 1.2;
        ty = b.y - 0.6;
        break;
      case 'hero':
      default:
        break;
    }
    this.camDes = { theta, phi, radius, tx, ty, tz: 0 };
    if (immediate) this.camCur = { ...this.camDes };
  }

  /** Eye position and look point inside the operator cab, in world space. */
  private updateCabPose(): void {
    const side = this.craneSide;
    const phi = side * this.craneYaw;
    // Cab local eye offset from the mast axis: front of the cab, slightly above the seat.
    const dx = 1.36;
    const dz = 0.86;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const rx = dx * cos + dz * sin;
    const rz = -dx * sin + dz * cos;
    const mastX = side * TOWER_X + this.craneOffset.x;
    const mastZ = this.craneOffset.z;
    const eyeX = mastX + side * rx;
    const eyeY = this.jibY - 1.45;
    const eyeZ = mastZ + rz;
    this.cabEye.set(eyeX, eyeY, eyeZ);
    // (fx, fz) points along the jib. (sx, sz) is the cab's right window side.
    const fx = this.swingDir.x;
    const fz = this.swingDir.z;
    const sx = -fz;
    const sz = fx;
    switch (this.cabView) {
      case 'hoist': {
        // Hoist camera: sits just behind the trolley and follows the ball down the rope.
        const b = this.ballBody ? this.ballBody.translation() : null;
        this.cabEye.set(this.anchorPoint.x - fx * 2.1, this.anchorPoint.y - 0.05, this.anchorPoint.z - fz * 2.1);
        if (b) this.cabLook.set(b.x, b.y, b.z);
        else this.cabLook.set(this.anchorPoint.x, this.anchorPoint.y - this.ballRopeLength, this.anchorPoint.z);
        break;
      }
      case 'target':
        // Centre of the standing structure, so the cockpit looks straight at the target.
        this.cabLook.set(0, PAD_TOP + Math.min(this.structInfo.height * 0.52, 12), 0);
        break;
      case 'jib':
        // Out along the lattice jib toward the trolley and sheave.
        this.cabLook.set(this.anchorPoint.x + fx * 1.2, this.jibY + 0.2, this.anchorPoint.z + fz * 1.2);
        break;
      case 'left':
        // Out through the left window, ahead across the lot toward the skyline.
        this.cabLook.set(eyeX + fx * 10 - sx * 7, Math.max(PAD_TOP + 2, eyeY - 3.8), eyeZ + fz * 10 - sz * 7);
        break;
      case 'right':
        // Out through the right window, ahead and down across the pad and road.
        this.cabLook.set(eyeX + fx * 10 + sx * 7, Math.max(PAD_TOP + 2, eyeY - 5), eyeZ + fz * 10 + sz * 7);
        break;
      case 'front':
      default: {
        // Straight down the jib: the ball, rope and building line up in clear view.
        const lookY = this.anchorPoint.y - clamp(this.ballRopeLength * 0.68, 4, 13);
        this.cabLook.set(this.anchorPoint.x, lookY, this.anchorPoint.z);
        break;
      }
    }

    // Apply the free-look offsets around the base view.
    this.cabDir.subVectors(this.cabLook, this.cabEye).normalize();
    if (this.cabLookYaw !== 0) this.cabDir.applyAxisAngle(UP, this.cabLookYaw);
    this.cabRight.crossVectors(this.cabDir, UP);
    if (this.cabRight.lengthSq() < 1e-5) this.cabRight.set(sx, 0, sz);
    this.cabRight.normalize();
    const elevation = Math.asin(clamp(this.cabDir.y, -1, 1));
    const minPitch = Math.max(-1.0, -Math.PI / 2 + 0.16 - elevation);
    const maxPitch = Math.min(0.9, Math.PI / 2 - 0.24 - elevation);
    const pitch = clamp(this.cabLookPitch, minPitch, maxPitch);
    if (pitch !== 0) this.cabDir.applyAxisAngle(this.cabRight, pitch);
    this.cabLook.copy(this.cabEye).addScaledVector(this.cabDir, 10);
  }

  private applyCameraShake(dt: number): void {
    if (this.shake <= 0.001) return;
    const t = this.elapsed * 48;
    const a = this.shake;
    this.camera.position.x += Math.sin(t * 1.31) * 0.34 * a + Math.sin(t * 2.73) * 0.14 * a;
    this.camera.position.y += Math.cos(t * 1.67) * 0.28 * a;
    this.camera.position.z += Math.sin(t * 2.11 + 1.3) * 0.2 * a;
    this.camera.rotation.z += Math.sin(t * 1.93) * 0.006 * a;
    this.shake *= Math.exp(-dt * 5.4);
    if (this.shake < 0.002) this.shake = 0;
  }

  private updateCamera(dt: number): void {
    if (this.currentView === 'cab') {
      if (Math.abs(this.camera.fov - this.cabFov) > 1e-3) {
        this.camera.fov = this.cabFov;
        this.camera.updateProjectionMatrix();
        this.fx.setFov(this.cabFov);
      }
      this.updateCabPose();
      this.camera.position.copy(this.cabEye);
      this.camera.lookAt(this.cabLook);
      this.applyCameraShake(dt);
      return;
    }
    if (this.camera.fov !== FOV) {
      this.camera.fov = FOV;
      this.camera.updateProjectionMatrix();
      this.fx.setFov(FOV);
    }
    const k = 1 - Math.exp(-dt * 7.5);
    const c = this.camCur;
    const d = this.camDes;
    c.theta += (d.theta - c.theta) * k;
    c.phi += (d.phi - c.phi) * k;
    c.radius += (d.radius - c.radius) * k;
    c.tx += (d.tx - c.tx) * k;
    c.ty += (d.ty - c.ty) * k;
    c.tz += (d.tz - c.tz) * k;

    const sinPhi = Math.sin(c.phi);
    const px = c.tx + c.radius * sinPhi * Math.sin(c.theta);
    const py = c.ty + c.radius * Math.cos(c.phi);
    const pz = c.tz + c.radius * sinPhi * Math.cos(c.theta);
    this.camera.position.set(px, py, pz);
    this.camera.lookAt(c.tx, c.ty, c.tz);
    this.applyCameraShake(dt);
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const w = Math.max(1, parent?.clientWidth ?? this.canvas.clientWidth ?? 1);
    const h = Math.max(1, parent?.clientHeight ?? this.canvas.clientHeight ?? 1);
    this.viewportW = w;
    this.viewportH = h;
    const insets = this.callbacks.hudInsets?.() ?? { top: 0, bottom: 0, left: 0 };
    const left = clamp(insets.left, 0, w - 1);
    const top = clamp(insets.top, 0, h - 1);
    const bottom = clamp(insets.bottom, 0, h - top - 1);
    this.hudInset = { top, bottom, left };
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.fx.resize(h, this.camera.fov, this.pixelRatio);

    if (this.structReady && this.currentBp) {
      // Recompute framing for the new aspect ratio.
      this.computeFraming();
      this.refreshBaseTarget();
      this.applyView(this.currentView, false);
    } else {
      this.applyViewOffset();
    }
  }

  /**
   * Shifts the projection so the framed shot sits in the part of the viewport
   * that the phone HUD leaves open. Cab view keeps a centred lens.
   */
  private applyViewOffset(): void {
    const ins = this.currentView === 'cab' ? { top: 0, bottom: 0, left: 0 } : this.hudInset;
    // Lens offset: positive x moves the scene left, positive y moves it up.
    const lensX = -ins.left / 2;
    const lensY = (ins.bottom - ins.top) / 2;
    if (Math.abs(lensX) < 0.5 && Math.abs(lensY) < 0.5) {
      if (this.camera.view !== null) this.camera.clearViewOffset();
      return;
    }
    this.camera.setViewOffset(this.viewportW, this.viewportH, lensX, lensY, this.viewportW, this.viewportH);
  }

  /**
   * Frames the whole site: crane apex on the upper-left, ball anchor near the
   * upper-right, and enough sky above the skyline for the golden-hour backdrop.
   */
  private computeFraming(): void {
    const info = this.structInfo;
    const w = Math.max(1, this.viewportW);
    const h = Math.max(1, this.viewportH);
    const ins = this.hudInset;
    const aspect = Math.max(0.2, w / h);
    const tanV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // On landscape phones HUD panels cover the top bar, progress card and dock.
    // Fit the shot into the open area they leave so the crane top, building and pad stay visible.
    const visibleW = Math.max(1, w - ins.left);
    const visibleH = Math.max(1, h - ins.top - ins.bottom);
    const tanVisX = tanV * aspect * (visibleW / w);
    const tanVisY = tanV * (visibleH / h);
    // The decorative counter-jib may leave frame; the apex, jib end and ball should stay in view.
    const minX = TOWER_X - 1.4;
    const maxX = this.jibAnchorX() + 2.3;
    const widthNeeded = (maxX - minX) / 0.63;
    const rH = widthNeeded / (2 * tanVisX);
    const frameTop = Math.max(info.jibY + 3.25, info.top + 1.5, 9.8);
    const targetY = Math.max(3.8, frameTop * 0.385);
    const above = frameTop - targetY;
    const below = targetY + 0.8;
    const rV = (Math.max(above, below) * 1.06) / tanVisY;
    this.baseRadius = clamp(Math.max(rH, rV) * 1.12 + 2, 24, 150);
    const span = 2 * tanVisX * this.baseRadius;
    this.frameCenter = { x: TOWER_X + 0.155 * span, y: targetY };
    this.refreshBaseTarget();
  }

  /** Camera target follows the crane side and its current offset. */
  private refreshBaseTarget(): void {
    const side = this.craneSide;
    // Mirrored rig: pan a little right so the counter-jib clears the objective card.
    const x = side * this.frameCenter.x + (side === -1 ? RIG_MIRROR_SHIFT : 0) + this.craneOffset.x;
    this.baseTarget = { x, y: this.frameCenter.y, z: 0 };
  }

  /* ------------------------------------------------------------------ */
  /* Clean-up crew: visible workers that sweep escaped debris away        */
  /* ------------------------------------------------------------------ */

  /** Builds the hi-vis clean-up crew and their skip at the front of the site. */
  private initCleanupCrew(): void {
    const root = new THREE.Group();
    root.name = 'cleanup-crew';
    const box = (parent: THREE.Group, w: number, h: number, d: number, color: string, x: number, y: number, z: number, rough = 0.72): void => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 }),
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
    };
    const buildWorker = (vest: string, hat: string): THREE.Group => {
      const w = new THREE.Group();
      // Legs, hi-vis vest with reflective band, arms, head and hard hat.
      box(w, 0.2, 0.62, 0.22, '#26303b', -0.14, 0.35, 0);
      box(w, 0.2, 0.62, 0.22, '#26303b', 0.14, 0.35, 0);
      box(w, 0.56, 0.66, 0.34, vest, 0, 0.98, 0);
      box(w, 0.58, 0.11, 0.36, '#f3f1ea', 0, 1.0, 0, 0.5);
      box(w, 0.16, 0.56, 0.2, vest, -0.36, 0.96, 0);
      box(w, 0.16, 0.56, 0.2, vest, 0.36, 0.96, 0);
      box(w, 0.34, 0.32, 0.32, '#e3b184', 0, 1.5, 0);
      box(w, 0.44, 0.1, 0.42, hat, 0, 1.7, 0);
      box(w, 0.3, 0.14, 0.3, hat, 0, 1.8, 0);
      w.scale.setScalar(0.92);
      return w;
    };
    // Skip bin on the kerb beside the street.
    const skip = new THREE.Group();
    skip.position.set(12.4, 0, 7.5);
    box(skip, 2.4, 0.18, 1.5, '#3a424b', 0, 0.18, 0, 0.6);
    box(skip, 0.12, 0.86, 1.5, '#f2b632', -1.14, 0.68, 0);
    box(skip, 0.12, 0.86, 1.5, '#f2b632', 1.14, 0.68, 0);
    box(skip, 2.4, 0.86, 0.12, '#f2b632', 0, 0.68, -0.69);
    box(skip, 2.4, 0.86, 0.12, '#f2b632', 0, 0.68, 0.69);
    box(skip, 2.44, 0.1, 1.54, '#e2574c', 0, 1.1, 0);
    box(skip, 0.3, 0.5, 1.52, '#23272c', -0.8, 0.5, 0);
    box(skip, 0.3, 0.5, 1.52, '#23272c', 0.8, 0.5, 0);
    root.add(skip);
    const homes: Array<[number, number, string]> = [
      [7.6, 7.0, '#ff9b3d'],
      [9.3, 7.6, '#ffc247'],
    ];
    for (const [hx, hz, vest] of homes) {
      const group = buildWorker(vest, '#f7f1e3');
      group.position.set(hx, 0, hz);
      root.add(group);
      this.cleanupWorkers.push({ group, homeX: hx, homeZ: hz, x: hx, z: hz, phase: hx, state: 'idle', targetId: 0, timer: 0 });
    }
    this.cleanupRoot = root;
    this.scene.add(root);
  }

  private resetCleanupWorkers(): void {
    for (const w of this.cleanupWorkers) {
      w.state = 'idle';
      w.targetId = 0;
      w.timer = 0;
      w.x = w.homeX;
      w.z = w.homeZ;
      w.group.position.set(w.homeX, 0, w.homeZ);
      w.group.rotation.y = 0;
    }
  }

  /** Parks a swept block out of sight and out of the physics sim. */
  private removeBlock(block: Block): void {
    block.removed = true;
    block.active = false;
    this.inactive.delete(block);
    this.dummy.position.set(0, -500, 0);
    this.dummy.quaternion.identity();
    this.dummy.scale.setScalar(0.0001);
    this.dummy.updateMatrix();
    block.batch.mesh.setMatrixAt(block.index, this.dummy.matrix);
    block.batch.mesh.instanceMatrix.needsUpdate = true;
    block.batch.mesh.boundingSphere = null;
    block.body.setTranslation({ x: 0, y: -500, z: 0 }, false);
    block.body.setLinvel({ x: 0, y: 0, z: 0 }, false);
    block.body.sleep();
  }

  /** Walks the clean-up crew to escaped blocks that have settled and sweeps them into the skip. */
  private updateCleanup(nowMs: number, dt: number): void {
    if (!this.cleanupRoot || !this.cleanupWorkers.length) return;
    if (this.containment.active) {
      for (const id of this.containment.escaped.keys()) {
        const block = this.blockById.get(id);
        if (!block || block.removed) continue;
        if (!this.cleanupSeenAt.has(id)) this.cleanupSeenAt.set(id, nowMs);
      }
    } else if (this.cleanupSeenAt.size) {
      this.cleanupSeenAt.clear();
    }
    const claimed = new Set<number>();
    for (const w of this.cleanupWorkers) if (w.targetId) claimed.add(w.targetId);
    for (const w of this.cleanupWorkers) {
      if (w.state === 'idle') {
        if (!this.containment.active) continue;
        for (const [id, seen] of this.cleanupSeenAt) {
          if (claimed.has(id) || nowMs - seen < 2600) continue;
          const block = this.blockById.get(id);
          if (!block || block.removed) continue;
          const v = block.body.linvel();
          if (Math.hypot(v.x, v.y, v.z) > 1.5) continue;
          w.state = 'to';
          w.targetId = id;
          w.timer = 0;
          claimed.add(id);
          break;
        }
        continue;
      }
      if (w.state === 'to' || w.state === 'back') {
        let tx = w.homeX;
        let tz = w.homeZ;
        if (w.state === 'to') {
          const block = this.blockById.get(w.targetId);
          if (!block || block.removed) {
            w.state = 'back';
            w.targetId = 0;
          } else {
            const t = block.body.translation();
            tx = t.x;
            tz = t.z;
          }
        }
        const dx = tx - w.x;
        const dz = tz - w.z;
        const dist = Math.hypot(dx, dz);
        if (dist < (w.state === 'to' ? 1.1 : 0.3)) {
          if (w.state === 'to') {
            w.state = 'clear';
            w.timer = 0.65;
          } else {
            w.state = 'idle';
            w.targetId = 0;
          }
        } else {
          const step = Math.min(dist, 6.2 * dt);
          w.x += (dx / dist) * step;
          w.z += (dz / dist) * step;
          w.group.rotation.y = Math.atan2(dx, dz);
        }
      } else if (w.state === 'clear') {
        w.timer -= dt;
        if (w.timer <= 0) {
          const block = this.blockById.get(w.targetId);
          if (block && !block.removed) {
            const t = block.body.translation();
            this.fx.dustPuff(new THREE.Vector3(t.x, Math.max(0.3, t.y), t.z), 3, 0.8, 0.7);
            this.removeBlock(block);
            this.cleanupCleared++;
            this.cleanupSeenAt.delete(block.id);
            this.callbacks.onCleanupCleared?.(this.cleanupCleared);
          }
          w.state = 'back';
          w.targetId = 0;
        }
      }
      const walking = w.state === 'to' || w.state === 'back';
      const gy = groundYAt(w.x, w.z);
      w.group.position.set(w.x, gy + (walking ? Math.abs(Math.sin(nowMs * 0.011 + w.phase)) * 0.07 : 0), w.z);
      if (w.state === 'idle') w.group.rotation.y = 0;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Simulation helpers                                                  */
  /* ------------------------------------------------------------------ */

  /** Breaks the adhesive on one block and on the blocks stacked directly above it in the same column. Unsupported offshoots stay glued until something hits them. */
  private activateBlock(block: Block, activateAbove = true): boolean {
    if (block.removed || block.active) return false;
    block.active = true;
    this.inactive.delete(block);
    block.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    if (activateAbove) {
      const col = this.columns.get(block.columnKey);
      if (col) {
        const byGy = new Map<number, Block>();
        for (const other of col) byGy.set(other.gy, other);
        // Only a contiguous stack breaks free; a gap stops the cascade.
        for (let gy = block.gy + 1; ; gy++) {
          const above = byGy.get(gy);
          if (!above) break;
          if (!above.active) {
            above.active = true;
            this.inactive.delete(above);
            above.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
          }
        }
      }
    }
    return true;
  }

  /** Releases every still-fixed block near a world point. */
  private activateNearPoint(x: number, y: number, z: number, radius: number): number {
    if (!this.inactive.size) return 0;
    const r2 = radius * radius;
    let count = 0;
    for (const b of this.inactive) {
      const h = b.home;
      const dx = h.x - x;
      const dy = h.y - y;
      const dz = h.z - z;
      if (dx * dx + dy * dy + dz * dz <= r2 && this.activateBlock(b, true)) count++;
    }
    return count;
  }

  /** Releases fixed blocks near the wrecking ball. It measures to the block faces, so oversized blocks on a scaled-up structure still let go before the ball hits them. */
  private activateNearBall(x: number, y: number, z: number, clearance: number): number {
    const reach2 = (BALL_RADIUS + clearance) * (BALL_RADIUS + clearance);
    let count = 0;
    for (const b of this.inactive) {
      const h = b.home;
      const half = b.u * 0.5;
      const dx = Math.max(Math.abs(h.x - x) - half, 0);
      const dy = Math.max(Math.abs(h.y - y) - half, 0);
      const dz = Math.max(Math.abs(h.z - z) - half, 0);
      if (dx * dx + dy * dy + dz * dz <= reach2 && this.activateBlock(b, true)) count++;
    }
    return count;
  }

  /** Moving debris releases fixed blocks just before it reaches them, so collapses spread naturally. */
  private propagateActivation(): void {
    if (!this.inactive.size) return;
    // Stronger glue needs faster debris and stays closer to contact; weak glue lets go from further away.
    // Hold is read per material, so steel frames resist while glass and timber let go early.
    for (const mover of this.blocks) {
      if (!mover.active || mover.body.isSleeping()) continue;
      const hold = this.physicsFor(mover.mat).hold;
      const minSpeed2 = 1.9 * hold;
      const v = mover.body.linvel();
      const sp2 = v.x * v.x + v.y * v.y + v.z * v.z;
      if (sp2 < minSpeed2) continue;
      const p = mover.body.translation();
      // Reach stays near contact, so glued blocks break only when debris actually reaches them.
      const base = (mover.u * 1.35 + 0.14) / Math.sqrt(hold);
      for (const other of this.inactive) {
        const otherHold = this.physicsFor(other.mat).hold;
        const reach = base + (other.u * 1.35) / Math.sqrt(otherHold);
        const h = other.home;
        const dx = h.x - p.x;
        if (dx > reach || dx < -reach) continue;
        const dy = h.y - p.y;
        if (dy > reach || dy < -reach) continue;
        const dz = h.z - p.z;
        if (dz > reach || dz < -reach) continue;
        if (dx * dx + dy * dy + dz * dz <= reach * reach && this.activateBlock(other, true)) {
          // Collect collapse sites so the step can add dust, rumble and a light shake when debris spreads.
          if (this.collapseFx.length < 24 && Math.random() < 0.5) {
            this.collapseFx.push({ x: h.x, y: h.y, z: h.z, u: other.u });
          }
        }
      }
    }
  }

  /** Turns blocks freed by collapsing debris into dust puffs, rumble and a small camera shake. */
  private flushCollapseFx(nowMs: number): void {
    if (!this.collapseFx.length) return;
    const events = this.collapseFx;
    this.collapseFx = [];
    const show = Math.min(events.length, 4);
    for (let i = 0; i < show; i++) {
      const e = events[i];
      this.tmpV.set(e.x, Math.max(PAD_TOP + 0.15, e.y - e.u * 0.4), e.z);
      this.fx.dustPuff(this.tmpV, 2, e.u * 1.5, 0.9);
    }
    if (events.length >= 3) {
      this.addShake(Math.min(0.1, events.length * 0.012));
      if (nowMs - this.lastCollapseRumble > 700) {
        this.lastCollapseRumble = nowMs;
        this.audio.rumble();
      }
    }
  }

  private checkScoring(nowMs: number, force = false): void {
    if (!this.structReady) return;
    if (!force && nowMs - this.lastCheck < 110) return;
    this.lastCheck = nowMs;
    let collapsed = 0;
    for (const b of this.targetBlocks) {
      if (b.removed) continue;
      if (b.collapsed) {
        collapsed++;
        continue;
      }
      const p = b.body.translation();
      const r = b.body.rotation();
      const dx = p.x - b.home.x;
      const dy = p.y - b.home.y;
      const dz = p.z - b.home.z;
      const thresh = Math.max(0.85, b.u * 1.3);
      const dist2 = dx * dx + dy * dy + dz * dz;
      const angle = 2 * Math.acos(Math.min(1, Math.abs(r.w)));
      if (dist2 > thresh * thresh || angle > 0.84) {
        b.collapsed = true;
        collapsed++;
      }
    }
    this.objective.collapsed = collapsed;
    if (this.containment.active) {
      let newlyEscaped = 0;
      let movedFarther = false;
      for (const b of this.targetBlocks) {
        if (!b.active || b.removed) continue;
        const t = b.body.translation();
        // Horizontal distance past the containment line (0 while inside the area).
        const outside = Math.max(CONTAINMENT.minX - t.x, t.x - CONTAINMENT.maxX, CONTAINMENT.minZ - t.z, t.z - CONTAINMENT.maxZ, 0);
        if (outside <= 0) continue;
        const far = this.containment.escaped.get(b.id);
        if (far === undefined) {
          this.containment.escaped.set(b.id, outside);
          newlyEscaped++;
        } else if (outside > far + 0.25) {
          // Debris that travels further from the site costs more.
          this.containment.escaped.set(b.id, outside);
          movedFarther = true;
        }
      }
      if (newlyEscaped > 0) {
        this.containment.count += newlyEscaped;
        this.callbacks.onDebrisEscaped?.(this.containment.count);
      } else if (movedFarther) {
        this.callbacks.onDebrisEscaped?.(this.containment.count);
      }
    }
    const total = this.objective.total;
    const percent = total ? collapsed / total : 0;
    if (force || percent !== this.lastPercent) {
      this.lastPercent = percent;
      this.callbacks.onStats({
        collapsed,
        total,
        percent,
        target: this.objective.target,
      });
    }
    if (!this.achieved && total > 0 && percent >= this.objective.target) {
      this.achieved = true;
      this.callbacks.onCelebrate({ percent, timeSec: (nowMs - this.runStart) / 1000 });
    }
  }

  private updateDynamicFx(nowMs: number): void {
    if (nowMs - this.lastFxTick < 90) return;
    this.lastFxTick = nowMs;
    let fast = 0;
    let puffs = 0;
    for (const b of this.blocks) {
      if (!b.active || b.removed || b.body.isSleeping()) continue;
      const v = b.body.linvel();
      const w = b.body.angvel();
      const sp = Math.hypot(v.x, v.y, v.z);
      const rot = Math.hypot(w.x, w.y, w.z);
      if (sp > 2.9 || rot > 5.5) {
        fast++;
        if (puffs < 2 && sp > 3.4 && nowMs - b.lastDust > 650) {
          b.lastDust = nowMs;
          puffs++;
          const t = b.body.translation();
          this.tmpV.set(t.x, Math.max(PAD_TOP + 0.1, t.y - b.u * 0.35), t.z);
          this.fx.dustPuff(this.tmpV, 2, b.u * 1.3, clamp(sp / 7, 0.6, 1.25));
        }
      }
    }
    if (fast > 7) this.audio.rumble();
  }

  private syncHoverVisuals(): void {
    const active = this.tool === 'blast' && this.hover && this.pendingBlasts.length === 0;
    if (!active || !this.hover) {
      if (this.highlight) this.highlight.visible = false;
      if (this.ghost) this.ghost.visible = false;
      return;
    }
    const { block, local } = this.hover;
    const t = block.body.translation();
    const r = block.body.rotation();
    this.highlight.visible = true;
    this.highlight.position.set(t.x, t.y, t.z);
    this.highlight.quaternion.set(r.x, r.y, r.z, r.w);
    this.highlight.scale.setScalar(block.u * 1.07);
    this.highlightMat.opacity = 0.62 + 0.34 * Math.sin(this.elapsed * 8);
    this.highlightMat.color.setHex(this.bombs.length ? 0xffdf8a : 0xffb347);

    this.tmpQ.set(r.x, r.y, r.z, r.w);
    this.tmpV.copy(local).applyQuaternion(this.tmpQ);
    this.ghost.visible = true;
    this.ghost.position.set(t.x + this.tmpV.x, t.y + this.tmpV.y, t.z + this.tmpV.z);
    const sc = this.bombScaleFor(block.u) * (0.72 + 0.08 * Math.sin(this.elapsed * 6));
    this.ghost.scale.setScalar(sc);
  }

  private updateBallDynamics(nowMs: number): void {
    const b = this.ballBody;
    if (!b) return;
    const vel = b.linvel();
    const speed = Math.hypot(vel.x, vel.y, vel.z);
    const dynamic = this.dragState !== 'ball' && !this.autoSwing;
    if (dynamic && this.prevBallSpeed - speed > 4.2 && nowMs - this.lastBallImpact > 240) {
      const drop = this.prevBallSpeed - speed;
      const strength = clamp(drop / 13, 0.35, 1.7);
      this.lastBallImpact = nowMs;
      const p = b.translation();
      this.tmpV.set(p.x, p.y, p.z);
      this.fx.ballHit(this.tmpV, strength);
      this.audio.impact(strength);
      this.addShake(0.16 * strength);
      // Very hard hits punch a slightly wider hole and shove nearby active blocks outward from the contact point.
      if (drop > 9) {
        this.activateNearBall(p.x, p.y, p.z, 0.7 + Math.min(0.5, drop * 0.035));
        const reach = 2.2;
        const reach2 = reach * reach;
        for (const block of this.blocks) {
          if (!block.active || block.body.isSleeping()) continue;
          const t = block.body.translation();
          const dx = t.x - p.x;
          const dy = t.y - p.y;
          const dz = t.z - p.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > reach2 || d2 < 1e-6) continue;
          const d = Math.sqrt(d2);
          const f = (1 - d / reach) * strength * 1.3 * block.body.mass();
          if (f <= 0) continue;
          block.body.wakeUp();
          block.body.applyImpulse({ x: (dx / d) * f, y: (dy / d + 0.3) * f, z: (dz / d) * f }, true);
        }
      }
    }
    this.prevBallSpeed = speed;

    // Safety net if the ball ever leaves its rope.
    const p = b.translation();
    const dist = Math.hypot(p.x - this.anchorPoint.x, p.y - this.anchorPoint.y, p.z - this.anchorPoint.z);
    if ((p.y < -6 || dist > this.ballRopeLength + 4 || !Number.isFinite(p.y)) && nowMs - this.lastBallReset > 1500 && dynamic) {
      this.lastBallReset = nowMs;
      this.autoSwing = null;
      this.removeBall();
      this.createBall(this.anchorPoint.x, this.anchorPoint.y, this.ballRopeLength);
      this.updateBallVisuals();
    }
  }

  /** Advances the simulation deterministically. Used by automated checks when animation frames are paused. */
  debugAdvance(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    for (let i = 0; i < steps; i++) this.step(FIXED_DT);
    this.lastT = performance.now();
  }

  /** Fires a weapon at a world-space point. Used by automated checks. */
  debugFire(kind: WeaponId, x: number, y: number, z: number): boolean {
    return this.fireWeapon(kind, new THREE.Vector3(x, y, z));
  }

  /** Plants a charge on the block nearest to a world-space point. Returns the block position when it succeeds. */
  debugPlantNearest(x: number, y: number, z: number): { planted: boolean; x?: number; y?: number; z?: number; bombs?: number } {
    let best: Block | null = null;
    let bestD = Infinity;
    for (const b of this.blocks) {
      if (this.bombs.some((bomb) => bomb.block === b)) continue;
      const t = b.body.translation();
      const d = (t.x - x) ** 2 + (t.y - y) ** 2 + (t.z - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    if (!best) return { planted: false };
    const t = best.body.translation();
    this.plantBomb(best, new THREE.Vector3(t.x + best.u * 0.52, t.y, t.z + best.u * 0.52));
    return { planted: true, x: t.x, y: t.y, z: t.z, bombs: this.bombs.length };
  }

  private frame = (nowMs: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, Math.max(0.0001, (nowMs - this.lastT) / 1000));
    this.lastT = nowMs;
    this.step(dt);
  };

  private step(dt: number): void {
    const nowMs = performance.now();
    this.elapsed += dt;

    if (this.autoSwing) this.updateAutoSwing(dt);

    // Fixed-step physics with a small catch-up budget.
    this.acc += dt;
    let steps = 0;
    while (this.acc >= FIXED_DT && steps < 4) {
      // Release fixed blocks in the ball's path before it reaches them.
      if (this.ballBody) {
        const bp = this.ballBody.translation();
        this.activateNearBall(bp.x, bp.y, bp.z, 0.85);
      }
      this.world.step();
      this.constrainBallToRope();
      this.propagateActivation();
      this.acc -= FIXED_DT;
      steps++;
    }
    if (this.acc > FIXED_DT) this.acc = 0;
    this.flushCollapseFx(nowMs);

    if (this.pendingBlasts.length) this.processPendingBlasts(dt);
    this.updateProjectiles(dt);
    this.updateCleanup(nowMs, dt);

    // Sync instanced blocks.
    const dirty = new Set<Batch>();
    for (const block of this.blocks) {
      if (!block.active) continue;
      this.syncBlockMatrix(block);
      dirty.add(block.batch);
    }
    for (const batch of dirty) batch.mesh.instanceMatrix.needsUpdate = true;

    this.updateBallDynamics(nowMs);
    this.updateBallVisuals();
    this.syncBombs(this.elapsed);
    this.syncHoverVisuals();
    this.updateDynamicFx(nowMs);
    this.checkScoring(nowMs);
    this.updateCamera(dt);
    if (this.crane) {
      for (let i = 0; i < this.crane.beacons.length; i++) {
        this.crane.beacons[i].scale.setScalar(0.88 + 0.22 * Math.sin(this.elapsed * 5.2 + i * 0.8));
      }
    }
    this.fx.update(dt, this.camera);
    updateSky(this.scene, this.elapsed);
    this.renderer.render(this.scene, this.camera);
  }
}

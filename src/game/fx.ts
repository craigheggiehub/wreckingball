import * as THREE from 'three';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size0: number;
  size1: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  gravity: number;
  drag: number;
  fadeIn: number;
}

function makeGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, inner);
  g.addColorStop(0.32, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSmokeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 96, 96);
  // Several soft overlapping blobs give each puff an irregular edge.
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + i * 0.7;
    const rad = i === 0 ? 0 : 14 + (i % 3) * 5;
    const cx = 48 + Math.cos(angle) * rad;
    const cy = 48 + Math.sin(angle) * rad;
    const r = i === 0 ? 34 : 20 + (i % 4) * 3;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const VERT = /* glsl */ `
  attribute float aSize;
  attribute vec4 aColor;
  varying vec4 vColor;
  uniform float uScale;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (uScale / max(0.2, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  varying vec4 vColor;
  void main() {
    vec4 t = texture2D(uMap, gl_PointCoord);
    float a = t.a * vColor.a;
    if (a < 0.008) discard;
    gl_FragColor = vec4(vColor.rgb * t.rgb, a);
  }
`;

class ParticlePool {
  readonly points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.ShaderMaterial;
  private positions: Float32Array;
  private sizes: Float32Array;
  private colors: Float32Array;
  private particles: Array<Particle | null>;
  private cursor = 0;
  readonly capacity: number;

  constructor(capacity: number, texture: THREE.Texture, additive: boolean) {
    this.capacity = capacity;
    this.particles = new Array(capacity).fill(null);
    this.positions = new Float32Array(capacity * 3);
    this.sizes = new Float32Array(capacity);
    this.colors = new Float32Array(capacity * 4);
    for (let i = 0; i < capacity; i++) {
      this.positions[i * 3 + 2] = -9999;
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 4));
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uScale: { value: 600 },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      toneMapped: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 9 : 8;
  }

  setScale(scale: number): void {
    this.material.uniforms.uScale.value = scale;
  }

  spawn(p: Particle): void {
    for (let n = 0; n < this.capacity; n++) {
      const idx = (this.cursor + n) % this.capacity;
      if (this.particles[idx] === null) {
        this.particles[idx] = p;
        this.cursor = (idx + 1) % this.capacity;
        return;
      }
    }
    // Pool is full: overwrite the next slot.
    const idx = this.cursor;
    this.particles[idx] = p;
    this.cursor = (idx + 1) % this.capacity;
  }

  update(dt: number): void {
    const dragPow = (drag: number, d: number) => Math.pow(drag, d * 60);
    for (let i = 0; i < this.capacity; i++) {
      const p = this.particles[i];
      if (!p) continue;
      p.life -= dt;
      const o = i * 3;
      if (p.life <= 0) {
        this.particles[i] = null;
        this.colors[i * 4 + 3] = 0;
        this.sizes[i] = 0;
        this.positions[o + 2] = -9999;
        continue;
      }
      const t = 1 - p.life / p.maxLife;
      const dp = dragPow(p.drag, dt);
      p.vx *= dp;
      p.vy *= dp;
      p.vz *= dp;
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      this.positions[o] = p.x;
      this.positions[o + 1] = p.y;
      this.positions[o + 2] = p.z;
      this.sizes[i] = p.size0 + (p.size1 - p.size0) * t;
      let a = p.alpha;
      if (p.fadeIn > 0 && t < p.fadeIn) a *= t / p.fadeIn;
      // Ease-out fade near the end of life.
      a *= 1 - Math.pow(t, 2.2);
      this.colors[i * 4] = p.r;
      this.colors[i * 4 + 1] = p.g;
      this.colors[i * 4 + 2] = p.b;
      this.colors[i * 4 + 3] = a;
    }
    (this.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute('aSize') as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.getAttribute('aColor') as THREE.BufferAttribute).needsUpdate = true;
  }
}

interface RingFx {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  start: number;
  end: number;
  peak: number;
  flat: boolean;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class FxSystem {
  private fire: ParticlePool;
  private dust: ParticlePool;
  private rings: RingFx[] = [];
  private flash: THREE.PointLight;
  private ringGeo: THREE.RingGeometry;
  private ringRoot: THREE.Group;
  private heightPx = 1;
  private pixelRatio = 1;

  constructor(private scene: THREE.Scene) {
    const fireTex = makeGlowTexture('rgba(255,255,255,1)', 'rgba(255,210,130,0.85)', 'rgba(255,120,30,0)');
    const dustTex = makeSmokeTexture();
    this.fire = new ParticlePool(460, fireTex, true);
    this.dust = new ParticlePool(460, dustTex, false);
    scene.add(this.dust.points, this.fire.points);

    this.ringGeo = new THREE.RingGeometry(0.82, 1, 72);
    this.ringRoot = new THREE.Group();
    scene.add(this.ringRoot);

    this.flash = new THREE.PointLight(0xffa04a, 0, 32, 1.6);
    this.flash.position.set(0, -50, 0);
    scene.add(this.flash);
  }

  resize(heightPx: number, fovDeg: number, pixelRatio: number): void {
    this.heightPx = heightPx;
    this.pixelRatio = pixelRatio;
    this.setFov(fovDeg);
  }

  setFov(fovDeg: number): void {
    const scale = (this.heightPx * this.pixelRatio * 0.5) / Math.tan(THREE.MathUtils.degToRad(fovDeg) * 0.5);
    this.fire.setScale(scale);
    this.dust.setScale(scale);
  }

  private spawnRing(
    pos: THREE.Vector3,
    start: number,
    end: number,
    life: number,
    color: number,
    opacity: number,
    flat = false,
  ): void {
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(this.ringGeo, material);
    mesh.position.copy(pos);
    mesh.scale.setScalar(start);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 7;
    this.ringRoot.add(mesh);
    this.rings.push({ mesh, material, life, maxLife: life, start, end, peak: opacity, flat });
  }

  explosion(pos: THREE.Vector3, scale = 1): void {
    const s = scale;
    // Fireball.
    for (let i = 0; i < 64; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.35, 1), rand(-1, 1)).normalize();
      const speed = rand(2.5, 10.5) * s;
      this.fire.spawn({
        x: pos.x + dir.x * 0.25,
        y: pos.y + dir.y * 0.25 + 0.15,
        z: pos.z + dir.z * 0.25,
        vx: dir.x * speed,
        vy: dir.y * speed + 1.8,
        vz: dir.z * speed,
        life: rand(0.3, 0.72),
        maxLife: 0.72,
        size0: rand(1.3, 2.4) * s,
        size1: rand(2.6, 4.4) * s,
        r: 1.0,
        g: rand(0.42, 0.74),
        b: rand(0.08, 0.22),
        alpha: rand(0.55, 0.95),
        gravity: -1.6,
        drag: 0.955,
        fadeIn: 0.04,
      });
    }
    // Bright fast sparks.
    for (let i = 0; i < 38; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.2, 1), rand(-1, 1)).normalize();
      const speed = rand(9, 23) * s;
      this.fire.spawn({
        x: pos.x,
        y: pos.y + 0.1,
        z: pos.z,
        vx: dir.x * speed,
        vy: dir.y * speed + 2.0,
        vz: dir.z * speed,
        life: rand(0.35, 0.95),
        maxLife: 0.95,
        size0: rand(0.16, 0.34),
        size1: rand(0.05, 0.12),
        r: 1.0,
        g: rand(0.72, 0.95),
        b: rand(0.3, 0.55),
        alpha: 1,
        gravity: 13,
        drag: 0.985,
        fadeIn: 0.01,
      });
    }
    // Dark smoke ball.
    for (let i = 0; i < 46; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.15, 1), rand(-1, 1)).normalize();
      const speed = rand(1.1, 5.6) * s;
      const shade = rand(0.16, 0.42);
      this.dust.spawn({
        x: pos.x + dir.x * 0.4,
        y: pos.y + dir.y * 0.4,
        z: pos.z + dir.z * 0.4,
        vx: dir.x * speed,
        vy: dir.y * speed + rand(1.2, 3.4),
        vz: dir.z * speed,
        life: rand(1.3, 3.1),
        maxLife: 3.1,
        size0: rand(1.4, 2.6) * s,
        size1: rand(5.2, 8.8) * s,
        r: shade * 1.08,
        g: shade * 0.96,
        b: shade * 0.86,
        alpha: rand(0.42, 0.72),
        gravity: -0.75,
        drag: 0.955,
        fadeIn: 0.08,
      });
    }
    // Warm ground dust skirt.
    for (let i = 0; i < 32; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(3, 9.5) * s;
      const shade = rand(0.55, 0.8);
      this.dust.spawn({
        x: pos.x,
        y: Math.max(0.35, pos.y - 0.4),
        z: pos.z,
        vx: Math.cos(angle) * speed,
        vy: rand(0.3, 1.8),
        vz: Math.sin(angle) * speed,
        life: rand(0.8, 1.7),
        maxLife: 1.7,
        size0: rand(0.8, 1.5) * s,
        size1: rand(2.6, 4.6) * s,
        r: shade,
        g: shade * 0.89,
        b: shade * 0.78,
        alpha: rand(0.25, 0.46),
        gravity: -0.2,
        drag: 0.93,
        fadeIn: 0.06,
      });
    }
    this.spawnRing(new THREE.Vector3(pos.x, pos.y, pos.z), 0.6, 8.2 * s, 0.52, 0xffb055, 0.7);
    this.spawnRing(new THREE.Vector3(pos.x, Math.min(pos.y, 0.3), pos.z), 0.5, 9.5 * s, 0.72, 0xffd9a0, 0.35, true);
    // Slow outer pressure wave that keeps growing after the flash.
    this.spawnRing(new THREE.Vector3(pos.x, Math.min(pos.y, 0.35), pos.z), 1.2, 12.5 * s, 0.9, 0xffe6c4, 0.2, true);
    this.flash.position.set(pos.x, pos.y + 0.8, pos.z + 0.6);
    this.flash.intensity = 280 * s;
    this.flash.distance = 34;
    this.shakeCb?.(0.5 * s);
  }

  dustPuff(pos: THREE.Vector3, count = 4, radius = 0.6, strength = 1): void {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(0.4, 2.2) * radius;
      const shade = rand(0.56, 0.78);
      this.dust.spawn({
        x: pos.x + rand(-radius, radius) * 0.6,
        y: pos.y + rand(-0.1, 0.3),
        z: pos.z + rand(-radius, radius) * 0.6,
        vx: Math.cos(angle) * speed,
        vy: rand(0.4, 1.9),
        vz: Math.sin(angle) * speed,
        life: rand(0.55, 1.35),
        maxLife: 1.35,
        size0: rand(0.35, 0.7) * strength,
        size1: rand(1.5, 2.7) * strength,
        r: shade,
        g: shade * 0.92,
        b: shade * 0.83,
        alpha: rand(0.16, 0.34),
        gravity: -0.25,
        drag: 0.94,
        fadeIn: 0.08,
      });
    }
  }

  ballHit(pos: THREE.Vector3, strength: number): void {
    const s = Math.min(1.4, 0.6 + strength);
    for (let i = 0; i < 18; i++) {
      const dir = new THREE.Vector3(rand(-1, 1), rand(-0.1, 1), rand(-1, 1)).normalize();
      const speed = rand(4, 13) * s;
      this.fire.spawn({
        x: pos.x,
        y: pos.y,
        z: pos.z,
        vx: dir.x * speed,
        vy: dir.y * speed + 1.2,
        vz: dir.z * speed,
        life: rand(0.25, 0.6),
        maxLife: 0.6,
        size0: rand(0.12, 0.24),
        size1: rand(0.03, 0.08),
        r: 1.0,
        g: rand(0.7, 0.9),
        b: rand(0.38, 0.6),
        alpha: 0.95,
        gravity: 11,
        drag: 0.98,
        fadeIn: 0.01,
      });
    }
    this.dustPuff(pos, 14, 1.5, 1.3);
    this.spawnRing(pos, 0.4, 3.4 * s, 0.32, 0xffd9ae, 0.3);
    this.spawnRing(new THREE.Vector3(pos.x, Math.min(pos.y, 0.4), pos.z), 0.8, 5.4 * s, 0.5, 0xffcf9c, 0.2, true);
  }

  clear(): void {
    for (const r of this.rings) {
      this.ringRoot.remove(r.mesh);
      r.material.dispose();
    }
    this.rings = [];
    this.flash.intensity = 0;
  }

  /** Callback set by the game for camera shake. */
  shakeCb: ((amount: number) => void) | null = null;

  update(dt: number, camera: THREE.Camera): void {
    this.fire.update(dt);
    this.dust.update(dt);
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.ringRoot.remove(r.mesh);
        r.material.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      const ease = 1 - Math.pow(1 - t, 3);
      r.mesh.scale.setScalar(r.start + (r.end - r.start) * ease);
      r.material.opacity = (1 - t) * (1 - t) * r.peak;
      if (!r.flat) r.mesh.quaternion.copy(camera.quaternion);
    }
    if (this.flash.intensity > 0.1) {
      this.flash.intensity *= Math.exp(-dt * 11);
    } else {
      this.flash.intensity = 0;
    }
  }
}

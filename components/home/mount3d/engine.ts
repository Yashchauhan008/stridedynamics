/**
 * Studio-rendered mount scene (ported from demos/mount-3d-3.html).
 * One airframe at a time: the Stride VPS module flies up, docks, clamps, then the
 * ground under it is scanned (point-cloud terrain lit with a radial falloff, "+" feature
 * tracks, dashed rays back to the lens). Progress 0..1 comes from the host section's scroll;
 * a toggle click swaps the airframe and auto-plays the mount once.
 * Browser-only: import it dynamically.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

export type MountScene = {
  select: (i: number) => void;
  replay: () => void;
  dispose: () => void;
};

type Opts = {
  canvas: HTMLCanvasElement;
  /** Tall pinned section: scroll progress through it drives the timeline. */
  section: HTMLElement;
  /** Sticky stage the canvas fills. */
  stage: HTMLElement;
  steps: HTMLElement[];
  hud: HTMLElement;
  hudTracks: HTMLElement;
  onReady?: () => void;
};

type Dock = { x: number; y: number; s: number };
type FrameData = { radius: number; dock: Dock };
type ModData = { br: THREE.Group; led: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> };
type Feat = { r: number; a: number; born: number; life: number };

const PAPER = 0xf4f2ee;
const GROUND_Y = -2.3;
const OR = 0xe85d2f;
const ss = (a: number, b: number, x: number) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const terrainY = (x: number, z: number) => GROUND_Y + 0.1 * Math.sin(x * 0.55 + 1.3) * Math.cos(z * 0.47) + 0.06 * Math.sin(x * 1.7 + z * 1.1);

export function createMountScene({ canvas, section, stage, steps, hud, hudTracks, onReady }: Opts): MountScene {
  const small = matchMedia("(max-width: 900px)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- renderer · studio lighting ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 13, 26);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 8, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -5, bottom: -5, right: 5, top: 5, near: 1, far: 20 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xd8d0c4, 0.55));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y; ground.receiveShadow = true; scene.add(ground);

  /* ---------- materials ---------- */
  const carbonTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d")!; const s = 8;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const twill = (i + j) % 4 < 2;
      const g = x.createLinearGradient(i * s, j * s, i * s + (twill ? s : 0), j * s + (twill ? 0 : s));
      g.addColorStop(0, twill ? "#2b2e34" : "#17191d"); g.addColorStop(0.5, twill ? "#3a3e45" : "#22252a"); g.addColorStop(1, twill ? "#24272c" : "#141619");
      x.fillStyle = g; x.fillRect(i * s, j * s, s, s);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 10);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const M = {
    shell: new THREE.MeshPhysicalMaterial({ color: 0xeceded, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.22 }),
    canopy: new THREE.MeshPhysicalMaterial({ color: 0x14181e, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 }),
    carbon: new THREE.MeshPhysicalMaterial({ map: carbonTex, roughness: 0.38, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xc3c7cc, metalness: 1, roughness: 0.28 }),
    aluDark: new THREE.MeshStandardMaterial({ color: 0x8d939b, metalness: 1, roughness: 0.38 }),
    anod: new THREE.MeshStandardMaterial({ color: 0x1b1d21, metalness: 0.65, roughness: 0.42 }),
    bell: new THREE.MeshStandardMaterial({ color: 0x2c3036, metalness: 0.95, roughness: 0.22 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 1, roughness: 0.35 }),
    prop: new THREE.MeshPhysicalMaterial({ color: 0x16181b, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.9 }),
    orange: new THREE.MeshStandardMaterial({ color: OR, metalness: 0.35, roughness: 0.35, emissive: OR, emissiveIntensity: 0 }),
    battery: new THREE.MeshPhysicalMaterial({ color: 0x23262b, roughness: 0.55, clearcoat: 0.4 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x0f3d2a, roughness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.9, iridescenceIOR: 1.7, iridescenceThicknessRange: [200, 600] }),
    led: new THREE.MeshStandardMaterial({ color: 0x1d2a1f, emissive: 0x39ff6a, emissiveIntensity: 0 }),
  };

  /* ---------- geometry helpers ---------- */
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
  const rbox = (w: number, h: number, d: number, r: number, mat: THREE.Material) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
  const tube = (r: number, len: number, mat: THREE.Material, seg = 24) => mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);

  /** NACA-00xx section, leading edge at +x, extruded along z (span), centred. */
  function airfoil(chord: number, span: number, thick = 0.13, n = 28) {
    const yt = (x: number) => 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const s = new THREE.Shape();
    for (let i = 0; i <= n; i++) { const x = 0.5 * (1 + Math.cos((Math.PI * i) / n)); const px = chord * (0.5 - x), py = yt(x) * chord; if (i) s.lineTo(px, py); else s.moveTo(px, py); }
    for (let i = n - 1; i > 0; i--) { const x = 0.5 * (1 + Math.cos((Math.PI * i) / n)); s.lineTo(chord * (0.5 - x), -yt(x) * chord); }
    const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -span / 2); g.computeVertexNormals(); return g;
  }

  const spinners: THREE.Group[] = [];
  function propeller(r: number) {
    const g = new THREE.Group();
    const s = new THREE.Shape(); const n = 18;
    const w = (t: number) => r * (0.05 + 0.085 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - 0.35 * t));
    s.moveTo(0, 0);
    for (let i = 0; i <= n; i++) { const t = i / n; s.lineTo(t * r, w(t) * 0.75); }
    s.quadraticCurveTo(r * 1.02, 0, r, -w(1) * 0.2);
    for (let i = n; i >= 0; i--) { const t = i / n; s.lineTo(t * r, -w(t) * 0.45); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
    geo.translate(0, 0, -0.004); geo.rotateX(-Math.PI / 2); geo.rotateX(0.24);
    const spin = new THREE.Group();
    for (const a of [0, Math.PI]) { const b = mesh(geo, M.prop); b.rotation.y = a; spin.add(b); }
    spin.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 20), M.alu));
    spin.add(at(mesh(new THREE.ConeGeometry(0.03, 0.05, 20), M.aluDark), 0, 0.05, 0));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0x0b0f14, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2;
    g.add(spin, disc); spinners.push(spin); return g;
  }

  function motor(r: number) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 28), M.anod));
    g.add(at(mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.03, 28), M.copper), 0, 0.027, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.085, 32), M.bell), 0, 0.083, 0));
    for (let i = 0; i < 12; i++) { const f = mesh(new THREE.BoxGeometry(0.012, 0.06, 0.004), M.aluDark); const a = (i / 12) * Math.PI * 2; f.position.set(Math.cos(a) * 0.083, 0.083, Math.sin(a) * 0.083); f.rotation.y = -a; g.add(f); }
    g.add(at(mesh(new THREE.CylinderGeometry(0.055, 0.082, 0.02, 32), M.alu), 0, 0.135, 0));
    const p = propeller(r); p.position.y = 0.16; g.add(p);
    return g;
  }

  /* ---------- the Stride VPS module (origin = top face, docks at y = 0) ---------- */
  const monoFont = getComputedStyle(document.body).getPropertyValue("--font-mono").trim() || "system-ui";
  function labelTexture() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d")!;
    x.fillStyle = "rgba(220,224,230,.92)";
    x.beginPath(); x.moveTo(30, 150); x.lineTo(110, 70); x.lineTo(110, 105); x.lineTo(30, 185); x.fill();
    x.beginPath(); x.moveTo(30, 200); x.lineTo(110, 120); x.lineTo(110, 155); x.lineTo(30, 235); x.fill();
    x.font = `700 92px ${monoFont}, sans-serif`; x.fillText("STRIDE", 140, 140);
    x.font = `400 58px ${monoFont}, sans-serif`; x.fillText("DYNAMICS  ·  VPS", 142, 220);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTexture(), transparent: true, roughness: 0.6, metalness: 0.2 });
  document.fonts?.ready.then(() => { if (disposed) return; labelMat.map?.dispose(); labelMat.map = labelTexture(); labelMat.needsUpdate = true; });

  function vpsModule() {
    const g = new THREE.Group();
    const W = 0.9, D = 0.6;
    g.add(at(rbox(W, 0.09, D, 0.022, M.alu), 0, -0.045, 0));
    for (let i = 0; i < 11; i++) g.add(at(rbox(0.018, 0.035, D * 0.62, 0.006, M.aluDark), -0.28 + i * 0.044, 0.012, -0.04));
    for (const s of [-1, 1]) {
      g.add(at(rbox(0.09, 0.025, 0.26, 0.01, M.aluDark), (W / 2 + 0.03) * s, -0.012, 0));
      for (const z of [-0.08, 0.08]) g.add(at(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16), M.anod), (W / 2 + 0.035) * s, 0.006, z));
    }
    g.add(at(rbox(W, 0.15, D, 0.028, M.anod), 0, -0.165, 0));
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), labelMat), 0.17, -0.165, D / 2 + 0.001));
    for (const x of [-0.26, 0, 0.26]) {
      g.add(at(mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.03, 32), M.anod), x, -0.252, 0.07));
      const ring = mesh(new THREE.TorusGeometry(0.062, 0.008, 12, 40), M.alu); ring.rotation.x = Math.PI / 2; ring.position.set(x, -0.268, 0.07); g.add(ring);
      g.add(at(mesh(new THREE.SphereGeometry(0.056, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 5), M.glass), x, -0.252, 0.07));
    }
    g.add(at(rbox(0.11, 0.05, 0.06, 0.01, M.aluDark), -W / 2 - 0.03, -0.15, -0.12));
    const led = at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), M.led.clone()), -0.36, -0.13, D / 2 + 0.004); g.add(led);
    const br = new THREE.Group();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const b = new THREE.Group(); b.position.set((W / 2 - 0.05) * sx, 0.02, (D / 2 - 0.05) * sz);
      b.add(at(rbox(0.16, 0.03, 0.04, 0.008, M.orange), -0.04 * sx, 0, 0));
      b.add(at(rbox(0.04, 0.03, 0.16, 0.008, M.orange), 0, 0, -0.04 * sz));
      br.add(b);
    }
    g.add(br);
    g.userData = { br, led } satisfies ModData;
    return g;
  }

  /* ---------- airframes ---------- */
  function fixedWingVTOL() {
    const g = new THREE.Group();
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, L = 2.9;
      const r = t < 0.24 ? 0.25 * Math.sqrt(1 - ((0.24 - t) / 0.24) ** 2) : t < 0.6 ? 0.25 : 0.25 - 0.17 * ((t - 0.6) / 0.4) ** 1.3;
      pts.push(new THREE.Vector2(Math.max(r, 0.001), 1.5 - t * L));
    }
    const fus = mesh(new THREE.LatheGeometry(pts, 48), M.shell); fus.rotation.z = -Math.PI / 2; fus.scale.set(1, 1, 0.92); g.add(fus);
    const canopy = mesh(new THREE.SphereGeometry(0.2, 32, 16), M.canopy); canopy.scale.set(1.7, 0.55, 0.75); canopy.position.set(0.85, 0.17, 0); g.add(canopy);
    g.add(at(mesh(airfoil(0.78, 4.4), M.shell), 0.08, 0.2, 0));
    for (const s of [-1, 1]) {
      g.add(at(mesh(airfoil(0.5, 0.06), M.orange), 0, 0.2, 2.23 * s));
      const boom = tube(0.035, 2.9, M.carbon); boom.rotation.z = Math.PI / 2; boom.position.set(-0.17, 0.12, 1.15 * s); g.add(boom);
      for (const x of [1.0, -1.2]) g.add(at(motor(0.44), x, 0.155, 1.15 * s));
      const finGeo = airfoil(0.46, 0.55); finGeo.rotateX(-Math.PI / 2); finGeo.translate(0, 0.275, 0);
      g.add(at(mesh(finGeo, M.shell), -1.55, 0.13, 1.15 * s));
    }
    g.add(at(mesh(airfoil(0.42, 2.42), M.shell), -1.58, 0.15, 0));
    const nac = mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.18, 24), M.bell); nac.rotation.z = Math.PI / 2; nac.position.set(-1.43, 0, 0); g.add(nac);
    const pw = new THREE.Group(); pw.rotation.z = Math.PI / 2; pw.position.set(-1.53, 0, 0); pw.add(propeller(0.46)); g.add(pw);
    g.add(at(rbox(0.66, 0.03, 0.4, 0.01, M.anod), 0.15, -0.255, 0));
    g.userData = { radius: 2.55, dock: { x: 0.15, y: -0.27, s: 0.68 } } satisfies FrameData;
    return g;
  }

  function plateGeometry(w: number, d: number) {
    const s = new THREE.Shape(), r = 0.09, x0 = -w / 2, z0 = -d / 2;
    s.moveTo(x0 + r, z0); s.lineTo(-x0 - r, z0); s.absarc(-x0 - r, z0 + r, r, -Math.PI / 2, 0, false); s.lineTo(-x0, -z0 - r);
    s.absarc(-x0 - r, -z0 - r, r, 0, Math.PI / 2, false); s.lineTo(x0 + r, -z0); s.absarc(x0 + r, -z0 - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x0, z0 + r); s.absarc(x0 + r, z0 + r, r, Math.PI, Math.PI * 1.5, false);
    for (const [hx, hz, hr] of [[0, 0, 0.09], [-0.25, 0, 0.06], [0.25, 0, 0.06], [-0.25, 0.17, 0.035], [0.25, 0.17, 0.035], [-0.25, -0.17, 0.035], [0.25, -0.17, 0.035]]) {
      const h = new THREE.Path(); h.absarc(hx, hz, hr, 0, Math.PI * 2, true); s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 16 });
    g.rotateX(Math.PI / 2); g.translate(0, 0.009, 0); return g;
  }

  function multirotor(n: number, arm: number, propR: number) {
    const g = new THREE.Group();
    g.add(mesh(plateGeometry(0.98, 0.7), M.carbon));
    g.add(at(mesh(plateGeometry(0.9, 0.62), M.carbon), 0, 0.22, 0));
    for (const x of [-0.38, 0.38]) for (const z of [-0.25, 0.25]) g.add(at(tube(0.018, 0.2, M.alu, 16), x, 0.11, z));
    g.add(at(rbox(0.3, 0.06, 0.3, 0.01, M.anod), 0, 0.07, 0));
    g.add(at(rbox(0.26, 0.012, 0.26, 0.004, M.pcb), 0, 0.108, 0));
    g.add(at(rbox(0.62, 0.17, 0.27, 0.025, M.battery), 0, 0.325, 0));
    g.add(at(rbox(0.6, 0.02, 0.06, 0.006, M.orange), 0, 0.414, 0));
    g.add(at(rbox(0.06, 0.19, 0.29, 0.01, M.rubber), 0.12, 0.325, 0));
    g.add(at(tube(0.012, 0.42, M.alu, 12), -0.2, 0.62, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.045, 40), M.shell), -0.2, 0.85, 0));
    g.add(at(mesh(new THREE.ConeGeometry(0.03, 0.05, 3), M.orange), -0.2, 0.876, 0));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n, dx = Math.cos(a), dz = Math.sin(a);
      const arm1 = tube(0.035, arm, M.carbon); arm1.rotation.z = Math.PI / 2; arm1.rotation.y = -a; arm1.position.set((dx * arm) / 2, 0.11, (dz * arm) / 2); g.add(arm1);
      const clamp = rbox(0.1, 0.08, 0.1, 0.012, M.orange); clamp.position.set(dx * 0.42, 0.11, dz * 0.42); clamp.rotation.y = -a; g.add(clamp);
      g.add(at(motor(propR), dx * arm, 0.13, dz * arm));
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.42 * sx, 0, 0.27 * sz), new THREE.Vector3(0.5 * sx, -0.3, 0.33 * sz), new THREE.Vector3(0.62 * sx, -0.64, 0.36 * sz)]);
        g.add(mesh(new THREE.TubeGeometry(curve, 24, 0.022, 12), M.carbon));
      }
      const skid = tube(0.026, 1.2, M.alu); skid.rotation.x = Math.PI / 2; skid.position.set(0.62 * sx, -0.66, 0); g.add(skid);
      for (const z of [-0.6, 0.6]) g.add(at(mesh(new THREE.SphereGeometry(0.03, 16, 12), M.rubber), 0.62 * sx, -0.66, z));
    }
    g.add(at(rbox(0.72, 0.03, 0.5, 0.01, M.anod), 0, -0.016, 0));
    g.userData = { radius: arm + propR + 0.25, dock: { x: 0, y: -0.031, s: 0.74 } } satisfies FrameData;
    return g;
  }

  /* ---------- ground tracking: point cloud + "+" tracks + dashed rays ---------- */
  const tN = small ? 30000 : 56000, tPos = new Float32Array(tN * 3), tRnd = new Float32Array(tN);
  for (let i = 0; i < tN; i++) {
    const x = (Math.random() - 0.5) * 26, z = (Math.random() - 0.5) * 26;
    tPos.set([x, terrainY(x, z), z], i * 3); tRnd[i] = Math.random();
  }
  const terrainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uC: { value: 0 }, uCenter: { value: new THREE.Vector2() }, uR: { value: 2 }, uT: { value: 0 }, uPx: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float rnd; uniform float uC, uT, uPx, uR; uniform vec2 uCenter;
      varying float vIn, vFade, vR;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float d = length(position.xz - uCenter) / uR;
        float fall = exp(-d * d * 0.8);
        float ph = fract(uT * 0.35);
        float wave = exp(-pow((d - ph * 2.4) * 5.0, 2.0)) * (1.0 - ph);
        vIn = clamp(fall * 1.05 + wave * 0.85, 0.0, 1.0) * uC;
        vFade = 1.0 - smoothstep(9.0, 15.0, length(position.xz));
        vR = rnd;
        gl_PointSize = uPx * (1.6 + rnd * 1.2 + vIn * 2.4) * (9.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT; varying float vIn, vFade, vR;
      void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        vec3 grey = vec3(0.42, 0.43, 0.45), orange = vec3(0.91, 0.36, 0.18);
        float tw = 0.75 + 0.25 * sin(uT * 3.0 + vR * 40.0);
        gl_FragColor = vec4(mix(grey, orange, vIn), (0.32 + vIn * 0.68 * tw) * vFade);
      }`,
  });
  const terrainGeo = new THREE.BufferGeometry();
  terrainGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3)); terrainGeo.setAttribute("rnd", new THREE.BufferAttribute(tRnd, 1));
  scene.add(new THREE.Points(terrainGeo, terrainMat));

  const scan = new THREE.Group(); scene.add(scan);
  const dyn = (n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; };
  const NF = 90, NR = 12;
  const feats: Feat[] = [];
  const crossGeo = dyn(NF * 4); crossGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(NF * 4 * 3), 3));
  scan.add(new THREE.LineSegments(crossGeo, new THREE.LineBasicMaterial({ vertexColors: true, fog: false })));
  const rayMat = new LineMaterial({ color: 0xee7a50, linewidth: 1.5, dashed: true, dashSize: 0.09, gapSize: 0.05, transparent: true, opacity: 0 });
  const rays = new LineSegments2(new LineSegmentsGeometry(), rayMat); rays.frustumCulled = false; scan.add(rays);
  const rayEndMat = new THREE.PointsMaterial({ color: 0xee7a50, size: 0.07, transparent: true, opacity: 0, fog: false });
  const rayEnds = new THREE.Points(dyn(NR), rayEndMat); scan.add(rayEnds);
  const spawn = (f: Feat, t: number) => { f.r = Math.sqrt(-Math.log(1 - Math.random() * 0.97)) * 0.95; f.a = Math.random() * 6.283; f.born = t; f.life = 1.6 + Math.random() * 2.4; };
  for (let i = 0; i < NF; i++) { const f = { r: 0, a: 0, born: 0, life: 1 }; spawn(f, -Math.random() * 3); feats.push(f); }
  const paper = new THREE.Color(PAPER), orange = new THREE.Color(0xc2440f), col = new THREE.Color();
  const box3 = new THREE.Box3(), corners = Array.from({ length: 8 }, () => new THREE.Vector3());
  const rayBuf = new Float32Array(NR * 6);

  /* ---------- scene state ---------- */
  const frames = [fixedWingVTOL(), multirotor(4, 1.25, 0.6), multirotor(6, 1.4, 0.52)];
  const mods = frames.map((f) => { const m = vpsModule(); f.add(m); f.visible = false; scene.add(f); return m; });
  const lastA = [0, 0, 0];
  let sel = 0, prevSel = -1, swapT = -1e9;
  let auto: { t0: number } | null = null;
  let A = 0, scrollT = 0, W = 1, H = 1, fit = 1;
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const right = new THREE.Vector3(1, 0, 0), tmp = new THREE.Vector3();

  function resize() {
    W = stage.clientWidth || innerWidth; H = stage.clientHeight || innerHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H;
    rayMat.resolution.set(W, H);
    // portrait screens: pull the camera back so the full wingspan fits, and frame it in the upper half
    fit = W / H < 1 ? Math.min(2.2, 0.8 * (H / W)) : 1;
    if (W > 900) camera.setViewOffset(W, H, -W * 0.16, H * 0.02, W, H); else camera.setViewOffset(W, H, 0, H * 0.06, W, H);
    camera.updateProjectionMatrix();
  }
  const readScroll = () => {
    const r = section.getBoundingClientRect();
    scrollT = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  };
  const onScroll = () => { readScroll(); auto = null; };
  const onPointer = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };

  function placeModule(i: number, a: number, now: number) {
    const d = (frames[i].userData as FrameData).dock, m = mods[i], u = m.userData as ModData;
    const e = easeOut(ss(0.1, 0.55, a));
    m.scale.setScalar(d.s);
    m.position.set(d.x + (1 - e) * 0.8, d.y - (1 - e) * 1.55, (1 - e) * 0.9);
    m.rotation.set((1 - e) * 0.5, (1 - e) * -1.3, (1 - e) * 0.25);
    const b = ss(0.55, 0.62, a);
    u.br.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * b)); u.br.visible = b > 0.01;
    u.led.material.emissiveIntensity = ss(0.6, 0.64, a) * (1.6 + Math.sin(now / 180) * 0.8);
    return b;
  }

  function updateScan(c: number, now: number, h: number) {
    const t = now / 1000, R = h * 1.25;
    scan.visible = c > 0.002;
    terrainMat.uniforms.uT.value = t; terrainMat.uniforms.uC.value = c; terrainMat.uniforms.uPx.value = renderer.getPixelRatio();
    terrainMat.uniforms.uCenter.value.set(scan.position.x, scan.position.z); terrainMat.uniforms.uR.value = R;
    if (!scan.visible) { hud.style.opacity = "0"; return; }
    const ox = scan.position.x, oz = scan.position.z, oy = scan.position.y;
    const g = (x: number, z: number): [number, number, number] => [x, terrainY(ox + x, oz + z) - oy + 0.02, z];
    let k = 0;
    const put = (arr: Float32Array, p: number[]) => { arr[k++] = p[0]; arr[k++] = p[1]; arr[k++] = p[2]; };
    const X = crossGeo.attributes.position.array as Float32Array, CL = crossGeo.attributes.color.array as Float32Array;
    const near: number[][] = [];
    let live = 0, kc = 0;
    for (const f of feats) {
      let age = t - f.born;
      if (age > f.life) { spawn(f, t); age = 0; }
      const on = age < 0 ? 0 : Math.min(1, age * 5, (f.life - age) * 3);
      const fall = Math.exp(-f.r * f.r * 0.8);
      const p = g(Math.cos(f.a) * f.r * R, Math.sin(f.a) * f.r * R), z = (0.055 + h * 0.022) * (0.7 + 0.6 * fall) * on;
      put(X, [p[0] - z, p[1], p[2]]); put(X, [p[0] + z, p[1], p[2]]); put(X, [p[0], p[1], p[2] - z]); put(X, [p[0], p[1], p[2] + z]);
      col.copy(paper).lerp(orange, Math.min(1, on * (0.35 + fall) * c));
      for (let v = 0; v < 4; v++) { CL[kc++] = col.r; CL[kc++] = col.g; CL[kc++] = col.b; }
      if (on > 0.5) { live++; if (fall > 0.55) near.push(p); }
    }
    crossGeo.attributes.position.needsUpdate = true; crossGeo.attributes.color.needsUpdate = true;
    const E = rayEnds.geometry.attributes.position.array as Float32Array;
    k = 0; for (let i = 0; i < NR; i++) { put(rayBuf, [0, 0, 0]); put(rayBuf, near[i] || [0, 0, 0]); }
    k = 0; for (let i = 0; i < NR; i++) put(E, near[i] || [0, 0, 0]);
    rays.geometry.setPositions(rayBuf); rays.computeLineDistances();
    rayMat.dashOffset = -t * 0.35; rayMat.opacity = 0.6 * c;
    rayEnds.geometry.attributes.position.needsUpdate = true; rayEndMat.opacity = 0.75 * c;

    // callout follows the airframe on screen
    box3.setFromObject(frames[sel]);
    const { min, max } = box3;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    corners.forEach((v, i) => {
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).project(camera);
      const px = (v.x * 0.5 + 0.5) * W, py = (-v.y * 0.5 + 0.5) * H;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    });
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    x0 = cx - (cx - x0) * 0.8; x1 = cx + (x1 - cx) * 0.8; y0 = Math.max(70, cy - (cy - y0) * 0.78); y1 = cy + (y1 - cy) * 0.78;
    hud.classList.toggle("flip", x1 + 300 > W);
    hud.style.transform = `translate(${x0 - 10}px, ${y0 - 10}px)`; hud.style.width = `${x1 - x0 + 20}px`; hud.style.height = `${y1 - y0 + 20}px`;
    hud.style.opacity = String(c);
    hudTracks.textContent = String(Math.min(398, Math.round(230 + live * 2.5 + 6 * Math.sin(t * 2)))).padStart(3, "0");
  }

  const bounds = [[0, 0.1], [0.1, 0.55], [0.55, 0.66], [0.66, 1]];
  let last = performance.now(), raf = 0, running = false, ready = false, disposed = false;

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const goal = auto ? Math.min(1, Math.max(0, (now - auto.t0) / 4600)) : scrollT;
    A += (goal - A) * (reduce ? 1 : 1 - Math.pow(auto ? 0.02 : 0.0015, dt));
    pmx += (mx - pmx) * 0.05; pmy += (my - pmy) * 0.05;

    const sw = reduce ? 1 : ss(0, 1, (now - swapT) / 700);
    const th = 0.62 + A * 1.25 + pmx * 0.25;
    right.set(Math.cos(th), 0, -Math.sin(th));

    frames.forEach((f, i) => {
      const incoming = i === sel, outgoing = i === prevSel && sw < 1;
      f.visible = incoming || outgoing;
      if (!f.visible) return;
      const k = incoming ? (1 - sw) * 9 : -sw * 9;
      f.position.set(right.x * k, Math.sin(now / 1100 + i) * 0.03 + (incoming ? 1 - sw : sw) * 0.35, right.z * k);
      f.rotation.set(Math.sin(now / 1500) * 0.015, incoming ? (1 - sw) * -0.6 : sw * 0.6, Math.sin(now / 1300) * 0.015);
      const a = incoming ? A : lastA[i];
      if (incoming) lastA[i] = A;
      const b = placeModule(i, a, now);
      if (incoming) M.orange.emissiveIntensity = b > 0 && b < 1 ? 0.9 : 0;
    });

    const fd = frames[sel].userData as FrameData;
    mods[sel].getWorldPosition(tmp); tmp.y -= 0.27 * fd.dock.s;
    const h = Math.max(0.4, tmp.y - GROUND_Y);
    scan.position.copy(tmp);
    updateScan(ss(0.66, 0.8, A) * sw, now, h);

    const stepIdx = A < 0.1 ? 0 : A < 0.55 ? 1 : A < 0.66 ? 2 : 3;
    steps.forEach((s, k) => {
      s.classList.toggle("on", k === stepIdx);
      s.style.setProperty("--f", String(k < stepIdx ? 1 : k === stepIdx ? ss(bounds[k][0], bounds[k][1], A) : 0));
    });

    const radius = prevSel >= 0 && sw < 1 ? (frames[prevSel].userData as FrameData).radius * (1 - sw) + fd.radius * sw : fd.radius;
    const sc = ss(0.6, 1, A), ph = 0.07 + 0.36 * ss(0.45, 1, A) - pmy * 0.12, dist = radius * (3.55 + 0.55 * sc) * fit;
    camera.position.set(dist * Math.cos(ph) * Math.sin(th), -0.45 + dist * Math.sin(ph), dist * Math.cos(ph) * Math.cos(th));
    camera.lookAt(0, -0.7 - 0.55 * sc, 0);

    for (const s of spinners) s.rotation.y += dt * (reduce ? 2 : 34);
    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
    raf = requestAnimationFrame(tick);
  }

  // only render while the section is on screen
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }, { rootMargin: "200px 0px" });
  io.observe(section);
  const ro = new ResizeObserver(resize); ro.observe(stage);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("pointermove", onPointer, { passive: true });
  resize(); readScroll();

  return {
    select(i) {
      if (i === sel) { auto = { t0: performance.now() }; return; }
      prevSel = sel; sel = i; swapT = performance.now(); auto = { t0: performance.now() + 380 };
    },
    replay() { auto = { t0: performance.now() }; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((x) => x.dispose());
      });
      carbonTex.dispose(); labelMat.map?.dispose(); envRT.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}

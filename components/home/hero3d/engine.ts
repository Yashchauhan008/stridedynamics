/**
 * Home hero, studio-rendered (ported from demos/hero-3d.html, light theme).
 * A fixed-wing VTOL with the Stride VPS module docked under it cruises over a scrolling
 * point-cloud terrain; the ground under the module lights up, "+" feature tracks lock on
 * and dashed rays run from the lens to the nearest ones. A label follows the aircraft.
 * Browser-only: import it dynamically.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

export type HeroScene = { dispose: () => void };

type Opts = {
  canvas: HTMLCanvasElement;
  /** Element the canvas fills (the hero section). */
  host: HTMLElement;
  hud: HTMLElement;
  tracks: HTMLElement;
  onReady?: () => void;
};

type Feat = { gx: number; gz: number; born: number; life: number };

const PAPER = 0xf4f2ee, OR = 0xe85d2f, GROUND_Y = -2.3, SPAN = 28;

export function createHeroScene({ canvas, host, hud, tracks, onReady }: Opts): HeroScene {
  const small = matchMedia("(max-width: 900px)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const font = getComputedStyle(document.body).getPropertyValue("--font-mono").trim() || "sans-serif";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = small ? new THREE.Fog(PAPER, 19, 34) : new THREE.Fog(PAPER, 12, 26);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 8, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, bottom: -5, right: 5, top: 5, near: 1, far: 20 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xd8d0c4, 0.55));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y; ground.receiveShadow = true; scene.add(ground);

  /* ---------- materials ---------- */
  const carbonTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, s = 8;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const tw = (i + j) % 4 < 2, g = x.createLinearGradient(i * s, j * s, i * s + (tw ? s : 0), j * s + (tw ? 0 : s));
      g.addColorStop(0, tw ? "#2b2e34" : "#17191d"); g.addColorStop(0.5, tw ? "#3a3e45" : "#22252a"); g.addColorStop(1, tw ? "#24272c" : "#141619");
      x.fillStyle = g; x.fillRect(i * s, j * s, s, s);
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 10); t.colorSpace = THREE.SRGBColorSpace; return t;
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
    prop: new THREE.MeshPhysicalMaterial({ color: 0x16181b, roughness: 0.5, clearcoat: 0.6, side: THREE.DoubleSide }),
    orange: new THREE.MeshStandardMaterial({ color: OR, metalness: 0.35, roughness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.04, clearcoat: 1, iridescence: 0.9, iridescenceIOR: 1.7, iridescenceThicknessRange: [200, 600] }),
    led: new THREE.MeshStandardMaterial({ color: 0x1d2a1f, emissive: 0x39ff6a, emissiveIntensity: 2 }),
  };
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
  const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
  const rbox = (w: number, h: number, d: number, r: number, mat: THREE.Material) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
  const tube = (r: number, len: number, mat: THREE.Material, seg = 24) => mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  function airfoil(chord: number, span: number, thick = 0.13, n = 28) {
    const yt = (x: number) => 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), s = new THREE.Shape();
    for (let i = 0; i <= n; i++) { const x = 0.5 * (1 + Math.cos((Math.PI * i) / n)); if (i) s.lineTo(chord * (0.5 - x), yt(x) * chord); else s.moveTo(chord * (0.5 - x), yt(x) * chord); }
    for (let i = n - 1; i > 0; i--) { const x = 0.5 * (1 + Math.cos((Math.PI * i) / n)); s.lineTo(chord * (0.5 - x), -yt(x) * chord); }
    const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -span / 2); g.computeVertexNormals(); return g;
  }
  const spinners: THREE.Group[] = [];
  function propeller(r: number) {
    const g = new THREE.Group(), s = new THREE.Shape(), n = 18, w = (t: number) => r * (0.05 + 0.085 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - 0.35 * t));
    s.moveTo(0, 0); for (let i = 0; i <= n; i++) s.lineTo((i / n) * r, w(i / n) * 0.75);
    s.quadraticCurveTo(r * 1.02, 0, r, -w(1) * 0.2); for (let i = n; i >= 0; i--) s.lineTo((i / n) * r, -w(i / n) * 0.45);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }); geo.translate(0, 0, -0.004); geo.rotateX(-Math.PI / 2); geo.rotateX(0.24);
    const spin = new THREE.Group(); for (const a of [0, Math.PI]) { const b = mesh(geo, M.prop); b.rotation.y = a; spin.add(b); }
    spin.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 20), M.alu)); spin.add(at(mesh(new THREE.ConeGeometry(0.03, 0.05, 20), M.aluDark), 0, 0.05, 0));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0x0b0f14, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2;
    g.add(spin, disc); spinners.push(spin); return g;
  }
  function motor(r: number) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 28), M.anod));
    g.add(at(mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.03, 28), M.copper), 0, 0.027, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.085, 32), M.bell), 0, 0.083, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.055, 0.082, 0.02, 32), M.alu), 0, 0.135, 0));
    const p = propeller(r); p.position.y = 0.16; g.add(p); return g;
  }
  function labelTexture() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "rgba(220,224,230,.92)";
    x.beginPath(); x.moveTo(30, 150); x.lineTo(110, 70); x.lineTo(110, 105); x.lineTo(30, 185); x.fill();
    x.beginPath(); x.moveTo(30, 200); x.lineTo(110, 120); x.lineTo(110, 155); x.lineTo(30, 235); x.fill();
    x.font = `700 92px ${font}`; x.fillText("STRIDE", 140, 140); x.font = `400 58px ${font}`; x.fillText("DYNAMICS  ·  VPS", 142, 220);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTexture(), transparent: true, roughness: 0.6, metalness: 0.2 });
  let disposed = false;
  document.fonts?.ready.then(() => { if (disposed) return; labelMat.map?.dispose(); labelMat.map = labelTexture(); labelMat.needsUpdate = true; });
  function vpsModule() {
    const g = new THREE.Group(), W = 0.9, D = 0.6;
    g.add(at(rbox(W, 0.09, D, 0.022, M.alu), 0, -0.045, 0));
    for (let i = 0; i < 11; i++) g.add(at(rbox(0.018, 0.035, D * 0.62, 0.006, M.aluDark), -0.28 + i * 0.044, 0.012, -0.04));
    g.add(at(rbox(W, 0.15, D, 0.028, M.anod), 0, -0.165, 0));
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), labelMat), 0.17, -0.165, D / 2 + 0.001));
    for (const x of [-0.26, 0, 0.26]) {
      g.add(at(mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.03, 32), M.anod), x, -0.252, 0.07));
      const ring = mesh(new THREE.TorusGeometry(0.062, 0.008, 12, 40), M.alu); ring.rotation.x = Math.PI / 2; ring.position.set(x, -0.268, 0.07); g.add(ring);
      g.add(at(mesh(new THREE.SphereGeometry(0.056, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 5), M.glass), x, -0.252, 0.07));
    }
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), M.led), -0.36, -0.13, D / 2 + 0.004));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const b = new THREE.Group(); b.position.set((W / 2 - 0.05) * sx, 0.02, (D / 2 - 0.05) * sz);
      b.add(at(rbox(0.16, 0.03, 0.04, 0.008, M.orange), -0.04 * sx, 0, 0)); b.add(at(rbox(0.04, 0.03, 0.16, 0.008, M.orange), 0, 0, -0.04 * sz)); g.add(b);
    }
    return g;
  }
  function fixedWingVTOL() {
    const g = new THREE.Group(), pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 48; i++) { const t = i / 48, r = t < 0.24 ? 0.25 * Math.sqrt(1 - ((0.24 - t) / 0.24) ** 2) : t < 0.6 ? 0.25 : 0.25 - 0.17 * ((t - 0.6) / 0.4) ** 1.3; pts.push(new THREE.Vector2(Math.max(r, 0.001), 1.5 - t * 2.9)); }
    const fus = mesh(new THREE.LatheGeometry(pts, 48), M.shell); fus.rotation.z = -Math.PI / 2; fus.scale.set(1, 1, 0.92); g.add(fus);
    const canopy = mesh(new THREE.SphereGeometry(0.2, 32, 16), M.canopy); canopy.scale.set(1.7, 0.55, 0.75); canopy.position.set(0.85, 0.17, 0); g.add(canopy);
    g.add(at(mesh(airfoil(0.78, 4.4), M.shell), 0.08, 0.2, 0));
    for (const s of [-1, 1]) {
      g.add(at(mesh(airfoil(0.5, 0.06), M.orange), 0, 0.2, 2.23 * s));
      const boom = tube(0.035, 2.9, M.carbon); boom.rotation.z = Math.PI / 2; boom.position.set(-0.17, 0.12, 1.15 * s); g.add(boom);
      for (const x of [1.0, -1.2]) g.add(at(motor(0.44), x, 0.155, 1.15 * s));
      const fg = airfoil(0.46, 0.55); fg.rotateX(-Math.PI / 2); fg.translate(0, 0.275, 0); g.add(at(mesh(fg, M.shell), -1.55, 0.13, 1.15 * s));
    }
    g.add(at(mesh(airfoil(0.42, 2.42), M.shell), -1.58, 0.15, 0));
    const nac = mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.18, 24), M.bell); nac.rotation.z = Math.PI / 2; nac.position.set(-1.43, 0, 0); g.add(nac);
    const pw = new THREE.Group(); pw.rotation.z = Math.PI / 2; pw.position.set(-1.53, 0, 0); pw.add(propeller(0.46)); g.add(pw);
    g.add(at(rbox(0.66, 0.03, 0.4, 0.01, M.anod), 0.15, -0.255, 0));
    const mod = vpsModule(); mod.scale.setScalar(0.68); mod.position.set(0.15, -0.27, 0); g.add(mod);
    return { g, mod };
  }
  const { g: plane, mod } = fixedWingVTOL(); scene.add(plane);

  /* ---------- scrolling point-cloud terrain, lit under the module ---------- */
  const tN = small ? 30000 : 60000, tPos = new Float32Array(tN * 3), tRnd = new Float32Array(tN);
  for (let i = 0; i < tN; i++) { tPos.set([(Math.random() - 0.5) * SPAN, 0, (Math.random() - 0.5) * SPAN], i * 3); tRnd[i] = Math.random(); }
  const terrainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uScroll: { value: 0 }, uR: { value: 2.6 }, uPx: { value: 1 }, uGrey: { value: new THREE.Color(0x6b6e73) }, uBase: { value: 0.32 } },
    vertexShader: `
      attribute float rnd; uniform float uT, uScroll, uR, uPx; varying float vIn, vFade, vR;
      void main() {
        float x = mod(position.x - uScroll + ${SPAN / 2}.0, ${SPAN}.0) - ${SPAN / 2}.0, z = position.z, wx = x + uScroll;
        float y = ${GROUND_Y} + 0.1 * sin(wx * 0.55 + 1.3) * cos(z * 0.47) + 0.06 * sin(wx * 1.7 + z * 1.1);
        vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
        float d = length(vec2(x - 0.15, z)) / uR, fall = exp(-d * d * 0.8), ph = fract(uT * 0.35);
        float wave = exp(-pow((d - ph * 2.4) * 5.0, 2.0)) * (1.0 - ph);
        vIn = clamp(fall * 1.05 + wave * 0.85, 0.0, 1.0);
        vFade = 1.0 - smoothstep(9.0, 14.0, length(vec2(x, z)));
        vR = rnd;
        gl_PointSize = uPx * (1.6 + rnd * 1.2 + vIn * 2.4) * (9.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uT, uBase; uniform vec3 uGrey; varying float vIn, vFade, vR;
      void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        float tw = 0.75 + 0.25 * sin(uT * 3.0 + vR * 40.0);
        gl_FragColor = vec4(mix(uGrey, vec3(0.91, 0.36, 0.18), vIn), (uBase + vIn * 0.68 * tw) * vFade);
      }`,
  });
  const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3)); tGeo.setAttribute("rnd", new THREE.BufferAttribute(tRnd, 1));
  const terrain = new THREE.Points(tGeo, terrainMat); terrain.frustumCulled = false; scene.add(terrain);
  const ty = (wx: number, z: number) => GROUND_Y + 0.1 * Math.sin(wx * 0.55 + 1.3) * Math.cos(z * 0.47) + 0.06 * Math.sin(wx * 1.7 + z * 1.1);

  // "+" feature tracks pinned to the ground + dashed rays from the lens to the nearest ones
  const NF = 90, NR = 12, R = 2.6, feats: Feat[] = [];
  const dyn = (n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; };
  const crossGeo = dyn(NF * 4); crossGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(NF * 12), 3));
  const crosses = new THREE.LineSegments(crossGeo, new THREE.LineBasicMaterial({ vertexColors: true, fog: false })); crosses.frustumCulled = false; scene.add(crosses);
  const rayMat = new LineMaterial({ color: 0xee7a50, linewidth: 1.5, dashed: true, dashSize: 0.09, gapSize: 0.05, transparent: true, opacity: 0.6 });
  const rays = new LineSegments2(new LineSegmentsGeometry(), rayMat); rays.frustumCulled = false; scene.add(rays);
  const ends = new THREE.Points(dyn(NR), new THREE.PointsMaterial({ color: 0xee7a50, size: 0.07, transparent: true, opacity: 0.75, fog: false })); ends.frustumCulled = false; scene.add(ends);
  const spawn = (f: Feat, t: number, scroll: number) => { const r = Math.sqrt(-Math.log(1 - Math.random() * 0.97)) * 0.95, a = Math.random() * 6.283; f.gx = 0.15 + Math.cos(a) * r * R + scroll + 0.6; f.gz = Math.sin(a) * r * R; f.born = t; f.life = 1.6 + Math.random() * 2.4; };
  for (let i = 0; i < NF; i++) { const f: Feat = { gx: 0, gz: 0, born: 0, life: 1 }; spawn(f, -Math.random() * 3, 0); feats.push(f); }
  const paperC = new THREE.Color(PAPER), orC = new THREE.Color(0xc2440f), col = new THREE.Color(), lens = new THREE.Vector3(), rayBuf = new Float32Array(NR * 6);

  /* ---------- layout ---------- */
  // Fw: the width the drone is framed against. The headline sits in a centred, max-width column (.wrap);
  // past that cap (large monitors) the drone follows the column, not the screen edge, so the two stay aligned.
  let W = 1, H = 1, Fw = 1;
  const grid = host.querySelector<HTMLElement>(".hero-grid");
  function resize() {
    W = host.clientWidth; H = host.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; rayMat.resolution.set(W, H);
    Fw = W;
    if (grid) { const cs = getComputedStyle(grid), inner = grid.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (inner > 0) Fw = Math.min(W, inner / 0.8); }
    if (W > 900) camera.setViewOffset(W, H, -Fw * 0.2, H * 0.02, W, H); else camera.setViewOffset(W, H, 0, -H * 0.27, W, H);
    camera.updateProjectionMatrix();
  }
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const onPointer = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };

  /* ---------- loop ---------- */
  const box3 = new THREE.Box3(), v = new THREE.Vector3();
  let last = performance.now(), scroll = 0, raf = 0, running = false, ready = false;
  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
    if (!reduce) scroll += dt * 1.6; // ground speed
    pmx += (mx - pmx) * 0.05; pmy += (my - pmy) * 0.05;

    // aircraft: gentle bank and bob, nose to +x (the ground streams nose → tail)
    plane.position.set(0, Math.sin(t * 0.9) * 0.06, Math.sin(t * 0.45) * 0.12);
    plane.rotation.set(Math.sin(t * 0.45) * 0.05, 0, Math.sin(t * 0.9) * 0.015);
    for (const s of spinners) s.rotation.y += dt * (reduce ? 2 : 34);

    // camera: three-quarter view from the front, slow drift + mouse; backs off on narrower screens so it never clips
    const th = 0.75 + Math.sin(t * 0.08) * 0.25 + pmx * 0.35, ph = 0.24 + Math.sin(t * 0.06) * 0.05 - pmy * 0.12;
    const dist = small ? 18 * Math.max(1, H / W / 2.16) : 8.4 * Math.max(1, 1.78 / (Fw / H));
    camera.position.set(dist * Math.cos(ph) * Math.sin(th), -0.3 + dist * Math.sin(ph), dist * Math.cos(ph) * Math.cos(th));
    camera.lookAt(0, -0.85, 0);

    // ground scan
    terrainMat.uniforms.uT.value = t; terrainMat.uniforms.uScroll.value = scroll; terrainMat.uniforms.uPx.value = renderer.getPixelRatio();
    mod.getWorldPosition(lens); lens.y -= 0.18;
    const X = crossGeo.attributes.position.array as Float32Array, CL = crossGeo.attributes.color.array as Float32Array, near: number[][] = [];
    let k = 0, kc = 0, live = 0;
    const put = (a: Float32Array, p: number[]) => { a[k++] = p[0]; a[k++] = p[1]; a[k++] = p[2]; };
    for (const f of feats) {
      let age = t - f.born;
      if (age > f.life || f.gx - scroll < -R * 2.2) { spawn(f, t, scroll); age = 0; }
      const x = f.gx - scroll, z = f.gz, d = Math.hypot(x - 0.15, z) / R, fall = Math.exp(-d * d * 0.8);
      const on = age < 0 ? 0 : Math.min(1, age * 5, (f.life - age) * 3), y = ty(f.gx, z) + 0.02, s = (0.055 + 2.2 * 0.022) * (0.7 + 0.6 * fall) * on;
      put(X, [x - s, y, z]); put(X, [x + s, y, z]); put(X, [x, y, z - s]); put(X, [x, y, z + s]);
      col.copy(paperC).lerp(orC, Math.min(1, on * (0.35 + fall)));
      for (let i = 0; i < 4; i++) { CL[kc++] = col.r; CL[kc++] = col.g; CL[kc++] = col.b; }
      if (on > 0.5) { live++; if (fall > 0.55) near.push([x, y, z]); }
    }
    crossGeo.attributes.position.needsUpdate = crossGeo.attributes.color.needsUpdate = true;
    const E = ends.geometry.attributes.position.array as Float32Array, L = [lens.x, lens.y, lens.z];
    k = 0; for (let i = 0; i < NR; i++) { put(rayBuf, L); put(rayBuf, near[i] || L); }
    k = 0; for (let i = 0; i < NR; i++) put(E, near[i] || L);
    rays.geometry.setPositions(rayBuf); rays.computeLineDistances(); rayMat.dashOffset = -t * 0.35; ends.geometry.attributes.position.needsUpdate = true;

    // label beside the aircraft
    if (W > 900) {
      box3.setFromObject(plane); v.set(box3.max.x, box3.max.y, 0).project(camera);
      const px = Math.min(W - 300, (v.x * 0.5 + 0.5) * W + 10), py = Math.max(96, (-v.y * 0.5 + 0.5) * H - 40);
      hud.style.transform = `translate(${px}px, ${py}px)`; hud.style.opacity = "1";
      tracks.textContent = String(Math.min(398, Math.round(230 + live * 2.5 + 6 * Math.sin(t * 2)))).padStart(3, "0");
    }
    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
  }

  // only render while the hero is on screen
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(host);
  const ro = new ResizeObserver(resize); ro.observe(host);
  addEventListener("pointermove", onPointer, { passive: true });
  resize();

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", onPointer);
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

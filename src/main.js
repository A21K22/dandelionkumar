import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import './style.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { cards } from './cards.js';
import { sfx } from './audio.js';
import { initUI, showCard, setHint, isOverlayOpen, seenCards } from './ui.js';
import { buildWitch } from './witch.js';
import { createShadowHand } from './shadowHand.js';
import * as T from './textures.js';

await Promise.all([
  document.fonts.load('700 96px Cinzel'),
  document.fonts.load('600 52px Cinzel'),
  document.fonts.load('italic 40px "IM Fell English"'),
]).catch(() => {});

// ───────────────────────── renderer / scene ─────────────────────────
const canvasEl = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.85;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020101);
scene.fog = new THREE.Fog(0x020101, 3.2, 9.5);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.12;

const FOV = 32;
const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.05, 50);

// Our pointer listener must be registered before OrbitControls so we can disable it mid-gesture.
const pointer = new THREE.Vector2();
const pointerSmooth = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
canvasEl.addEventListener('pointerdown', onPointerDown);

const controls = new OrbitControls(camera, canvasEl);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.enableZoom = false;
controls.minPolarAngle = 1.0;
controls.maxPolarAngle = 1.6;
controls.minAzimuthAngle = -0.9;
controls.maxAzimuthAngle = 1.05;

// camera poses
const FRONT_Z = 0.35;
function introPose() {
  const a = window.innerWidth / window.innerHeight;
  const dist = a < 0.75 ? 6.9 : a < 1.1 ? 5.6 : 5.1;
  const target = new THREE.Vector3(0.08, 1.4, 0);
  const dir = new THREE.Vector3(0.36, 0.06, 0.92).normalize();
  return { pos: target.clone().addScaledVector(dir, dist), target };
}
let zoom = 1;
function headOnPose() {
  const a = window.innerWidth / window.innerHeight;
  const tanV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const visH = (2.32 - 0.34) / 0.86;
  const dV = visH / 2 / tanV;
  const dH = 1.55 / 2 / (tanV * a);
  const d = Math.max(dV, dH) * zoom;
  let cy = 0.34 - visH * 0.14 + visH / 2;
  cy = THREE.MathUtils.lerp(cy, 1.5, (1 - zoom) / 0.5);
  const target = new THREE.Vector3(0.08, cy, 0);
  return { pos: new THREE.Vector3(0.34, cy + 0.04, FRONT_Z + d), target };
}
const cam = { mode: 'orbit', pos: new THREE.Vector3(), target: new THREE.Vector3(), from: null, to: null, t: 0, dur: 2.6, onDone: null };
{
  const p = introPose();
  camera.position.copy(p.pos);
  controls.target.copy(p.target);
  camera.lookAt(p.target);
}


// ───────────────────────── materials ─────────────────────────
const scratch = T.scratchTexture();
const M = {
  wood: new THREE.MeshPhysicalMaterial({ map: T.woodTexture([70, 30, 14]), roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.18 }),
  woodDark: new THREE.MeshPhysicalMaterial({ map: T.woodTexture([52, 22, 10], 19), roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  lacquer: new THREE.MeshPhysicalMaterial({ color: 0x33080c, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xb8902e, metalness: 1, roughness: 0.42, roughnessMap: scratch }),
  brassDark: new THREE.MeshStandardMaterial({ color: 0x8a6420, metalness: 1, roughness: 0.42 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xa8a8a8, metalness: 1, roughness: 0.24 }),
  black: new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.8 }),
  knob: new THREE.MeshPhysicalMaterial({ color: 0xb00d12, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.045,
    envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide,
  }),
  velvet: new THREE.MeshPhysicalMaterial({ color: 0x35104a, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xb27bd6), sheenRoughness: 0.45 }),
  shawl: new THREE.MeshPhysicalMaterial({ color: 0x0f2a1c, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(0x5fa07a), sheenRoughness: 0.5, side: THREE.DoubleSide }),
  curtain: new THREE.MeshPhysicalMaterial({ color: 0x3a060b, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0x8a2a30), sheenRoughness: 0.5 }),
  tablecloth: new THREE.MeshPhysicalMaterial({ color: 0x24082e, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(0xd8a84c), sheenRoughness: 0.6, side: THREE.DoubleSide }),
  skin: new THREE.MeshPhysicalMaterial({ color: 0x9c8a66, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 0.95 }),
  hat: new THREE.MeshPhysicalMaterial({ color: 0x120b16, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color(0x6a4a80) }),
  lips: new THREE.MeshStandardMaterial({ color: 0x4a0d10, roughness: 0.5 }),
  eyeWhite: new THREE.MeshPhysicalMaterial({ color: 0xe8e0c8, roughness: 0.15, clearcoat: 1 }),
  pupil: new THREE.MeshStandardMaterial({ color: 0x0a0a0a, emissive: 0x39ff9a, emissiveIntensity: 0, roughness: 0.2 }),
  nail: new THREE.MeshStandardMaterial({ color: 0x1a1208, roughness: 0.3, metalness: 0.2 }),
  crystal: new THREE.MeshPhysicalMaterial({
    color: 0xd9ccff, roughness: 0, transmission: 1, thickness: 0.12, ior: 1.45,
    emissive: 0x6a2cff, emissiveIntensity: 0.25, attenuationColor: new THREE.Color(0x9a7aff), attenuationDistance: 0.4,
  }),
  wax: new THREE.MeshPhysicalMaterial({ color: 0xeadfc4, roughness: 0.6, transmission: 0.2, thickness: 0.02 }),
  flame: new THREE.MeshBasicMaterial({ color: 0xffc36a }),
  bulbOn: new THREE.MeshStandardMaterial({ color: 0x4a3c28, emissive: 0xffc860, emissiveIntensity: 0, roughness: 0.2 }),
};

function mesh(geo, mat, pos, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scale) m.scale.set(...opts.scale);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  (opts.parent || scene).add(m);
  return m;
}

// ───────────────────────── room ─────────────────────────
mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: T.floorTexture(), roughness: 0.6, color: 0x8a8a8a }),
  [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: T.wallTexture(), roughness: 0.92, color: 0x777777 }),
  [0, 3, -1.4], { cast: false });
mesh(new THREE.BoxGeometry(14, 0.9, 0.05), M.woodDark, [0, 0.45, -1.37], { cast: false });
mesh(new THREE.BoxGeometry(14, 0.04, 0.08), M.woodDark, [0, 0.92, -1.36], { cast: false });

// puddle under a leak, with ripples
const PUDDLE = new THREE.Vector3(0.82, 0.003, 0.78);
{
  const g = new THREE.CircleGeometry(0.32, 96);
  const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) {
    const a = Math.atan2(p.getY(i), p.getX(i));
    const k = 1 + Math.sin(a * 3 + 1) * 0.18 + Math.sin(a * 7) * 0.08;
    p.setXY(i, p.getX(i) * k * 1.3, p.getY(i) * k * 0.8);
  }
  mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x060606, roughness: 0.04, metalness: 0.1, clearcoat: 1, envMapIntensity: 3 }),
    PUDDLE.toArray(), { rot: [-Math.PI / 2, 0, 0.4], cast: false });
}
const ripples = [];
for (let i = 0; i < 4; i++) {
  const m = mesh(new THREE.RingGeometry(0.92, 1, 64), new THREE.MeshBasicMaterial({ color: 0x9aa8b8, transparent: true, opacity: 0, depthWrite: false }),
    [PUDDLE.x, PUDDLE.y + 0.002, PUDDLE.z], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  m.userData.t = 99;
  ripples.push(m);
}
const drop = mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshStandardMaterial({ color: 0xaabbcc, roughness: 0, metalness: 0.5 }),
  [PUDDLE.x, 3, PUDDLE.z], { cast: false, scale: [1, 1.8, 1] });
drop.visible = false;
const dripState = { next: 2.5, falling: false, y: 3, v: 0 };

// hanging fluorescent fixture above the machine
const FLUORO_Y = 2.72;
mesh(new THREE.BoxGeometry(1.25, 0.05, 0.15), new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.55, metalness: 0.6 }), [0, FLUORO_Y + 0.03, 0.75]);
const tubeMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, emissive: 0xdcecff, emissiveIntensity: 0, roughness: 0.3 });
mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.16, 24), tubeMat, [0, FLUORO_Y, 0.75], { rot: [0, 0, Math.PI / 2], cast: false });
for (const sx of [-0.5, 0.5]) {
  mesh(new THREE.CylinderGeometry(0.004, 0.004, 2, 6), M.black, [sx, FLUORO_Y + 1.05, 0.75], { cast: false });
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), M.brassDark, [sx * 1.16, FLUORO_Y, 0.75], { rot: [0, 0, Math.PI / 2], cast: false });
}

// ───────────────────────── cabinet ─────────────────────────
const W = 1.0, D = 0.7, FRONT = D / 2;

// plinth + base
mesh(new RoundedBoxGeometry(1.08, 0.09, 0.78, 3, 0.015), M.woodDark, [0, 0.045, 0]);
mesh(new RoundedBoxGeometry(W, 0.92, D, 4, 0.02), M.wood, [0, 0.54, 0]);
mesh(new RoundedBoxGeometry(1.06, 0.05, 0.76, 3, 0.012), M.woodDark, [0, 1.0, 0]);
mesh(new THREE.BoxGeometry(1.065, 0.012, 0.765), M.brass, [0, 0.975, 0]);

// front lacquer panel with brass frame
mesh(new THREE.BoxGeometry(0.84, 0.74, 0.01), M.lacquer, [0, 0.56, FRONT + 0.004]);
const frame = (w, h, y) => {
  const t = 0.018, z = FRONT + 0.011;
  mesh(new THREE.BoxGeometry(w, t, 0.012), M.brass, [0, y + h / 2, z]);
  mesh(new THREE.BoxGeometry(w, t, 0.012), M.brass, [0, y - h / 2, z]);
  mesh(new THREE.BoxGeometry(t, h, 0.012), M.brass, [-w / 2, y, z]);
  mesh(new THREE.BoxGeometry(t, h, 0.012), M.brass, [w / 2, y, z]);
};
frame(0.84, 0.74, 0.56);

// brass corner posts on base
for (const sx of [-1, 1]) {
  mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 16), M.brass, [sx * (W / 2), 0.54, FRONT]);
}

// instruction plate
mesh(new THREE.PlaneGeometry(0.52, 0.081), new THREE.MeshStandardMaterial({ map: T.plateTexture(), roughness: 0.6 }),
  [0, 0.83, FRONT + 0.013], { cast: false });
frame(0.54, 0.1, 0.83);

// coin plate (left)
const coinPlate = mesh(new RoundedBoxGeometry(0.1, 0.15, 0.012, 2, 0.004), M.brass.clone(), [-0.22, 0.64, FRONT + 0.014]);
coinPlate.material.emissive = new THREE.Color(0xff9a40);
const COIN_SLOT = new THREE.Vector3(-0.22, 0.655, FRONT + 0.021);
mesh(new THREE.BoxGeometry(0.008, 0.06, 0.006), M.black, [-0.22, 0.655, FRONT + 0.021], { cast: false });
mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 20), M.brassDark, [-0.22, 0.6, FRONT + 0.021], { rot: [Math.PI / 2, 0, 0] });

// fortune dial (right)
const DIAL_POS = new THREE.Vector3(0.22, 0.64, FRONT + 0.016);
mesh(new THREE.TorusGeometry(0.072, 0.008, 12, 64), M.brass, DIAL_POS.toArray());
mesh(new THREE.CircleGeometry(0.068, 64), new THREE.MeshStandardMaterial({ map: T.dialTexture(), roughness: 0.5 }),
  [DIAL_POS.x, DIAL_POS.y, DIAL_POS.z - 0.002], { cast: false });
const needleGeo = new THREE.BoxGeometry(0.005, 0.056, 0.002);
needleGeo.translate(0, 0.024, 0);
const needle = mesh(needleGeo, new THREE.MeshStandardMaterial({ color: 0x220000, roughness: 0.4 }),
  [DIAL_POS.x, DIAL_POS.y, DIAL_POS.z + 0.003], { cast: false });
mesh(new THREE.SphereGeometry(0.008, 16, 12), M.brass, [DIAL_POS.x, DIAL_POS.y, DIAL_POS.z + 0.005]);
mesh(new THREE.ConeGeometry(0.008, 0.014, 3), M.brass, [DIAL_POS.x, DIAL_POS.y + 0.083, DIAL_POS.z], { rot: [0, 0, Math.PI] });

// card slot
const SLOT_Y = 0.46;
mesh(new RoundedBoxGeometry(0.27, 0.085, 0.014, 2, 0.004), M.brass, [0, SLOT_Y, FRONT + 0.012]);
mesh(new THREE.BoxGeometry(0.17, 0.014, 0.012), M.black, [0, SLOT_Y, FRONT + 0.016], { cast: false });
mesh(new THREE.BoxGeometry(0.22, 0.008, 0.075), M.brass, [0, SLOT_Y - 0.03, FRONT + 0.045]);
mesh(new THREE.BoxGeometry(0.22, 0.03, 0.006), M.brass, [0, SLOT_Y - 0.018, FRONT + 0.082]);

// brass crescent moon and stars on lower panel
{
  const moon = new THREE.Shape();
  moon.absarc(0, 0, 0.075, 0, Math.PI * 2, false);
  const bite = new THREE.Path();
  bite.absarc(0.03, 0.018, 0.064, 0, Math.PI * 2, true);
  moon.holes.push(bite);
  const mg = new THREE.ExtrudeGeometry(moon, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 3, curveSegments: 48 });
  mesh(mg, M.brass, [0, 0.27, FRONT + 0.006], { rot: [0, 0, 0.5] });
  const star = (r) => {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.42 : r;
      i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    return new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2 });
  };
  [[-0.27, 0.32, 0.032], [0.27, 0.3, 0.032], [-0.19, 0.2, 0.018], [0.2, 0.2, 0.02], [0.11, 0.35, 0.014], [-0.11, 0.36, 0.012]]
    .forEach(([x, y, r]) => mesh(star(r), M.brass, [x, y, FRONT + 0.006]));
}

// ───────────────────────── glass case ─────────────────────────
const CASE_Y0 = 1.025, CASE_H = 0.86, CW = 0.96, CD = 0.66;
const caseMid = CASE_Y0 + CASE_H / 2;
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  mesh(new THREE.BoxGeometry(0.032, CASE_H, 0.032), M.brass, [x * CW / 2, caseMid, z * CD / 2]);
}
for (const y of [CASE_Y0 + 0.012, CASE_Y0 + CASE_H]) {
  mesh(new THREE.BoxGeometry(CW, 0.024, 0.03), M.brass, [0, y, CD / 2]);
  mesh(new THREE.BoxGeometry(0.03, 0.024, CD), M.brass, [-CW / 2, y, 0]);
  mesh(new THREE.BoxGeometry(0.03, 0.024, CD), M.brass, [CW / 2, y, 0]);
}
const glassOpts = { cast: false, receive: false };
const frontGlass = mesh(new THREE.PlaneGeometry(CW - 0.03, CASE_H - 0.02), M.glass, [0, caseMid, CD / 2], glassOpts);
mesh(new THREE.PlaneGeometry(CD - 0.03, CASE_H - 0.02), M.glass, [-CW / 2, caseMid, 0], { ...glassOpts, rot: [0, Math.PI / 2, 0] });
mesh(new THREE.PlaneGeometry(CD - 0.03, CASE_H - 0.02), M.glass, [CW / 2, caseMid, 0], { ...glassOpts, rot: [0, Math.PI / 2, 0] });
frontGlass.renderOrder = 10;

// pleated velvet curtain at back
{
  const g = new THREE.PlaneGeometry(CW - 0.03, CASE_H, 120, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, Math.sin(x * 48) * 0.014 + Math.sin(x * 13) * 0.006);
  }
  g.computeVertexNormals();
  mesh(g, M.curtain, [0, caseMid, -CD / 2 + 0.02], { cast: false });
  // swag at top
  const swag = new THREE.TorusGeometry(0.24, 0.035, 12, 40, Math.PI);
  for (const sx of [-0.24, 0.24]) {
    mesh(swag, M.curtain, [sx, CASE_Y0 + CASE_H - 0.03, -CD / 2 + 0.06], { rot: [0, 0, Math.PI], scale: [1, 0.35, 1] });
  }
}
// side curtains (pinned back)
for (const sx of [-1, 1]) {
  const g = new THREE.CylinderGeometry(0.05, 0.085, CASE_H - 0.04, 24, 1, true, 0, Math.PI);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const r = 1 + Math.sin(a * 9) * 0.12;
    p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r);
  }
  g.computeVertexNormals();
  mesh(g, M.curtain, [sx * (CW / 2 - 0.06), caseMid, -CD / 2 + 0.09], { rot: [0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
  mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), M.brass, [sx * (CW / 2 - 0.06), caseMid - 0.08, -CD / 2 + 0.09], { rot: [Math.PI / 2, 0, 0] });
}

// floor of case
mesh(new THREE.BoxGeometry(CW - 0.02, 0.01, CD - 0.02), M.woodDark, [0, CASE_Y0, 0]);

// ───────────────────────── crown + marquee ─────────────────────────
const CROWN_Y = CASE_Y0 + CASE_H + 0.012;
mesh(new RoundedBoxGeometry(1.06, 0.05, 0.76, 3, 0.012), M.woodDark, [0, CROWN_Y + 0.025, 0]);
mesh(new RoundedBoxGeometry(1.0, 0.3, 0.7, 4, 0.02), M.wood, [0, CROWN_Y + 0.2, 0]);
mesh(new RoundedBoxGeometry(1.1, 0.045, 0.8, 3, 0.015), M.woodDark, [0, CROWN_Y + 0.37, 0]);
mesh(new THREE.BoxGeometry(1.105, 0.01, 0.805), M.brass, [0, CROWN_Y + 0.345, 0]);
const marquee = new THREE.MeshStandardMaterial({ map: T.marqueeTexture(), emissive: 0xffffff, emissiveIntensity: 0.0, roughness: 0.4 });
marquee.emissiveMap = marquee.map;
mesh(new THREE.PlaneGeometry(0.84, 0.21), marquee, [0, CROWN_Y + 0.2, 0.352], { cast: false });
// finial
mesh(new THREE.SphereGeometry(0.04, 24, 16), M.brass, [0, CROWN_Y + 0.43, 0]);
mesh(new THREE.ConeGeometry(0.02, 0.1, 16), M.brass, [0, CROWN_Y + 0.51, 0]);
mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 32, Math.PI * 1.25), M.brass, [0, CROWN_Y + 0.6, 0], { rot: [0, 0, -0.6] });
for (const sx of [-1, 1]) {
  mesh(new THREE.SphereGeometry(0.028, 20, 14), M.brass, [sx * 0.5, CROWN_Y + 0.42, 0.33]);
}

// marquee bulbs
const bulbs = [];
{
  const bulbGeo = new THREE.SphereGeometry(0.011, 16, 12);
  const pts = [];
  const top = CROWN_Y + 0.33, bot = CROWN_Y + 0.07, l = -0.46, r = 0.46;
  for (let i = 0; i <= 12; i++) pts.push([l + (r - l) * (i / 12), top]);
  for (let i = 1; i <= 2; i++) pts.push([r, top - (top - bot) * (i / 3)]);
  for (let i = 12; i >= 0; i--) pts.push([l + (r - l) * (i / 12), bot]);
  for (let i = 2; i >= 1; i--) pts.push([l, top - (top - bot) * (i / 3)]);
  pts.forEach(([x, y]) => {
    const mat = M.bulbOn.clone();
    const b = mesh(bulbGeo, mat, [x, y, 0.36], { cast: false });
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 12), M.brassDark, [x, y, 0.352], { rot: [Math.PI / 2, 0, 0], cast: false });
    bulbs.push(b);
  });
}

// ───────────────────────── table, crystal ball, candles ─────────────────────────
const TABLE_Z = 0.1, TABLE_TOP = 1.2;
{
  const drape = new THREE.CylinderGeometry(0.2, 0.235, TABLE_TOP - CASE_Y0, 64, 1, true);
  const p = drape.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + Math.sin(a * 16) * 0.035 * (p.getY(i) < 0 ? 1 : 0.2);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  drape.computeVertexNormals();
  mesh(drape, M.tablecloth, [0, CASE_Y0 + (TABLE_TOP - CASE_Y0) / 2, TABLE_Z]);
  mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.012, 64), M.tablecloth, [0, TABLE_TOP, TABLE_Z]);
  mesh(new THREE.TorusGeometry(0.235, 0.006, 8, 64), M.brass, [0, CASE_Y0 + 0.01, TABLE_Z], { rot: [Math.PI / 2, 0, 0] });
  mesh(new THREE.TorusGeometry(0.205, 0.005, 8, 64), M.brass, [0, TABLE_TOP - 0.004, TABLE_Z], { rot: [Math.PI / 2, 0, 0] });
}
// scattered tarot cards on table
{
  const back = new THREE.MeshStandardMaterial({ map: T.cardBackTexture(), roughness: 0.6 });
  const g = new THREE.BoxGeometry(0.045, 0.002, 0.075);
  [[-0.12, 0.17, 0.5], [-0.085, 0.19, 0.2], [0.1, 0.18, -0.35], [0.13, 0.15, -0.7]].forEach(([x, z, ry]) => {
    mesh(g, [M.black, M.black, back, M.black, M.black, M.black], [x, TABLE_TOP + 0.008, z], { rot: [0, ry, 0] });
  });
}
const BALL = new THREE.Vector3(0, TABLE_TOP + 0.098, TABLE_Z);
mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.02, 32), M.brass, [0, TABLE_TOP + 0.016, TABLE_Z]);
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2;
  mesh(new THREE.CapsuleGeometry(0.005, 0.03, 4, 8), M.brass,
    [Math.cos(a) * 0.036, TABLE_TOP + 0.04, TABLE_Z + Math.sin(a) * 0.036], { rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6] });
}
const ball = mesh(new THREE.SphereGeometry(0.068, 64, 48), M.crystal, BALL.toArray(), { cast: false });
const ballCore = mesh(new THREE.SphereGeometry(0.022, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0xc8a8ff, transparent: true, opacity: 0.5 }), BALL.toArray(), { cast: false });
const ballLight = new THREE.PointLight(0x8a5cff, 0.15, 1.2, 2);
ballLight.position.copy(BALL);
scene.add(ballLight);

const flames = [];
for (const sx of [-1, 1]) {
  const x = sx * 0.145, z = TABLE_Z + 0.06;
  mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.01, 24), M.brass, [x, TABLE_TOP + 0.011, z]);
  mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.075, 20), M.wax, [x, TABLE_TOP + 0.052, z]);
  mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.01, 4), M.black, [x, TABLE_TOP + 0.094, z], { cast: false });
  const f = mesh(new THREE.SphereGeometry(0.008, 16, 12), M.flame, [x, TABLE_TOP + 0.104, z], { cast: false, scale: [0.7, 1.7, 0.7] });
  flames.push(f);
}
const candleLight = new THREE.PointLight(0xffa04a, 0.45, 2, 2);
candleLight.position.set(0, TABLE_TOP + 0.13, TABLE_Z + 0.08);
candleLight.castShadow = true;
candleLight.shadow.mapSize.set(512, 512);
candleLight.shadow.bias = -0.002;
scene.add(candleLight);

// ───────────────────────── the witch ─────────────────────────
const WZ = -0.11;
const witch = buildWitch(scene, { CASE_Y0, WZ, BALL });


// ───────────────────────── lever ─────────────────────────
const LEVER_REST = -0.14, LEVER_MAX = 1.72;
mesh(new RoundedBoxGeometry(0.018, 0.2, 0.2, 2, 0.006), M.brass, [W / 2 + 0.009, 0.82, 0.04]);
mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.07, 24), M.chrome, [W / 2 + 0.05, 0.82, 0.04], { rot: [0, 0, Math.PI / 2] });
for (const [dy, dz] of [[0.075, 0.075], [-0.075, 0.075], [0.075, -0.075], [-0.075, 0.075 * -1]]) {
  mesh(new THREE.SphereGeometry(0.007, 12, 8), M.brassDark, [W / 2 + 0.019, 0.82 + dy, 0.04 + dz]);
}
const pivot = new THREE.Group();
pivot.position.set(W / 2 + 0.1, 0.82, 0.04);
scene.add(pivot);
mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 32), M.chrome, [0, 0, 0], { parent: pivot, rot: [0, 0, Math.PI / 2] });
mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 20), M.chrome, [-0.03, 0, 0], { parent: pivot, rot: [0, 0, Math.PI / 2] });
const arm = mesh(new THREE.CylinderGeometry(0.0105, 0.013, 0.46, 20), M.chrome, [0.012, 0.23, 0], { parent: pivot });
mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 20), M.chrome, [0.012, 0.03, 0], { parent: pivot });
const knob = mesh(new THREE.SphereGeometry(0.045, 40, 28), M.knob, [0.012, 0.47, 0], { parent: pivot });
const knobHit = mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ visible: false }), [0.012, 0.44, 0], { parent: pivot, cast: false });
const leverTargets = [knob, arm, knobHit];

// ───────────────────────── dispensed card ─────────────────────────
const cardMesh = mesh(new THREE.BoxGeometry(0.11, 0.0025, 0.18),
  [M.black, M.black, new THREE.MeshStandardMaterial({ map: T.cardBackTexture(), roughness: 0.55, emissive: 0x2a1040, emissiveIntensity: 0 }), M.black, M.black, M.black],
  [0, SLOT_Y, FRONT - 0.12], { cast: true });
cardMesh.visible = false;

// ───────────────────────── shadow hand ─────────────────────────
const shadow = createShadowHand(scene, camera);
shadow.setViewport(window.innerHeight, FOV);

// ───────────────────────── lights ─────────────────────────
const hemi = new THREE.HemisphereLight(0x4a4660, 0x0a0504, 0.05);
scene.add(hemi);
const fluoro = new THREE.SpotLight(0xd2e4ff, 0, 7, 0.9, 0.8, 1.6);
fluoro.position.set(0, FLUORO_Y - 0.04, 0.75);
fluoro.target.position.set(0, 0.8, 0.1);
fluoro.castShadow = true;
fluoro.shadow.mapSize.set(2048, 2048);
fluoro.shadow.bias = -0.0004;
fluoro.shadow.normalBias = 0.02;
scene.add(fluoro, fluoro.target);
const warm = new THREE.SpotLight(0xffb070, 0, 9, 0.45, 0.8, 2);
warm.position.set(1.8, 2.6, 3.2);
warm.target.position.set(0, 1.0, 0);
scene.add(warm, warm.target);
const rim = new THREE.PointLight(0x7a40c0, 0, 5, 2);
rim.position.set(-0.9, 2.2, -1.0);
scene.add(rim);
const caseTop = new THREE.PointLight(0xffc890, 0, 1.3, 2);
caseTop.position.set(0, CASE_Y0 + CASE_H - 0.06, 0.1);
scene.add(caseTop);
const marqueeGlow = new THREE.PointLight(0xffb050, 0, 2.2, 2);
marqueeGlow.position.set(0, CROWN_Y + 0.2, 0.7);
scene.add(marqueeGlow);

// ───────────────────────── post-processing ─────────────────────────
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.38, 0.55, 0.93);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ───────────────────────── room light: flicker + hum ─────────────────────────
const room = { level: 0, steady: 0, seq: null, i: 0, t: 0, onEnd: null, dip: 0 };
function flicker(seq, onEnd) {
  room.seq = seq; room.i = 0; room.t = 0; room.onEnd = onEnd || null;
  if (seq[0][1] > 0.5) sfx.zap(seq[0][1]);
}
function updateRoom(dt) {
  let lvl;
  if (room.seq) {
    room.t += dt;
    while (room.seq && room.t >= room.seq[room.i][0]) {
      room.t -= room.seq[room.i][0];
      const prev = room.seq[room.i][1];
      room.i++;
      if (room.i >= room.seq.length) {
        room.seq = null;
        room.steady = 1;
        if (prev < 0.5) sfx.zap(0.8);
        if (room.onEnd) { const f = room.onEnd; room.onEnd = null; f(); }
        break;
      }
      if (room.seq[room.i][1] - prev > 0.4) sfx.zap(room.seq[room.i][1]);
    }
    lvl = room.seq ? room.seq[room.i][1] : room.steady;
  } else {
    lvl = room.steady;
    // the tube never quite settles
    if (room.steady > 0 && Math.random() < 0.0025) room.dip = 0.09;
    if (room.dip > 0) { room.dip -= dt; lvl *= 0.55; }
    lvl *= 0.97 + Math.sin(performance.now() * 0.05) * 0.015 + Math.random() * 0.015;
  }
  room.level = lvl;
  fluoro.intensity = 11 * lvl;
  tubeMat.emissiveIntensity = 2.2 * lvl;
  hemi.intensity = 0.04 + 0.08 * lvl;
  warm.intensity = 1.6 * lvl;
  rim.intensity = 0.8 * lvl;
  sfx.setBuzz(Math.min(1, lvl));
}

// ───────────────────────── shake ─────────────────────────
const shake = { amp: 0 };
const shakeOff = new THREE.Vector3();

// ───────────────────────── state ─────────────────────────
const state = {
  phase: 'gate', // gate | intro | insert | coin | pan | ready | drag | fortune | dispense | take | shown
  lever: LEVER_REST, leverVel: 0,
  dragY: 0, lastT: 0, pullSpeed: 0, lastTick: LEVER_REST,
  seqT: 0, act: 0, ml: 0, mlTarget: 0, coinFlash: 0,
  dial: 0, dialFrom: 0, dialTo: 0, dialLastSlot: 0,
  chosen: 0, hoverLever: false,
};
const SLOT = (Math.PI * 2) / 13;
const pennyBtn = document.getElementById('penny');

function showPenny() {
  pennyBtn.hidden = false;
  requestAnimationFrame(() => pennyBtn.classList.add('show'));
  setHint('Insert a coin');
}

// gate → lights flicker on → prompt for a coin
document.getElementById('gate').addEventListener('click', () => {
  if (state.phase !== 'gate') return;
  state.phase = 'intro';
  sfx.unlock();
  sfx.startAmbient();
  document.getElementById('gate').classList.add('gone');
  setTimeout(() => {
    flicker([[0.1, 0.85], [0.28, 0], [0.09, 1], [0.6, 0.04], [0.07, 0.6], [0.05, 0.1]], () => {
      setTimeout(() => { state.phase = 'insert'; showPenny(); }, 1400);
    });
  }, 1600);
});

pennyBtn.addEventListener('click', () => {
  if (state.phase !== 'insert') return;
  state.phase = 'coin';
  setHint('');
  controls.enabled = false;
  const r = pennyBtn.getBoundingClientRect();
  const fly = pennyBtn.cloneNode(true);
  fly.removeAttribute('id');
  fly.classList.add('penny-fly');
  Object.assign(fly.style, { left: `${r.left}px`, top: `${r.top}px`, opacity: 1, transform: 'none', animation: 'none' });
  document.body.appendChild(fly);
  pennyBtn.classList.remove('show');
  setTimeout(() => { pennyBtn.hidden = true; }, 300);
  const s = COIN_SLOT.clone().project(camera);
  const tx = (s.x + 1) / 2 * window.innerWidth - (r.left + r.width / 2);
  const ty = (1 - s.y) / 2 * window.innerHeight - (r.top + r.height / 2);
  fly.animate([
    { transform: 'translate(0,0) scale(1) rotateY(0deg)' },
    { transform: `translate(${tx * 0.45}px, ${ty * 0.5 - 150}px) scale(0.7) rotateY(260deg)`, offset: 0.5 },
    { transform: `translate(${tx}px, ${ty}px) scale(0.12) rotateY(450deg)`, opacity: 0.85 },
  ], { duration: 1150, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'forwards' }).onfinish = () => {
    fly.remove();
    sfx.clink();
    state.coinFlash = 1;
    setTimeout(() => {
      if (cam.mode === 'fixed') ready();
      else startPan();
    }, 900);
  };
});

function startPan() {
  state.phase = 'pan';
  controls.enabled = false;
  cam.mode = 'tween';
  cam.t = 0;
  cam.dur = 2.8;
  cam.from = { pos: camera.position.clone(), target: controls.target.clone() };
  cam.onDone = ready;
}
function ready() {
  state.phase = 'ready';
  setHint('Pull the lever');
}

// ───────────────────────── input ─────────────────────────
function setPointer(e) {
  const r = canvasEl.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
}
function hitsLever(e) {
  setPointer(e);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(leverTargets, false).length > 0;
}

function onPointerDown(e) {
  sfx.unlock();
  if (isOverlayOpen() || !hitsLever(e)) return;
  if (state.phase !== 'ready') {
    // no coin, no fortune: the lever is locked
    if (state.phase === 'insert') { state.leverVel += 1.6; sfx.tick(); }
    controls.enabled = false;
    setTimeout(() => { if (cam.mode === 'orbit') controls.enabled = true; }, 0);
    return;
  }
  state.phase = 'drag';
  state.dragY = e.clientY;
  state.lastT = performance.now();
  state.pullSpeed = 0;
  controls.enabled = false;
  canvasEl.setPointerCapture(e.pointerId);
  document.body.classList.add('grabbing');
  setHint('');
  shadow.setMode('grip');
}

canvasEl.addEventListener('pointermove', (e) => {
  setPointer(e);
  if (state.phase === 'drag') {
    const now = performance.now();
    const dt = Math.max(1, now - state.lastT) / 1000;
    const k = LEVER_MAX / (window.innerHeight * 0.3);
    const before = state.lever;
    state.lever = THREE.MathUtils.clamp(state.lever + (e.clientY - state.dragY) * k, LEVER_REST, LEVER_MAX);
    const v = (state.lever - before) / dt;
    state.pullSpeed = Math.max(state.pullSpeed * 0.9, v);
    state.dragY = e.clientY;
    state.lastT = now;
    if (Math.abs(state.lever - state.lastTick) > 0.16) { sfx.tick(); state.lastTick = state.lever; }
    state.dial += Math.max(0, state.lever - before) * 0.6;
    return;
  }
  const over = state.phase === 'ready' && !isOverlayOpen() && hitsLever(e);
  if (over !== state.hoverLever) {
    state.hoverLever = over;
    document.body.classList.toggle('grab', over);
  }
});

function endDrag(e) {
  if (state.phase !== 'drag') return;
  document.body.classList.remove('grabbing');
  try { canvasEl.releasePointerCapture(e.pointerId); } catch {}
  if (state.lever >= LEVER_MAX * 0.93) {
    startFortune(state.pullSpeed);
  } else {
    state.phase = 'ready';
    shadow.setMode('hidden');
    setTimeout(() => { if (state.phase === 'ready') setHint('Pull the lever'); }, 900);
  }
}
canvasEl.addEventListener('pointerup', endDrag);
canvasEl.addEventListener('pointercancel', endDrag);

window.addEventListener('wheel', (e) => {
  if (cam.mode !== 'fixed' || isOverlayOpen()) return;
  zoom = THREE.MathUtils.clamp(zoom + e.deltaY * 0.0007, 0.5, 1);
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && state.phase === 'ready' && !isOverlayOpen() && document.activeElement === document.body) {
    e.preventDefault();
    state.lever = LEVER_MAX;
    state.dial += 0.9;
    startFortune(3 + Math.random() * 4);
  }
});

/** The lever decides the card: pull speed sets how far the fate dial spins. */
function startFortune(pullSpeed) {
  state.phase = 'fortune';
  state.seqT = 0;
  state.mlTarget = 1;
  sfx.clunk();
  sfx.whir(2.8);
  shake.amp = 0.045;
  flicker([[0.05, 0.1], [0.06, 1.25], [0.08, 0], [0.05, 0.9], [0.1, 0.2], [0.06, 1.1]]);
  setTimeout(() => shadow.setMode('hidden'), 350);

  const speed = THREE.MathUtils.clamp(pullSpeed, 0, 14);
  const turns = 1.6 + speed * 0.22;
  const natural = state.dial + turns * Math.PI * 2;
  const natIdx = ((Math.round(natural / SLOT) % 13) + 13) % 13;
  let chosen = natIdx;
  if (seenCards.size < 13) {
    for (let k = 0; k < 13; k++) {
      const idx = (natIdx + k) % 13;
      if (!seenCards.has(idx)) { chosen = idx; break; }
    }
  }
  const base = natural - (((natural % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
  let target = base + chosen * SLOT;
  while (target < natural - SLOT * 0.5) target += Math.PI * 2;
  state.dialFrom = state.dial;
  state.dialTo = target;
  state.dialLastSlot = Math.round(state.dial / SLOT);
  state.chosen = chosen;
}

function takeCard() {
  state.phase = 'take';
  shadow.setMode('reach', {
    onDone: () => {
      sfx.chime();
      showCard(state.chosen);
      state.phase = 'shown';
      setTimeout(() => {
        shadow.releaseCard();
        cardMesh.visible = false;
        shadow.setMode('hidden');
      }, 250);
    },
  });
}

function onCardClosed() {
  state.phase = 'cooldown';
  state.mlTarget = 0;
  cardMesh.position.set(0, SLOT_Y, FRONT - 0.12);
  cardMesh.quaternion.identity();
  setTimeout(() => { state.phase = 'insert'; showPenny(); }, 1200);
}

initUI({
  onCardClosed,
  onSoundToggle: () => { sfx.setEnabled(!sfx.enabled); return sfx.enabled; },
});

// ───────────────────────── loop ─────────────────────────
const timer = new THREE.Timer();
const DT_CAP = location.search.includes('fast') ? 0.4 : 0.05; // ?fast is only for automated testing
const easeOut = (x) => 1 - Math.pow(1 - x, 3.2);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const FORTUNE_DUR = 2.8, DISPENSE_DUR = 0.8;
const camRight = new THREE.Vector3(), camUp = new THREE.Vector3(), lookAtV = new THREE.Vector3();

function updateCamera(dt, t) {
  if (cam.mode === 'debug') return;
  if (cam.mode === 'orbit') {
    controls.update();
    return;
  }
  if (cam.mode === 'tween') {
    cam.t += dt / cam.dur;
    const to = headOnPose();
    const e = easeInOut(Math.min(1, cam.t));
    cam.pos.lerpVectors(cam.from.pos, to.pos, e);
    cam.target.lerpVectors(cam.from.target, to.target, e);
    // swing through a slight arc rather than a straight line
    cam.pos.x += Math.sin(e * Math.PI) * 0.25;
    if (cam.t >= 1) { cam.mode = 'fixed'; if (cam.onDone) { const f = cam.onDone; cam.onDone = null; f(); } }
  } else {
    const to = headOnPose();
    const k = 1 - Math.exp(-dt * 4);
    cam.pos.lerp(to.pos, k);
    cam.target.lerp(to.target, k);
  }
  pointerSmooth.lerp(pointer, 1 - Math.exp(-dt * 2.5));
  const par = cam.mode === 'fixed' ? 1 : 0;
  shake.amp *= Math.exp(-dt * 4.5);
  shakeOff.set(
    (Math.sin(t * 91) + Math.sin(t * 57.3)) * 0.5,
    (Math.sin(t * 83.1) + Math.sin(t * 47.7)) * 0.5,
    0,
  ).multiplyScalar(shake.amp);
  camera.position.copy(cam.pos);
  camera.position.x += pointerSmooth.x * 0.07 * par + shakeOff.x;
  camera.position.y += pointerSmooth.y * 0.04 * par + shakeOff.y;
  lookAtV.copy(cam.target).addScaledVector(shakeOff, 0.4);
  camera.lookAt(lookAtV);
  camera.rotation.z += shakeOff.x * 0.6;
}

function updateDrips(dt) {
  dripState.next -= dt;
  if (dripState.next <= 0 && !dripState.falling) {
    dripState.falling = true; dripState.y = 3.2; dripState.v = 0;
    drop.visible = true;
  }
  if (dripState.falling) {
    dripState.v += 9.8 * dt;
    dripState.y -= dripState.v * dt;
    drop.position.set(PUDDLE.x, dripState.y, PUDDLE.z);
    if (dripState.y <= PUDDLE.y) {
      dripState.falling = false;
      drop.visible = false;
      dripState.next = 1.6 + Math.random() * 3.6;
      if (state.phase !== 'gate') sfx.drip();
      const r = ripples.find((x) => x.userData.t > 1.5) || ripples[0];
      r.userData.t = 0;
    }
  }
  for (const r of ripples) {
    r.userData.t += dt;
    const p = r.userData.t;
    const s = 0.01 + p * 0.16;
    r.scale.set(s, s, s);
    r.material.opacity = p < 1.5 ? 0.35 * (1 - p / 1.5) * (0.3 + room.level * 0.7) : 0;
  }
}

function tick() {
  timer.update();
  const dt = Math.min(timer.getDelta(), DT_CAP);
  const t = timer.getElapsed();

  updateRoom(dt);
  updateDrips(dt);

  // lever spring
  if (state.phase !== 'drag') {
    state.leverVel += (LEVER_REST - state.lever) * 60 * dt;
    state.leverVel -= state.leverVel * 9 * dt;
    state.lever += state.leverVel * dt;
    if (state.lever < LEVER_REST - 0.12) { state.lever = LEVER_REST - 0.12; state.leverVel *= -0.3; }
  } else state.leverVel = 0;
  pivot.rotation.x = state.lever;

  const targetAct = state.phase === 'fortune' ? 1 : state.phase === 'dispense' || state.phase === 'take' ? 0.5 : 0;
  state.act += (targetAct - state.act) * Math.min(1, dt * 4);
  const act = state.act;

  if (state.phase === 'fortune') {
    state.seqT += dt;
    const p = Math.min(1, state.seqT / FORTUNE_DUR);
    state.dial = THREE.MathUtils.lerp(state.dialFrom, state.dialTo, easeOut(p));
    const slot = Math.round(state.dial / SLOT);
    if (slot !== state.dialLastSlot) { sfx.tick(); state.dialLastSlot = slot; }
    if (p >= 1) {
      state.phase = 'dispense';
      state.seqT = 0;
      cardMesh.visible = true;
      sfx.slide();
    }
  } else if (state.phase === 'dispense') {
    state.seqT += dt;
    const p = Math.min(1, state.seqT / DISPENSE_DUR);
    const e = easeOut(p);
    cardMesh.position.set(0, SLOT_Y - e * 0.012, FRONT - 0.12 + e * 0.27);
    cardMesh.rotation.set(e * 0.12, 0, 0);
    cardMesh.material[2].emissiveIntensity = 0.8 * Math.sin(p * Math.PI);
    if (p >= 1) setTimeout(takeCard, 350), (state.phase = 'waitTake');
  }
  needle.rotation.z = -state.dial;

  witch.update(t, act);

  // machine lights: dark until the lever is pulled
  state.ml += (state.mlTarget - state.ml) * Math.min(1, dt * (state.mlTarget > state.ml ? 6 : 1.5));
  const ml = state.ml;
  const speed = 4 + act * 16;
  bulbs.forEach((b, i) => {
    const on = Math.floor(t * speed + i) % 3 === 0;
    b.material.emissiveIntensity = ml * (on ? 7 : 0.8);
  });
  marquee.emissiveIntensity = ml * 0.55;
  marqueeGlow.intensity = ml * 0.9;
  caseTop.intensity = ml * 0.3;
  state.coinFlash = Math.max(0, state.coinFlash - dt * 1.2);
  coinPlate.material.emissiveIntensity = state.coinFlash * 0.6;

  // crystal ball + candles
  M.crystal.emissiveIntensity = 0.12 + Math.sin(t * 1.6) * 0.04 + act * 0.8;
  ballLight.intensity = 0.12 + act * 1.0 + Math.sin(t * 1.6) * 0.04;
  ballCore.scale.setScalar(1 + Math.sin(t * 2.3) * 0.15 + act * 0.6);
  ballCore.rotation.y += dt * (0.5 + act * 6);
  const fl = 0.85 + Math.sin(t * 13) * 0.06 + Math.sin(t * 23.7) * 0.05 + Math.random() * 0.04;
  candleLight.intensity = 0.45 * fl;
  flames.forEach((f, i) => { f.scale.set(0.7, 1.6 * (fl + i * 0.03), 0.7); f.position.x = (i ? 0.145 : -0.145) + Math.sin(t * 9 + i) * 0.0008; });

  updateCamera(dt, t);
  shadow.update(dt, t, { knob, cardMesh });
  composer.render();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  shadow.setViewport(window.innerHeight, FOV);
  if (cam.mode === 'orbit') {
    const p = introPose();
    camera.position.copy(p.pos);
    controls.target.copy(p.target);
  }
});

tick();

// for automated testing
window.__tarot = { state, startFortune, cards, knob, camera, cardMesh, cam, room, shadow };

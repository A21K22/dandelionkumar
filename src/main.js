import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/caveat/600.css';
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
import { mergeStatic } from './merge.js';
import * as T from './textures.js';

await Promise.all([
  document.fonts.load('700 96px Cinzel'),
  document.fonts.load('600 52px Cinzel'),
  document.fonts.load('italic 40px "IM Fell English"'),
]).catch(() => {});

// ───────────────────────── renderer / scene ─────────────────────────
const canvasEl = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // shadows refresh every other frame (see tick)

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020101);
scene.fog = new THREE.Fog(0x030202, 4, 13);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.18;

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
  const target = new THREE.Vector3(0.06, cy, 0);
  return { pos: new THREE.Vector3(0.06, cy, FRONT_Z + d), target };
}
function coinPose() {
  const target = new THREE.Vector3(-0.22, 0.645, FRONT_Z);
  return { pos: target.clone().add(new THREE.Vector3(0, 0, 0.38)), target };
}
function slotPose() {
  const target = new THREE.Vector3(0, 0.455, FRONT_Z + 0.05);
  return { pos: target.clone().add(new THREE.Vector3(0, 0.34, 0.56)), target };
}
const cam = { anchor: null, mode: 'orbit', pos: new THREE.Vector3(), target: new THREE.Vector3(), from: null, to: null, t: 0, dur: 2.6, onDone: null };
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
  brass: new THREE.MeshStandardMaterial({ color: 0xb08a30, metalness: 0.9, roughness: 0.58, roughnessMap: scratch }),
  brassDark: new THREE.MeshStandardMaterial({ color: 0x8a6420, metalness: 1, roughness: 0.42 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xa8a8a8, metalness: 1, roughness: 0.24 }),
  black: new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.8 }),
  knob: new THREE.MeshPhysicalMaterial({ color: 0xb00d12, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.045, specularIntensity: 0.35,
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
    color: 0x6a48c8, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.62,
    emissive: 0x4a18c0, emissiveIntensity: 0.25, envMapIntensity: 0.7, specularIntensity: 0.6,
  }),
  wax: new THREE.MeshStandardMaterial({ color: 0xeadfc4, roughness: 0.6, emissive: 0x3a2a10, emissiveIntensity: 0.3 }),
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
mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: T.floorTexture(), roughness: 0.5, color: 0xb0aaa4 }),
  [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: T.wallTexture(), roughness: 0.92, color: 0xa09a96 }),
  [0, 3, -1.4], { cast: false });
mesh(new THREE.BoxGeometry(14, 0.9, 0.05), M.woodDark, [0, 0.45, -1.37], { cast: false });
mesh(new THREE.BoxGeometry(14, 0.04, 0.08), M.woodDark, [0, 0.92, -1.36], { cast: false });

// a leaky ceiling: each drip lands somewhere new, leaving a ripple and a wet spot that slowly dries
const ripples = [], wetSpots = [], splashes = [];
const rippleMat = () => new THREE.MeshBasicMaterial({ color: 0x9aa8b8, transparent: true, opacity: 0, depthWrite: false });
for (let i = 0; i < 6; i++) {
  const m = mesh(new THREE.RingGeometry(0.9, 1, 64), rippleMat(), [0, 0.004, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  m.userData.t = 99;
  ripples.push(m);
}
for (let i = 0; i < 10; i++) {
  const g = new THREE.CircleGeometry(0.1, 48);
  const p = g.attributes.position;
  for (let k = 1; k < p.count; k++) {
    const a = Math.atan2(p.getY(k), p.getX(k));
    const f = 1 + Math.sin(a * 3 + i) * 0.22 + Math.sin(a * 7 + i * 2) * 0.1;
    p.setXY(k, p.getX(k) * f, p.getY(k) * f);
  }
  const m = mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0, envMapIntensity: 3, depthWrite: false }),
    [0, 0.002, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  m.userData.t = 99;
  wetSpots.push(m);
}
for (let i = 0; i < 8; i++) {
  const m = mesh(new THREE.SphereGeometry(0.003, 8, 6), new THREE.MeshStandardMaterial({ color: 0xaabbcc, roughness: 0, metalness: 0.5 }), [0, -1, 0], { cast: false });
  m.userData.v = new THREE.Vector3();
  m.visible = false;
  splashes.push(m);
}
const drop = mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshStandardMaterial({ color: 0xaabbcc, roughness: 0, metalness: 0.5 }),
  [0, 3, 0], { cast: false, scale: [1, 1.8, 1] });
drop.visible = false;
const dripState = { next: 2.5, falling: false, y: 3, v: 0, x: 0, z: 0, wet: 0 };
function pickDripSpot() {
  // somewhere on the floor in front of / beside the machine, never the same spot twice in a row
  let x, z, tries = 0;
  do {
    x = -1.3 + Math.random() * 2.8;
    z = 0.5 + Math.random() * 1.6;
    tries++;
  } while (tries < 10 && Math.hypot(x - dripState.x, z - dripState.z) < 0.5);
  dripState.x = x; dripState.z = z;
}

// hanging fluorescent fixture above the machine
const FLUORO_Y = 2.72;
mesh(new THREE.BoxGeometry(1.25, 0.05, 0.15), new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.55, metalness: 0.6 }), [0, FLUORO_Y + 0.03, 0.75]);
const tubeMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, emissive: 0xffe6a8, emissiveIntensity: 0, roughness: 0.6 });
mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.16, 24), tubeMat, [0, FLUORO_Y, 0.75], { rot: [0, 0, Math.PI / 2], cast: false });
mesh(new THREE.BoxGeometry(1.2, 0.012, 0.13), new THREE.MeshStandardMaterial({ color: 0x3a3428, emissive: 0xffe6a8, emissiveIntensity: 0.15, transparent: true, opacity: 0.85, roughness: 0.9 }), [0, FLUORO_Y - 0.03, 0.75], { cast: false });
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
mesh(new THREE.CircleGeometry(0.068, 64), new THREE.MeshStandardMaterial({ map: T.dialTexture(cards.map((c) => c.numeral)), roughness: 0.5 }),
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
mesh(new THREE.BoxGeometry(0.22, 0.012, 0.006), M.brass, [0, SLOT_Y - 0.027, FRONT + 0.082]);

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
const bulbPhase = [M.bulbOn.clone(), M.bulbOn.clone(), M.bulbOn.clone()];
{
  const bulbGeo = new THREE.SphereGeometry(0.011, 16, 12);
  const pts = [];
  const top = CROWN_Y + 0.33, bot = CROWN_Y + 0.07, l = -0.46, r = 0.46;
  for (let i = 0; i <= 12; i++) pts.push([l + (r - l) * (i / 12), top]);
  for (let i = 1; i <= 2; i++) pts.push([r, top - (top - bot) * (i / 3)]);
  for (let i = 12; i >= 0; i--) pts.push([l + (r - l) * (i / 12), bot]);
  for (let i = 2; i >= 1; i--) pts.push([l, top - (top - bot) * (i / 3)]);
  pts.forEach(([x, y]) => {
    const mat = bulbPhase[bulbs.length % 3];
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
const hemi = new THREE.HemisphereLight(0xffd98a, 0x3a2208, 0.1);
const roomFill = new THREE.DirectionalLight(0xffcf7a, 0);
roomFill.position.set(-3, 3, 5);
scene.add(roomFill);
// a far-off exit sign, the only other light in the arcade
{
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#1a0202'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#ff2a1a'; g.font = '700 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('EXIT', 128, 52);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.135), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 1.1 }));
  sign.position.set(-1.95, 2.35, -1.36);
  scene.add(sign);
  const exitLight = new THREE.PointLight(0xff3020, 0.35, 2.5, 2);
  exitLight.position.set(-1.95, 2.2, -1.1);
  scene.add(exitLight);
}
scene.add(hemi);
const fluoro = new THREE.SpotLight(0xffe4a8, 0, 8, 1.0, 1.0, 1.6);
fluoro.position.set(0, FLUORO_Y - 0.05, 0.75);
fluoro.target.position.set(0, 0.6, 0.9);
fluoro.castShadow = true;
fluoro.shadow.mapSize.set(2048, 2048);
fluoro.shadow.bias = -0.0004;
fluoro.shadow.normalBias = 0.02;
scene.add(fluoro, fluoro.target);
const warm = new THREE.SpotLight(0xffc878, 0, 9, 0.5, 0.8, 2);
warm.position.set(1.8, 2.6, 3.2);
warm.target.position.set(0, 1.0, 0);
scene.add(warm, warm.target);
const witchLight = new THREE.SpotLight(0xffd690, 0, 6, 0.3, 0.75, 2);
witchLight.position.set(0.35, 1.9, 2.0);
witchLight.target.position.set(0, 1.42, -0.12);
witchLight.castShadow = true;
witchLight.shadow.mapSize.set(1024, 1024);
witchLight.shadow.bias = -0.0006;
witchLight.shadow.normalBias = 0.01;
scene.add(witchLight, witchLight.target);
// warm washes so the room itself glows a dim, dusty yellow
const wash = new THREE.DirectionalLight(0xffc860, 0);
wash.position.set(0.5, 2.5, 4);
scene.add(wash);
const rim = new THREE.PointLight(0x7a40c0, 0, 5, 2);
rim.visible = false;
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
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.3, 0.5, 0.96);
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
  fluoro.intensity = 7 * lvl;
  tubeMat.emissiveIntensity = 0.9 * lvl;
  hemi.intensity = 0.15 + 0.7 * lvl;
  wash.intensity = 0.9 * lvl;
  roomFill.intensity = 0.45 * lvl;
  warm.intensity = 4 * lvl;
  witchLight.intensity = 3.2 * lvl;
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
const N_CARDS = cards.length;
const SLOT = (Math.PI * 2) / N_CARDS;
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
  pennyBtn.classList.remove('show');
  setTimeout(() => { pennyBtn.hidden = true; }, 600);
  const first = cam.mode === 'orbit';
  camTo(coinPose, first ? 2.4 : 1.5, () => {
    insertCoin3D(() => {
      setTimeout(() => camTo(headOnPose, first ? 2.6 : 1.6, ready), 650);
    });
  });
});

function camTo(anchor, dur, onDone) {
  cam.from = cam.mode === 'orbit'
    ? { pos: camera.position.clone(), target: controls.target.clone() }
    : { pos: cam.pos.clone(), target: cam.target.clone() };
  controls.enabled = false;
  cam.mode = 'tween';
  cam.anchor = anchor;
  cam.t = 0;
  cam.dur = dur;
  cam.onDone = onDone || null;
}
function ready() {
  state.phase = 'ready';
  setHint('Pull the lever');
}

// ───────────────────────── 3D penny ─────────────────────────
const coin = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(100, 90, 10, 128, 128, 128);
  grd.addColorStop(0, '#f2a46c'); grd.addColorStop(0.6, '#b4602d'); grd.addColorStop(1, '#6a3014');
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7a3a18'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#5a2810'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 30px Cinzel, Georgia, serif'; g.fillText('ONE', 128, 92);
  g.font = '700 46px Cinzel, Georgia, serif'; g.fillText('CENT', 128, 136);
  g.font = '600 22px Cinzel, Georgia, serif'; g.fillText('1928', 128, 178);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  tx.center.set(0.5, 0.5); tx.rotation = Math.PI / 2;
  const face = new THREE.MeshStandardMaterial({ map: tx, metalness: 0.85, roughness: 0.38 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xa8582a, metalness: 0.9, roughness: 0.4 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.0016, 48), [edge, face, face]);
  m.visible = false;
  scene.add(m);
  return m;
})();
const coinAnim = { t: -1, onDone: null };
function insertCoin3D(onDone) {
  coinAnim.t = 0;
  coinAnim.onDone = onDone;
  coin.visible = true;
}
function updateCoin(dt) {
  if (coinAnim.t < 0) return;
  coinAnim.t += dt;
  const t = coinAnim.t;
  const slot = COIN_SLOT;
  if (t < 0.9) {
    // float up into view face-first, then turn edge-on to the slit
    const e = easeInOut(Math.min(1, t / 0.9));
    coin.position.set(slot.x + (1 - e) * 0.03, slot.y - (1 - e) * 0.09, slot.z + 0.02 + (1 - e) * 0.16);
    coin.rotation.set(Math.PI / 2, 0, 0);
    coin.rotateZ(e * Math.PI / 2);
  } else if (t < 1.25) {
    const e = (t - 0.9) / 0.35;
    coin.position.set(slot.x, slot.y, slot.z + 0.02 - e * e * 0.04);
  } else {
    coin.visible = false;
    coinAnim.t = -1;
    sfx.clink();
    state.coinFlash = 1;
    if (coinAnim.onDone) { const f = coinAnim.onDone; coinAnim.onDone = null; f(); }
  }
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
  if (cam.mode !== 'fixed' || cam.anchor !== headOnPose || isOverlayOpen()) return;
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
  const natIdx = ((Math.round(natural / SLOT) % N_CARDS) + N_CARDS) % N_CARDS;
  let chosen = natIdx;
  if (seenCards.size < N_CARDS) {
    for (let k = 0; k < N_CARDS; k++) {
      const idx = (natIdx + k) % N_CARDS;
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
      // measure where the held card is on screen, then hand it to the 2D card mid-motion
      const corners = [[0, 0.09], [0, -0.09]].map(([x, z]) => {
        const v = new THREE.Vector3(x, 0.0013, z);
        cardMesh.localToWorld(v);
        v.project(camera);
        return [(v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight];
      });
      const fromRect = {
        cx: (corners[0][0] + corners[1][0]) / 2,
        cy: (corners[0][1] + corners[1][1]) / 2,
        h: Math.hypot(corners[0][0] - corners[1][0], corners[0][1] - corners[1][1]),
      };
      shadow.releaseCard();
      cardMesh.visible = false;
      sfx.chime();
      showCard(state.chosen, { fromRect });
      state.phase = 'shown';
      shadow.setMode('hidden');
    },
  });
}

function onCardClosed() {
  document.getElementById('chalk').classList.add('show'); // the hints appear once the first card has been returned
  state.phase = 'cooldown';
  state.mlTarget = 0;
  cardMesh.position.set(0, SLOT_Y, FRONT - 0.12);
  cardMesh.quaternion.identity();
  camTo(headOnPose, 1.6, () => { state.phase = 'insert'; showPenny(); });
}

document.documentElement.style.setProperty('--card-back', `url(${T.cardBackCanvas().toDataURL()})`);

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
    const to = cam.anchor();
    const e = easeInOut(Math.min(1, cam.t));
    cam.pos.lerpVectors(cam.from.pos, to.pos, e);
    cam.target.lerpVectors(cam.from.target, to.target, e);
    if (cam.t >= 1) { cam.mode = 'fixed'; if (cam.onDone) { const f = cam.onDone; cam.onDone = null; f(); } }
  } else {
    const to = cam.anchor();
    const k = 1 - Math.exp(-dt * 4);
    cam.pos.lerp(to.pos, k);
    cam.target.lerp(to.target, k);
  }
  shake.amp *= Math.exp(-dt * 4.5);
  shakeOff.set(
    (Math.sin(t * 91) + Math.sin(t * 57.3)) * 0.5,
    (Math.sin(t * 83.1) + Math.sin(t * 47.7)) * 0.5,
    0,
  ).multiplyScalar(shake.amp);
  camera.position.copy(cam.pos);
  camera.position.x += shakeOff.x;
  camera.position.y += shakeOff.y;
  lookAtV.copy(cam.target).addScaledVector(shakeOff, 0.4);
  camera.lookAt(lookAtV);
  if (shake.amp > 0.0005) camera.rotation.z += shakeOff.x * 0.6;
}

function updateDrips(dt) {
  dripState.next -= dt;
  if (dripState.next <= 0 && !dripState.falling) {
    pickDripSpot();
    dripState.falling = true; dripState.y = 3.2; dripState.v = 0;
    drop.visible = true;
  }
  if (dripState.falling) {
    dripState.v += 9.8 * dt;
    dripState.y -= dripState.v * dt;
    drop.position.set(dripState.x, dripState.y, dripState.z);
    if (dripState.y <= 0.004) {
      dripState.falling = false;
      drop.visible = false;
      dripState.next = 1.6 + Math.random() * 3.6;
      if (state.phase !== 'gate') sfx.drip();
      const r = ripples.find((x) => x.userData.t > 1.5) || ripples[0];
      r.userData.t = 0; r.position.set(dripState.x, 0.004, dripState.z);
      const w = wetSpots.reduce((a, b) => (b.userData.t > a.userData.t ? b : a));
      w.userData.t = 0; w.position.set(dripState.x, 0.002 + Math.random() * 0.0005, dripState.z);
      w.rotation.z = Math.random() * Math.PI * 2;
      const sc = 0.5 + Math.random() * 0.6; w.scale.set(sc, sc, sc);
      splashes.forEach((sp) => {
        sp.visible = true;
        sp.position.set(dripState.x, 0.01, dripState.z);
        const a = Math.random() * Math.PI * 2, v = 0.2 + Math.random() * 0.35;
        sp.userData.v.set(Math.cos(a) * v, 0.6 + Math.random() * 0.5, Math.sin(a) * v);
      });
    }
  }
  for (const r of ripples) {
    r.userData.t += dt;
    const p = r.userData.t;
    const s = 0.01 + p * 0.16;
    r.scale.set(s, s, s);
    r.material.opacity = p < 1.5 ? 0.35 * (1 - p / 1.5) * (0.3 + room.level * 0.7) : 0;
  }
  for (const w of wetSpots) {
    w.userData.t += dt;
    const p = w.userData.t;
    w.material.opacity = p < 0.3 ? p / 0.3 * 0.85 : Math.max(0, 0.85 * (1 - (p - 0.3) / 14));
  }
  for (const sp of splashes) {
    if (!sp.visible) continue;
    sp.userData.v.y -= 9.8 * dt;
    sp.position.addScaledVector(sp.userData.v, dt);
    if (sp.position.y < 0) sp.visible = false;
  }
}

let frameNo = 0;
function tick() {
  timer.update();
  const dt = Math.min(timer.getDelta(), DT_CAP);
  const t = timer.getElapsed();

  frameNo++;
  if (frameNo % 2 === 0) renderer.shadowMap.needsUpdate = true;
  updateRoom(dt);
  updateDrips(dt);
  updateCoin(dt);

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
    if (p > 0.72 && cam.anchor !== slotPose) camTo(slotPose, 1.3);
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
    if (p >= 1) setTimeout(takeCard, 600), (state.phase = 'waitTake');
  }
  needle.rotation.z = -state.dial;

  witch.update(t, act);

  // machine lights: dark until the lever is pulled
  state.ml += (state.mlTarget - state.ml) * Math.min(1, dt * (state.mlTarget > state.ml ? 6 : 1.5));
  const ml = state.ml;
  const speed = 4 + act * 16;
  bulbPhase.forEach((m, k) => {
    const on = ((Math.floor(t * speed) + k) % 3 + 3) % 3 === 0;
    m.emissiveIntensity = ml * (on ? 7 : 0.8);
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

// ───────────────────────── batching ─────────────────────────
for (const o of [needle, drop, ...flames, ...splashes, cardMesh]) o.userData.dynamic = true;
mergeStatic(scene);

// for automated testing
window.__tarot = { renderer, composer, scene, M, witch, coinAnim, state, startFortune, cards, knob, camera, cardMesh, cam, room, shadow };

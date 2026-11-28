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
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070403);
scene.fog = new THREE.Fog(0x070403, 4, 11);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.28;

const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.05, 50);
const TARGET = new THREE.Vector3(0.08, 1.16, 0);

// Our pointer listener must be registered before OrbitControls so we can disable it mid-gesture.
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
canvasEl.addEventListener('pointerdown', onPointerDown);

const controls = new OrbitControls(camera, canvasEl);
controls.target.copy(TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 1.5;
controls.maxDistance = 7.5;
controls.minPolarAngle = 0.95;
controls.maxPolarAngle = 1.62;
controls.minAzimuthAngle = -0.9;
controls.maxAzimuthAngle = 1.05;
frameCamera();

function frameCamera() {
  const a = window.innerWidth / window.innerHeight;
  const dist = a < 0.75 ? 6.8 : a < 1.1 ? 5.4 : 5.0;
  // on wide screens, shift the machine right so it clears the title
  TARGET.x = a > 1.3 ? -0.32 : 0.08;
  controls.target.copy(TARGET);
  const dir = new THREE.Vector3(0.36, 0.13, 0.92).normalize();
  camera.position.copy(TARGET).addScaledVector(dir, dist);
  camera.lookAt(TARGET);
}

// ───────────────────────── materials ─────────────────────────
const scratch = T.scratchTexture();
const M = {
  wood: new THREE.MeshPhysicalMaterial({ map: T.woodTexture(), roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18 }),
  woodDark: new THREE.MeshPhysicalMaterial({ map: T.woodTexture([52, 22, 10], 19), roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  lacquer: new THREE.MeshPhysicalMaterial({ color: 0x4a0c12, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd4a640, metalness: 1, roughness: 0.3, roughnessMap: scratch }),
  brassDark: new THREE.MeshStandardMaterial({ color: 0x8a6420, metalness: 1, roughness: 0.42 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 1, roughness: 0.1 }),
  black: new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.8 }),
  knob: new THREE.MeshPhysicalMaterial({ color: 0xb00d12, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.045,
    envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide,
  }),
  velvet: new THREE.MeshPhysicalMaterial({ color: 0x35104a, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xb27bd6), sheenRoughness: 0.45 }),
  shawl: new THREE.MeshPhysicalMaterial({ color: 0x0f2a1c, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(0x5fa07a), sheenRoughness: 0.5, side: THREE.DoubleSide }),
  curtain: new THREE.MeshPhysicalMaterial({ color: 0x5a0a12, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xd04a50), sheenRoughness: 0.5 }),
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
  bulbOn: new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffc860, emissiveIntensity: 6 }),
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
mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: T.floorTexture(), roughness: 0.55 }),
  [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: T.wallTexture(), roughness: 0.9 }),
  [0, 3, -1.4], { cast: false });
// wainscot
mesh(new THREE.BoxGeometry(14, 0.9, 0.05), M.woodDark, [0, 0.45, -1.37], { cast: false });
mesh(new THREE.BoxGeometry(14, 0.04, 0.08), M.woodDark, [0, 0.92, -1.36], { cast: false });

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
mesh(new RoundedBoxGeometry(0.1, 0.15, 0.012, 2, 0.004), M.brass, [-0.22, 0.64, FRONT + 0.014]);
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
const marquee = new THREE.MeshStandardMaterial({ map: T.marqueeTexture(), emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4 });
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
const ballLight = new THREE.PointLight(0x8a5cff, 0.25, 1.2, 2);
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
const candleLight = new THREE.PointLight(0xffa04a, 0.7, 2, 2);
candleLight.position.set(0, TABLE_TOP + 0.13, TABLE_Z + 0.08);
candleLight.castShadow = true;
candleLight.shadow.mapSize.set(512, 512);
candleLight.shadow.bias = -0.002;
scene.add(candleLight);

// ───────────────────────── the witch ─────────────────────────
const WZ = -0.11;
const witch = new THREE.Group();
scene.add(witch);

// robe / torso
{
  const prof = [[0, 0], [0.19, 0], [0.19, 0.06], [0.17, 0.2], [0.15, 0.33], [0.135, 0.42], [0.12, 0.48], [0.085, 0.53], [0.035, 0.56]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 48), M.velvet, [0, CASE_Y0, WZ], { parent: witch });
  mesh(new THREE.SphereGeometry(0.12, 32, 20), M.velvet, [0, CASE_Y0 + 0.48, WZ], { parent: witch, scale: [1.2, 0.55, 0.8] });
  // shawl
  const sprof = [[0.035, 0.6], [0.09, 0.57], [0.15, 0.5], [0.17, 0.42], [0.172, 0.39]].map(([r, y]) => new THREE.Vector2(r, y));
  const sg = new THREE.LatheGeometry(sprof, 64);
  const p = sg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + Math.sin(a * 22) * 0.025;
    p.setX(i, p.getX(i) * k * 1.12); p.setZ(i, p.getZ(i) * k * 0.82);
  }
  sg.computeVertexNormals();
  mesh(sg, M.shawl, [0, CASE_Y0 - 0.03, WZ], { parent: witch });
  // fringe beads
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    mesh(new THREE.SphereGeometry(0.0055, 8, 6), M.brass,
      [Math.cos(a) * 0.172 * 1.12, CASE_Y0 + 0.355, WZ + Math.sin(a) * 0.172 * 0.82], { parent: witch, cast: false });
  }
  // amulet
  mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 24), M.brass, [0, CASE_Y0 + 0.49, WZ + 0.105], { parent: witch });
  mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0x0c7a4a, roughness: 0.05, clearcoat: 1, emissive: 0x0a3a20 }),
    [0, CASE_Y0 + 0.49, WZ + 0.108], { parent: witch });
}

// neck + head
mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.06, 20), M.skin, [0, CASE_Y0 + 0.585, WZ], { parent: witch });
const head = new THREE.Group();
head.position.set(0, CASE_Y0 + 0.665, WZ + 0.005);
witch.add(head);
{
  mesh(new THREE.SphereGeometry(0.07, 48, 32), M.skin, [0, 0, 0], { parent: head, scale: [0.86, 1.08, 0.94] });
  mesh(new THREE.SphereGeometry(0.045, 32, 24), M.skin, [0, -0.045, 0.018], { parent: head, scale: [0.85, 0.95, 0.9] }); // jaw
  mesh(new THREE.SphereGeometry(0.013, 16, 12), M.skin, [0, -0.083, 0.04], { parent: head }); // pointed chin
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.02, 16, 12), M.skin, [sx * 0.035, -0.022, 0.048], { parent: head }); // cheekbones
  // hooked nose
  const nose = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.012, 0.058), new THREE.Vector3(0, -0.004, 0.083),
    new THREE.Vector3(0, -0.026, 0.1), new THREE.Vector3(0, -0.038, 0.092),
  ]);
  const ng = new THREE.TubeGeometry(nose, 20, 0.012, 12, false);
  const np = ng.attributes.position;
  for (let i = 0; i < np.count; i++) {
    // taper toward the tip
    const y = np.getY(i);
    const t = THREE.MathUtils.clamp((0.012 - y) / 0.05, 0, 1);
    const s = 1 - t * 0.45;
    np.setX(i, np.getX(i) * s);
  }
  ng.computeVertexNormals();
  mesh(ng, M.skin, [0, 0, 0], { parent: head });
  mesh(new THREE.SphereGeometry(0.0045, 10, 8), M.skin, [0.009, -0.012, 0.09], { parent: head }); // wart
  // eyes
  for (const sx of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.9 }),
      [sx * 0.025, 0.013, 0.052], { parent: head, scale: [1.2, 0.8, 0.6] });
    mesh(new THREE.SphereGeometry(0.0105, 20, 16), M.eyeWhite, [sx * 0.025, 0.013, 0.058], { parent: head });
    mesh(new THREE.SphereGeometry(0.0055, 16, 12), M.pupil, [sx * 0.025, 0.013, 0.067], { parent: head });
    mesh(new THREE.BoxGeometry(0.03, 0.004, 0.006), M.hair, [sx * 0.026, 0.031, 0.062], { parent: head, rot: [0, 0, sx * -0.35] });
  }
  // grin
  mesh(new THREE.TorusGeometry(0.021, 0.0035, 8, 24, Math.PI * 0.8), M.lips, [0, -0.04, 0.06], { parent: head, rot: [0.2, 0, Math.PI + Math.PI * 0.1] });
  // hair
  const r = (() => { let s = 5; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  for (let i = 0; i < 44; i++) {
    const a = Math.PI * 0.1 + (i / 43) * Math.PI * 1.8 + Math.PI / 2;
    const sx = Math.cos(a), sz = Math.sin(a);
    if (sz > 0.55) continue;
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.06, 0.04, sz * 0.06),
      new THREE.Vector3(sx * 0.078, -0.02, sz * 0.07 + (r() - 0.5) * 0.02),
      new THREE.Vector3(sx * (0.085 + r() * 0.02), -0.09 - r() * 0.04, sz * 0.06 - 0.01),
      new THREE.Vector3(sx * (0.08 + r() * 0.04), -0.15 - r() * 0.06, sz * 0.05 - 0.02),
    ]);
    mesh(new THREE.TubeGeometry(c, 12, 0.0022 + r() * 0.0018, 5, false), M.hair, [0, 0, 0], { parent: head });
  }
  // hat
  const brim = new THREE.CylinderGeometry(0.16, 0.165, 0.007, 64, 1);
  const bp = brim.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), z = bp.getZ(i), d = Math.hypot(x, z);
    bp.setY(i, bp.getY(i) - Math.max(0, d - 0.09) * 0.25 * (1 + Math.sin(Math.atan2(z, x) * 3) * 0.4));
  }
  brim.computeVertexNormals();
  mesh(brim, M.hat, [0, 0.062, 0], { parent: head, rot: [-0.12, 0, 0.05] });
  const cone = new THREE.ConeGeometry(0.078, 0.27, 48, 16);
  const cp = cone.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const t = (cp.getY(i) + 0.135) / 0.27;
    cp.setX(i, cp.getX(i) + t * t * t * 0.07);
    cp.setZ(i, cp.getZ(i) - t * t * 0.04);
    cp.setY(i, cp.getY(i) - t * t * t * 0.03);
  }
  cone.computeVertexNormals();
  mesh(cone, M.hat, [0, 0.19, 0], { parent: head, rot: [-0.12, 0, 0.05] });
  mesh(new THREE.TorusGeometry(0.078, 0.009, 10, 48), new THREE.MeshStandardMaterial({ color: 0x5a0d24, roughness: 0.6 }),
    [0, 0.072, 0], { parent: head, rot: [Math.PI / 2 - 0.12, 0.05, 0] });
  mesh(new RoundedBoxGeometry(0.03, 0.026, 0.008, 2, 0.003), M.brass, [0, 0.074, 0.08], { parent: head, rot: [-0.12, 0, 0] });
}
head.rotation.x = 0.12;

// arms + hands (positioned every frame)
const SHOULDER = [new THREE.Vector3(-0.145, CASE_Y0 + 0.49, WZ + 0.01), new THREE.Vector3(0.145, CASE_Y0 + 0.49, WZ + 0.01)];
const upperArms = [], foreArms = [], hands = [];
const unitCyl = (rt, rb) => new THREE.CylinderGeometry(rt, rb, 1, 20, 1, true);
for (let s = 0; s < 2; s++) {
  upperArms.push(mesh(unitCyl(0.04, 0.036), M.velvet, null, { parent: witch }));
  foreArms.push(mesh(unitCyl(0.034, 0.05), M.velvet, null, { parent: witch }));
  mesh(new THREE.SphereGeometry(0.042, 20, 14), M.velvet, SHOULDER[s].toArray(), { parent: witch });
  const hand = new THREE.Group();
  witch.add(hand);
  mesh(new THREE.SphereGeometry(0.026, 20, 14), M.skin, [0, 0, 0], { parent: hand, scale: [1, 0.42, 1.15] });
  const fingers = [];
  for (let f = 0; f < 4; f++) {
    const fx = (f - 1.5) * 0.011;
    const fg = new THREE.Group();
    fg.position.set(fx, -0.002, 0.024);
    hand.add(fg);
    const len = 0.035 + (f === 1 || f === 2 ? 0.008 : 0);
    const seg = new THREE.CapsuleGeometry(0.0046, len, 4, 8);
    seg.rotateX(Math.PI / 2); seg.translate(0, 0, len / 2);
    mesh(seg, M.skin, [0, 0, 0], { parent: fg });
    mesh(new THREE.ConeGeometry(0.0035, 0.014, 8), M.nail, [0, -0.002, len + 0.008], { parent: fg, rot: [Math.PI / 2, 0, 0] });
    fingers.push(fg);
  }
  const thumb = new THREE.Group();
  thumb.position.set(s === 0 ? 0.022 : -0.022, 0, 0.008);
  thumb.rotation.y = s === 0 ? 0.9 : -0.9;
  hand.add(thumb);
  const tg = new THREE.CapsuleGeometry(0.005, 0.022, 4, 8); tg.rotateX(Math.PI / 2); tg.translate(0, 0, 0.011);
  mesh(tg, M.skin, [0, 0, 0], { parent: thumb });
  hand.userData.fingers = fingers;
  hands.push(hand);
}
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeLimb(m, a, b) {
  _d.subVectors(b, a);
  const len = _d.length();
  m.position.copy(a).addScaledVector(_d, 0.5);
  m.quaternion.setFromUnitVectors(_up, _d.normalize());
  m.scale.set(1, len, 1);
}
const _elbow = new THREE.Vector3(), _wrist = new THREE.Vector3(), _hand = new THREE.Vector3();
function poseArms(t, act) {
  for (let s = 0; s < 2; s++) {
    const side = s === 0 ? -1 : 1;
    const speed = 1.2 + act * 5;
    const ph = t * speed + s * Math.PI;
    const rad = 0.012 + act * 0.03;
    _hand.set(
      BALL.x + side * (0.075 - act * 0.02) + Math.cos(ph) * rad,
      BALL.y + 0.07 + Math.sin(ph * 0.5) * 0.006 + Math.sin(ph) * rad * 0.6,
      BALL.z + 0.005 + Math.sin(ph) * rad,
    );
    _elbow.set(side * 0.2, CASE_Y0 + 0.36 + act * 0.02, WZ + 0.08);
    _wrist.copy(_hand).add(new THREE.Vector3(side * 0.012, 0.004, -0.03));
    placeLimb(upperArms[s], SHOULDER[s], _elbow);
    placeLimb(foreArms[s], _elbow, _wrist);
    const h = hands[s];
    h.position.copy(_hand);
    h.lookAt(BALL.x + side * 0.01, BALL.y + 0.02, BALL.z + 0.03);
    h.userData.fingers.forEach((f, i) => {
      f.rotation.x = 0.35 + Math.sin(t * (2 + act * 10) + i * 0.9 + s) * (0.12 + act * 0.25);
    });
  }
}

// ───────────────────────── lever ─────────────────────────
const LEVER_REST = -0.14, LEVER_MAX = 1.72;
mesh(new RoundedBoxGeometry(0.018, 0.2, 0.2, 2, 0.006), M.brass, [W / 2 + 0.009, 0.82, 0.04]);
for (const [dy, dz] of [[0.075, 0.075], [-0.075, 0.075], [0.075, -0.075], [-0.075, 0.075 * -1]]) {
  mesh(new THREE.SphereGeometry(0.007, 12, 8), M.brassDark, [W / 2 + 0.019, 0.82 + dy, 0.04 + dz]);
}
const pivot = new THREE.Group();
pivot.position.set(W / 2 + 0.05, 0.82, 0.04);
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

// ───────────────────────── lights ─────────────────────────
scene.add(new THREE.HemisphereLight(0x6a5080, 0x1a0a04, 0.35));
const key = new THREE.SpotLight(0xffd9a0, 34, 9, 0.5, 0.6, 2);
key.position.set(1.6, 3.6, 2.6);
key.target.position.set(0, 0.9, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
scene.add(key, key.target);
const fill = new THREE.SpotLight(0x8aa0ff, 9, 8, 0.6, 0.8, 2);
fill.position.set(-2.4, 2, 1.6);
fill.target.position.set(0, 1, 0);
scene.add(fill, fill.target);
const rim = new THREE.PointLight(0xb05aff, 3, 5, 2);
rim.position.set(-0.8, 2.4, -1.0);
scene.add(rim);
const caseTop = new THREE.PointLight(0xffc890, 0.28, 1.2, 2);
caseTop.position.set(0, CASE_Y0 + CASE_H - 0.06, 0.1);
scene.add(caseTop);

// ───────────────────────── post-processing ─────────────────────────
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.32, 0.45, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ───────────────────────── interaction / state ─────────────────────────
const state = {
  mode: 'idle', // idle | drag | fortune | dispense | shown
  lever: LEVER_REST, leverVel: 0,
  dragY: 0, lastT: 0, pullSpeed: 0, lastTick: LEVER_REST,
  seqT: 0, act: 0,
  dial: 0, dialFrom: 0, dialTo: 0, dialLastSlot: 0,
  chosen: 0, hoverLever: false,
};
const SLOT = (Math.PI * 2) / 13;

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
  if (state.mode !== 'idle' || isOverlayOpen()) return;
  if (!hitsLever(e)) return;
  state.mode = 'drag';
  state.dragY = e.clientY;
  state.lastT = performance.now();
  state.pullSpeed = 0;
  controls.enabled = false;
  canvasEl.setPointerCapture(e.pointerId);
  document.body.classList.add('grabbing');
}

canvasEl.addEventListener('pointermove', (e) => {
  if (state.mode === 'drag') {
    const now = performance.now();
    const dt = Math.max(1, now - state.lastT) / 1000;
    const k = LEVER_MAX / (window.innerHeight * 0.32);
    const before = state.lever;
    state.lever = THREE.MathUtils.clamp(state.lever + (e.clientY - state.dragY) * k, LEVER_REST, LEVER_MAX);
    const v = (state.lever - before) / dt;
    state.pullSpeed = Math.max(state.pullSpeed * 0.9, v);
    state.dragY = e.clientY;
    state.lastT = now;
    // ratchet clicks
    if (Math.abs(state.lever - state.lastTick) > 0.16) { sfx.tick(); state.lastTick = state.lever; }
    // pulling winds the fate dial a little
    state.dial += Math.max(0, state.lever - before) * 0.6;
    return;
  }
  const over = state.mode === 'idle' && !isOverlayOpen() && hitsLever(e);
  if (over !== state.hoverLever) {
    state.hoverLever = over;
    document.body.classList.toggle('grab', over);
  }
});

function endDrag(e) {
  if (state.mode !== 'drag') return;
  controls.enabled = true;
  document.body.classList.remove('grabbing');
  try { canvasEl.releasePointerCapture(e.pointerId); } catch {}
  if (state.lever >= LEVER_MAX * 0.93) {
    startFortune(state.pullSpeed);
  } else {
    state.mode = 'idle';
    if (state.lever > LEVER_REST + 0.25) setHint('All the way down! The witch only wakes for a full pull.');
  }
}
canvasEl.addEventListener('pointerup', endDrag);
canvasEl.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && state.mode === 'idle' && !isOverlayOpen() && document.activeElement === document.body) {
    e.preventDefault();
    sfx.unlock();
    state.lever = LEVER_MAX;
    state.dial += 0.9;
    startFortune(3 + Math.random() * 4);
  }
});

/** The lever decides the card: pull speed sets how far the fate dial spins. */
function startFortune(pullSpeed) {
  state.mode = 'fortune';
  state.seqT = 0;
  sfx.clunk();
  sfx.whir(2.7);
  setHint('The Tarot Witch is consulting the crystal…');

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

function onCardClosed() {
  cardMesh.visible = false;
  state.mode = 'idle';
  const left = 13 - seenCards.size;
  setHint(left > 0 ? `Pull again… ${left} fortune${left === 1 ? '' : 's'} remain` : 'All thirteen fortunes told. Open The Deck to review them.');
}

initUI({
  onCardClosed,
  onSoundToggle: () => { sfx.setEnabled(!sfx.enabled); return sfx.enabled; },
});

// ───────────────────────── loop ─────────────────────────
const timer = new THREE.Timer();
const easeOut = (x) => 1 - Math.pow(1 - x, 3.2);
const FORTUNE_DUR = 2.7, DISPENSE_DUR = 0.75;

function tick() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();

  // lever spring
  if (state.mode !== 'drag') {
    const k = 60, damp = 9;
    state.leverVel += (LEVER_REST - state.lever) * k * dt;
    state.leverVel -= state.leverVel * damp * dt;
    state.lever += state.leverVel * dt;
    if (state.lever < LEVER_REST - 0.12) { state.lever = LEVER_REST - 0.12; state.leverVel *= -0.3; }
  } else {
    state.leverVel = 0;
  }
  pivot.rotation.x = state.lever;

  // witch activity
  const targetAct = state.mode === 'fortune' ? 1 : state.mode === 'dispense' ? 0.5 : 0;
  state.act += (targetAct - state.act) * Math.min(1, dt * 4);
  const act = state.act;

  if (state.mode === 'fortune') {
    state.seqT += dt;
    const p = Math.min(1, state.seqT / FORTUNE_DUR);
    state.dial = THREE.MathUtils.lerp(state.dialFrom, state.dialTo, easeOut(p));
    const slot = Math.round(state.dial / SLOT);
    if (slot !== state.dialLastSlot) { sfx.tick(); state.dialLastSlot = slot; }
    if (p >= 1) {
      state.mode = 'dispense';
      state.seqT = 0;
      cardMesh.visible = true;
      sfx.slide();
    }
  } else if (state.mode === 'dispense') {
    state.seqT += dt;
    const p = Math.min(1, state.seqT / DISPENSE_DUR);
    const e = easeOut(p);
    cardMesh.position.set(0, SLOT_Y - e * 0.012, FRONT - 0.12 + e * 0.27);
    cardMesh.rotation.x = e * 0.12;
    cardMesh.material[2].emissiveIntensity = 0.8 * Math.sin(p * Math.PI);
    if (p >= 1) {
      state.mode = 'shown';
      sfx.chime();
      setTimeout(() => showCard(state.chosen), 350);
    }
  }
  needle.rotation.z = -state.dial;

  // head + eyes
  head.rotation.y = Math.sin(t * 0.45) * 0.22 * (1 - act) + Math.sin(t * 4.2) * 0.45 * act;
  head.rotation.z = Math.sin(t * 0.3) * 0.04 + Math.sin(t * 6) * 0.05 * act;
  head.rotation.x = 0.12 + Math.sin(t * 0.7) * 0.03 + act * 0.1;
  witch.position.y = Math.sin(t * 1.1) * 0.0025;
  M.pupil.emissiveIntensity = 0.15 + act * 4 + Math.sin(t * 2) * 0.05;
  poseArms(t, act);

  // crystal ball
  M.crystal.emissiveIntensity = 0.22 + Math.sin(t * 1.6) * 0.06 + act * 0.7;
  ballLight.intensity = 0.25 + act * 0.9 + Math.sin(t * 1.6) * 0.05;
  ballCore.scale.setScalar(1 + Math.sin(t * 2.3) * 0.15 + act * 0.6);
  ballCore.rotation.y += dt * (0.5 + act * 6);

  // candles
  const fl = 0.85 + Math.sin(t * 13) * 0.06 + Math.sin(t * 23.7) * 0.05 + Math.random() * 0.04;
  candleLight.intensity = 0.7 * fl;
  flames.forEach((f, i) => { f.scale.set(0.7, 1.6 * (fl + i * 0.03), 0.7); f.position.x = (i ? 0.145 : -0.145) + Math.sin(t * 9 + i) * 0.0008; });

  // marquee chase
  const speed = 4 + act * 16;
  bulbs.forEach((b, i) => {
    const on = Math.floor(t * speed + i) % 3 === 0;
    b.material.emissiveIntensity = on ? 7 : 0.6;
  });

  controls.update();
  composer.render();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', () => {
  frameCamera();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

tick();
requestAnimationFrame(() => document.getElementById('loading').classList.add('done'));

// for automated testing
window.__tarot = { state, startFortune, cards, knob, camera, cardMesh };

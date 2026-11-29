import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildHand } from './hand.js';
import { skinTextures, eyeTextures, fabricBump } from './textures.js';
import { mergeStatic } from './merge.js';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const G = (x, y, z, cx, cy, cz, sx, sy = sx, sz = sx) =>
  Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2 + ((z - cz) / sz) ** 2));

/** High-resolution head sculpted from a sphere by vertex displacement. Front is +z. */
function sculptHead() {
  const g = new THREE.SphereGeometry(1, 128, 96);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const { x, y, z } = v;
    let d = 0;
    for (const s of [-1, 1]) {
      d -= 0.13 * G(x, y, z, s * 0.35, 0.15, 0.9, 0.17, 0.13, 0.2);   // eye sockets
      d += 0.055 * G(x, y, z, s * 0.33, 0.35, 0.88, 0.21, 0.07, 0.2); // brow ridge
      d += 0.075 * G(x, y, z, s * 0.56, -0.07, 0.78, 0.17);           // cheekbones
      d -= 0.09 * G(x, y, z, s * 0.45, -0.42, 0.74, 0.15, 0.2, 0.2);  // hollow cheeks
      d -= 0.045 * G(x, y, z, s * 0.82, 0.3, 0.45, 0.2);              // sunken temples
      d -= 0.03 * G(x, y, z, s * 0.25, -0.34, 0.92, 0.05, 0.16, 0.1); // nasolabial folds
      d += 0.025 * G(x, y, z, s * 0.33, -0.02, 0.92, 0.12, 0.04, 0.1); // eye bags
      d += 0.03 * G(x, y, z, s * 0.95, 0.05, 0.05, 0.12, 0.22, 0.12);  // ears (mostly under hair)
    }
    d += 0.075 * G(x, y, z, 0, 0.12, 0.97, 0.09, 0.12, 0.1);  // nose root
    d -= 0.035 * G(x, y, z, 0, -0.5, 0.88, 0.28, 0.035, 0.2); // mouth line
    d += 0.03 * G(x, y, z, 0, -0.44, 0.9, 0.2, 0.045, 0.2);   // upper lip
    d += 0.025 * G(x, y, z, 0, -0.57, 0.86, 0.18, 0.05, 0.2); // lower lip
    d += 0.02 * G(x, y, z, 0, 0.62, 0.7, 0.5, 0.25, 0.4);     // forehead bulge
    if (z > 0.25) {
      const fw = G(x, y, z, 0, 0.58, 0.75, 0.55, 0.2, 0.5);
      d += 0.008 * Math.sin(y * 72) * fw;                       // forehead furrows
      for (const s of [-1, 1]) {
        const cf = G(x, y, z, s * 0.66, 0.13, 0.7, 0.1, 0.13, 0.2);
        d += 0.007 * Math.sin((y - x * s * 0.35) * 95) * cf;    // crow's feet
        const mf = G(x, y, z, s * 0.3, -0.62, 0.8, 0.1, 0.12, 0.2);
        d += 0.005 * Math.sin((x * s + y * 0.6) * 110) * mf;    // mouth wrinkles
      }
    }
    v.multiplyScalar(1 + d);
    const ch = G(x, y, z, 0, -0.86, 0.45, 0.33, 0.3, 0.45);     // long pointed chin
    v.y -= 0.22 * ch; v.z += 0.17 * ch;
    if (y < 0) v.x *= 1 - 0.2 * Math.min(1, -y);                 // gaunt jaw
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.scale(0.062, 0.078, 0.068);
  return g;
}

/** Tube with a varying radius profile. */
function taperedTube(curve, radiusAt, tubular = 64, radial = 24) {
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, false);
  const p = g.attributes.position;
  const c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    curve.getPointAt(t, c);
    const r = radiusAt(t);
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

export function buildWitch(scene, { CASE_Y0, WZ, BALL }) {
  const group = new THREE.Group();
  scene.add(group);
  const r = rng(77);
  const fab = fabricBump();
  const sk = skinTextures();
  const eyeT = eyeTextures();

  const M = {
    skin: new THREE.MeshPhysicalMaterial({
      color: 0x9c9c86, map: sk.map, bumpMap: sk.bump, bumpScale: 1.4, roughness: 0.6,
      clearcoat: 0.1, clearcoatRoughness: 0.7, sheen: 0.35, sheenColor: new THREE.Color(0xc9a890),
    }),
    velvet: new THREE.MeshPhysicalMaterial({ color: 0x220a2e, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0x7a4c98), sheenRoughness: 0.45, bumpMap: fab, bumpScale: 0.6 }),
    shawl: new THREE.MeshPhysicalMaterial({ color: 0x07110b, roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color(0x2c4a38), sheenRoughness: 0.5, side: THREE.DoubleSide, bumpMap: fab, bumpScale: 0.8 }),
    lace: new THREE.MeshPhysicalMaterial({ color: 0x14101a, roughness: 0.8, sheen: 0.6, sheenColor: new THREE.Color(0x6a5a7a), side: THREE.DoubleSide }),
    hat: new THREE.MeshPhysicalMaterial({ color: 0x0c080f, roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color(0x4a3a5a), bumpMap: fab, bumpScale: 0.7, side: THREE.DoubleSide }),
    band: new THREE.MeshPhysicalMaterial({ color: 0x3e0a18, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xa04060) }),
    hairA: new THREE.MeshStandardMaterial({ color: 0x75716a, roughness: 0.95 }),
    hairB: new THREE.MeshStandardMaterial({ color: 0x45423c, roughness: 0.95 }),
    nail: new THREE.MeshPhysicalMaterial({ color: 0x1a120b, roughness: 0.25, clearcoat: 1 }),
    lips: new THREE.MeshStandardMaterial({ color: 0x3a1614, roughness: 0.55 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb8902e, metalness: 1, roughness: 0.35 }),
    eye: new THREE.MeshPhysicalMaterial({ map: eyeT.map, emissiveMap: eyeT.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.35 }),
    cornea: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.08, clearcoat: 0.6, depthWrite: false }),
  };

  const add = (geo, mat, parent = group, pos = [0, 0, 0], opts = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    if (opts.rot) m.rotation.set(...opts.rot);
    if (opts.scale) m.scale.set(...opts.scale);
    m.castShadow = opts.cast ?? true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // ─── body ───
  {
    const prof = [[0.0, 0], [0.2, 0], [0.2, 0.05], [0.18, 0.2], [0.155, 0.32], [0.145, 0.4], [0.14, 0.45], [0.125, 0.5], [0.09, 0.54], [0.04, 0.56], [0, 0.565]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(36), 96);
    const p = body.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x);
      const low = Math.max(0, (0.45 - y) / 0.45);
      const k = 1 + (Math.sin(a * 13 + Math.sin(y * 9) * 1.3) * 0.035 + Math.sin(a * 29) * 0.008) * low;
      p.setXYZ(i, x * k * 1.15, y, z * k * 0.8);
    }
    body.computeVertexNormals();
    add(body, M.velvet, group, [0, CASE_Y0, WZ]);

    // shawl
    const sprof = [[0.03, 0.605], [0.09, 0.575], [0.15, 0.505], [0.172, 0.43], [0.176, 0.385]].map(([x, y]) => new THREE.Vector2(x, y));
    const sg = new THREE.LatheGeometry(new THREE.SplineCurve(sprof).getPoints(20), 112);
    const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const a = Math.atan2(sp.getZ(i), sp.getX(i));
      const y = sp.getY(i);
      const k = 1 + Math.sin(a * 21 + y * 20) * 0.022 * (0.62 - y) * 4;
      sp.setX(i, sp.getX(i) * k * 1.13);
      sp.setZ(i, sp.getZ(i) * k * 0.83);
      sp.setY(i, y - Math.max(0, Math.sin(a)) * 0.05 * Math.max(0, 0.5 - y) * 6); // dips lower in front
    }
    sg.computeVertexNormals();
    add(sg, M.shawl, group, [0, CASE_Y0 - 0.03, WZ]);

    // fringe tassels
    const tassels = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const dip = Math.max(0, Math.sin(a)) * 0.05 * 0.5 * 6 * Math.max(0, 0.5 - 0.385);
      const x = Math.cos(a) * 0.176 * 1.13, z = Math.sin(a) * 0.176 * 0.83;
      const len = 0.03 + r() * 0.02;
      const t = new THREE.CylinderGeometry(0.0008, 0.001, len, 4);
      t.translate(x, CASE_Y0 - 0.03 + 0.385 - dip - len / 2, WZ + z);
      tassels.push(t);
    }
    add(mergeGeometries(tassels), M.shawl, group, [0, 0, 0], { cast: false });

    // amulet
    add(new THREE.TorusGeometry(0.018, 0.0035, 16, 48), M.brass, group, [0, CASE_Y0 + 0.47, WZ + 0.108]);
    add(new THREE.SphereGeometry(0.012, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x0b5a38, roughness: 0.05, clearcoat: 1, emissive: 0x052a18 }),
      group, [0, CASE_Y0 + 0.47, WZ + 0.111]);
    const chain = new THREE.TorusGeometry(0.075, 0.0018, 6, 64, Math.PI * 0.9);
    add(chain, M.brass, group, [0, CASE_Y0 + 0.545, WZ + 0.055], { rot: [0.55, 0, Math.PI * 1.05] });
  }

  // neck
  {
    const ng = new THREE.CylinderGeometry(0.024, 0.031, 0.075, 48, 12);
    const p = ng.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 1 + Math.sin(a * 2 + 1.57) * 0.08 * Math.max(0, Math.sin(a)) + Math.sin(p.getY(i) * 260) * 0.015; // tendons + creases
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
    }
    ng.computeVertexNormals();
    add(ng, M.skin, group, [0, CASE_Y0 + 0.6, WZ]);
  }

  // ─── head ───
  const head = new THREE.Group();
  head.position.set(0, CASE_Y0 + 0.668, WZ + 0.005);
  group.add(head);
  add(sculptHead(), M.skin, head);

  // hooked nose
  {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.014, 0.06), new THREE.Vector3(0, 0.0, 0.072), new THREE.Vector3(0, -0.015, 0.084),
      new THREE.Vector3(0, -0.026, 0.09), new THREE.Vector3(0, -0.033, 0.086), new THREE.Vector3(0, -0.035, 0.078),
    ]);
    const prof = (t) => 0.0042 + Math.sin(t * Math.PI) * 0.0022 + Math.exp(-(((t - 0.7) / 0.13) ** 2)) * 0.0022 - t * 0.0012;
    add(taperedTube(curve, prof, 40, 20), M.skin, head);
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.0045, 32, 24), M.skin, head, [s * 0.0062, -0.028, 0.077], { scale: [1, 0.8, 1.3] }); // nostril wings
    add(new THREE.SphereGeometry(0.0022, 20, 16), M.skin, head, [0.0045, -0.012, 0.081]); // wart
  }

  // eyes with heavy lids
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.0196, 0.0108, 0.0468);
    head.add(eg);
    const ball = add(new THREE.SphereGeometry(0.0098, 32, 24), M.eye, eg, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
    add(new THREE.SphereGeometry(0.0101, 48, 32), M.cornea, eg, [0, 0, 0], { cast: false });
    const upper = new THREE.SphereGeometry(0.0106, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.37);
    add(upper, M.skin, eg, [0, 0, 0], { rot: [0.3, 0, s * -0.15] });
    const lower = new THREE.SphereGeometry(0.0104, 64, 32, 0, Math.PI * 2, Math.PI * 0.67, Math.PI * 0.33);
    add(lower, M.skin, eg, [0, 0, 0], { rot: [-0.2, 0, 0] });
    eyes.push(ball);
  }

  // mouth: a thin sly grin
  {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.019, -0.033, 0.054), new THREE.Vector3(-0.009, -0.0395, 0.0625),
      new THREE.Vector3(0.004, -0.0405, 0.0635), new THREE.Vector3(0.019, -0.032, 0.055),
    ]);
    add(taperedTube(c, (t) => 0.0009 + Math.sin(t * Math.PI) * 0.0011, 40, 10), M.lips, head);
  }

  // eyebrows: wiry tufts
  {
    const brows = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const x = s * (0.008 + t * 0.03);
        const y = 0.028 + Math.sin(t * Math.PI) * 0.004 - (1 - t) * 0.004;
        const z = 0.061 - t * 0.012;
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, y, z),
          new THREE.Vector3(x + s * 0.006, y + 0.002 + r() * 0.002, z + 0.003),
          new THREE.Vector3(x + s * (0.01 + r() * 0.004), y + (r() - 0.3) * 0.005, z + 0.002),
        ]);
        brows.push(new THREE.TubeGeometry(c, 6, 0.0007 + r() * 0.0005, 4, false));
      }
    }
    add(mergeGeometries(brows), M.hairB, head, [0, 0, 0], { cast: false });
  }

  // long stringy hair
  {
    const strandsA = [], strandsB = [];
    for (let i = 0; i < 280; i++) {
      let a = (r() * 2 - 1) * Math.PI;
      if (Math.abs(a) < 1.3) a = Math.sign(a || 1) * (1.3 + r() * 0.5); // keep the face clear
      const sx = Math.sin(a), sz = Math.cos(a);
      const y0 = 0.025 + r() * 0.03;
      const R = 0.058;
      const len = 0.13 + r() * 0.1;
      const flare = 0.015 + r() * 0.03;
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const out = R + flare * t + 0.008 * Math.sin(t * 3);
        pts.push(new THREE.Vector3(
          sx * out + Math.sin(t * 9 + i) * 0.003,
          y0 - len * t + 0.01 * Math.sin(t * Math.PI),
          sz * out * 0.95 - 0.006 * t + Math.cos(t * 7 + i) * 0.003,
        ));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0005 + r() * 0.0006, 3, false);
      (r() < 0.6 ? strandsA : strandsB).push(geo);
    }
    add(mergeGeometries(strandsA), M.hairA, head, [0, 0, 0], { cast: false });
    add(mergeGeometries(strandsB), M.hairB, head, [0, 0, 0], { cast: false });
  }

  // crooked, crumpled hat
  {
    const hat = new THREE.Group();
    hat.position.set(0, 0.06, -0.004);
    hat.rotation.set(-0.14, 0, 0.07);
    head.add(hat);
    const bprof = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, rr = 0.062 + t * 0.105;
      bprof.push(new THREE.Vector2(rr, -((rr - 0.062) ** 2) * 2.2));
    }
    for (let i = 20; i >= 0; i--) {
      const t = i / 20, rr = 0.062 + t * 0.105;
      bprof.push(new THREE.Vector2(rr - 0.001, -((rr - 0.062) ** 2) * 2.2 - 0.004));
    }
    const brim = new THREE.LatheGeometry(bprof, 96);
    const bp = brim.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i), z = bp.getZ(i), d = Math.hypot(x, z), a = Math.atan2(z, x);
      bp.setY(i, bp.getY(i) + Math.sin(a * 3 + 0.8) * (d - 0.06) * 0.22 + Math.sin(a * 7) * (d - 0.06) * 0.06);
    }
    brim.computeVertexNormals();
    add(brim, M.hat, hat);
    const cone = new THREE.ConeGeometry(0.074, 0.27, 72, 40, true);
    const cp = cone.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const t = (cp.getY(i) + 0.135) / 0.27;
      const a = Math.atan2(cp.getZ(i), cp.getX(i));
      const crumple = 1 + Math.sin(t * 22 + a * 2) * 0.05 * t + Math.sin(a * 5 + t * 9) * 0.035;
      cp.setX(i, cp.getX(i) * crumple + t * t * t * 0.085);
      cp.setZ(i, cp.getZ(i) * crumple - t * t * 0.05);
      cp.setY(i, cp.getY(i) - t * t * t * 0.045 - Math.max(0, t - 0.55) * 0.03);
    }
    cone.computeVertexNormals();
    add(cone, M.hat, hat, [0, 0.133, 0]);
    add(new THREE.TorusGeometry(0.0735, 0.0075, 10, 64), M.band, hat, [0, 0.012, 0], { rot: [Math.PI / 2, 0, 0] });
    const buckle = new THREE.TorusGeometry(0.011, 0.0028, 8, 4);
    add(buckle, M.brass, hat, [0, 0.012, 0.078], { rot: [0, 0, Math.PI / 4], scale: [1, 1.3, 1] });
  }

  // ─── arms + hands ───
  const sleeveMat = M.velvet.clone();
  sleeveMat.side = THREE.DoubleSide;
  const SHOULDER = [new THREE.Vector3(-0.15, CASE_Y0 + 0.49, WZ + 0.01), new THREE.Vector3(0.15, CASE_Y0 + 0.49, WZ + 0.01)];
  const upperArms = [], foreArms = [], hands = [], elbows = [], cuffs = [];
  for (let s = 0; s < 2; s++) {
    add(new THREE.SphereGeometry(0.045, 48, 32), M.velvet, group, SHOULDER[s].toArray());
    upperArms.push(add(new THREE.CylinderGeometry(0.039, 0.043, 1, 24, 1, true), M.velvet));
    foreArms.push(add(new THREE.CylinderGeometry(0.044, 0.036, 1, 24, 1, true), sleeveMat)); // bell sleeve
    elbows.push(add(new THREE.SphereGeometry(0.039, 20, 14), M.velvet));
    const h = buildHand(M.skin, { scale: 0.56, side: s === 0 ? 1 : -1, lengthScale: 1.2, nailMat: M.nail, nailLength: 0.02, radial: 10, cast: false, knuckles: false });
    group.add(h);
    hands.push(h);
  }

  const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  function placeLimb(m, a, b) {
    _d.subVectors(b, a);
    const len = _d.length();
    m.position.copy(a).addScaledVector(_d, 0.5);
    m.quaternion.setFromUnitVectors(_up, _d.normalize());
    m.scale.set(1, len, 1);
  }
  const _elbow = new THREE.Vector3(), _wrist = new THREE.Vector3(), _hand = new THREE.Vector3(), _q = new THREE.Vector3();

  function update(t, act) {
    head.rotation.y = Math.sin(t * 0.45) * 0.22 * (1 - act) + Math.sin(t * 4.2) * 0.45 * act;
    head.rotation.z = Math.sin(t * 0.3) * 0.04 + Math.sin(t * 6) * 0.05 * act;
    head.rotation.x = 0.12 + Math.sin(t * 0.7) * 0.03 + act * 0.1;
    group.position.y = Math.sin(t * 1.1) * 0.0025;
    M.eye.emissiveIntensity = act * 3.5 + (Math.sin(t * 0.8) > 0.97 ? 0.4 : 0.05);

    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1;
      const speed = 1.2 + act * 5;
      const ph = t * speed + s * Math.PI;
      const rad = 0.012 + act * 0.03;
      _hand.set(
        BALL.x + side * (0.088 - act * 0.02) + Math.cos(ph) * rad,
        BALL.y + 0.062 + Math.sin(ph * 0.5) * 0.006 + Math.sin(ph) * rad * 0.6,
        BALL.z - 0.012 + Math.sin(ph) * rad,
      );
      _elbow.set(side * 0.205, CASE_Y0 + 0.355 + act * 0.02, WZ + 0.07);
      _wrist.copy(_hand).add(_q.set(side * 0.03, 0.003, -0.035));
      placeLimb(upperArms[s], SHOULDER[s], _elbow);
      placeLimb(foreArms[s], _elbow, _wrist);
      elbows[s].position.copy(_elbow);
      const h = hands[s];
      h.position.copy(_hand).add(_q.set(side * 0.022, 0.002, -0.025));
      h.lookAt(BALL.x + side * 0.012, BALL.y + 0.015, BALL.z + 0.02);
      h.setPose(0.42 + act * 0.1, { t: t * (1 + act * 4), wiggle: 0.12 + act * 0.25, spread: 0.6 + act, thumbCurl: 0.25 });
    }
  }

  // batch the parts that don't move relative to each other
  for (const a of [...upperArms, ...foreArms, ...elbows]) a.userData.dynamic = true;
  mergeStatic(head);
  mergeStatic(group);
  head.traverse((o) => { if (o.isGroup && o !== head) mergeStatic(o); });

  return { group, head, update, materials: M };
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * A jointed hand. Local frame: wrist at the origin, fingers point +z, palm faces -y.
 * side = 1 is a right hand (thumb toward +x), side = -1 mirrors it into a left hand.
 * Returns a Group with setPose(curl, { t, wiggle, spread, thumb }).
 */
export function buildHand(mat, { scale = 1, side = 1, lengthScale = 1, nailMat = null, nailLength = 0.012, radial = 20, cast = true, knuckles = true } = {}) {
  const hand = new THREE.Group();
  hand.scale.set(side * scale, scale, scale);

  const add = (geo, m, parent, pos = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...pos);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // palm + back of hand
  const palm = new RoundedBoxGeometry(0.074, 0.024, 0.088, 6, 0.0115);
  const pp = palm.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const z = pp.getZ(i);
    // taper toward the wrist, slight arch across the back
    const k = 1 - Math.max(0, -z) * 2.2;
    pp.setX(i, pp.getX(i) * k);
    pp.setY(i, pp.getY(i) + Math.cos(pp.getX(i) * 30) * 0.003 * (pp.getY(i) > 0 ? 1 : 0.3));
  }
  palm.computeVertexNormals();
  add(palm, mat, hand, [0, 0, 0.046]);
  // wrist
  const wrist = new THREE.CapsuleGeometry(0.021, 0.04, 8, radial);
  wrist.rotateX(Math.PI / 2);
  wrist.scale(1.25, 0.8, 1);
  add(wrist, mat, hand, [0, 0, -0.008]);
  // thenar pad (thumb muscle)
  add(new THREE.SphereGeometry(0.018, radial, 14), mat, hand, [0.022, -0.006, 0.026]).scale.set(1, 0.7, 1.4);

  const fingerDefs = [
    // x, z, segment lengths, radius
    { x: 0.025, z: 0.088, len: [0.042, 0.026, 0.02], r: 0.0088 },   // index
    { x: 0.0085, z: 0.093, len: [0.046, 0.029, 0.021], r: 0.009 },  // middle
    { x: -0.0085, z: 0.09, len: [0.043, 0.027, 0.02], r: 0.0086 },  // ring
    { x: -0.025, z: 0.081, len: [0.034, 0.021, 0.018], r: 0.0075 }, // pinky
  ];
  const chains = [];
  const segGeoCache = new Map();
  const segGeo = (r, len) => {
    const key = `${r.toFixed(5)}_${len.toFixed(5)}`;
    if (!segGeoCache.has(key)) {
      const g = new THREE.CapsuleGeometry(r, Math.max(0.001, len - r * 0.6), 8, radial);
      g.rotateX(Math.PI / 2);
      g.translate(0, 0, len / 2);
      segGeoCache.set(key, g);
    }
    return segGeoCache.get(key);
  };

  const buildChain = (parent, base, lens, r, splay) => {
    const joints = [];
    let p = parent;
    lens.forEach((l0, k) => {
      const l = l0 * lengthScale;
      const j = new THREE.Group();
      if (k === 0) { j.position.set(...base); j.rotation.y = splay; }
      else j.position.set(0, 0, lens[k - 1] * lengthScale);
      p.add(j);
      const rr = r * (1 - k * 0.12);
      add(segGeo(rr, l), mat, j);
      if (knuckles && k < lens.length - 1) add(new THREE.SphereGeometry(rr * 1.08, radial, 12), mat, j, [0, 0.0005, l]); // knuckle
      if (k === lens.length - 1 && nailMat) {
        const nail = new THREE.ConeGeometry(rr * 0.85, nailLength, 12);
        nail.rotateX(Math.PI / 2);
        nail.scale(1, 0.45, 1);
        const n = add(nail, nailMat, j, [0, rr * 0.35, l + nailLength * 0.35]);
        n.rotation.x = 0.25;
      }
      joints.push(j);
      p = j;
    });
    return joints;
  };

  fingerDefs.forEach((f, i) => {
    if (knuckles) add(new THREE.SphereGeometry(f.r * 1.15, radial, 12), mat, hand, [f.x, 0.004, f.z - 0.004]); // big knuckle
    chains.push(buildChain(hand, [f.x, 0, f.z], f.len, f.r, (1.5 - i) * 0.06));
  });

  // thumb
  const thumbBase = new THREE.Group();
  thumbBase.position.set(0.03, -0.004, 0.022);
  thumbBase.rotation.set(0, 0.75, -0.55);
  hand.add(thumbBase);
  const thumb = buildChain(thumbBase, [0, 0, 0], [0.032, 0.028, 0.022], 0.0105, 0);

  hand.userData.chains = chains;
  hand.userData.thumb = thumb;

  hand.setPose = (curl = 0.3, { t = 0, wiggle = 0, spread = 0, thumbCurl = curl } = {}) => {
    chains.forEach((joints, i) => {
      joints.forEach((j, k) => {
        const w = Math.sin(t * 6 + i * 0.9 + k * 0.6) * wiggle;
        j.rotation.x = (curl + w) * [1.05, 1.45, 1.0][k];
        if (k === 0) j.rotation.y = (1.5 - i) * (0.06 + spread * 0.12);
      });
    });
    thumb.forEach((j, k) => { j.rotation.x = thumbCurl * [0.4, 0.7, 0.6][k]; });
    thumbBase.rotation.y = 0.75 - thumbCurl * 0.35;
  };
  hand.setPose(0.3);
  return hand;
}

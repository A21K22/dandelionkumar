import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Merge the non-moving meshes directly under `parent` that share a material into one mesh each.
 * Hundreds of tiny pieces (bolts, bulbs, stars, trim) become a handful of draw calls.
 * Skips anything marked userData.dynamic, transparent, multi-material, or with children.
 */
export function mergeStatic(parent) {
  const groups = new Map();
  for (const o of parent.children) {
    if (!o.isMesh || o.isInstancedMesh || o.userData.dynamic || o.children.length) continue;
    if (Array.isArray(o.material) || o.material.transparent || !o.visible) continue;
    const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}|${o.renderOrder}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  }
  let removed = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map((o) => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.morphAttributes = {};
      o.updateMatrix();
      g.applyMatrix4(o.matrix);
      return g;
    });
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const m = new THREE.Mesh(merged, list[0].material);
    m.castShadow = list[0].castShadow;
    m.receiveShadow = list[0].receiveShadow;
    m.renderOrder = list[0].renderOrder;
    parent.add(m);
    list.forEach((o) => parent.remove(o));
    removed += list.length - 1;
  }
  return removed;
}

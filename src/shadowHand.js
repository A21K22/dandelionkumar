import * as THREE from 'three';
import { buildHand } from './hand.js';

const NOISE = /* glsl */ `
  float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float vnoise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }`;

/** A smoky silhouette: opaque core that dissolves into wisps at the edges. */
function smokyMaterial(uniforms, fadeAlongV = 0, rim = 0.02) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uFade: { value: fadeAlongV }, uRim: { value: rim } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 w = modelMatrix * vec4(position,1.0);
        vW = w.xyz;
        vec4 mv = viewMatrix * w;
        vV = -mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uOpacity; uniform float uFade; uniform float uRim;
      varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec2 vUv;
      ${NOISE}
      void main(){
        float fres = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float n = vnoise(vW*55.0 + vec3(0.0, -uTime*1.4, uTime*0.5));
        n = 0.6*n + 0.4*vnoise(vW*130.0 + vec3(uTime, 0.0, 0.0));
        float a = 1.0 - smoothstep(0.45, 1.0, fres + (n-0.5)*0.6);
        a *= mix(1.0, 1.0 - smoothstep(0.0, 0.85, vUv.y + (n-0.5)*0.5), uFade);
        a *= uOpacity;
        vec3 col = mix(vec3(0.002,0.001,0.003), vec3(0.75,0.72,0.95) * uRim, pow(fres,1.6));
        gl_FragColor = vec4(col, a);
      }`,
  });
}

export function createShadowHand(scene, camera) {
  const uniforms = { uTime: { value: 0 }, uOpacity: { value: 0 } };
  const mat = smokyMaterial(uniforms, 0, 0.11);
  const fadeMat = smokyMaterial(uniforms, 1, 0.025);
  const foreMat = smokyMaterial(uniforms, 0.45, 0.05);

  const hand = buildHand(mat, { scale: 1.02, side: 1, lengthScale: 1.18, radial: 16 });
  scene.add(hand);
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.027, 1, 28, 1, true), foreMat);
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.042, 1, 28, 1, true), fadeMat);
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), fadeMat);
  for (const m of [fore, upper, elbow]) { m.castShadow = true; scene.add(m); }
  hand.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  // smoke particles
  const MAX = 600;
  const pos = new Float32Array(MAX * 3), life = new Float32Array(MAX).fill(-1), size = new Float32Array(MAX);
  const vel = new Float32Array(MAX * 3), dur = new Float32Array(MAX);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const pMat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 800 }, uOpacity: uniforms.uOpacity },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aLife; attribute float aSize; varying float vA; uniform float uScale;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = aLife < 0.0 ? 0.0 : aSize * (0.6 + aLife) * uScale / -mv.z;
        vA = aLife < 0.0 ? 0.0 : sin(aLife*3.14159) * 0.75;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vA * uOpacity;
        gl_FragColor = vec4(0.012, 0.006, 0.018, a);
      }`,
  });
  const points = new THREE.Points(geo, pMat);
  points.frustumCulled = false;
  scene.add(points);
  let next = 0;
  function emit(p, spread, speed) {
    const i = next; next = (next + 1) % MAX;
    pos[i * 3] = p.x + (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = p.y + (Math.random() - 0.5) * spread;
    pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * spread;
    vel[i * 3] = (Math.random() - 0.5) * 0.04;
    vel[i * 3 + 1] = 0.03 + Math.random() * 0.06 * speed;
    vel[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
    life[i] = 0;
    dur[i] = 1.1 + Math.random() * 1.2;
    size[i] = 0.03 + Math.random() * 0.06;
  }

  // ─── motion ───
  const S = { mode: 'hidden', opacity: 0, curl: 0.2, arrivedT: 0, card: null, cardOffset: new THREE.Vector3(), cardQ: new THREE.Quaternion(), onDone: null, modeT: 0 };
  const dummy = new THREE.Object3D();
  const faceQ = new THREE.Quaternion();
  const faceRot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const wristT = new THREE.Vector3(), aimT = new THREE.Vector3(), tmp = new THREE.Vector3();
  const shoulder = new THREE.Vector3(), elbowP = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  function placeLimb(m, a, b) {
    _d.subVectors(b, a);
    const len = _d.length();
    m.position.copy(a).addScaledVector(_d, 0.5);
    m.quaternion.setFromUnitVectors(_up, _d.normalize());
    m.scale.set(1, len, 1);
  }

  hand.position.set(1.2, 0.3, 2.5);

  function setMode(mode, opts = {}) {
    S.mode = mode; S.modeT = 0; S.arrivedT = 0;
    if (opts.onDone) S.onDone = opts.onDone;
  }

  function update(dt, t, { knob, cardMesh }) {
    uniforms.uTime.value = t;
    S.modeT += dt;
    // shoulder: just behind and below the viewer, as if it's your own arm
    shoulder.set(0.5, -0.6, -0.15);
    camera.localToWorld(shoulder);

    let rate = 7, targetOpacity = 1, curl = 0.3;
    if (S.mode === 'hidden') {
      wristT.copy(shoulder).add(tmp.set(-0.1, 0.25, -0.5));
      aimT.copy(wristT).add(tmp.set(-0.3, 0.1, -1));
      targetOpacity = 0; rate = 4; curl = 0.2;
    } else if (S.mode === 'grip') {
      knob.getWorldPosition(tmp);
      wristT.copy(tmp).add(new THREE.Vector3(0.018, 0.062, 0.07));
      aimT.copy(tmp).add(new THREE.Vector3(0.0, 0.03, -0.14));
      const close = hand.position.distanceTo(wristT) < 0.05;
      rate = close ? 22 : 8;
      curl = close ? 1.0 : 0.25;
    } else if (S.mode === 'reach') {
      cardMesh.localToWorld(tmp.set(0, 0, 0.075));
      wristT.copy(tmp).add(new THREE.Vector3(0.025, 0.07, 0.12));
      aimT.copy(tmp).add(new THREE.Vector3(0, -0.02, -0.02));
      const d = hand.position.distanceTo(wristT);
      rate = 7;
      curl = d < 0.02 ? 0.72 : 0.28;
      if (d < 0.02) {
        S.arrivedT += dt;
        if (S.arrivedT > 0.25 && !S.card) {
          // pinch the card and keep it fixed relative to the hand
          S.card = cardMesh;
          S.cardOffset.copy(cardMesh.position);
          hand.worldToLocal(S.cardOffset);
          S.cardQ.copy(hand.quaternion).invert().multiply(cardMesh.quaternion);
          setMode('carry');
        }
      }
    } else if (S.mode === 'carry') {
      wristT.set(0.07, -0.16, -0.42); camera.localToWorld(wristT);
      aimT.set(-0.05, 0.1, -1.2); camera.localToWorld(aimT);
      rate = 4; curl = 0.72;
      if (S.modeT > 0.85 && S.onDone) { const f = S.onDone; S.onDone = null; f(); }
    }

    const k = 1 - Math.exp(-rate * dt);
    hand.position.lerp(wristT, k);
    dummy.position.copy(hand.position);
    dummy.lookAt(aimT);
    hand.quaternion.slerp(dummy.quaternion, k);
    S.curl += (curl - S.curl) * Math.min(1, dt * 10);
    hand.setPose(S.curl, { t, wiggle: S.mode === 'hidden' ? 0 : 0.03, spread: 0.2 });
    S.opacity += (targetOpacity - S.opacity) * Math.min(1, dt * (targetOpacity > S.opacity ? 3 : 2));
    uniforms.uOpacity.value = S.opacity;
    const vis = S.opacity > 0.01;
    hand.visible = fore.visible = upper.visible = elbow.visible = vis;

    if (S.card) {
      S.card.position.copy(S.cardOffset);
      hand.localToWorld(S.card.position);
      S.card.quaternion.copy(hand.quaternion).multiply(S.cardQ);
      if (S.mode === 'carry') {
        // raise the card up in front of your eyes, turned to face you
        const k2 = Math.min(1, S.modeT / 0.7);
        const e = k2 * k2 * (3 - 2 * k2);
        tmp.set(0, -0.02, -0.33); camera.localToWorld(tmp);
        S.card.position.lerp(tmp, e);
        faceQ.copy(camera.quaternion).multiply(faceRot);
        S.card.quaternion.slerp(faceQ, e);
      }
    }

    // arm: wrist → elbow (sagging) → shoulder
    elbowP.lerpVectors(hand.position, shoulder, 0.42).add(tmp.set(0.06, -0.13, 0));
    tmp.set(0, 0, -0.02).applyQuaternion(hand.quaternion).add(hand.position);
    placeLimb(fore, tmp, elbowP);
    placeLimb(upper, elbowP, shoulder);
    elbow.position.copy(elbowP);

    // smoke
    if (vis) {
      for (let i = 0; i < 3; i++) {
        tmp.lerpVectors(hand.position, shoulder, Math.random() * 0.7);
        emit(tmp, 0.07, 1);
      }
      emit(hand.position, 0.08, 0.5);
    }
    for (let i = 0; i < MAX; i++) {
      if (life[i] < 0) continue;
      life[i] += dt / dur[i];
      if (life[i] >= 1) { life[i] = -1; continue; }
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aLife.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
  }

  function releaseCard() { S.card = null; }
  function setViewport(h, fov) { pMat.uniforms.uScale.value = (h * 0.5) / Math.tan(THREE.MathUtils.degToRad(fov / 2)); }

  return { hand, setMode, update, releaseCard, setViewport, get mode() { return S.mode; } };
}

// The Explore page: the card's purple emblem swells to fill the screen as a slowly billowing velvet cloth,
// and the icon rises to the top. Each card's explanation will live on this page.
import { iconHTML } from './icons.js';

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime;
float h(vec2 p){
  float t = uTime;
  float v = sin(p.x*2.6 + sin(p.y*1.2 + t*0.32)*1.5 + t*0.45) * 0.5;
  v += sin(p.x*4.7 - p.y*1.5 + t*0.55 + sin(p.x*0.6 + t*0.18)*2.0) * 0.22;
  v += sin(p.y*1.9 + p.x*0.7 - t*0.38) * 0.32;
  v += sin(p.x*9.0 + p.y*0.6 + sin(p.y*2.0 + t*0.3)*1.2) * 0.05;
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.y * 1.7;
  vec2 e = vec2(0.003, 0.0);
  float dx = (h(uv+e.xy) - h(uv-e.xy)) / (2.0*e.x);
  float dy = (h(uv+e.yx) - h(uv-e.yx)) / (2.0*e.x);
  vec3 n = normalize(vec3(-dx*0.42, -dy*0.42, 1.0));
  vec3 L = normalize(vec3(-0.75, 0.55, 0.42));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float sheen = pow(1.0 - n.z, 1.6);
  vec3 deep = vec3(0.07, 0.012, 0.13);
  vec3 mid  = vec3(0.30, 0.07, 0.48);
  vec3 col = mix(deep, mid, pow(diff, 1.4));
  col += pow(diff, 8.0) * vec3(0.18, 0.1, 0.22);
  col += sheen * vec3(0.55, 0.32, 0.78) * 0.9;
  vec2 q = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - dot(q, q) * 1.3;
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

let gl, prog, uRes, uTime, raf = 0, t0 = 0;
const $ = (id) => document.getElementById(id);

function initGL(canvas) {
  gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return false;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  uRes = gl.getUniformLocation(prog, 'uRes');
  uTime = gl.getUniformLocation(prog, 'uTime');
  return true;
}

function resize(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
}

function loop() {
  if (gl) {
    gl.uniform2f(uRes, gl.canvas.width, gl.canvas.height);
    gl.uniform1f(uTime, (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  raf = requestAnimationFrame(loop);
}

let from = null; // where the emblem was on the card, to zoom back into
let busy = false;

export function openExplore(card, emblemEl) {
  if (busy) return;
  busy = true;
  const layer = $('explore');
  const canvas = $('cloth');
  if (!gl) { initGL(canvas); t0 = performance.now(); }
  resize(canvas);
  $('exploreIcon').innerHTML = iconHTML(card.glyph);
  layer.hidden = false;
  cancelAnimationFrame(raf);
  loop();

  const r = emblemEl.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const R0 = r.width / 2;
  const R1 = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 20;
  from = { cx, cy, R0, iconSize: r.width * 0.5 };

  const dur = 1000, ease = 'cubic-bezier(.6,.0,.2,1)';
  layer.animate([
    { clipPath: `circle(${R0}px at ${cx}px ${cy}px)` },
    { clipPath: `circle(${R1}px at ${cx}px ${cy}px)` },
  ], { duration: dur, easing: ease, fill: 'forwards' });

  // icon: from the emblem's center up to the top of the page
  const icon = $('exploreIcon');
  const ir = icon.getBoundingClientRect();
  const icx = ir.left + ir.width / 2, icy = ir.top + ir.height / 2;
  const s0 = from.iconSize / ir.width;
  icon.animate([
    { transform: `translate(${cx - icx}px, ${cy - icy}px) scale(${s0})` },
    { transform: 'translate(0, 0) scale(1)' },
  ], { duration: dur + 150, easing: ease, fill: 'forwards' });
  $('exploreBack').animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: dur + 400, fill: 'forwards' });
  setTimeout(() => { busy = false; }, dur + 150);
}

export function closeExplore() {
  if (busy || $('explore').hidden) return;
  busy = true;
  const layer = $('explore');
  const icon = $('exploreIcon');
  const { cx, cy, R0, iconSize } = from;
  const R1 = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 20;
  const dur = 850, ease = 'cubic-bezier(.6,.0,.3,1)';
  layer.getAnimations().forEach((a) => a.cancel());
  icon.getAnimations().forEach((a) => a.cancel());
  $('exploreBack').getAnimations().forEach((a) => a.cancel());
  const ir = icon.getBoundingClientRect();
  const icx = ir.left + ir.width / 2, icy = ir.top + ir.height / 2;
  $('exploreBack').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  icon.animate([
    { transform: 'translate(0, 0) scale(1)' },
    { transform: `translate(${cx - icx}px, ${cy - icy}px) scale(${iconSize / ir.width})` },
  ], { duration: dur, easing: ease, fill: 'forwards' });
  layer.animate([
    { clipPath: `circle(${R1}px at ${cx}px ${cy}px)` },
    { clipPath: `circle(${R0}px at ${cx}px ${cy}px)` },
  ], { duration: dur, easing: ease, fill: 'forwards' }).onfinish = () => {
    layer.hidden = true;
    cancelAnimationFrame(raf);
    layer.getAnimations().forEach((a) => a.cancel());
    icon.getAnimations().forEach((a) => a.cancel());
    busy = false;
  };
}

export function initExplore() {
  $('exploreBack').addEventListener('click', closeExplore);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeExplore(); });
  window.addEventListener('resize', () => { if (!$('explore').hidden) resize($('cloth')); });
}

export const isExploreOpen = () => !$('explore').hidden;

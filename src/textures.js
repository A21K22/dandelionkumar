import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

// cheap deterministic noise
function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function tex(c, { repeat, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/** Polished mahogany with flowing grain. */
export function woodTexture(base = [92, 40, 18], seed = 7) {
  const [c, g] = canvas(1024, 1024);
  const r = rand(seed);
  g.fillStyle = `rgb(${base})`;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const y0 = r() * 1024;
    const amp = 6 + r() * 22;
    const freq = 0.004 + r() * 0.01;
    const phase = r() * 10;
    const dark = r() < 0.6;
    const a = 0.05 + r() * 0.12;
    g.strokeStyle = dark ? `rgba(30,10,3,${a})` : `rgba(170,90,45,${a * 0.7})`;
    g.lineWidth = 1 + r() * 3.5;
    g.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1 + phase) * amp * 0.25;
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }
  // pores
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(20,6,2,${r() * 0.18})`;
    g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 1);
  }
  return tex(c);
}

/** Dark floorboards. */
export function floorTexture() {
  const [c, g] = canvas(1024, 1024);
  const r = rand(3);
  const plank = 128;
  for (let i = 0; i < 1024 / plank; i++) {
    const l = 28 + r() * 16;
    g.fillStyle = `rgb(${l + 14},${l * 0.62},${l * 0.35})`;
    g.fillRect(0, i * plank, 1024, plank);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`;
      g.lineWidth = 1 + r() * 2;
      const y = i * plank + r() * plank;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + k) * 3);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.75)';
    g.fillRect(0, i * plank, 1024, 3);
    const seam = r() * 1024;
    g.fillRect(seam, i * plank, 3, plank);
  }
  return tex(c, { repeat: [5, 5] });
}

/** Faded damask wallpaper. */
export function wallTexture() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#2a1012';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(190,140,60,0.10)';
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      const ox = (y / 128) % 2 ? 64 : 0;
      g.save();
      g.translate(x + ox + 64, y + 64);
      for (let k = 0; k < 4; k++) {
        g.rotate(Math.PI / 2);
        g.beginPath();
        g.ellipse(0, -26, 10, 26, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  g.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 2, 512);
  return tex(c, { repeat: [8, 4] });
}

/** Marquee sign. */
export function marqueeTexture() {
  const [c, g] = canvas(1024, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#4a0b10');
  grd.addColorStop(1, '#22040a');
  g.fillStyle = grd;
  g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#d9a84a';
  g.lineWidth = 6;
  g.strokeRect(18, 18, 988, 220);
  g.lineWidth = 2;
  g.strokeRect(32, 32, 960, 192);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 96px Cinzel, Georgia, serif';
  const tg = g.createLinearGradient(0, 70, 0, 170);
  tg.addColorStop(0, '#fff2b8');
  tg.addColorStop(0.5, '#e8b54c');
  tg.addColorStop(1, '#9c6a1c');
  g.fillStyle = tg;
  g.shadowColor = 'rgba(255,190,80,0.6)';
  g.shadowBlur = 18;
  g.fillText('THE TAROT WITCH', 512, 118);
  g.shadowBlur = 0;
  g.font = 'italic 34px "IM Fell English", Georgia, serif';
  g.fillStyle = '#e6c27a';
  g.fillText('~ She Sees All · She Tells All ~', 512, 196);
  return tex(c);
}

/** Instruction plate. */
export function plateTexture() {
  const [c, g] = canvas(1024, 160);
  g.fillStyle = '#1a0c06';
  g.fillRect(0, 0, 1024, 160);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#e9c77c';
  g.font = '600 52px Cinzel, Georgia, serif';
  g.fillText('PULL THE LEVER', 512, 58);
  g.font = 'italic 40px "IM Fell English", Georgia, serif';
  g.fillText('& Receive Your Fortune', 512, 116);
  return tex(c);
}

/** Fortune dial face with numerals I–XIII. */
export const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
export function dialTexture() {
  const [c, g] = canvas(512, 512);
  const cx = 256;
  const grd = g.createRadialGradient(cx, cx, 20, cx, cx, 250);
  grd.addColorStop(0, '#f6e7c1');
  grd.addColorStop(1, '#c9ad73');
  g.fillStyle = grd;
  g.beginPath(); g.arc(cx, cx, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5a3412'; g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cx, 236, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2;
  g.beginPath(); g.arc(cx, cx, 170, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#3b1d08';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 34px Cinzel, Georgia, serif';
  NUMERALS.forEach((n, i) => {
    const a = (i / 13) * Math.PI * 2 - Math.PI / 2;
    g.save();
    g.translate(cx + Math.cos(a) * 203, cx + Math.sin(a) * 203);
    g.rotate(a + Math.PI / 2);
    g.fillText(n, 0, 0);
    g.restore();
    const b = a + Math.PI / 13;
    g.beginPath();
    g.moveTo(cx + Math.cos(b) * 172, cx + Math.sin(b) * 172);
    g.lineTo(cx + Math.cos(b) * 234, cx + Math.sin(b) * 234);
    g.stroke();
  });
  g.font = 'italic 30px "IM Fell English", Georgia, serif';
  g.fillText('Fate', cx, cx + 70);
  return tex(c);
}

/** Back of a tarot card. */
export function cardBackTexture() {
  const [c, g] = canvas(256, 420);
  g.fillStyle = '#2b0f3a';
  g.fillRect(0, 0, 256, 420);
  g.strokeStyle = '#d6a64a'; g.lineWidth = 6;
  g.strokeRect(10, 10, 236, 400);
  g.lineWidth = 2;
  g.strokeRect(22, 22, 212, 376);
  g.fillStyle = '#d6a64a';
  g.font = '120px Georgia, serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('☾', 128, 210);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.arc(128 + Math.cos(a) * 85, 210 + Math.sin(a) * 85, 4, 0, Math.PI * 2); g.fill();
  }
  return tex(c);
}

/** Subtle roughness noise for brass. */
export function scratchTexture() {
  const [c, g] = canvas(256, 256);
  const r = rand(11);
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.15})`;
    g.beginPath();
    const x = r() * 256, y = r() * 256, l = 5 + r() * 30, a = r() * Math.PI;
    g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return tex(c, { repeat: [2, 2], srgb: false });
}

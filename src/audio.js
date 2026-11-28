// Every sound is synthesized live with the Web Audio API, so there are no audio files.
let ctx = null, master = null, verb = null, buzzGain = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    // generated reverb for a damp, empty room
    const len = ctx.sampleRate * 3;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    verb = ctx.createConvolver();
    verb.buffer = ir;
    const vg = ctx.createGain(); vg.gain.value = 0.55;
    verb.connect(vg).connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noiseBuffer(seconds) {
  const b = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * seconds), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
const out = (node, wet = 0) => {
  node.connect(master);
  if (wet > 0) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g).connect(verb); }
};

export const sfx = {
  setEnabled(v) {
    enabled = v;
    if (master) master.gain.setTargetAtTime(v ? 0.55 : 0, ctx.currentTime, 0.05);
  },
  get enabled() { return enabled; },
  unlock() { ensure(); },

  /** Fluorescent hum, always running; level follows the light. */
  startAmbient() {
    if (!ensure() || buzzGain) return;
    const t = ctx.currentTime;
    buzzGain = ctx.createGain();
    buzzGain.gain.value = 0;
    const hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 120;
    const hum2 = ctx.createOscillator(); hum2.type = 'square'; hum2.frequency.value = 240;
    const h2g = ctx.createGain(); h2g.gain.value = 0.25;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    const hiss = ctx.createBufferSource(); hiss.buffer = noiseBuffer(2); hiss.loop = true;
    const hissG = ctx.createGain(); hissG.gain.value = 0.15;
    const hissF = ctx.createBiquadFilter(); hissF.type = 'highpass'; hissF.frequency.value = 5000;
    hum.connect(bp); hum2.connect(h2g).connect(bp);
    hiss.connect(hissF).connect(hissG).connect(lp);
    bp.connect(lp).connect(buzzGain);
    const bg = ctx.createGain(); bg.gain.value = 0.05;
    buzzGain.connect(bg); out(bg, 0.2);
    hum.start(t); hum2.start(t); hiss.start(t);
  },

  /** 0..1 */
  setBuzz(level) {
    if (!buzzGain) return;
    buzzGain.gain.setTargetAtTime(level, ctx.currentTime, 0.015);
  },

  onDrip: null,
  drip() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f0 = 900 + Math.random() * 700;
    o.type = 'sine';
    o.frequency.setValueAtTime(f0 * 0.5, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.7, t + 0.04);
    o.frequency.exponentialRampToValueAtTime(f0, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); out(g, 1.1);
    o.start(t); o.stop(t + 0.15);
    if (this.onDrip) this.onDrip();
  },

  zap(strength = 1) {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(0.12);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18 * strength, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    src.connect(f).connect(g); out(g, 0.3);
    src.start(t);
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 120;
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.08 * strength, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(og); out(og, 0.2);
    o.start(t); o.stop(t + 0.1);
  },

  clink() {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    [2350, 3610, 5230, 6990].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09 / (i + 1), t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 - i * 0.08);
      o.connect(g); out(g, 0.5);
      o.start(t); o.stop(t + 0.6);
    });
    // rattle down the chute
    for (let k = 0; k < 7; k++) {
      const s = t + 0.18 + k * (0.07 + k * 0.012);
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 1800 - k * 120;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.05 * (1 - k / 8), s + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.05);
      o.connect(g); out(g, 0.4);
      o.start(s); o.stop(s + 0.06);
    }
  },

  tick() {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(1800, t);
    o.frequency.exponentialRampToValueAtTime(600, t + 0.03);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(g); out(g, 0.15);
    o.start(t); o.stop(t + 0.05);
  },

  clunk() {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(0.4);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.setValueAtTime(1.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    src.connect(f).connect(g); out(g, 0.6);
    src.start(t);
    const o = ctx.createOscillator(); const og = ctx.createGain();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.3);
    og.gain.setValueAtTime(0.7, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(og); out(og, 0.4);
    o.start(t); o.stop(t + 0.4);
  },

  whir(duration = 2.4) {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(55, t);
    o.frequency.linearRampToValueAtTime(90, t + duration * 0.5);
    o.frequency.linearRampToValueAtTime(50, t + duration);
    const lfo = ctx.createOscillator(); const lg = ctx.createGain();
    lfo.frequency.value = 13; lg.gain.value = 8;
    lfo.connect(lg).connect(o.frequency);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1, t + 0.2);
    g.gain.setValueAtTime(0.1, t + duration - 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(f).connect(g); out(g, 0.3);
    o.start(t); lfo.start(t); o.stop(t + duration); lfo.stop(t + duration);
  },

  chime() {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    [660, 990, 1320, 1977].forEach((freq, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      const s = t + i * 0.11;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.12 / (i + 1), s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 1.8);
      o.connect(g); out(g, 0.8);
      o.start(s); o.stop(s + 1.9);
    });
  },

  slide() {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(0.6);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    src.connect(f).connect(g); out(g, 0.3);
    src.start(t);
  },
};

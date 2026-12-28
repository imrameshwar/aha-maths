// Every sound is made here, in the browser, from noise and a few tones. Off until asked for.
//   play.thud()   play.hoof({ pitch: 1.1 })   const h = hum('engine'); h.set(0.6); h.stop();
// pitch: 1 = as written. vol: 1 = as written. Sounds go through one small room, so they belong to one place.
import { get, set } from './core.js';

let ctx, out, room, hiss;
const live = new Set();
export const soundOn = () => get('sound', false);
export function setSound(on) { set('sound', on); if (on) { wake(); play.lamp(); } else live.forEach(h => h.stop()); }

function build(c) {
  ctx = c;
  const n = c.sampleRate;
  hiss = c.createBuffer(1, n, n);                       // one second of noise, used by everything
  const d = hiss.getChannelData(0); let r = 7;
  for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; d[i] = r / 1073741823 - 1; }
  const ir = c.createBuffer(1, Math.round(n * 0.45), n), w = ir.getChannelData(0); let low = 0;
  for (let i = 0; i < w.length; i++) { low += (d[(i * 3) % n] - low) * 0.3; w[i] = low * (1 - i / w.length) ** 3; }
  const conv = c.createConvolver(); conv.buffer = ir;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
  out = c.createGain(); out.gain.value = 2.2;
  room = c.createGain(); room.gain.value = 0.3;
  out.connect(comp); out.connect(room).connect(conv).connect(comp); comp.connect(c.destination);
}
function wake() {
  try {
    if (!ctx) build(new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  } catch { return false; }                             // no sound on this device
}

// up quickly, then ring away like a struck thing
function shape(g, t, ms, attack, vol) {
  g.setValueAtTime(0, t); g.linearRampToValueAtTime(vol, t + attack / 1000); g.setTargetAtTime(0, t + attack / 1000, ms / 4200);
}
// a shaped tone; f may be a list: the pitch glides through it
function tone(f, ms, { type = 'sine', vol = 0.2, at = 0, attack = 3 } = {}) {
  const t = ctx.currentTime + at / 1000, end = t + ms / 1000, o = ctx.createOscillator(), g = ctx.createGain(), list = [f].flat();
  o.type = type; o.frequency.setValueAtTime(list[0], t);
  list.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(x, t + ms / 1000 * (i + 1) / (list.length - 1)));
  shape(g.gain, t, ms, attack, vol);
  o.connect(g).connect(out); o.start(t); o.stop(end + 0.12);
}
// shaped noise through a filter; f may glide too
function noise(f, ms, { type = 'bandpass', q = 1, vol = 0.2, at = 0, attack = 2 } = {}) {
  const t = ctx.currentTime + at / 1000, end = t + ms / 1000, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), list = [f].flat();
  s.buffer = hiss; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(list[0], t);
  if (list[1]) b.frequency.exponentialRampToValueAtTime(list[1], end);
  shape(g.gain, t, ms, attack, vol * (1 + q * 0.45));
  s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.8); s.stop(end + 0.12);
}
const iron = (f, ms, vol, at = 0) => [1, 1.67, 2.73].forEach((k, i) => tone(f * k, ms / (i + 1), { vol: vol / (i + 1), at }));

const make = {
  // hands and things
  stone: (p, v) => { tone([150 * p, 52 * p], 170, { vol: 0.5 * v }); noise(420 * p, 45, { type: 'lowpass', vol: 0.5 * v }); noise(1900, 14, { vol: 0.12 * v }); },
  thud: (p, v) => { tone([105 * p, 40 * p], 240, { vol: 0.65 * v }); noise(240, 80, { type: 'lowpass', vol: 0.5 * v }); noise(520 * p, 55, { q: 1.2, vol: 0.3 * v }); },   // the last part is what a phone's small speaker can play
  squeak: (p, v) => { tone([560 * p, 980 * p, 830 * p], 95, { type: 'triangle', vol: 0.13 * v, attack: 12 }); tone([900 * p, 1280 * p], 60, { type: 'triangle', vol: 0.09 * v, at: 85, attack: 10 }); noise(2600 * p, 120, { q: 6, vol: 0.05 * v }); },
  pop: (p, v) => { tone([420 * p, 170 * p], 70, { vol: 0.25 * v }); noise(1200 * p, 24, { q: 0.8, vol: 0.18 * v }); },
  snap: (p, v) => { noise(2100 * p, 16, { q: 2, vol: 0.3 * v }); tone([700 * p, 320 * p], 40, { vol: 0.16 * v }); },     // boots, clamps, dials
  tick: (p, v) => { noise(3200 * p, 9, { q: 3, vol: 0.26 * v }); },
  creak: (p, v) => { let at = 0; for (let i = 0; i < 9; i++) { noise((620 + 45 * i) * p, 26, { q: 14, vol: (0.32 - i * 0.02) * v, at }); at += 22 + 9 * Math.abs(4 - i); } },   // rope under load
  chalk: (p, v) => { [0, 105, 215, 300].forEach((at, i) => noise([(2500 + 260 * i) * p, (3300 - 200 * i) * p], 95, { q: 2.5, vol: 0.09 * v, at, attack: 22 })); },
  // The Cage
  lurch: (p, v) => { tone([82 * p, 38 * p], 260, { vol: 0.6 * v }); iron(196 * p, 260, 0.09 * v, 30); noise(900, 60, { q: 2, vol: 0.12 * v, at: 40 }); make.creak(0.8 * p, 0.6 * v); },
  floor: (p, v) => { iron(230 * p, 120, 0.12 * v); tone([120 * p, 70 * p], 90, { vol: 0.3 * v }); },
  land: (p, v) => { make.thud(0.85 * p, v); iron(150 * p, 380, 0.12 * v, 20); noise(1500, 40, { q: 3, vol: 0.08 * v, at: 150 }); noise(1500, 30, { q: 3, vol: 0.05 * v, at: 240 }); },
  door: (p, v) => { noise([300 * p, 620 * p], 260, { q: 1.4, vol: 0.18 * v, attack: 60 }); iron(330 * p, 90, 0.08 * v, 250); },
  umbrella: (p, v) => { noise([500 * p, 1500 * p], 70, { q: 0.9, vol: 0.22 * v, attack: 18 }); noise(2400 * p, 12, { q: 3, vol: 0.12 * v, at: 66 }); },
  // Goat Bridge
  hoof: (p, v) => { noise(980 * p, 32, { q: 7, vol: 0.6 * v }); tone([640 * p, 400 * p], 48, { vol: 0.24 * v }); },
  plank: (p, v) => { tone([210 * p, 120 * p], 130, { type: 'triangle', vol: 0.3 * v }); noise(700 * p, 50, { q: 2, vol: 0.4 * v }); },
  bolt: (p, v) => { [0, 60, 120].forEach(at => noise(1700 * p, 14, { q: 4, vol: 0.2 * v, at })); iron(290 * p, 150, 0.12 * v, 180); },
  saw: (p, v) => { [0, 210].forEach((at, i) => { for (let k = 0; k < 9; k++) noise((1500 + 500 * i) * p, 20, { q: 1.6, vol: 0.16 * v, at: at + k * 19 }); }); },
  crunch: (p, v) => { [0, 55, 125, 170].forEach((at, i) => noise((900 + 300 * (i % 2)) * p, 34, { q: 1.3, vol: 0.3 * v, at })); },
  // the desk, and the other games
  stamp: (p, v) => { noise(300 * p, 60, { type: 'lowpass', vol: 0.8 * v }); tone([190 * p, 75 * p], 130, { vol: 0.6 * v }); iron(420 * p, 70, 0.05 * v, 90); },
  tap: (p, v) => { noise(2300 * p, 10, { q: 5, vol: 0.4 * v }); noise(1500 * p, 12, { q: 5, vol: 0.22 * v, at: 58 }); },   // the telegraph: down, up
  step: (p, v) => { tone([95 * p, 48 * p], 130, { vol: 0.55 * v }); noise(520 * p, 38, { type: 'lowpass', vol: 0.35 * v, at: 6 }); },   // Stride's boots
  glass: (p, v) => { [1240, 1861, 2790].forEach((f, i) => tone(f * p, 520 - 130 * i, { vol: 0.09 * v / (i + 1) })); noise(3600, 14, { q: 3, vol: 0.1 * v }); },
  fall: (p, v) => { noise([1500 * p, 240 * p], 620, { q: 0.8, vol: 0.2 * v, attack: 160 }); make.ring(p, v, 600); },
  ring: (p, v, at = 0) => { iron(262 * p, 240, 0.16 * v, at); noise(1300, 22, { q: 3, vol: 0.2 * v, at }); },   // a digit clunks home
  drop: (p, v) => { tone([720 * p, 1500 * p], 70, { vol: 0.2 * v, attack: 8 }); tone([500 * p, 940 * p], 60, { vol: 0.08 * v, at: 80, attack: 8 }); },
  flag: (p, v) => { noise(600 * p, 40, { q: 2, vol: 0.4 * v }); tone([160 * p, 90 * p], 110, { vol: 0.35 * v }); noise([900, 1700], 160, { vol: 0.07 * v, at: 70, attack: 50 }); },   // pole in, cloth out
  twang: (p, v) => { tone([196 * p, 194 * p], 900, { type: 'triangle', vol: 0.16 * v }); tone(392 * p, 420, { vol: 0.07 * v }); noise(1800, 16, { q: 2, vol: 0.14 * v }); },
  // a win: a switch, a filament catching, warmth. Not a tune.
  lamp: (p, v) => {
    noise(2600, 10, { q: 4, vol: 0.26 * v }); noise(1500, 12, { q: 4, vol: 0.16 * v, at: 45 });
    [[110, 0.09], [165, 0.06], [220, 0.08], [331, 0.05], [441, 0.03]].forEach(([f, k], i) => tone(f * p, 1900 - 180 * i, { vol: k * v, at: 90 + 25 * i, attack: 380 }));
  },
  // a miss: a small wooden "hm". Never a buzzer.
  hm: (p, v) => { tone([175 * p, 150 * p], 190, { type: 'triangle', vol: 0.16 * v, attack: 25 }); },
};

export const names = Object.keys(make);
export const play = {};
for (const k of names) play[k] = ({ pitch = 1, vol = 1 } = {}) => { if (!soundOn() || document.hidden || !wake()) return; try { make[k](pitch, vol); } catch { /* silent */ } };

// Sounds that last while a hand moves something. set(0..1): how far or how hard.
const HUMS = { lamp: [100, 104, 'sine', 0.035], engine: [58, 190, 'sawtooth', 0.05], thread: [147, 294, 'triangle', 0.06], wind: [40, 70, 'sine', 0.1] };
export function hum(name) {
  if (!soundOn() || !wake()) return { set() {}, stop() {} };
  const [lo, hi, type, vol] = HUMS[name], o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = lo; f.type = 'lowpass'; f.frequency.value = 620; g.gain.value = 0;
  o.connect(f).connect(g).connect(out); o.start(); g.gain.setTargetAtTime(vol, ctx.currentTime, 0.08);
  const h = {
    set(x) { o.frequency.setTargetAtTime(lo + (hi - lo) * x, ctx.currentTime, 0.05); },
    stop() { if (!live.delete(h)) return; g.gain.setTargetAtTime(0, ctx.currentTime, 0.06); o.stop(ctx.currentTime + 0.4); },
  };
  live.add(h); return h;
}

// A quiet touch in the hand, only where the phone has one, and only as an extra.
const TOUCH = { tick: 6, soft: 10, thud: 18, lurch: [14, 40, 24], land: [26, 50, 10], lamp: [8, 60, 30] };
export function feel(name) { try { if (get('feel', true)) navigator.vibrate?.(TOUCH[name] ?? 10); } catch { /* fine */ } }

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { live.forEach(h => h.stop()); ctx?.suspend?.(); } else if (ctx && soundOn()) ctx.resume();
});

// for tests: draw one sound into memory instead of the loudspeaker
export async function render(name, seconds = 2.4) {
  const keep = [ctx, out, room, hiss], off = new OfflineAudioContext(1, 44100 * seconds, 44100);
  build(off); make[name](1, 1); [ctx, out, room, hiss] = keep;
  return (await off.startRendering()).getChannelData(0);
}

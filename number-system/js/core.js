// Shared helpers: language, saved settings, small DOM tools, fractions, sound.

const KEY = 'aha-number-system';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode: play without saving */ }
export const get = (k, otherwise) => (k in saved ? saved[k] : otherwise);
export function set(k, v) {
  saved[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* nothing to do */ }
}

// Up to four people share this phone. These belong to the phone; everything else belongs to whoever is on shift.
const PHONE = ['lang', 'sound', 'read', 'flat', 'calm', 'text', 'feel', 'who', 'shifts', 'asked-who'];
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* nothing to do */ } };
const split = () => { const phone = {}, mine = {}; for (const k in saved) (PHONE.includes(k) ? phone : mine)[k] = saved[k]; return [phone, mine]; };
export function shift(who) {                                                // 'kite', 'mango', …: put my work away, take theirs out
  const [phone, mine] = split(), old = phone.who, all = { ...phone.shifts };
  if (old === who) return;
  if (old) all[old] = mine;
  const theirs = old ? all[who] || {} : { ...all[who], ...mine }; delete all[who];   // the first mark ever picked keeps what is already done
  saved = { ...phone, who, shifts: all, ...theirs, opened: true }; keep();
}
export function forget() { const [phone] = split(); saved = { ...phone, opened: true }; keep(); }   // clears the work of whoever is on shift

export const lang = () => get('lang', (navigator.language || '').startsWith('hi') ? 'hi' : 'en');
export const T = (en, hi) => (lang() === 'hi' ? hi : en);

export const calm = () => get('calm', matchMedia('(prefers-reduced-motion: reduce)').matches);
export const wait = ms => new Promise(r => setTimeout(r, calm() ? Math.min(ms, 60) : ms));

// el('button.go', {onclick}, 'text', child…)
export function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const e = document.createElement(tag);
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on') || k in e) e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
export function icon(svg, cls = 'icon') {   // svg: our own fixed drawings, never text from outside
  const s = el('span.' + cls, { ariaHidden: 'true' }); s.innerHTML = svg; return s;
}

// ---- numbers ----
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => a / gcd(a, b) * b;
export const frac = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
export const addF = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sumF = list => list.reduce(addF, { n: 0, d: 1 });
export const cmpF = (a, b) => a.n * b.d - b.n * a.d;
export const strF = f => (f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);
export const num = n => (n < 0 ? '−' : '') + `${Math.abs(n)}`.replace(/^(\d+)(\d{3})$/, '$1,$2');

// ---- sound: made in the browser, off until asked for ----
let ctx;
export const soundOn = () => get('sound', false);
function tone(freq, to, ms, type = 'sine', vol = 0.12, delay = 0) {
  if (!soundOn()) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(to, 20), t + ms / 1000);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + ms / 1000);
  } catch { /* no sound on this device */ }
}
export const play = {
  squeak: () => tone(520, 980, 130, 'triangle'),
  thud: () => tone(150, 45, 170, 'sine', 0.3),
  clunk: () => { tone(210, 90, 90, 'square', 0.07); tone(120, 60, 120, 'sine', 0.2, 0.03); },
  hoof: () => tone(900, 300, 45, 'square', 0.06),
  crunch: () => { for (let i = 0; i < 4; i++) tone(260 + 90 * (i % 2), 80, 50, 'sawtooth', 0.07, i * 0.05); },
  win: () => [523, 659, 784].forEach((f, i) => tone(f, f, 260, 'triangle', 0.12, i * 0.11)),
  no: () => tone(240, 170, 220, 'triangle', 0.12),
};

// The picture of Chapter 1: the Depot on floor 3. Crates that climb into the dark, a tray of light-cubes at true size,
// the Finder, the Line with lamps 0 to 9, the folded map. State = plain data, whole every time; what is missing is not there:
//   depot { tape: 0–3, cut, crate: 34 | 304, open, cobs, goat: 'crate' | 'floor', finder: 'in' | 'out', rope }
//   tray  { h, t, u, n: '3 4' (the plates), lid: 'jam' | 'shut', goat: 'bay', ghost: 5, mine, fed, awake, slip, beside, five, label }
//   pair  { h, t, u, n, two: { h, t, u, n } }   side { h, u, n, turned, two }   grow { size: 0–3 }
//   line  { at, tried: […], taps: {…}, tags, near, far, blink, pin }   map { unfolded }
// Contract: design/architecture.md, section 4. It never works out any maths. Movement: models/depot-sim.js. Flat twin: models/depot-flat.js.
import { calm, T } from '../core.js';
import { makeStage } from '../stage.js';
import { play, feel } from '../sound.js';
import { C } from '../models/shape.js';
import { makeFigure } from '../models/people.js';
import * as P from '../models/props.js';
import * as D from '../models/depot.js';
import * as K from '../models/cubes.js';
import { DepotSim, BAY, DECK, TAPE, FINDER, LIGHT, CELL, ROWS, PITCH, COLS, mid } from '../models/depot-sim.js';

const read = a => { const [act, v] = a.split(':'); return v === undefined ? { act } : /^-?[\d.]+$/.test(v) ? { act, at: +v } : { act, kind: v }; };
export const CAST = {   // where the crew stands: [x, y, z, turned]
  depot: { vahida: [-1.12, 0, -0.1, 0.35], pakka: [1.42, 0, 0, -0.4], baaki: [D.BOX.x - 0.1, 0, D.BOX.z - 0.2, -0.75] },
  tray: { vahida: [-1.3, 0.5, -1.15, 0.2], pakka: [-0.42, 0.72, -1.15, 0], baaki: [mid('t') - 0.08, DECK, -0.1, -0.2] },
  line: { vahida: [-2.5, 0.35, 0.9, 0.3, 1.2], pakka: [-1.5, 0.35, 0.9, 0.2, 1.2] }, map: { vahida: [-2.2, 0, 0.1, 0.4], pakka: [2.25, 0, 0.1, -0.4] },
};
const FACE = { vahida: [1.42, 0.62], pakka: [0.9, 0.62] }, TOP = { vahida: 1.76, pakka: 1.24, baaki: 1.3 };

export async function makePlace(host, { flat = false, inset } = {}) {
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.style.webkitTapHighlightColor = 'transparent';
  const sim = new DepotSim(), drawn = async () => (await import('../models/depot-flat.js')).makeFlat(host, CAST);
  let S = flat ? null : await makeStage(host), art = S ? make3d(S) : await drawn();
  let state = {}, can = [], hintAt = null, view = null, fn = () => {}, waiting = [], alive = true, W = 1, H = 1, raf = 0, last = 0, first = true, late = 0;
  const ins = () => inset || (H < 420 ? { top: 52, right: 0, bottom: 30, left: 0 } : { top: 60, right: 14, bottom: 44, left: 14 });
  const dip = document.createElement('div'); dip.setAttribute('aria-hidden', 'true'); dip.style.cssText = `position:absolute;inset:0;background:${C.night1};opacity:0;pointer-events:none`; host.append(dip);
  const bubble = document.createElement('div'); bubble.setAttribute('aria-hidden', 'true'); bubble.style.cssText = `position:absolute;left:0;top:0;width:3rem;margin:-4.6rem 0 0 -1.5rem;text-align:center;font:400 2.2rem/1.2 "Yatra One",Mukta,sans-serif;color:${C.teal};text-shadow:0 2px 0 ${C.night0},0 0 14px ${C.night0};pointer-events:none;opacity:0`; host.append(bubble);

  // ---- which part of the world is seen ----
  function frame() {
    if (state.scene === 'map' && CAST.map[view]) return { box: view === 'pakka' ? [-0.72, 0.4, 2.72, 2.5] : [-2.72, 0.5, -0.12, 2.5], pitch: 0.02 };   // he sees both Lamp 1s; she speaks of the left side
    const s = state, who = CAST[s.scene === 'pair' ? 'tray' : s.scene]?.[view]; if (who) { const [y, h] = FACE[view], w = h * 1.35; return { box: [who[0] - w / 2, who[1] + y * (who[4] || 1) - h * 0.5, who[0] + w / 2, who[1] + y * (who[4] || 1) + h * 0.5], z: who[2], yaw: 0.1, pitch: 0.03, fov: 26 }; }
    if (s.scene === 'depot') return view === 'tape' ? { box: [-0.75, 1.75, 1.2, 3.42], pitch: 0.02, fov: 24 } : view === 'crate' ? { box: [-0.62, 0.02, 1.22, 1.5], yaw: 0.1, pitch: 0.13, fov: 26 } : view === 'front' ? { box: [-1.75, -0.05, 2.0, 2.75], yaw: 0.1, pitch: 0.05, fov: 28 } : { box: [-1.6, -0.06, 1.86, 2.42], yaw: 0.06, pitch: 0.06, fov: 26 };
    if (s.scene === 'pair') return { box: [-2.1, -0.02, 2.1, 3.26], pitch: 0.05 };
    if (s.scene === 'side') return { box: s.two ? [-1.66, -0.2, 1.96, 1.92] : [-1.2, -0.2, 1.2, 1.92], pitch: s.turned ? 0.12 : 0.03, fov: s.turned ? 18 : 7 };
    if (s.scene === 'grow') return { box: [-0.98, -0.22, 0.98, 1.3], yaw: 0.5, pitch: 0.42, fov: 22 };
    if (s.scene === 'line') return view === 'near' ? { box: [-3.3, -0.1, 1.6, 4.4], yaw: 0.06, pitch: 0.03, fov: 24 } : { box: [-1.45, -0.6, 9.62, 5.4], pitch: 0.03 };
    if (s.scene === 'map') return { box: [-1.75, 1.0, 1.75, 2.75], pitch: 0.02 };
    return view === 'bay' ? { box: [-0.62, 0.05, 2.12, 2.15], pitch: 0.1 } : { box: [-2.08, 0.02, 2.08, 2.7], pitch: 0.08 };
  }

  // ---- time: one step for the numbers, then one drawing ----
  const paint = t => art.draw(sim, state, { hint: hintAt && loc(hintAt), t, can });
  const step = dt => { const on = sim.step(dt); if (hintAt) late += dt; paint(late); const more = on || (hintAt && late < 6); if (!sim.busy) { const w = waiting; waiting = []; w.forEach(r => r()); } return !!more; };
  function tick(now) { raf = 0; if (!alive) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (step(dt)) raf = requestAnimationFrame(tick); else last = 0; }
  const run = () => { if (!alive) return; if (S) S.frame(step); else if (!raf) raf = requestAnimationFrame(tick); };
  const still = () => { sim.look(frame()); sim.jump(); paint(1); if (S) S.redraw(); };
  const aimNow = () => sim.look(frame());

  // ---- sounds and small answers ----
  const SOUND = {
    blink: () => play.lamp?.({ vol: 0.5 }), blank: () => play.tick?.({ vol: 0.3, pitch: 0.7 }), snip: () => { play.snap?.(); art.react('pakka', 'stamp'); }, glue: () => { play.snap?.(); feel?.('tap'); }, rush: () => play.creak?.(), crate: () => { play.thud?.(); feel?.('stone'); }, open: () => play.creak?.(), crunch: () => { play.crunch?.(); art.react('baaki', 'eat'); }, lift: () => play.squeak?.(),
    gather: () => play.tick?.(), thunk: () => { play.stone?.(); feel?.('stone'); }, land: () => play.land?.({ vol: 0.6 }), burst: () => { play.snap?.(); feel?.('tap'); }, jam: () => play.thud?.({ vol: 0.5 }), shut: () => { play.door?.(); feel?.('stone'); }, eat: n => play.tick?.({ pitch: 1 + (n || 0) * 0.08 }), cough: () => play.lurch?.({ vol: 0.5 }), awake: () => play.lamp?.(), plate: () => play.floor?.({ vol: 0.6 }), click: i => play.tick?.({ vol: 0.5, pitch: 1 + i * 0.05 }), beam: () => play.lamp?.({ vol: 0.4 }), tap: () => { play.tap?.(); feel?.('tap'); }, clunk: () => { play.bolt?.(); feel?.('tap'); }, paper: () => play.creak?.({ vol: 0.5 }),
  };
  sim.beat = (name, x) => { if (alive && !first) SOUND[name]?.(x); };

  // ---- places in the picture: the middle [x, y, z] and the size [w, h] of what a touch may meet ----
  const zeroPlate = () => sim.plates.find(x => x.ch === '0' && x.tray === 'a' && !x.gone);
  function loc(a) {
    const { act, kind, at } = read(a), [ox, oy, oz] = sim.tray('a'), bay = (k, h = 1.15) => ({ p: [mid(k) + ox, oy + DECK + h / 2, oz + 0.2], size: [BAY[k][1] - BAY[k][0], h + 0.3] });
    const zero = () => { const q = zeroPlate(); return q && { p: [q.x.at + (state.scene === 'side' ? sim.sideX('a') : 0), q.y.at, q.z.at], size: [0.5, 0.5] }; };
    switch (act) {
      case 'open': if (kind) return bay(kind); return { p: [D.BOX.x, 0.55, 0.65], size: [1.5, 1.3] };
      case 'lift': return { p: [D.BOX.x, 0.9, 0.3], size: [1.3, 1.1] };
      case 'glue': return state.cut ? { p: [TAPE.x - 0.74, TAPE.y - 1.9, 0.8], size: [0.7, 0.5] } : { p: [TAPE.x, TAPE.y, TAPE.z], size: [0.6, 0.4] };
      case 'pack': return bay(kind); case 'feed': return bay('u', 0.5); case 'plate': return { p: [mid('t'), 0.27, 0.6], size: [0.5, 0.5] }; case 'pull': return zero();
      case 'turn': return { p: [0, 0.7, 0], size: [3, 2] }; case 'grow': return { p: [0, 0.35, 0], size: [2, 1.6] };
      case 'aim': return typeof at === 'number' ? { p: [at, 1.4, 0], size: [0.9, 2.6] } : null; case 'pin': return typeof at === 'number' ? { p: [at + 0.5, 1.2, 0.1], size: [0.6, 3] } : null;
      case 'close': return { p: [kind === 'near' ? sim.near.at : sim.far.at, 1.2, 0.3], size: [1.1, 3.6] }; case 'unfold': return { p: [state.unfolded ? -0.8 : 0.1, 1.72, 0], size: [2.4, 1.2] };
      default: return null;
    }
  }
  const page = p => art.toPage(p), listed = () => can.flatMap(a => (a === 'aim:*' ? Array.from({ length: 10 }, (_, n) => `aim:${n}`) : a === 'pin:*' ? Array.from({ length: 9 }, (_, n) => `pin:${n}`) : a === 'plate:*' ? [] : [a]));
  const allowed = a => can.includes(a) || can.includes(a.split(':')[0] + ':*');
  function hit(p) {
    let best = null, d0 = 1e9; for (const a of listed()) { const l = loc(a); if (!l) continue; const [x, y] = page(l.p), w = Math.max(24, l.size[0] * art.scale / 2 + 8), h = Math.max(24, l.size[1] * art.scale / 2 + 8), dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); if (dx < w && dy < h && dx / w + dy / h < d0) { d0 = dx / w + dy / h; best = a; } } return best;
  }
  const fire = a => { fn({ ...read(a), state }); };

  // ---- one finger. Rods stick to the thumb, the blank box is carried, the tray turns, the map unfolds ----
  let hand = null; const spot = e => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const has = n => can.find(a => a.split(':')[0] === n), PULLS = ['open', 'lift', 'pull', 'feed', 'grow'], DRAGS = ['pack', 'turn', 'unfold', 'glue', 'close', 'aim', ...PULLS];   // a pull counts whichever way it goes
  const count = (n, p) => { bubble.textContent = n || ''; bubble.style.opacity = n ? 1 : 0; if (p) bubble.style.transform = `translate(${p[0]}px,${p[1]}px)`; };
  function down(e) {   // a sweep may start beside the pile
    if (e.button || hand) return; const p = spot(e), near = hit(p), a = near || (can.length === 1 && ['pack', 'turn', 'unfold'].includes(can[0].split(':')[0]) ? can[0] : null); hand = { p, a, id: e.pointerId, moved: 0, far: !near }; if (!a) return; feel?.('tap');
    const { act, kind } = read(a); hand.act = act; if (DRAGS.includes(act)) host.setPointerCapture?.(e.pointerId);
    if (act === 'pack') { sim.held = new Set(); hand.k = kind; move(e); } else if (act === 'open' && kind || act === 'feed') { const it = sim.pile('a', kind || 'u').at(-1); if (it) { it.hot.at = it.hot.goal = 0.45; it.y.v = 0.9; hand.it = act === 'feed' ? it : null; run(); } } else if (act === 'open') { sim.crates[state.crate || 34].lid.v = 1.2; run(); } else if (act === 'lift') { sim.finder.y.v = 0.6; run(); } else if (act === 'pull') { hand.it = zeroPlate(); run(); }
    if (hand.it) hand.home = [hand.it.x.goal, hand.it.y.goal];
  }
  function move(e) {
    if (!hand?.act || e.pointerId !== hand.id) return; const p = spot(e), dx = p[0] - hand.p[0], dy = p[1] - hand.p[1]; hand.moved = Math.max(hand.moved, Math.hypot(dx, dy)); const w = art.toWorld(p, hand.act === 'glue' ? 0.8 : 0.3);
    if (hand.act === 'pack') {
      const all = sim.pile('a', hand.k), before = sim.held.size, r = hand.k === 't' ? 0.1 : 0.12, prev = hand.w || w;
      for (const it of all) { if (sim.held.size > 9) break; const lo = Math.min(prev[0], w[0]) - r, hi = Math.max(prev[0], w[0]) + r; if (!sim.held.has(it) && it.x.at > lo && it.x.at < hi && (hand.k === 't' || Math.abs(it.y.at - w[1]) < 0.3)) sim.held.add(it); }
      hand.w = w; [...sim.held].forEach((it, i, l) => { it.x.w = it.y.w = 16; it.x.goal = w[0] + (i - l.length + 1) * 0.1 * Math.sign(dx || 1) * (hand.k === 't' ? 1 : 0.5); it.y.goal = hand.k === 't' ? DECK + 0.62 : w[1] + (i % 5) * 0.1; it.z.goal = 0.45; it.hot.at = it.hot.goal = 0.35; });
      if (sim.held.size !== before) { play.tick?.({ pitch: 1 + sim.held.size * 0.07 }); feel?.('tap'); } count(sim.held.size, p); run(); if (sim.held.size > 9) { count(0); hand.done = true; const a = hand.a; hand = null; fire(a); sim.held = null; }
    } else if (hand.act === 'glue') { const c = sim.tape[1]; c.x.goal = w[0] - TAPE.x; c.y.goal = w[1] - TAPE.y; c.x.w = c.y.w = 18; c.r.goal = 0; const near = Math.abs(c.x.goal) < 0.6 && Math.abs(c.y.goal) < 0.7; sim.tape[0].x.goal = near ? -CELL : -CELL / 2; sim.tape[2].x.goal = near ? CELL : CELL / 2; hand.near = near; run(); }
    else if (hand.act === 'turn') { sim.turn.goal = sim.turn.at = Math.max(0, Math.min(1, Math.abs(dx) / Math.min(240, W * 0.55))); run(); } else if (hand.act === 'unfold') { sim.fold.at = sim.fold.goal = Math.max(0, Math.min(1, -dx / Math.min(260, W * 0.6))); run(); }
    else if (hand.act === 'lift') { sim.finder.y.goal = Math.max(0.12, Math.min(0.6, 0.12 - dy / art.scale)); run(); } else if (hand.it) { hand.it.x.goal = hand.home[0] + dx / art.scale; hand.it.y.goal = hand.home[1] - dy / art.scale; hand.it.x.w = hand.it.y.w = 18; run(); }   // it comes along with the finger
    else if (hand.act === 'close') { const v = sim[read(hand.a).kind]; v.goal = read(hand.a).kind === 'near' ? Math.max(0, Math.min(1, w[0])) : Math.max(2, Math.min(9, w[0])); run(); }
  }
  function up(e) {
    if (!hand || e.pointerId !== hand.id) return; const h = hand, p = spot(e); hand = null; count(0); if (!h.a) return; const tapped = h.moved < 10; if (tapped && h.far) { sim.held = null; return; }
    if (h.act === 'pack') { const n = sim.held.size; sim.held = null; if (tapped) { h.first = true; return tapTen(h, p); } if (n < 10) { sim.arrange('a', h.k, true); sim.pile('a', h.k).forEach(it => { it.hot.goal = 0; }); run(); } return; }
    if (h.act === 'glue') { if (tapped || h.near) return fire(h.a); sim.set(state, true); return run(); }
    if (h.act === 'turn') { if (tapped || sim.turn.at > 0.3) { sim.turn.goal = 1; return fire(h.a); } sim.turn.goal = 0; return run(); }
    if (h.act === 'unfold') { if (tapped || sim.fold.at > 0.25) return fire(h.a); sim.fold.goal = 0; return run(); }
    if (h.act === 'close') { const k = read(h.a).kind, v = sim[k]; if (tapped || (k === 'near' ? v.goal > 0.5 : v.goal < 3)) return fire(h.a); sim.set(state, true); return run(); }
    if (h.moved < 26 || PULLS.includes(h.act)) fire(h.a);
  }
  // without a sweep: tap the first piece, then the tenth
  let firstTap = 0; function tapTen(h, p) { const all = sim.pile('a', h.k), it = [...all].sort((a, b) => Math.abs(page([a.x.at, 1, 0])[0] - p[0]) - Math.abs(page([b.x.at, 1, 0])[0] - p[0]))[0]; const now = performance.now(); if (now - firstTap < 6000) { firstTap = 0; all.forEach(x => { x.hot.goal = 0; }); return fire(h.a); } firstTap = now; if (it) { it.hot.at = it.hot.goal = 0.5; it.y.v = 1.2; } play.tick?.(); run(); }
  const stop = e => { if (hand && e.pointerId === hand.id) { hand = null; count(0); sim.held = null; if (state.scene) { sim.set(state, true); if (state.h !== undefined) for (const k of ['h', 't', 'u']) sim.arrange('a', k, true); run(); } } };
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', stop);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; W = w; H = h; art.size(w, h, ins()); if (!first) { sim.look(frame(), true); paint(late); run(); } }, watch = new ResizeObserver(size); watch.observe(host); size();
  if (S) S.onLost = async () => { art.dispose(); S = null; art = await drawn(); if (!alive) return art.dispose(); host.append(dip, bubble); size(); art.state(state, false); still(); };   // the phone took the graphics card away: go on as a drawing

  const place = {
    show(next, { animate = true } = {}) {
      const cut = next.scene !== state.scene, go = animate && !first && !calm() && !cut; late = 0;
      if (cut && !first && animate && !calm()) dip.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
      state = { ...next }; art.state(state, go); sim.set(state, go); sim.look(frame(), first || cut); first = false;
      if (!go) { still(); run(); return Promise.resolve(); }
      return new Promise(r => { waiting.push(r); setTimeout(r, 4200); run(); });
    },
    can(list, { point } = {}) { can = [list || []].flat(); hintAt = point || null; late = 0; host.style.touchAction = can.some(a => DRAGS.includes(a.split(':')[0])) ? 'none' : 'pan-y'; host.style.cursor = can.length ? 'pointer' : ''; if (S) S.canvas.style.touchAction = host.style.touchAction; if (!state.scene) return; if (calm()) still(); else run(); },
    do(a) { if (!allowed(a)) return false; feel?.('tap'); fire(a); return true; },
    on(f) { fn = f || (() => {}); },
    view(name) { view = name || null; if (!state.scene) return Promise.resolve(); aimNow(); if (calm()) { still(); return Promise.resolve(); } run(); return Promise.resolve(); },
    react(who, move) { return art.react(who, move); },
    at(name) {   // where the top of someone's head is, 0..1 of the picture, when the camera has arrived
      if (!state.scene) return null; aimNow(); const who = CAST[state.scene === 'pair' ? 'tray' : state.scene]?.[name]; if (!who || name === 'baaki' && !sim.goat.on) return null;
      const [a, b] = art.aimed([who[0], who[1] + (TOP[name] || 1.2) * (who[4] || 1), who[2]], sim), top = ins().top; return a < 0 || b < top || a > W || b > H ? null : [a / W, b / H];
    },
    say() {
      const s = state, n = (x, en, hi) => (x ? [T(`${x} ${en}`, `${x} ${hi}`)] : []), tray = x => [...n(x.h, 'slabs', 'तख़्तियाँ'), ...n(x.t, 'rods', 'छड़ें'), ...n(x.u, 'loose cubes', 'खुले घन')].join(', '), both = x => [x, x];
      if (s.scene === 'tray' || s.scene === 'side') return both(tray(s)); if (s.scene === 'pair') return both(`${s.n}: ${tray(s)}. ${s.two?.n}: ${tray(s.two || {})}`);
      if (s.scene === 'grow') return both(`${10 ** (s.size || 0)} ${T('cubes', 'घन')}`); if (s.scene === 'line') return [`Lamps 0 to 9 along the Line.${s.at !== undefined ? ` The beam is on lamp ${s.at}.` : ''}`, `लाइन पर लैंप 0 से 9।${s.at !== undefined ? ` किरण लैंप ${s.at} पर है।` : ''}`];
      if (s.scene === 'map') return s.unfolded ? ['The map is open: lamps 1, 2, 3 on both sides of 0.', 'नक्शा खुला है: 0 के दोनों तरफ़ लैंप 1, 2, 3।'] : ['A map, folded at 0: lamps 0, 1, 2, 3.', '0 पर मोड़ा हुआ नक्शा: लैंप 0, 1, 2, 3।'];
      return [`The Depot at night. Crate ${s.crate || 34}${s.open ? ', open' : ''}.`, `रात में डिपो। बक्सा ${s.crate || 34}${s.open ? ', खुला हुआ' : ''}।`];
    },
    where: a => { const l = loc(a); return l && page(l.p); }, sim, get state() { return state; }, get stage() { return S; },
    dispose() { alive = false; cancelAnimationFrame(raf); watch.disconnect(); dip.remove(); bubble.remove(); host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', stop); waiting.forEach(r => r()); art.dispose(); },
  };
  return place;
}

// ---- 3D ----
function make3d(S) {
  const sets = {}, set = (name, build) => (sets[name] ||= build(S.group([0, 0, 0]))), M = (s, o) => S.mesh(s, o);
  const vahida = makeFigure(S, 'vahida', { seed: 1 }), pakka = makeFigure(S, 'pakka', { seed: 2 }), goat = makeFigure(S, 'baaki', {}), crew = { vahida, pakka, baaki: goat };
  for (const [f, w] of [[vahida, 0.8], [pakka, 0.95], [goat, 1.2]]) f.shade = S.shade({ parent: f.group, at: [0, 0.012, 0], size: [w, 0.55], power: 0.7 });
  const card = (g, kind, o) => { const c = S[kind]({ parent: g, ...o }); (g.cards ||= []).push([c, o.power]); return c; };   // glows do not know that their group is hidden: open() tells them
  const lamps = [M(P.lantern(1.25), {}), M(P.lantern(1.1), {})], glows = lamps.map((l, i) => S.halo({ parent: l, at: [0, -0.24, 0.05], size: i ? 1.8 : 2.4, color: '#ffb155', power: 0.75, core: 0.7 }));
  const finder = S.group([0, 0, 0]), fBody = M(D.finder(), { parent: finder }), fGlass = M(D.glass(), { parent: finder }), pips = M(D.pip(), { parent: finder, count: 6 }), fGlow = S.halo({ parent: finder, at: [0, 0.42, 0.35], size: 1.5, power: 0, color: '#fff1d0' });
  for (let i = 0; i < 6; i++) { pips.put(i, D.pipAt(i)); pips.dye(i, '#39434f'); }
  const beam = S.beam({ power: 0, color: '#fff3d6', size: [0.3, 1.6], end: 0.15 }), hintGlow = S.halo({ size: 1, power: 0, color: C.amber, core: 0, near: 0.6 }), sky = S.halo({ at: [4.5, 3.4, -8], size: [16, 7], power: 0, color: '#ffb866', core: 0, near: 0 });
  const farLight = S.halo({ at: [D.HOLE.x + 0.12, D.HOLE.y - 0.06, -4], size: 1.5, power: 0, color: '#ffb84e', core: 1, near: 0 });
  // light-cubes: every slab, rod and cube of a scene is one of these copies
  const piece = { h: [K.slab(), 20], t: [K.rod(), 24], u: [K.cube(), 44], h5: [K.slab(5), 4], t5: [K.rod(5), 6], g: [K.ghost(), 9] }, meshes = {}, copies = k => (meshes[k] ||= M(piece[k][0], { count: piece[k][1] })), plates = new Map(); let slipMesh = null, slipFor = null;

  const hall = () => set('hall', g => { M(D.hall(), { parent: g }); M(D.outside(), { parent: g }); return { g }; });
  const rack = () => set('rack', g => {
    g.position.z = -1.35; const box = M(D.stored(), { parent: g, count: (ROWS + 2) * COLS.length }), num = { 0: M(D.numbers(0), { parent: g }), 300: null }; M(D.chains(), { parent: g });
    const q = i => ((i * 7919) % 13) / 13; for (let i = 0; i < (ROWS + 2) * COLS.length; i++) box.dye(i, ['#ffffff', '#e8d8c8', '#d8c0a8', '#f4e0c0'][Math.floor(q(i) * 4)]);
    return { g, num, lay(at, base) {   // at 0..1 of the rush; the numbers are read only when it stands
      const run = at * ROWS * PITCH * 2, off = run % PITCH, moving = at > 0.02 && at < 0.975; let i = 0; for (let r = 0; r < ROWS + 2; r++) for (const [x] of COLS) box.put(i++, [x, (r - 1) * PITCH + off, 0], [0, 0, 0]);
      num[base] ||= M(D.numbers(base), { parent: g }); for (const b in num) if (num[b]) num[b].visible = !moving && +b === base;
    } };
  });
  const depot = () => set('depot', g => {
    const crates = Object.fromEntries([34, 304].map(n => { const c = S.group([D.BOX.x, 0, D.BOX.z], g); M(D.crate(n), { parent: c }); const lid = M(D.crateLid(), { parent: c, at: [0, D.BOX.h, -D.BOX.d / 2] }); return [n, { c, lid, shade: S.shade({ parent: g, at: [D.BOX.x, 0.012, D.BOX.z + 0.1], size: [1.9, 1.2], power: 0.8 }), warm: S.halo({ parent: c, at: [0, 0.7, 0], size: 1.8, power: 0, color: '#ffc36a', core: 0, near: 0.1 }) }]; }));
    const cobs = M(D.cob(), { parent: crates[34].c, count: 34 }); for (let i = 0; i < 34; i++) { const c = D.cobAt(i); cobs.put(i, c.at, c.rot); }
    const tape = [3, 0, 4].map(n => M(D.paperCell(n), { parent: g })), rope = M(D.rope(), { parent: g }); const wires = [-1, 1].map(() => M(D.pip(), { parent: g }));
    return { g, crates, cobs, tape, rope, wires };
  });
  const cart = key => set('cart' + key, g => { M(D.tray(key === 'a'), { parent: g }); card(g, 'shade', { at: [0, 0.01, 0], size: [5, 2], power: 0.6 }); return { g }; });
  const lidOf = () => set('lid', g => ({ g, m: M(D.trayLid(), { parent: g, at: [0, 0, -0.15] }) })), stand = () => set('stand', g => { M(D.step(), { parent: g, at: [0, 0, -1.2] }); M(P.crate('', 0.7, 0.22, 0.5), { parent: g, at: [-0.42, 0.5, -1.15] }); return { g }; });
  const boards = () => set('boards', g => ({ g, a: M(D.board(), { parent: g }), b: M(D.board(), { parent: g }) }));
  const line = () => set('line', g => {
    M(D.track(), { parent: g }); const bulbs = M(D.bulb(), { parent: g, count: 10 }), halo = Array.from({ length: 10 }, (_, n) => card(g, 'halo', { at: D.lampAt(n), size: 2.6, power: 0, color: '#ffc36a' })), tags = M(D.tag(), { parent: g, count: 10 }), dots = M(D.bulb(), { parent: g, count: 20 }), arrows = M(D.arrow(), { parent: g, count: 10 });
    for (let i = 0; i < 20; i++) dots.dye(i, '#7a3f0c'); const gates = [M(D.gate(), { parent: g }), M(D.gate(), { parent: g })], pin = M(D.pin(), { parent: g }), win = [-3.04, -2.14].map(x => card(g, 'halo', { at: [x, 2.05, -0.6], size: 2.4, power: 0.5, color: '#ffb155', core: 0 })), found = card(g, 'halo', { at: [LIGHT, 2.2, 0.1], size: 1.7, power: 0, color: '#ffb84e', near: 0.6 }), mist = [[2, 0.3, -5, 12, 2.4], [8, 0.6, -6, 14, 3], [5, -1, 2, 16, 1.6]].map(([x, y, z, w, h], i) => card(g, 'mist', { at: [x, y, z], size: [w, h], seed: i + 1, power: 0.45, color: '#355269', drift: 0.03 }));
    const span = card(g, 'beam', { at: [0, 0.05, 1.2], to: [9, 0.05, 1.2], size: [0.5, 0.5], power: 0, color: C.teal, end: 1 }); return { g, bulbs, halo, tags, dots, arrows, gates, pin, found, mist, span, win };
  });
  const map = () => set('map', g => { M(D.doors(), { parent: g }); const l = S.group([0, 1.72, 0.6], g), r = M(D.mapRight(), { parent: g, at: [0, 1.72, 0.6] }); M(D.mapLeft(), { parent: l, both: false }); return { g, l, r }; });
  const SHOW = { depot: ['hall', 'rack', 'depot'], tray: ['hall', 'rack', 'carta', 'lid', 'stand'], pair: ['hall', 'carta', 'cartb'], side: ['hall', 'boards'], grow: ['hall', 'boards'], line: ['line'], map: ['hall', 'map'] };
  const LAMPS = { depot: [[1.28, 2.62, 0.75, 1.7, 5], [-1.62, 2.1, 0.4, 0.9, 3]], tray: [[0.5, 2.75, 0.9, 1.2, 5], [-1.95, 2.3, -0.7, 0.8, 2.6]], pair: [[0, 3.6, 1.6, 0.9, 5], [0, 1.6, 2.6, 0.7, 4]], side: [[0.6, 2.7, 1.8, 1.5, 6], [-1.6, 2.2, 0.2, 1.2, 4.5]], grow: [[1, 2.4, 1.8, 1.4, 6], [-1.6, 1.9, 0.2, 1.1, 5]], line: [[-1.1, 2.4, 1.6, 1.1, 5], [-2.9, 1.9, 0.6, 0.6, 3]], map: [[0.2, 3.1, 2.7, 1.15, 5.5], [-2.3, 2.3, 0.7, 0.8, 2.6]] };
  let scene = null, st = {}; const RACK = { depot: 1, tray: 1 };
  S.lamp(2, { at: [-0.75, 1.75, 0.85], color: '#ffc58a', power: 0, reach: 1.7 }); S.lamp(4, { at: [0, 2.6, 6], color: '#ffe2c0', power: 0.42, reach: 13 });

  function open(s) {
    scene = s; const need = SHOW[s] || []; for (const n of need) ({ hall, rack, depot, carta: () => cart('a'), cartb: () => cart('b'), lid: lidOf, stand, boards, line, map })[n]();
    for (const n in sets) { const g = sets[n].g; g.visible = need.includes(n); g.cards?.forEach(([c, p]) => c.set({ power: g.visible ? p : 0 })); } const night = s === 'line'; S.air(night ? { near: 6, far: 34, amount: 1, up: '#93a7bc', down: '#3d4a5f', moon: '#6a86a3', horizon: 0.32, spread: 0.7 } : { near: 1.4, far: 10, amount: 0.86, up: '#7f8fa2', down: '#222a36', moon: '#4d6a88', horizon: 0.42, spread: 0.7 }); S.uniforms.uDeep.value.set(...(night ? [-0.5, -1.9] : [-0.02, -0.8]));
    const L = LAMPS[s] || LAMPS.depot; L.forEach(([x, y, z, p, r], i) => { S.lamp(i, { at: [x, y, z], power: p, reach: r }); lamps[i].position.set(x, y + 0.24, z - 0.35); lamps[i].visible = i ? ['depot', 'tray', 'map'].includes(s) : s === 'depot' || s === 'tray'; glows[i].set({ power: lamps[i].visible ? 0.7 : 0 }); });
    for (const [n, f] of Object.entries(crew)) { const at = CAST[s]?.[n]; f.group.visible = !!at && n !== 'baaki'; if (at) { f.group.position.set(at[0], at[1], at[2]); f.group.rotation.y = at[3]; } f.shade.set({ power: f.group.visible ? 0.7 : 0 }); f.group.scale.setScalar(at?.[4] || 1); }
    finder.visible = s === 'tray' || s === 'line' || s === 'depot'; if (s === 'line') { const [x, y, z, r] = FINDER.line; finder.position.set(x, y, z); finder.rotation.y = r; } finder.scale.setScalar(FINDER[s]?.[4] || 1); fGlow.set({ power: 0 }); beam.set({ power: 0 }); sky.set({ power: 0 }); for (const c of Object.values(sets.depot?.crates || {})) { c.warm.set({ power: 0 }); c.shade.set({ power: s === 'depot' ? 0.8 : 0 }); }
  }
  return {
    get scale() { return S.scale; }, size(w, h, i) { S.inset(i); }, dispose: S.dispose, react(who, m) { return crew[who]?.group.visible ? crew[who].play(m) : undefined; },
    toPage(p) { const r = S.canvas.getBoundingClientRect(), q = S.project(p); return [q.x - r.left, q.y - r.top]; }, toWorld(p, z = 0) { const r = S.canvas.getBoundingClientRect(), q = S.ground({ clientX: p[0] + r.left, clientY: p[1] + r.top }, z); return [q.x, q.y]; },
    aimed(p, sim) { const now = sim.shot; S.look(sim.aim); const q = this.toPage(p); S.look(now); return q; },
    state(s) { if (s.scene !== scene) open(s.scene); if (s.scene === 'depot' && st.rope && !s.rope) crew.vahida.play('pocket'); if (s.goat === 'bay' && st.goat !== 'bay') goat.play('walk'); st = s; if (s.slip !== slipFor) { if (slipMesh) S.remove(slipMesh); slipMesh = s.slip ? M(D.slip(s.slip), {}) : null; slipFor = s.slip; } if (slipMesh) slipMesh.visible = !!s.beside && s.scene === 'tray'; },
    draw(sim, s, { hint, t }) {
      S.look(sim.shot); const [bx0, , bx1] = sim.shot.box; S.lamp(2, { power: s.scene === 'depot' ? 0.9 * Math.max(0, Math.min(1, (1.7 - bx1 + bx0) / 0.8)) : 0 });   // a lamp for her face, only when we come close
      const cart2 = s.scene === 'tray' || s.scene === 'pair', on = Object.fromEntries(Object.keys(piece).map(k => [k, 0])), seen = {};
      // pieces
      if (s.scene !== 'line' && s.scene !== 'map' && s.scene !== 'depot') for (const it of sim.items) {
        const k = s.five && it.k !== 'u' ? it.k + '5' : it.k, m = copies(k), i = on[k]; if (i >= piece[k][1]) continue; on[k]++; const [x, y, z] = sim.world(it), h = Math.max(0, it.hot.at), n = seen[it.tray + it.k] = (seen[it.tray + it.k] ?? -1) + 1, c = it.k === 'h' && n && s.scene !== 'grow' ? (n % 2 ? 0.66 : 0.84) : 1; m.put(i, [x, y, z], s.scene === 'side' ? [0, sim.spin(), 0] : it.r, Math.max(0.001, it.s.at)); m.dye(i, [c + h * 0.5, c + h * 0.55, c + h * 0.7]);   // every second slab a little darker, so that each can be counted
      }
      if (cart2 && s.ghost) { const m = copies('g'); for (let i = 0; i < Math.min(9, s.ghost); i++) { m.put(i, sim.slot('a', 't', i, 9).map((v, j) => v + (j === 2 ? 0.3 : 0))); on.g++; } } for (const k in meshes) { meshes[k].count = on[k]; meshes[k].visible = on[k] > 0; }
      for (const [id, m] of plates) if (!sim.plates.some(p => p.id === id)) { S.remove(m.m); plates.delete(id); }
      for (const p of sim.plates) { let q = plates.get(p.id); if (q && q.mine !== p.mine) { S.remove(q.m); q = null; } if (!q) plates.set(p.id, q = { m: M(D.digit(p.ch, p.mine), {}), mine: p.mine }); q.m.position.set(p.x.at + (s.scene === 'side' ? sim.sideX(p.tray) : 0), p.y.at, p.z.at); q.m.rotation.z = p.r.at; }
      if (cart2) { const [, ay, az] = sim.tray('a'); sets.carta.g.position.set(0, ay, az); if (sets.cartb && s.scene === 'pair') { const [, y, z] = sim.tray('b'); sets.cartb.g.position.set(0, y, z); } }
      if (s.scene === 'tray') { sets.lid.g.position.y = sim.lid.y.at; sets.lid.g.rotation.z = sim.lid.a.at; sets.lid.g.visible = sim.lid.y.at < 3.6; if (slipMesh) slipMesh.position.set(-1.68, 0.27, 0.62); }
      if (s.scene === 'side' || s.scene === 'grow') { const b = sets.boards; b.a.position.set(s.scene === 'side' ? sim.sideX('a') : 0, 0, 0); b.a.rotation.y = s.scene === 'side' ? sim.spin() : 0; b.b.visible = s.scene === 'side' && !!s.two; b.b.position.x = sim.sideX('b'); b.b.rotation.y = sim.spin(); }
      // people and the Finder
      goat.group.visible = sim.goat.on; if (sim.goat.on) { const at = (CAST[s.scene] || CAST.tray).baaki; goat.group.position.set(at[0] + sim.goat.x.at, at[1] + sim.goat.y.at, at[2] - (sim.goat.x.at > 0.3 ? 0.5 : 0)); goat.group.rotation.y = sim.goat.x.goal > 1 ? 0.25 : sim.goat.x.at > 0.2 ? Math.PI + 0.2 : at[3]; } goat.shade.set({ power: sim.goat.on ? 0.6 : 0 });
      const g = sim.finder.glow.at, shake = sim.finder.shake; fGlass.tone('#ffffff', Math.min(0.95, 0.06 + g * 0.9)); for (let i = 0; i < 6; i++) pips.dye(i, i < (s.fed ?? 0) || s.awake ? [2.6, 1.7, 0.7] : '#46525f');
      if (s.scene === 'depot') {
        const d = sets.depot; sets.rack.lay(sim.rack.at, sim.base); for (const n of [34, 304]) { const c = sim.crates[n], q = d.crates[n]; q.c.visible = c.y.at < 4.6; q.c.position.y = Math.max(-0.02, c.y.at); q.lid.rotation.x = -1.95 * c.lid.at; q.shade.set({ power: 0.8 * Math.max(0, 1 - c.y.at / 2) }); q.warm.set({ power: Math.max(0, c.lid.at) * (n === 34 ? 0.35 : 0.5) * (c.y.at < 1 ? 1 : 0) }); }
        const cobs = s.open ? s.cobs : sim.gone; d.cobs.count = cobs || 0; d.cobs.visible = !!cobs; sim.tape.forEach((c, i) => { const m = d.tape[i], carried = i === 1 ? Math.min(1, Math.max(0, -c.y.at / 1.9)) : 0; m.visible = c.s.at > 0.02; m.position.set(TAPE.x + c.x.at, TAPE.y + c.y.at, TAPE.z + carried * 0.42); m.rotation.set(-0.25 * carried, 0, c.r.at); m.scale.set(Math.max(0.01, c.s.at), 1, 1); });
        d.wires.forEach((m, i) => { m.visible = !!s.tape; const c = sim.tape[i ? 2 : 0]; m.position.set(TAPE.x + c.x.at + (i ? 1 : -1) * CELL * 0.5, TAPE.y + 0.1, TAPE.z + 0.02); m.tone('#c08a45'); });
        const at34 = sim.crates[34].y.at; finder.visible = !!s.finder; finder.position.set(D.BOX.x + (s.finder === 'out' ? 0 : 0.12), 0.1 + sim.finder.y.at + sim.crates[304].y.at, D.BOX.z - 0.02); finder.rotation.set(0, -0.35, 0); if (goat.group.visible) goat.group.position.y += at34;
        const r = sim.rope.at; d.rope.visible = r > 0.03; d.rope.scale.setScalar(Math.max(0.05, r)); d.rope.position.set(D.BOX.x - 0.3 + (1 - r) * -0.95, D.BOX.h + 0.01 + (1 - r) * 0.35 + sim.crates[304].y.at, D.BOX.z + D.BOX.d / 2 + 0.01); fGlow.set({ power: g * 0.7 }); farLight.set({ power: 0.5 + 0.9 * Math.max(0, sim.flash.at), size: 1.1 + 1.2 * Math.max(0, sim.flash.at) }); beam.set({ power: 0 });
      } else farLight.set({ power: 0 });
      if (s.scene === 'tray') { const [x, y, z, r] = FINDER.tray, w = sim.beam.white.at; sets.rack.lay(1, 300); finder.position.set(x + Math.sin(t * 60 + shake * 40) * 0.012 * shake, y, z); finder.rotation.set(0, r - 0.35 * w, Math.sin(shake * 26) * 0.07 * shake); fGlow.set({ power: g * 0.9 }); beam.set({ at: [x - 0.12, y + 0.66, z + 0.3], to: [x - 2.3, y + 3.2, z + 0.2], size: [0.5, 1.5], power: w, end: 0.3 }); }   // the beam goes over their heads, towards the window
      if (s.scene === 'line') {
        const q = sets.line, n = sim.beam.to, p = sim.beam.power.at; for (let i = 0; i < 10; i++) { const l = Math.max(0, sim.lamps[i].at), tp = Math.max(0, sim.taps[i]?.at || 0), k = s.taps?.[i] || 0; q.bulbs.put(i, D.lampAt(i)); q.bulbs.dye(i, [0.4 + l * 2.2, 0.45 + l * 1.4, 0.55 + l * 0.4]); q.halo[i].set({ power: l * 0.8 }); q.tags.put(i, [i, 4.15, 0], [0, 0, 0], tp || 0.001); for (let d = 0; d < 2; d++) q.dots.put(i * 2 + d, [i + (k === 2 ? d - 0.5 : 0) * 0.32, 4.29, 0.02], [0, 0, 0], d < k ? tp * 0.72 : 0.001); q.arrows.put(i, [i, 3.97, 0.018], [0, 0, k === 2 ? Math.PI : 0], s.tags && k ? 1.45 : 0.001); }
        beam.set({ at: [FINDER.line[0] + 0.25, FINDER.line[1] + 0.57, -0.4], to: [n, 2.9, -0.02], size: [0.3, n < 1 ? 0.6 : 0.9], power: p * 0.8, end: 0.55 }); fGlow.set({ power: 0.3 + p * 0.5 }); sky.set({ power: Math.max(0, sim.sky.at) * 0.55 }); const closing = can2(s); q.gates.forEach((m, i) => { m.visible = closing; m.position.set((i ? sim.far.at : sim.near.at), 0, 0.3); m.rotation.y = i ? Math.PI : 0; }); q.span.set({ at: [sim.near.at, 0.1, 1.3], to: [sim.far.at, 0.1, 1.3], power: closing ? 0.5 : 0 });
        q.pin.visible = sim.pop.at > 0.05; q.pin.position.set(sim.pin.at, 0.02, 0.4); q.pin.scale.setScalar(Math.max(0.01, sim.pop.at) * 1.5); q.found.set({ power: s.blink ? 0.85 : 0 });
      } else sky.set({ power: 0 });
      if (s.scene === 'map') { const f = sim.fold.at; sets.map.l.rotation.y = -Math.PI * 0.99 * (1 - f); sets.map.l.position.z = 0.6 - 0.02 * (1 - f); }
      if (!['tray', 'line', 'depot'].includes(s.scene)) { fGlow.set({ power: 0 }); beam.set({ power: 0 }); }
      hintGlow.set(hint ? { at: [hint.p[0], hint.p[1], (hint.p[2] || 0) + 0.5], size: Math.min(3, Math.max(...hint.size) * 1.5), power: 0.3 + 0.25 * Math.sin(t * 4.2) } : { power: 0 });
      S.moved();
    },
  };
}
const can2 = s => s.near !== undefined || s.far !== undefined;

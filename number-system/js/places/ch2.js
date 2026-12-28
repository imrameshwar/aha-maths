// The picture of Chapter 2: the shaft through zero, on the landing of floor 3, and the Line it becomes.
// State (missing = not there): { cage, b, s, cancelled, boxB, boxS, minus:[…], lit, open, cargo:[…], home, goat, bucket,
//   chalk, bench, turned, marker, light }. It never works out any maths. Contract: design/architecture.md, section 4.
import { calm } from '../core.js';
import { makeStage } from '../stage.js';
import { play, feel } from '../sound.js';
import { C, Shape, mix } from '../models/shape.js';
import * as P from '../models/props.js';
import { makeFigure } from '../models/people.js';
import { ShaftSim, X, MID, slot, lie, LOW } from '../models/shaft-sim.js';
import { makeShaft, makeRail, makeLine } from '../models/shaft.js';
import { makeFlatShaft } from '../models/shaft-flat.js';

const CARGO = { printer: [0.36, 0.07, -0.05, 0.62], paper: [0.6, 0.07, 0.24, 0.52], ink: [0.18, 0.07, 0.3, 0.6] }, LAND = 3;
const num = n => (n < 0 ? `−${-n}` : `${n}`), read = a => { const [act, v] = a.split(':'); return v === undefined ? { act } : /^-?[\d.]+$/.test(v) ? { act, at: +v } : { act, kind: v }; };

export async function makePlace(host, { flat = false, inset } = {}) {
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.style.webkitTapHighlightColor = 'transparent';
  const sim = new ShaftSim(); let S = flat ? null : await makeStage(host), art = S ? make3d(S) : await makeFlat(host);
  let state = {}, can = [], hintAt = null, view = null, fn = () => {}, waiting = [], alive = true, W = 1, H = 1, raf = 0, last = 0, first = true, late = 0;
  const box = () => inset || (H < 420 ? { top: 52, right: 8, bottom: 30, left: 8 } : { top: 60, right: W > 700 && W / H < 1.2 ? 70 : 14, bottom: 44, left: 14 });

  // ---- which part of the world is seen ----
  function frame() {
    const s = state, y = s.cage ?? 3, name = view || (s.turned ? 'line' : 'square');
    const k = sim.turn.at;
    if (s.turned || k > 0.02) return k < 0.86 && (sim.drag || sim.turn.goal !== k || !s.turned) ? { box: [-7, -7.2 + 2.4 * k, 8.2, 7.8 - 2.6 * k] } : { box: [-5.3, -2.15, 6.2, 2.1], pitch: 0.1, fov: 22 };
    if (name === 'front') return { box: [-4.5, 2.88, -0.3, 4.3], ...(S && { yaw: 0.16, pitch: 0.05, fov: 26 }) };   // the landing with its number plates: the door of the chapter
    if (name === 'wide') return S ? { box: [-3.02, 2.86, -0.4, 4.3], yaw: 0.16, pitch: 0.05, fov: 26 } : { box: [-3.22, 2.86, -0.4, 4.3] };
    if (name === 'close') return { box: [-3.0, y - 0.22, 0.1, y + 1.45], yaw: 0.2, pitch: 0.06, fov: 26 };
    if (name === 'all') return { box: [-6.5, -8.6, 6.5, 8.4], yaw: 0.12, pitch: 0.05, fov: 24 };
    if (s.marker !== undefined) return { box: [-4.9, -5.35, 1.9, 6.3] };
    const see = [y, ...[s.lit].flat(), s.goat, s.chalk, ...can.filter(a => /^(minus|chalk):-?\d/.test(a)).map(a => +a.split(':')[1])].filter(v => typeof v === 'number');
    if (can.includes('chalk:*')) see.push(3, -2);
    let y0 = Math.min(...see) - 0.12, y1 = Math.max(...see) + 1; const n = s.s || 0, b = s.b || 0; if (n) y0 = Math.min(y0, y - (n > 5 ? 0.95 : 0.35)); if (b) y1 = Math.max(y1, y + (b > 5 ? 2.0 : 1.45));
    if (y1 - y0 < 6) { const m = 6 - (y1 - y0), up = Math.max(0.2, Math.min(0.8, 0.5 + (y - (y0 + y1) / 2) * -0.12)); y0 -= m * (1 - up); y1 += m * up; } return { box: [-4.86, y0, 4.76, y1] };
  }

  // ---- time: one step for the numbers, then one drawing ----
  const step = dt => {
    sim.look(frame()); const on = sim.step(dt); if (hintAt) late += dt; art.draw(sim, state, box(), { hint: hintAt && loc(hintAt), t: late, can, loc }); const more = on || (hintAt && late < 6);
    if (!sim.busy) { const w = waiting; waiting = []; w.forEach(r => r()); } return !!more;
  };
  function tick(now) { raf = 0; if (!alive) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (step(dt)) raf = requestAnimationFrame(tick); else last = 0; }
  const run = () => { if (!alive) return; if (S) S.frame(step); else if (!raf) raf = requestAnimationFrame(tick); };
  const still = () => { sim.jump(); sim.look(frame(), true); art.draw(sim, state, box(), { hint: hintAt && loc(hintAt), t: 1, can, loc }); };

  // ---- sounds and small reactions ----
  sim.beat = (name, x) => {
    if (name === 'hang') { play.stone?.(); feel?.('stone'); } if (name === 'tie') play.squeak?.(); if (name === 'unhook') play.snap?.(); if (name === 'free') play.pop?.();
    if (name === 'start') play.lurch?.({ vol: 0.6 }); if (name === 'floor') play.floor?.({ vol: 0.7 }); if (name === 'stop') { play.land?.(); art.react('pakka', 'land'); } if (name === 'door') play.door?.();
    if (name === 'start' && x < -1.5) art.react('pakka', 'fright');
  };

  // ---- places in the picture ----
  function loc(a) {
    const { act, kind, at } = read(a), y = sim.cage.y, k = sim.turn.at, w = (px, py) => lie(px, py, k);
    if (act === 'hang') { const n = slot(state[kind] || 0), up = kind === 'b' ? 1 : -1; return [n.x, y + sim.railY(n.x) + up * (n.len + 0.36)]; }
    if (act === 'pull') { const t = sim.items.filter(i => i.k === kind && i.phase !== 'out').at(-1); return t ? [t.x, y + t.y + (kind === 'b' ? 0.4 : -0.34)] : null; }
    if (act === 'pair') { const i = state.cancelled || 0, n = slot(i); return [n.x, y + 0.5]; }
    if (act === 'minus' || act === 'chalk') return typeof at === 'number' ? w(X.plate + (act === 'minus' ? -0.25 : 0) + (LOW - X.plate) * k, at + MID) : null;
    if (act === 'marker') return w(X.cage, (at ?? sim.marker.at) + MID); if (act === 'light') return w(X.cage, (at ?? sim.light.at) + MID); if (act === 'turn') return [0, 0.5]; return null;
  }
  const page = p => art.toPage(p[0], p[1]), allowed = a => can.includes(a) || can.includes(a.split(':')[0] + ':*');
  const targets = () => { const out = []; for (const a of can) { if (a.endsWith(':*')) { const t = a.slice(0, -2); if (t === 'chalk' || t === 'minus') for (let n = t === 'minus' ? -5 : -5; n <= (t === 'minus' ? -1 : 5); n++) out.push(`${t}:${n}`); } else out.push(a); } return out; };
  const fire = a => { feel?.('tap'); fn({ ...read(a), state }); };

  // ---- one finger ----
  let hand = null; const spot = e => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const token = document.createElement('div'); token.setAttribute('aria-hidden', 'true'); token.style.cssText = `position:absolute;left:0;top:0;width:34px;height:11px;margin:-6px 0 0 -17px;border-radius:7px;background:${C.teal};box-shadow:0 0 18px ${C.teal}88;pointer-events:none;opacity:0;will-change:transform`; host.append(token);
  function down(e) {
    if (e.button) return; const p = spot(e), has = n => can.some(a => a.split(':')[0] === n); hand = { p, moved: false, id: e.pointerId };
    if (has('marker') || has('light')) hand.kind = has('marker') ? 'marker' : 'light'; else if (has('turn')) hand.kind = 'turn'; else if (has('minus')) hand.kind = 'minus';
    if (hand.kind) { host.setPointerCapture?.(e.pointerId); if (hand.kind !== 'turn') move(e); }
  }
  function move(e) {
    if (!hand) return; const p = spot(e); if (dist(p, hand.p) > 7) hand.moved = true; if (!hand.kind) return;
    const w = art.toWorld(p[0], p[1]), k = sim.turn.at, along = (k > 0.5 ? w[0] : w[1]) - MID;
    if (hand.kind === 'marker') { const n = Math.max(-5, Math.min(5, Math.round(along))); sim.marker.goal = n; if (n !== hand.n) { if (hand.n !== undefined) play.tick?.(); hand.n = n; } run(); }
    if (hand.kind === 'light') { sim.light.goal = hand.n = Math.max(-2, Math.min(2.4, along)); run(); }
    if (hand.kind === 'turn') { const g = Math.max(0, Math.min(1, ((p[0] - hand.p[0]) + (p[1] - hand.p[1]) * 0.5) / Math.min(260, W * 0.6))); sim.drag = true; sim.turn.at = sim.turn.goal = g; hand.n = g; run(); }
    if (hand.kind === 'minus' && hand.moved) { token.style.opacity = 1; token.style.transform = `translate(${p[0]}px,${p[1] - 26}px)`; }
  }
  function up(e) {
    if (!hand) return; const h = hand, p = spot(e); hand = null; sim.drag = null; token.style.opacity = 0; const near = (at, list, r) => list.map(a => [a, loc(a)]).filter(x => x[1]).map(([a, l]) => [a, dist(page(l), at)]).filter(x => x[1] < r).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (h.kind === 'marker' && h.n !== undefined) return fire(`marker:${h.n}`); if (h.kind === 'light' && h.n !== undefined) { const v = Math.round(h.n * 2) / 2; sim.light.goal = v; run(); return fire(`light:${v}`); }
    if (h.kind === 'turn') { if (h.n > 0.3) { sim.turn.goal = 1; play.creak?.(); run(); return fire('turn'); } sim.turn.goal = 0; run(); return; }
    if (h.moved && h.kind !== 'minus') return; const hit = near(h.moved ? [p[0], p[1] - 26] : p, targets(), Math.max(34, art.scale * 0.62)); if (hit) { if (hit.startsWith('minus')) play.chalk?.(); fire(hit); }
  }
  host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', () => { hand = null; sim.drag = null; token.style.opacity = 0; });
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; W = w; H = h; art.size(w, h, box()); if (!first) { sim.look(frame(), true); run(); } }, watch = new ResizeObserver(size); watch.observe(host); size();

  if (S) S.onLost = async () => { art.dispose(); S = null; art = await makeFlat(host); if (!alive) return art.dispose(); size(); art.state(state, false); still(); };   // the phone took the graphics card away: go on as a drawing
  const place = {
    show(next, { animate = true } = {}) {
      const go = animate && !first && !calm(); state = { ...next }; for (const [a, b] of [['balloons', 'b'], ['stones', 's'], ['signs', 'minus'], ['guess', 'chalk']]) if (state[a] !== undefined) { state[b] = state[a]; delete state[a]; } if (state.cage === undefined) state.cage = (state.b || 0) - (state.s || 0); sim.hideCage = state.marker !== undefined && !state.turned; art.state(state, go); sim.set(state, go); late = 0;
      if (first) { first = false; sim.look(frame(), true); } if (!go) { still(); if (S) S.redraw(); return Promise.resolve(); }
      return new Promise(r => { waiting.push(r); setTimeout(r, 3200); run(); });
    },
    can(list, { point } = {}) { can = [list || []].flat(); hintAt = point || null; late = 0; host.style.touchAction = can.some(a => /^(marker|light|turn|minus)/.test(a)) ? 'none' : 'pan-y'; if (S) S.canvas.style.touchAction = host.style.touchAction; if (calm()) still(); else run(); },
    do(a) { if (!allowed(a)) return false; fire(a); return true; },   // the same as touching it in the picture
    on(f) { fn = f || (() => {}); },
    view(name) { view = name || null; if (calm()) { still(); return Promise.resolve(); } return new Promise(r => { waiting.push(r); setTimeout(r, 1600); run(); }); },
    react(who, move) { return art.react(who, move); },   // 'pakka','stamp' · 'vahida','away' · 'baaki','eat'
    at(name) {   // where someone or something is, 0..1 of the picture, for the tick from the words to the speaker
      sim.look(frame()); const y = sim.cage.goal, p = { vahida: [-2.4, LAND + 0.9], pakka: [X.cage - 0.36, y + 0.84], cage: [X.cage, y + 0.5], rail: [2.4, y + 0.5], wire: state.home ? [-2.96, LAND + 0.36] : [X.cage + 0.36, y + 0.4], baaki: state.goat !== undefined ? [-3.2, state.goat + 0.45] : null }[name] || (name.startsWith('door:') ? [X.door, +name.slice(5) + 0.45] : null);
      if (!p || state.turned) return null; const [a, b] = art.aimed(p, sim, W, H, box()); return a < 0 || b < 0 || a > W || b > H ? null : [a / W, b / H];
    },
    say() {
      const s = state, b = s.b || 0, n = s.s || 0, y = num(s.cage ?? 0); if (s.turned) return [`The shaft lies on its side and is the Line: lamps from −5 to 5.${s.light !== undefined ? ` Light from −1 to ${num(s.light)}.` : ''}${s.marker !== undefined ? ` Marker at ${num(s.marker)}, its twin at ${num(-s.marker)}.` : ''}`, `सुरंग लेटकर लाइन बन गई है: −5 से 5 तक लैंप।${s.light !== undefined ? ` −1 से ${num(s.light)} तक रोशनी।` : ''}${s.marker !== undefined ? ` निशान ${num(s.marker)} पर, जोड़ीदार ${num(-s.marker)} पर।` : ''}`];
      if (s.marker !== undefined) return [`Floors 5 to −5. Marker at ${num(s.marker)}, its twin at ${num(-s.marker)}.`, `मंज़िलें 5 से −5। निशान ${num(s.marker)} पर, जोड़ीदार ${num(-s.marker)} पर।`];
      if (s.sealed) return [`Cage at floor ${y}. On the rail: ${b} balloons, ${n} sealed sacks.`, `पिंजरा मंज़िल ${y} पर। रेल पर ${b} गुब्बारे, ${n} बंद बोरियाँ।`];
      return [`Cage at floor ${y}. On the rail: ${b} balloons, ${n} stones.${s.goat !== undefined ? ` Baaki is at floor ${num(s.goat)}.` : ''}`, `पिंजरा मंज़िल ${y} पर। रेल पर ${b} गुब्बारे, ${n} पत्थर।${s.goat !== undefined ? ` बाक़ी मंज़िल ${num(s.goat)} पर है।` : ''}`];
    },
    where: a => { const l = loc(a); return l && page(l); },   // page pixel of an action, for tests
    sim, get state() { return state; }, get stage() { return S; },
    dispose() { alive = false; cancelAnimationFrame(raf); watch.disconnect(); token.remove(); host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', up); waiting.forEach(r => r()); art.dispose(); },
  };
  return place;
}

// ---- 3D ----
function make3d(S) {
  S.air({ near: 5, far: 34, amount: 1, deep: [-6.5, -12], horizon: 0.45, spread: 0.75, up: '#93a7bc', down: '#3d4a5f', moon: '#6a86a3' });
  const sh = makeShaft(S), line = makeLine(S), G = sh.group, rail = makeRail(S, { parent: G, at: [X.rail, 0, 0.1] }), fresh = (s, n) => S.mesh(s, { count: n, parent: G });
  const balls = fresh(P.balloon(), 14), stones = fresh(P.stone(), 14), cs = new Shape(); cs.tube([[0, 0, 0], [0, -1, 0]], 0.0125, C.rope, { sides: 4, caps: [false, false] }); const cords = fresh(cs, 28);
  const vahida = makeFigure(S, 'vahida', { parent: G, at: [-2.44, LAND + 0.002, 0.2], k: 0.5, rot: [0, 0.3, 0], seed: 1 }), goat = makeFigure(S, 'baaki', { parent: G, at: [-5.2, 0, 0.18], k: 0.6, rot: [0, -0.3, 0] }); goat.group.visible = false;
  const lan = S.mesh(P.lantern(0.85), { parent: G, at: [-2.86, LAND + 0.93, 0.3] }), lanGlow = S.halo({ parent: lan, at: [0, -0.16, 0.06], size: 1.7, color: '#ffb155', power: 0.8, core: 0.8 }), shades = [S.shade({ parent: vahida.group, at: [0, 0.012, 0], size: [0.75, 0.6], power: 0.75 }), S.shade({ parent: goat.group, at: [0, 0.012, 0], size: [1.1, 0.6], power: 0.75 })];
  const cargo = Object.fromEntries(Object.entries(CARGO).map(([n, [x, y, z, k]]) => { const m = S.mesh(P[n](), { parent: sh.cage, at: [x, y, z], k }); m.visible = false; return [n, m]; }));
  const home = S.mesh(P.printer(), { parent: G, at: [-2.96, LAND + 0.003, 0.16], k: 0.66 }), homeGlow = S.halo({ parent: home, at: [0, 0.3, 0.2], size: 0.9, power: 0 }), bucket = S.mesh(P.bucket(), { parent: G, at: [-2.32, -2, 0.16], k: 0.8 }); home.visible = bucket.visible = false;
  const loads = [balls, stones, cords, rail.mesh, ...Object.values(cargo)];   // they melt away together with the house when it lies down
  // marker, its pale twin, the light on the Line
  const hoop = (col, glow, dash) => { const s = new Shape(), pts = Array.from({ length: 25 }, (_, i) => [Math.cos(i / 12 * Math.PI) * 0.33, Math.sin(i / 12 * Math.PI) * 0.33, 0]); s.in({ glow }, () => { if (dash) for (let i = 0; i < 24; i += 3) s.tube(pts.slice(i, i + 3), 0.022, col, { sides: 5 }); else s.tube(pts, 0.036, col, { sides: 6, caps: [false, false] }); }); return s; };
  const mark = S.mesh(hoop(C.amber, 0.9), { parent: G }), twin = S.mesh(hoop('#b9c9d6', 0.6, true), { parent: G }), mGlow = S.halo({ parent: mark, at: [0, 0, 0.05], size: 1.7, power: 0 }); mark.visible = twin.visible = false;
  const ray = S.beam({ parent: G, at: [X.cage, 0, 0.12], to: [X.cage, 0.1, 0.12], size: [0.95, 0.95], power: 0, color: '#ffc36a', end: 1 }), trail = S.beam({ parent: G, at: [X.cage, MID, 0.1], to: [X.cage, MID, 0.1], size: [0.22, 0.22], power: 0, end: 1 }), trail2 = S.beam({ parent: G, at: [X.cage, MID, 0.1], to: [X.cage, MID, 0.1], size: [0.16, 0.16], power: 0, end: 1, color: '#9fb6c8' }), hintGlow = S.halo({ at: [0, 0, 0.7], size: 1.2, power: 0, color: C.amber, core: 0 }), headGlow = S.halo({ parent: G, power: 0, size: 1.6 });
  S.lamp(1, { at: [-2.7, LAND + 0.8, 0.85], power: 1.15, reach: 2.9 }); S.lamp(0, { power: 1.35, reach: 4.2 }); S.lamp(3, { at: [-1, 8, 6], color: '#5d8bb0', power: 0.32, reach: 30 }); S.lamp(4, { at: [0, 3, 5], color: '#ffe2c0', power: 0.6, reach: 13 });
  const mirrors = Array.from({ length: 11 }, (_, i) => S.halo({ at: [i - 5 + MID, line.water - 1.5, 2.2], size: [0.36, 2.6], power: 0, core: 0, near: 9 })), mists = [[-3, -0.7, -3, 9, 1.6], [4, -0.5, -4, 11, 2], [0.5, 1.2, -9, 16, 3.4], [-4, -2.6, 2.4, 9, 1.1]].map(([x, y, z, w, h], i) => S.mist({ at: [x, y, z], size: [w, h], seed: i + 1, power: 0, color: '#355269', drift: 0.03 }));
  let bench = null, sacks = null, st = {};   // sacks: made only where a sealed sack hangs (Jump ahead)
  return {
    get scale() { return S.scale; }, size(w, h, ins) { S.inset(ins); }, dispose: S.dispose,
    toPage(x, y) { const r = S.canvas.getBoundingClientRect(), p = S.project([x, y, 0.2]); return [p.x - r.left, p.y - r.top]; },
    aimed(p, sim) { const now = sim.shot; S.look(sim.aim); const q = this.toPage(...p); S.look(now); return q; },   // where p will be when the camera has arrived
    toWorld(px, py) { const r = S.canvas.getBoundingClientRect(), p = S.ground({ clientX: px + r.left, clientY: py + r.top }, 0.2); return [p.x, p.y]; },
    react(who, m) { if (m === 'land') return; return { pakka: sh.pakka, vahida, baaki: goat }[who]?.play(m); },
    state(s, go) {
      for (const n in cargo) cargo[n].visible = !s.home && !!s.cargo?.includes(n); if (s.home && !home.visible) homeGlow.set({ power: 0.5 }); home.visible = !!s.home; if (!s.home) homeGlow.set({ power: 0 }); bucket.visible = !!s.bucket;
      if (s.goat !== undefined && s.goat !== st.goat) { goat.group.position.y = s.goat; goat.group.visible = true; if (go) { goat.play('walk'); [0, 230, 460, 690].forEach((d, i) => setTimeout(() => play.hoof?.({ vol: 0.6, pitch: 1 + i * 0.03 }), d)); } }
      if (s.bench && !bench) bench = makeBench(S, G); if (bench) bench.visible = !!s.bench; S.uniforms.uDeep.value.set(...(s.bench ? [-90, -99] : [-6.5, -12])); vahida.group.visible = lan.visible = !s.bench; st = s;
    },
    draw(sim, s, ins, { hint, t }) {
      const y = sim.cage.y, k = sim.turn.at; S.look(sim.shot);
      sh.setFloor(y, sim.sway.at); if (k !== this.k) { this.k = k; sh.lie(k); line.mesh.fade(Math.max(0, Math.min(1, 2.38 - k * 3))); line.mesh.position.y = -6.5 * Math.cos(k * Math.PI / 2);   // it rises from below once the doors and Vahida are gone: never everything at once
        for (const m of loads) m.material.uniforms.uFade.value = sh.gone; const f = Math.max(0, 1 - k * 2.4); vahida.group.visible = f > 0 && !s.bench; vahida.mesh.fade(1 - f); lan.visible = f > 0; for (const m of [home, bucket]) m.material.uniforms.uFade.value = 1 - f; home.visible = !!s.home && f > 0; bucket.visible = !!s.bucket && f > 0; homeGlow.set({ power: s.home ? 0.5 * f : 0 }); lanGlow.set({ power: 0.8 * f }); sh.glow.set({ power: 0.85 * f }); shades[0].set({ power: 0.75 * f }); S.lamp(1, { power: 0.95 * f }); }
      if (k < 0.02) vahida.group.visible = lan.visible = !s.bench && sim.shot.box[3] + 2 > LAND;   // not drawn while she is out of sight
      sh.cage.visible = !sim.hideCage && sh.gone < 0.99; rail.group.visible = balls.visible = stones.visible = cords.visible = sh.cage.visible; if (sim.hideCage) sh.glow.set({ power: 0 }); else if (k === 0) sh.glow.set({ power: 0.85 }); sh.rope.visible = sh.cage.visible;
      for (const [n, o] of sim.floors) { const i = n - sh.bottom, q = sh.state[i]; if (q) { q.lit = o.lit.at; q.open = Math.max(0, o.open.at); q.minus = o.minus.at; q.ring = Math.max(0, o.ring.at); } } sh.paint();
      const lit = [s.lit].flat()[0]; if (typeof lit === 'number' && k < 0.4) S.lamp(2, { at: [X.door, lit + 0.75, 0.25], power: 0.9 * (sim.floors.get(lit)?.lit.at || 0), reach: 2 }); else S.lamp(2, { power: 0 }); S.lamp(4, { at: k > 0.5 ? [0.5, 2, 6] : [1.8, y + 1.6, 5.5], power: 0.72 - 0.3 * k }); const real = !s.bench && k < 0.86; sh.walls.visible = real; sh.plates.visible = sh.bulbs.visible = !s.bench; sh.leaf.visible = sh.inside.visible = !s.bench && k < 0.46; if (!real) lanGlow.set({ power: 0 });
      rail.group.position.y = y + 0.52; rail.bow(sim.bow.at); let ib = 0, is = 0, ic = 0, iq = 0;
      if (!sacks && sim.items.some(o => o.seal)) loads.push(sacks = fresh(P.bag(1, { sealed: true, k: 1.15 }), 4));
      for (const o of sim.items) {
        if (ib > 13 || is > 13) break; const up = o.k === 'b', m = up ? balls : o.seal ? sacks : stones, i = up ? ib++ : o.seal ? iq++ : is++, row = Math.floor(o.i / 5), z = 0.26 - row * 0.24, sz = o.hide ? 0 : 1 - 0.1 * o.dim.at; m.put(i, [o.x, y + o.y, z], [0, up ? 0.12 : ((o.id * 37) % 7 - 3) * 0.05, o.r || 0], sz); m.dye(i, mix('#ffffff', '#5b6a7a', o.dim.at * 0.8));
        if (o.phase === 'on') { const n = sim.knot(o), a = Math.atan2(o.x - n.hx, n.hy - o.y), len = Math.hypot(o.x - n.hx, n.hy - o.y); cords.put(ic++, [n.hx, y + n.hy, z - 0.06], [0, 0, a], [1, len, 1]); }
      }
      balls.count = ib; stones.count = is; if (sacks) sacks.count = iq; cords.count = ic;
      const gx = sim.goat.x; goat.group.position.x = gx.at; goat.group.visible = gx.at > -5 && k < 0.3; goat.group.rotation.y = gx.goal < -5 ? Math.PI + 0.3 : -0.3;
      const has = s.marker !== undefined, m = sim.marker.at; mark.visible = twin.visible = has; mark.position.set(X.cage, m + MID, 0.34); twin.position.set(X.cage, -m + MID, 0.3); mGlow.set({ power: has ? 0.75 : 0 }); trail.set({ at: [X.cage, MID, 0.2], to: [X.cage, m + MID, 0.2], power: has && Math.abs(m) > 0.05 ? 0.75 : 0 }); trail2.set({ at: [X.cage, MID, 0.2], to: [X.cage, -m + MID, 0.2], power: has && Math.abs(m) > 0.05 ? 0.4 : 0 });
      const li = sim.light.at, on = s.light !== undefined || li > -0.98; ray.set({ at: [X.cage, -1 + MID, 0.12], to: [X.cage, li + MID, 0.12], power: on && Math.abs(li + 1) > 0.03 ? 0.62 : 0 }); headGlow.set({ at: [X.cage, li + MID, 0.2], power: on ? 0.8 : 0 });
      for (let i = 0; i < 11; i++) { const n = i - 5, lit = Math.max(n === 0 ? 0.7 : 0, sim.floors.get(n)?.minus.at * 0.4 || 0, s.light !== undefined && n >= Math.min(-1, li) - 0.1 && n <= li + 0.1 ? 0.8 : 0); mirrors[i].set({ power: lit * 0.5 * Math.max(0, k * 2 - 1) }); } mists.forEach((m, i) => m.set({ power: (0.34 + 0.05 * i) * Math.max(0, k * 2 - 1) }));
      hintGlow.set(hint ? { at: [hint[0], hint[1], 0.75], power: 0.35 + 0.3 * Math.sin(t * 4.2), size: 1.25 } : { power: 0 });
    },
  };
}
// a small wooden model on the bench: numbers −10 to 6 on a board
function makeBench(S, parent) {
  const s = new Shape(); s.box(9.6, 18.4, 0.2, '#6d4c32', { at: [0, -1.5, -0.95], cut: 0.05 }); for (let i = 0; i < 6; i++) s.box(1.5, 18.2, 0.03, mix('#7a5638', '#8b6442', (i % 3) / 2), { at: [-4 + i * 1.6, -1.5, -0.84], cut: 0.01 });
  for (let f = -10; f <= 6; f++) { s.box(f ? 1.5 : 9.4, f ? 0.03 : 0.06, 0.04, f ? '#c79a5a' : '#ffc665', { at: [f ? -2.9 : 0, f, -0.78], cut: 0.004 }); s.in({ glow: 0.55 }, () => s.mark(num(f), 0.46, { at: [-3.75, f + 0.42, -0.8], ink: f ? '#f4e4c4' : '#ffd58d' })); } for (const x of [-2.1, -0.3]) s.tube([[x, -10, -0.4], [x, 7, -0.4]], 0.03, '#d8b57d', { sides: 6 }); return S.mesh(s, { parent });
}

// ---- flat ----
async function makeFlat(host) {
  const f = await makeFlatShaft(host), { N, pic } = f, va = f.person('vahida', { turn: 0.35, lamp: [-0.7, 1.7, 2.6], power: 5.6, color: '#ffe2bd' }), go = f.person('baaki', { turn: -0.3, height: 170 }), pr = f.thing(P.printer()), parts = { printer: pr, paper: f.thing(P.paper(), { height: 90 }), ink: f.thing(P.ink(), { height: 90 }) }, bk = f.thing(P.bucket(), { height: 90 }); let W = 1, H = 1, st = null;
  f.extra.innerHTML = `<g class="land"><circle cx="-262" cy="-374" r="120" fill="${f.u('glow')}" opacity=".7"/>${pic(f.thing(P.lantern(0.85), { height: 90 }), -2.62, LAND + 0.93, 1)}<ellipse cx="-242" cy="-299" rx="26" ry="4" fill="#02060c" opacity=".5"/>${pic(va, -2.42, LAND, 0.45)}</g><g class="home">${pic(pr, -2.96, LAND, 0.66)}</g><g class="bucket">${pic(bk, -2.32, -2, 0.8)}</g><g class="goat">${pic(go, 0, 0, 0.5)}</g><g class="bench"></g>`;
  f.over.innerHTML = `<rect class="ray" fill="${f.u('beam')}" width="90"/><path class="trail" stroke="${C.amber}" stroke-width="7" opacity=".7"/><path class="trail2" stroke="#9fb6c8" stroke-width="5" opacity=".6" stroke-dasharray="8 8"/><g class="mark"><circle r="70" fill="${f.u('glow')}"/><circle r="33" fill="none" stroke="${C.amber}" stroke-width="7"/></g><circle class="twin" r="33" fill="none" stroke="#b9c9d6" stroke-width="4.5" stroke-dasharray="13 9"/><circle class="hint" r="58" fill="none" stroke="${C.amber}" stroke-width="5"/>`;
  f.cargo.innerHTML = Object.entries(CARGO).map(([n, [x, y, , k]]) => `<g class="c-${n}">${pic(parts[n], x, y, k)}</g>`).join('');
  const $ = c => f.svg.querySelector('.' + c), on = (e, v) => { e.style.display = v ? '' : 'none'; }, A = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  return {
    get scale() { return f.scale; }, size(w, h) { W = w; H = h; }, toPage: f.toPage, aimed: (p, sim, w, h, i) => f.aimed(p[0], p[1], sim, w, h, i), toWorld: f.toWorld, dispose: f.dispose, react(w, m) { if (m !== 'land') f.react(w, m); },
    state(s) { for (const n in CARGO) on($('c-' + n), !s.home && s.cargo?.includes(n)); on($('home'), s.home); on($('bucket'), s.bucket); on($('land'), !s.bench && !s.turned); f.walls.style.display = s.bench ? 'none' : ''; f.doorsG.style.display = s.bench ? 'none' : ''; const b = $('bench'); on(b, s.bench);
      if (s.bench && !b.innerHTML) { let d = `<rect x="-480" y="-700" width="960" height="1760" rx="12" fill="#6d4c32"/>`; for (let i = 0; i < 6; i++) d += `<rect x="${-475 + i * 160}" y="-690" width="150" height="1740" fill="#7f5b3b" opacity="${0.4 + (i % 3) * 0.2}"/>`; for (let n = -10; n <= 6; n++) d += `<path d="M${n ? -365 : -470} ${-n * 100}H${n ? -215 : 470}" stroke="${n ? '#c79a5a' : '#ffc665'}" stroke-width="${n ? 3 : 6}"/><text x="-385" y="${-n * 100 - 22}" text-anchor="middle" font-family="Yatra One" font-size="58" fill="${n ? '#f4e4c4' : '#ffd58d'}">${num(n)}</text>`; b.innerHTML = d; f.extra.prepend(b); } st = s; f.svg.setAttribute('data-s', JSON.stringify(st).length); },
    draw(sim, s, ins, { hint, t }) {
      f.draw(sim, W, H, ins); const k = sim.turn.at; f.extra.style.opacity = Math.max(0, 1 - k * 2.4); on($('goat'), sim.goat.x.at > -5); A($('goat'), { transform: `translate(${N(sim.goat.x.at)} ${N(-sim.goat.y)})` });
      const has = s.marker !== undefined, m = sim.marker.at, cx = N(X.cage); for (const c of ['mark', 'twin', 'trail', 'trail2']) on($(c), has); if (has) { A($('mark'), { transform: `translate(${cx} ${N(-m - MID)})` }); A($('twin'), { cx, cy: N(m - MID) }); A($('trail'), { d: `M${cx} ${N(-MID)}V${N(-m - MID)}` }); A($('trail2'), { d: `M${cx} ${N(-MID)}V${N(m - MID)}` }); }
      const li = sim.light.at, lo = Math.min(-1, li), hi = Math.max(-1, li); on($('ray'), (s.light !== undefined || li > -0.98) && hi - lo > 0.02); A($('ray'), { x: cx - 45, y: N(-hi - MID), height: Math.max(1, N(hi - lo)) });
      on($('hint'), !!hint); if (hint) { const a = k * Math.PI / 2, c = Math.cos(a), q = Math.sin(a), x = hint[0] * c - hint[1] * q, y = hint[0] * q + hint[1] * c; A($('hint'), { cx: N(x), cy: N(-y), r: 50 + 8 * Math.sin(t * 4.2) }); }
    },
  };
}

// How Chapter 1 moves: crates, tape, light-cubes that pack and open, the Finder's beam. Pure numbers, no drawing, so the 3D and
// the flat picture move alike. One unit = one metre, and one light-cube is 0.1. It shows what it is told and works out no sum.
import { Soft } from './shaft-sim.js';
export const BAY = { h: [-1.95, -0.33], t: [-0.33, 1.13], u: [1.13, 1.95] }, DECK = 0.5, CELL = 0.5;   // the three bays, the tray's floor, a box of the tape
export const ROWS = 9, PITCH = 0.62, COLS = [[-2.42, 1], [-1.7, 2], [-0.98, 3], [1.62, 7], [2.34, 8], [3.06, 9]];   // the rack: rows, their distance, [x, last digit]
export const mid = k => (BAY[k][0] + BAY[k][1]) / 2;
export const TAPE = { x: 0.2, y: 2.12, z: 0.5 };
const S = (at, w = 9, d = 0.72) => new Soft(at, w, d), TILT = 0.5;
export const FINDER = { tray: [1.42, 0.82, -1.0, -0.25, 1.3], line: [-0.82, 3.45, -0.77, 1.2, 1.35] };
export const LIGHT = Math.SQRT2;   // where the far light is, in lamps from 0; drawn only after the learner has closed the gap

export class DepotSim {
  constructor() {
    this.scene = null; this.beat = () => {}; this.queue = []; this.id = 0; this.items = []; this.plates = []; this.cam = null;
    this.tape = [0, 1, 2].map(i => ({ x: S(0), y: S(0), r: S(0, 7, 0.4), s: S(0, 14, 0.6), n: [3, 0, 4][i] }));
    this.crates = { 34: { y: S(0, 4.6, 0.6), lid: S(0, 6, 0.42) }, 304: { y: S(5, 4.6, 0.6), lid: S(0, 6, 0.42) } }; this.rack = S(0, 3.4, 1); this.gone = 0; this.base = 0;
    this.finder = { y: S(0, 6, 0.55), glow: S(0, 6), shake: 0 }; this.goat = { x: S(0, 2.4, 1), y: S(0, 9), on: false }; this.rope = S(1, 6);
    this.lid = { y: S(3.6, 7, 0.55), a: S(0, 9, 0.25) }; this.turn = S(0, 4.6, 0.8); this.cx = S(0, 5); this.fold = S(0, 4.4, 0.72);
    this.beam = { to: 0, power: S(0, 9), white: S(0, 5) }; this.near = S(0, 7, 0.75); this.far = S(9, 4, 0.9); this.pin = S(3, 9, 0.6); this.lamps = Array.from({ length: 10 }, () => S(0, 6)); this.taps = {}; this.sky = S(0, 9); this.flash = S(0, 13); this.pop = S(0, 12, 0.5);
    this.clock = 0; this.held = null;
  }
  // ---- what happens later, in order; a new touch hurries it ----
  later(s, fn) { this.queue.push({ at: this.clock + s, fn }); this.queue.sort((a, b) => a.at - b.at); }
  flush() { let n = 0; while (this.queue.length && n++ < 200) this.queue.shift().fn(); }
  every(f) { for (const v of Object.values(this)) walk(v, f, 0); }

  // ---- where a piece stands ----
  base5(k) { return this.state?.five && k !== 'u' ? 0.25 : k === 'u' ? 0.05 : 0.5; }
  tray(key) { return this.scene === 'pair' ? [0, key === 'a' ? 1.72 : 0, key === 'a' ? -0.2 : 0.25] : [0, 0, 0]; }
  slot(key, k, i, n) {
    if (this.scene === 'side') return k === 'u' ? [-0.42 + i * 0.27, 0.05, 0.12 + i * 0.16] : [0.02, 0.5, -0.56 + i * 0.22];
    const [ox, oy, oz] = this.tray(key), y = oy + DECK, five = this.state?.five;
    if (k === 'h' && five) return [ox + BAY.h[0] + 0.32 + i * 0.5, y + 0.25, oz + 0.05 - i * 0.16];
    if (k === 'h') return [ox + BAY.h[0] + 0.56 + i * Math.min(0.2, 0.5 / Math.max(1, n - 1)), y + 0.5, oz + 0.26 - i * 0.125];
    if (k === 't') { const row = Math.floor(i / 10), c = i % 10; return i === 9 && n === 10 ? [ox + BAY.t[0] + 0.76, y + 0.64, oz + 0.12] : [ox + BAY.t[0] + 0.12 + c * (n > 10 ? 0.135 : 0.152), y + (five ? 0.25 : 0.5), oz + 0.02 - row * 0.2]; }   // the tenth finds no room and rides on top
    const per = n > 20 ? 6 : 5; return [ox + BAY.u[0] + (n > 20 ? 0.085 : 0.135) + (i % per) * (n > 20 ? 0.128 : 0.138), y + 0.05 + Math.floor(i / per) * 0.104, oz + 0.22 - Math.floor(i / per) * 0.03];
  }
  pile(key, k) { return this.items.filter(i => i.tray === key && i.k === k && !i.gone); }
  add(key, k, at, o = {}) { const p = at || [0, 0, 0], it = { id: ++this.id, tray: key, k, x: S(p[0]), y: S(p[1], 10, 0.62), z: S(p[2]), s: S(1, 14, 0.5), hot: S(0, 5), r: [0, 0, 0], ...o }; this.items.push(it); return it; }
  arrange(key, k, go, gap = 0) {
    const all = this.pile(key, k); all.forEach((it, i) => {
      const p = this.slot(key, k, i, all.length), put = () => { it.x.goal = p[0]; it.y.goal = p[1]; it.z.goal = p[2]; if (!go) { it.x.jump(); it.y.jump(); it.z.jump(); } }; if (gap && go) this.later(i * gap, put); else put();
    });
  }
  count(key, want, go) {
    const have = k => this.pile(key, k).length, d = k => (want[k] || 0) - have(k), big = { u: 't', t: 'h' };
    if (go) {
      for (const k of ['u', 't']) {
        if (d(k) === -10 && d(big[k]) === 1) return this.pack(key, k);
        if (d(k) === 10 && d(big[k]) === -1) return this.burst(key, big[k]);
      }
    }
    for (const k of ['h', 't', 'u']) {
      let n = d(k); if (!n) continue;
      if (n < 0) for (const it of this.pile(key, k).slice(n)) { if (go) this.leave(it, key, k); else this.drop(it); }
      for (let i = 0; i < n; i++) { const p = this.slot(key, k, have(k), want[k]); this.add(key, k, go ? [p[0], p[1] + 1.1 + i * 0.12, p[2]] : p); }
      this.arrange(key, k, go); if (go && n > 0) this.later(0.3, () => this.beat('land'));
    }
  }
  drop(it) { it.gone = true; this.items = this.items.filter(x => x !== it); }
  leave(it, key, k) {   // into the Finder's hopper, or off the tray
    it.gone = true; const [fx, fy, fz] = FINDER.tray, eat = this.scene === 'tray' && this.state.fed !== undefined;
    if (!eat) { it.y.goal = it.y.at + 1.3; it.s.goal = 0; this.later(0.4, () => this.drop(it)); return; }
    it.y.w = 9; it.x.goal = fx; it.z.goal = fz; it.y.goal = fy + 1.25; this.later(0.3, () => { it.y.goal = fy + 0.8; it.s.goal = 0.2; }); this.later(0.44, () => { this.drop(it); this.finder.shake = 1; this.beat('eat', this.state.fed); });
  }
  // ten small ones become one big one, and the other way: the same cubes, never a trick
  pack(key, k) {
    const ten = this.pile(key, k).slice(0, 10), up = k === 'u' ? 't' : 'h', c = this.slot(key, k, 4, 9), lift = k === 't' ? 0.1 : 0;
    ten.forEach((it, i) => { it.gone = true; it.hot.goal = 1; if (k === 't') { it.x.goal = c[0] - 0.45 + i * 0.1; it.y.goal = c[1] + lift; } else { it.x.goal = c[0]; it.y.goal = c[1] + i * 0.1; } it.z.goal = c[2] + 0.12; it.x.w = it.y.w = it.z.w = 15; });
    this.beat('gather'); this.later(this.held ? 0.12 : 0.34, () => {
      ten.forEach(it => this.drop(it)); const big = this.add(key, up, [c[0], c[1] + lift + (k === 'u' ? 0.45 : 0), c[2] + 0.12]); big.hot.at = 1; this.beat('thunk'); this.arrange(key, k, true);
      const all = this.pile(key, up); all.slice(0, -1).forEach((it, i) => { const p = this.slot(key, up, i, all.length); it.x.goal = p[0]; it.z.goal = p[2]; });
      big.y.goal += 0.16; this.later(0.16, () => { const p = this.slot(key, up, all.length - 1, all.length); big.x.goal = p[0]; big.z.goal = p[2]; big.y.goal = p[1] + 0.12; }); this.later(0.44, () => { big.y.goal = this.slot(key, up, all.length - 1, all.length)[1]; }); this.later(0.6, () => this.beat('land'));
    });
  }
  burst(key, k) {
    const it = this.pile(key, k).at(-1), down = k === 'h' ? 't' : 'u'; it.gone = true; it.hot.goal = 1; const [ox, oy, oz] = this.tray(key), to = [ox + mid(down) + (k === 't' ? 0 : -0.06), oy + DECK + 0.62, oz + 0.3];
    this.beat('lift'); it.y.goal = to[1] + 0.12; it.z.goal = to[2]; this.later(0.13, () => { it.x.goal = to[0]; it.y.goal = to[1]; });
    this.later(0.46, () => {
      this.drop(it); this.beat('burst');
      for (let i = 0; i < 10; i++) { const p = k === 'h' ? [to[0] - 0.45 + i * 0.1, to[1], to[2]] : [to[0], to[1] - 0.45 + i * 0.1, to[2]], n = this.add(key, down, p); n.hot.at = 0.8; n.hot.goal = 0; if (k === 't') { n.x.v = ((i * 7) % 10 - 4.5) * 0.35; n.y.v = 0.8 + (i % 3) * 0.4; } }
      this.arrange(key, down, true, 0.018); this.arrange(key, k, true); this.later(0.3, () => this.beat('land'));
    });
  }
  // the number under the bays: a string of three signs, ' ' = no plate
  digits(key, text = '', go, mine) {
    const side = this.scene === 'side', list = [...(side ? text.replace(/ /g, '') : text.padStart(3, ' '))], old = this.plates.filter(p => p.tray === key && !p.gone).sort((a, b) => a.slot - b.slot), used = new Set();
    const at = i => (side ? [(key === 'a' ? 0 : 1) * 0 + (i - (list.length - 1) / 2) * 0.35, 1.62, 0] : (([ox, oy, oz]) => [ox + mid('htu'[i]), oy + 0.27, oz + 0.56])(this.tray(key)));
    const keep = new Map(); for (let i = list.length - 1; i >= 0; i--) { if (list[i] === ' ') continue; const m = old.filter(p => p.ch === list[i] && !used.has(p) && (side || p.slot === i || this.pulled)).at(-1); if (m) { used.add(m); keep.set(i, m); } }
    for (const p of old) if (!used.has(p)) { p.gone = true; if (go) { p.z.goal += 0.5; p.y.goal += 0.12; this.later(0.2, () => { p.y.goal = p.y.at - 1.6; p.r.goal = 0.9; p.y.w = 5; }); this.later(0.75, () => { this.plates = this.plates.filter(x => x !== p); }); } else this.plates = this.plates.filter(x => x !== p); }
    list.forEach((ch, i) => { if (ch === ' ') return; const p = at(i); let m = keep.get(i); if (!m) { m = { id: ++this.id, tray: key, ch, x: S(p[0]), y: S(p[1] + (go ? 0.55 : 0), 11, 0.5), z: S(p[2] + (go ? 0.3 : 0)), r: S(0, 7) }; this.plates.push(m); if (go) this.later(0.2, () => this.beat('plate')); } m.mine = !!mine && ch === '0'; m.slot = i; const put = () => { m.x.goal = p[0]; m.y.goal = p[1]; m.z.goal = p[2]; if (!go) { m.x.jump(); m.y.jump(); m.z.jump(); } }; if (go && side && keep.get(i)) this.later(0.32, put); else put(); });
  }
  grow(size, go) {   // 1 → 10 → 100 → 1,000: always ten of the one before, in a new direction
    const k = ['u', 'u', 't', 'h'][size], r = [[0, 0, 0], [0, 0, 0], [0, 0, Math.PI / 2], [-Math.PI / 2, 0, 0]][size], place = i => (size === 0 ? [-0.45, 0.05, 0.45] : size === 1 ? [-0.45 + i * 0.1, 0.05, 0.45] : size === 2 ? [0, 0.05, 0.45 - i * 0.1] : [0, 0.05 + i * 0.1, 0]);
    this.items = []; this.queue = []; for (let i = 0; i < (size ? 10 : 1); i++) { const it = this.add('a', k, go ? place(0) : place(i), { r }), p = place(i); it.x.w = it.z.w = 6.5; it.y.w = 6.5; it.x.d = it.y.d = it.z.d = 0.8; if (go) { it.hot.at = 0.8; this.later(0.05 + i * 0.05, () => { it.x.goal = p[0]; it.y.goal = p[1]; it.z.goal = p[2]; }); this.later(0.12 + i * 0.05, () => this.beat('click', i)); } } if (go) this.later(0.85, () => this.beat('thunk'));
  }

  // ---- what must be true at the end; step() brings it about ----
  set(s, go) {
    this.flush(); const was = this.state || {}, first = s.scene !== this.scene; if (first) { this.scene = s.scene; this.items = []; this.plates = []; this.queue = []; go = false; } this.state = s;
    const to = (v, x) => { v.goal = x; if (!go) v.jump(); };
    if (s.scene === 'depot') {
      const n = s.tape || 0, cut = !!s.cut; this.tape.forEach((c, i) => {
        const on = n > i, x = (i - 1) * CELL, wide = cut && i !== 1; if (go && on && (was.tape || 0) <= i) { const t = 0.5 + [0, 1.5, 2.5][i]; this.later(t - 0.4, () => c.s.goal = 1); if (c.n) for (let k = 0; k < c.n; k++) this.later(t - 0.45 + k * 0.24, () => { this.flash.at = 1; this.flash.goal = 0; this.beat('blink'); }); else this.later(t - 0.4, () => this.beat('blank')); } else to(c.s, on ? 1 : 0);
        to(c.x, wide ? (i - 1) * CELL / 2 : cut ? -0.74 : x); if (i === 1) { to(c.y, cut ? -1.9 : 0); to(c.r, cut ? 0.2 : 0); }
      });
      if (go && cut && !was.cut) this.beat('snip'); if (go && !cut && was.cut) this.later(0.25, () => this.beat('glue'));
      const at = s.crate || 34, move = go && was.crate && was.crate !== at; for (const k of [34, 304]) { const c = this.crates[k], here = k === at; if (move && here) { c.y.at = 5; c.y.v = 0; c.y.goal = 5; this.later(1.15, () => { c.y.goal = 0; }); this.later(1.62, () => this.beat('crate')); } else to(c.y, here ? 0 : 5); if (move && !here && was.open) this.later(0.9, () => { c.lid.goal = 0; }); else to(c.lid, here && s.open ? 1 : 0); }
      this.gone = move && was.cobs || 0; if (this.gone) this.later(0.9, () => { this.gone = 0; this.goat.on = false; });   // what is in the crate goes up with it
      if (move) { this.beat('rush'); this.rack.at = 0; this.rack.goal = 1; } else { this.rack.at = this.rack.goal = 1; this.rack.v = 0; } this.base = at === 304 ? 300 : 0; if (go && s.open && !was.open) this.beat('open');
      this.goat.on = s.goat !== undefined || !!this.gone; if (!this.gone) to(this.goat.y, s.goat === 'crate' ? (s.open ? 0.1 : -0.42) : 0); this.goat.x.jump(); if (go && s.cobs < was.cobs) this.beat('crunch');
      to(this.finder.y, s.finder === 'out' ? 0.6 : s.open ? 0.12 : 0); to(this.finder.glow, s.finder === 'out' ? 0.35 : 0); to(this.rope, s.rope ? 1 : 0); if (go && s.finder === 'out' && was.finder !== 'out') this.beat('lift');
    }
    if (s.scene === 'tray' || s.scene === 'pair') {
      this.pulled = go && s.n !== was.n && (was.n || '').replace(/[ 0]/g, '') === (s.n || '').replace(/[ 0]/g, ''); this.count('a', s, go); this.digits('a', s.n, go, s.mine); this.count('b', s.two || {}, go); this.digits('b', s.two?.n, go);
      const y = s.lid === 'jam' ? DECK + 1.2 : s.lid ? DECK + 1.05 : 3.9; if (go && this.lid.y.goal !== y) { if (s.lid === 'jam') { this.later(0.42, () => { this.beat('jam'); this.lid.a.v = 1.4; }); } else if (s.lid) this.later(0.42, () => this.beat('shut')); } to(this.lid.y, y); to(this.lid.a, s.lid === 'jam' ? 0.05 : 0);
      this.goat.on = s.goat === 'bay'; to(this.goat.x, s.goat === 'bay' ? 0 : 3.2); if (s.goat === 'bay' && !go) this.goat.x.jump(); if (s.goat === 'bay' && was.goat !== 'bay' && go) { this.goat.x.at = 3.2; this.goat.on = true; }
      if (was.goat === 'bay' && !s.goat && go) this.goat.on = true; to(this.goat.y, 0); to(this.finder.y, 0); to(this.finder.glow, s.awake ? 1 : s.fed ? 0.12 + s.fed * 0.05 : 0); to(this.beam.white, s.awake ? 1 : 0); if (go && s.awake && !was.awake) this.beat('awake'); if (go && s.fed !== undefined && was.fed === undefined) { this.finder.shake = 1.6; this.beat('cough'); }
    }
    if (s.scene === 'side') { to(this.turn, s.turned ? 1 : 0); to(this.cx, s.two ? -0.72 : 0); this.count('a', { h: s.h, u: s.u }, go); this.digits('a', s.n, go); this.count('b', s.two || {}, go); this.digits('b', s.two?.n, go); }
    if (s.scene === 'grow' && (first || s.size !== was.size)) this.grow(s.size || 0, go);
    if (s.scene === 'line') {
      const old = was.scene === 'line' ? was.tried || [] : [], fresh = (s.tried || []).find(n => !old.includes(n)), shot = go && s.at !== undefined && (s.at !== was.at || fresh !== undefined || s.shots !== was.shots); this.beam.to = s.at ?? this.beam.to;
      this.lamps.forEach((l, n) => to(l, n === s.at ? 1 : (s.tried || []).includes(n) ? 0.35 : 0)); for (let n = 0; n < 10; n++) { const t = this.taps[n] ||= S(0, 12, 0.5); if (!shot || n !== s.at) to(t, (s.tried || []).includes(n) ? 1 : 0); }
      if (shot) { const n = s.at, k = s.taps?.[n] || 1, t = this.taps[n]; this.beam.power.at = 0; this.beam.power.goal = 1; this.beat('beam'); if ((s.tried || []).includes(n) && fresh !== n) t.jump(); for (let i = 0; i < k; i++) this.later(0.75 + i * 0.42, () => { this.sky.at = 1; this.sky.goal = 0; this.beat('tap', i); }); this.later(0.8, () => { t.goal = 1; }); this.later(1.6, () => { this.beam.power.goal = 0.35; }); } else to(this.beam.power, s.at === undefined ? 0 : 0.35);
      to(this.near, s.near ?? 0); to(this.far, s.far ?? 9); if (go && (s.near ?? 0) !== (was.near ?? 0)) this.later(0.4, () => this.beat('clunk')); if (go && (s.far ?? 9) !== (was.far ?? 9)) this.later(0.75, () => this.beat('clunk')); if (s.pin !== undefined) to(this.pin, s.pin + 0.5); to(this.pop, s.pin !== undefined ? 1 : 0);
    }
    if (s.scene === 'map') { to(this.fold, s.unfolded ? 1 : 0); if (go && s.unfolded && !was.unfolded) { this.beat('paper'); if (this.fold.at < 0.3) this.fold.v = 2.6; } }
  }
  step(dt) {
    this.clock += dt; let on = false; while (this.queue.length && this.queue[0].at <= this.clock) this.queue.shift().fn(); if (this.queue.length) on = true;
    for (const it of [...this.items, ...this.plates]) for (const k in it) if (it[k] instanceof Soft && it[k].step(dt)) on = true; this.items.forEach(i => { if (!i.gone && i.hot.at > 0.5 && i.hot.goal) i.hot.goal = 0; });
    this.every(v => { if (v.step(dt)) on = true; }); if (this.goat.on && this.goat.x.goal > 3 && this.goat.x.at > 3.1) this.goat.on = false; if (this.finder.shake > 0) { this.finder.shake = Math.max(0, this.finder.shake - dt * 2.6); on = true; }
    if (this.cam && this.cam.k < 1) { this.cam.k = Math.min(1, this.cam.k + dt / this.cam.s); on = true; } this.busy = on; return on;
  }
  jump() { this.flush(); for (const it of [...this.items, ...this.plates]) for (const k in it) if (it[k] instanceof Soft) it[k].jump(); this.every(v => v.jump()); this.finder.shake = 0; if (this.goat.x.at > 3.1) this.goat.on = false; if (this.cam) this.cam.k = 1; this.busy = false; }

  // ---- the camera: from one rectangle to the next ----
  look(to, cut) {
    const f = { yaw: 0, pitch: 0, fov: 18, z: 0, ...to }, id = JSON.stringify(f); if (this.cam?.id === id && !cut) return; const from = this.cam ? this.shot : f;
    this.cam = { id, from, to: f, k: cut ? 1 : 0, s: 0.9 };
  }
  get shot() { const { from: a, to: b, k } = this.cam, e = k * k * (3 - 2 * k), L = (p, q) => p + (q - p) * e; return { box: a.box.map((v, i) => L(v, b.box[i])), yaw: L(a.yaw, b.yaw), pitch: L(a.pitch, b.pitch), fov: L(a.fov, b.fov), z: L(a.z, b.z) }; }
  get aim() { return this.cam.to; }
  // the side view: the board turns, and everything on it. angle 0 = side on, 1 = turned towards you
  spin() { return Math.PI / 2 + (TILT - Math.PI / 2) * this.turn.at; }
  sideX(key) { return key === 'b' ? this.cx.at + 1.72 : this.cx.at; }
  world(it) { if (this.scene !== 'side') return [it.x.at, it.y.at, it.z.at]; const a = this.spin(), c = Math.cos(a), d = Math.sin(a); return [this.sideX(it.tray) + it.x.at * c + it.z.at * d, it.y.at, -it.x.at * d + it.z.at * c]; }
}
function walk(v, f, depth) { if (v instanceof Soft) f(v); else if (depth < 3 && v && typeof v === 'object' && !(v.k === 'x')) { if (Array.isArray(v) && v[0]?.id) return; for (const x of Object.values(v)) if (x && typeof x === 'object') walk(x, f, depth + 1); } }
